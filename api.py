import os
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import torch
import pickle
import io
import sys

# Add src to python path to load the model
sys.path.append(os.path.abspath("src"))
from dnanrna.models import MendelianTransformer

app = FastAPI(title="DNAnRNA ML Backend")

# Allow the frontend to communicate with the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global variables
model = None
device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')

class PredictionRequest(BaseModel):
    father: int
    mother: int

class CPU_Unpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module == 'torch.storage' and name == '_load_from_bytes':
            return lambda b: torch.load(io.BytesIO(b), map_location='cpu', weights_only=False)
        else:
            return super().find_class(module, name)

def load_checkpoint(path):
    with open(path, "rb") as f:
        # If device is cpu, we MUST unpickle mapping CUDA storage to CPU
        if device.type == 'cpu':
            return CPU_Unpickler(f).load()
        else:
            return pickle.load(f)

@app.on_event("startup")
def load_model_on_startup():
    global model
    ckpt_path = "models/checkpoints/transformer_retrained_augmented.pkl"
    
    # Known hyperparams from transformer_optuna_best_params.json
    d_model = 64
    nhead = 2
    num_layers = 1
    
    try:
        payload = load_checkpoint(ckpt_path)
        
        # Override with saved params if available
        if 'best_params' in payload:
            bp = payload['best_params']
            d_model = bp.get('d_model', d_model)
            nhead = bp.get('nhead', nhead)
            num_layers = bp.get('num_layers', num_layers)
        
        model = MendelianTransformer(
            d_model=d_model,
            nhead=nhead,
            num_layers=num_layers,
            window_size=1024
        ).to(device)
        
        model.load_state_dict(payload['state_dict'])
        model.eval()
        print(f"✅ Model loaded successfully on {device}!")
        print(f"   Architecture: d_model={d_model}, nhead={nhead}, num_layers={num_layers}")
    except Exception as e:
        print(f"❌ Failed to load model: {e}")
        import traceback
        traceback.print_exc()

@app.get("/health")
def health():
    return {"status": "ok", "model_loaded": model is not None, "device": str(device)}

@app.post("/predict")
def predict(request: PredictionRequest):
    if model is None:
        return {"error": "Model not loaded. Check server logs."}

    # The transformer expects input shape: (Batch, Channels, WindowSize)
    # Channels: 0 = Father, 1 = Mother
    # Window size is 1024. The target SNP is at the center (512).
    
    # Create an empty sequence of Homozygous Reference (0)
    Xb = torch.zeros((1, 2, 1024), dtype=torch.float32)
    
    # Inject the user's chosen genotypes into the center position
    Xb[0, 0, 512] = float(request.father)
    Xb[0, 1, 512] = float(request.mother)
    
    Xb = Xb.to(device)
    
    # Run Inference
    with torch.no_grad():
        logits = model(Xb)
        probs = torch.nn.functional.softmax(logits, dim=1).squeeze().cpu().numpy()
        
    return {
        "probabilities": probs.tolist(),
        "predicted_class": int(probs.argmax()),
        "device": str(device)
    }

# Mount the static Vite frontend (must be done after defining API endpoints)
dist_path = os.path.join(os.path.dirname(__file__), "webapp", "dist")
if os.path.exists(dist_path):
    app.mount("/", StaticFiles(directory=dist_path, html=True), name="static")

# Mount the standalone poster directory
poster_path = os.path.join(os.path.dirname(__file__), "poster")
if os.path.exists(poster_path):
    app.mount("/poster", StaticFiles(directory=poster_path, html=True), name="poster")

if not os.path.exists(dist_path):
    print(f"⚠️ Warning: Frontend dist folder not found at {dist_path}. Run 'npm run build' inside webapp/")
