import os
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
import torch
import pickle
import io
import sys
import json
import traceback
from typing import Optional

# Add src to python path to load the model classes
sys.path.append(os.path.abspath("src"))
from dnanrna.models import (
    MendelianTransformer,
    MendelianSSM,
    MendelianCNN,
    MendelianUNet,
    DNAConv,
)

app = FastAPI(
    title="DNAnRNA ML Backend",
    description="FastAPI backend for the DNAnRNA Mendelian Inference Engine. Serves PyTorch and XGBoost genomic prediction models.",
    version="2.0.0",
)

# Allow the frontend (and HF Spaces) to communicate with the API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Global model registry ──────────────────────────────────────────────────
models = {}
device = torch.device("cuda" if torch.cuda.is_available() else "cpu")

CHECKPOINTS_DIR = os.path.join(os.path.dirname(__file__), "models", "checkpoints")
PARAMS_PATH = os.path.join(CHECKPOINTS_DIR, "transformer_optuna_best_params.json")


# ─── Request / Response schemas ─────────────────────────────────────────────
class PredictionRequest(BaseModel):
    father: int
    mother: int
    model: Optional[str] = "transformer"  # "transformer" | "ssm" | "xgboost" | "cnn"


# ─── Helpers ─────────────────────────────────────────────────────────────────
class CPU_Unpickler(pickle.Unpickler):
    """Remap CUDA tensors to CPU when loading on a CPU-only host."""
    def find_class(self, module, name):
        if module == "torch.storage" and name == "_load_from_bytes":
            return lambda b: torch.load(io.BytesIO(b), map_location="cpu", weights_only=False)
        return super().find_class(module, name)


def load_pkl(path: str):
    with open(path, "rb") as f:
        if device.type == "cpu":
            return CPU_Unpickler(f).load()
        return pickle.load(f)


def _try_load(name: str, loader_fn):
    """Attempt to load a model, log the result, and store in the registry."""
    try:
        models[name] = loader_fn()
        print(f"  ✅ {name}")
    except Exception as e:
        print(f"  ❌ {name}: {e}")
        models[name] = None


# ─── Startup: load every checkpoint ──────────────────────────────────────────
@app.on_event("startup")
def load_all_models():
    print(f"\n{'='*55}")
    print(f"  DNAnRNA — Loading model checkpoints  (device: {device})")
    print(f"{'='*55}")

    # ── Read Optuna hyper-params (used by transformer variants) ──────────────
    d_model, nhead, num_layers = 64, 2, 1
    if os.path.exists(PARAMS_PATH):
        try:
            with open(PARAMS_PATH) as f:
                bp = json.load(f).get("best_params", {})
            d_model    = bp.get("d_model",    d_model)
            nhead      = bp.get("nhead",       nhead)
            num_layers = bp.get("num_layers",  num_layers)
        except Exception as e:
            print(f"  ⚠️  Could not read optuna params: {e}")

    print(f"  Transformer arch: d_model={d_model} nhead={nhead} num_layers={num_layers}")
    print()

    def _load_transformer(ckpt_name):
        path = os.path.join(CHECKPOINTS_DIR, ckpt_name)
        payload = load_pkl(path)
        # Use saved params if present in checkpoint
        _d  = payload.get("best_params", {}).get("d_model",    d_model)
        _n  = payload.get("best_params", {}).get("nhead",       nhead)
        _nl = payload.get("best_params", {}).get("num_layers",  num_layers)
        m = MendelianTransformer(d_model=_d, nhead=_n, num_layers=_nl, window_size=1024).to(device)
        m.load_state_dict(payload["state_dict"])
        m.eval()
        return m

    def _load_ssm(ckpt_name):
        path = os.path.join(CHECKPOINTS_DIR, ckpt_name)
        payload = load_pkl(path)
        m = MendelianSSM(window_size=8192).to(device)
        m.load_state_dict(payload["state_dict"])
        m.eval()
        return m

    def _load_cnn(ckpt_name, model_cls):
        path = os.path.join(CHECKPOINTS_DIR, ckpt_name)
        payload = load_pkl(path)
        m = model_cls().to(device)
        state = payload["state_dict"] if isinstance(payload, dict) and "state_dict" in payload else payload
        m.load_state_dict(state)
        m.eval()
        return m

    def _load_xgboost(ckpt_name):
        import xgboost as xgb  # lazy import — not required for other models
        path = os.path.join(CHECKPOINTS_DIR, ckpt_name)
        payload = load_pkl(path)
        # Payloads may be an XGBClassifier object or a dict with 'model' key
        if hasattr(payload, "predict_proba"):
            return payload
        if isinstance(payload, dict) and "model" in payload:
            return payload["model"]
        return payload

    # ── Transformer variants ──────────────────────────────────────────────────
    _try_load("transformer",           lambda: _load_transformer("transformer_retrained_augmented.pkl"))
    _try_load("transformer_optuna",    lambda: _load_transformer("transformer_optuna_best.pkl"))
    _try_load("transformer_base",      lambda: _load_transformer("transformer_base.pkl"))
    _try_load("transformer_fixedsplit",lambda: _load_transformer("transformer_fixedsplit.pkl"))

    # ── SSM (Mamba-style) variants ────────────────────────────────────────────
    _try_load("ssm_parity",  lambda: _load_ssm("mendelianssm_parity_8192snp_w1024.pkl"))
    _try_load("ssm_demo",    lambda: _load_ssm("mendelianssm_demo_8192snp_w1024.pkl"))

    # ── CNN variants ──────────────────────────────────────────────────────────
    _try_load("cnn",         lambda: _load_cnn("mendeliancnn_1.pkl",           MendelianCNN))
    _try_load("unet",        lambda: _load_cnn("mendelianunet_1.pkl",          MendelianUNet))
    _try_load("dnaconv",     lambda: _load_cnn("dna_conv.pkl",                 DNAConv))
    _try_load("dnaconv_1",   lambda: _load_cnn("dnaconvolutionalpredictor_1.pkl", DNAConv))
    _try_load("dnaconv_2",   lambda: _load_cnn("dnaconvolutionalpredictor_2.pkl", DNAConv))

    # ── XGBoost variants ──────────────────────────────────────────────────────
    _try_load("xgboost_1",   lambda: _load_xgboost("xgboost_1_model.pkl"))
    _try_load("xgboost_2",   lambda: _load_xgboost("xgboost_2_model.pkl"))
    _try_load("xgboost_3",   lambda: _load_xgboost("xgboost_3_model.pkl"))

    loaded  = [k for k, v in models.items() if v is not None]
    failed  = [k for k, v in models.items() if v is None]
    print(f"\n  ✅ Loaded:  {len(loaded)} / {len(models)} models")
    if failed:
        print(f"  ❌ Failed:  {failed}")
    print(f"{'='*55}\n")


# ─── Routes ──────────────────────────────────────────────────────────────────

@app.get("/health")
def health():
    """Health check — returns model load status for every checkpoint."""
    return {
        "status": "ok",
        "device": str(device),
        "models": {k: (v is not None) for k, v in models.items()},
    }


@app.get("/models")
def list_models():
    """List all registered models and their availability."""
    return {
        "available": [k for k, v in models.items() if v is not None],
        "failed":    [k for k, v in models.items() if v is None],
        "total":     len(models),
        "device":    str(device),
    }


def _make_window(father: int, mother: int, window_size: int = 1024):
    """Build the (1, 2, window_size) input tensor for CNN/Transformer/SSM."""
    x = torch.zeros((1, 2, window_size), dtype=torch.float32)
    center = window_size // 2
    x[0, 0, center] = float(father)
    x[0, 1, center] = float(mother)
    return x.to(device)


@app.post("/predict")
def predict(request: PredictionRequest):
    """
    Unified prediction endpoint.

    model param selects which model family to use:
      - "transformer" (default) — best retrained augmented transformer
      - "transformer_optuna"    — Optuna-tuned transformer
      - "transformer_base"      — baseline transformer
      - "ssm_parity"            — MendelianSSM parity model
      - "ssm_demo"              — MendelianSSM demo model
      - "cnn"                   — MendelianCNN
      - "unet"                  — MendelianUNet
      - "xgboost_1/2/3"         — XGBoost ensemble members
    """
    model_key = request.model or "transformer"
    m = models.get(model_key)

    if m is None:
        raise HTTPException(
            status_code=503,
            detail=f"Model '{model_key}' is not loaded. Available: {[k for k,v in models.items() if v is not None]}"
        )

    f, mo = request.father, request.mother

    try:
        # ── XGBoost path ──────────────────────────────────────────────────────
        if model_key.startswith("xgboost"):
            import numpy as np
            X = np.array([[f, mo]], dtype=float)
            if hasattr(m, "predict_proba"):
                probs = m.predict_proba(X)[0].tolist()
                predicted = int(m.predict(X)[0])
            else:
                # Raw booster
                import xgboost as xgb
                dm = xgb.DMatrix(X)
                probs = m.predict(dm)[0].tolist()
                predicted = int(max(range(len(probs)), key=lambda i: probs[i]))
            return {
                "probabilities": probs,
                "predicted_class": predicted,
                "model": model_key,
                "device": "cpu (XGBoost)",
            }

        # ── SSM path (window_size = 8192) ─────────────────────────────────────
        if model_key.startswith("ssm"):
            x = _make_window(f, mo, window_size=8192)
            with torch.no_grad():
                logits = m(x)
                probs = torch.nn.functional.softmax(logits, dim=1).squeeze().cpu().numpy()
            return {
                "probabilities": probs.tolist(),
                "predicted_class": int(probs.argmax()),
                "model": model_key,
                "device": str(device),
            }

        # ── PyTorch path (Transformer / CNN / UNet) ───────────────────────────
        x = _make_window(f, mo, window_size=1024)
        with torch.no_grad():
            logits = m(x)
            # CNNs output (B, 3, L) — take center position
            if logits.dim() == 3:
                center = logits.shape[2] // 2
                logits = logits[:, :, center]
            probs = torch.nn.functional.softmax(logits, dim=1).squeeze().cpu().numpy()
        return {
            "probabilities": probs.tolist(),
            "predicted_class": int(probs.argmax()),
            "model": model_key,
            "device": str(device),
        }

    except Exception as e:
        traceback.print_exc()
        raise HTTPException(status_code=500, detail=str(e))


# ─── Static file serving ─────────────────────────────────────────────────────

# Mount the standalone poster directory BEFORE the catch-all SPA mount
poster_path = os.path.join(os.path.dirname(__file__), "poster")
if os.path.exists(poster_path):
    app.mount("/poster", StaticFiles(directory=poster_path, html=True), name="poster")

# Mount the compiled Vite frontend as the root catch-all (must be last)
dist_path = os.path.join(os.path.dirname(__file__), "webapp", "dist")
if os.path.exists(dist_path):
    app.mount("/", StaticFiles(directory=dist_path, html=True), name="static")
else:
    print(f"⚠️  Frontend dist not found at {dist_path}. Run 'npm run build' inside webapp/")
