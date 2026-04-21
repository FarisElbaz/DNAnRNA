import os
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'

import sys
sys.path.append(os.path.abspath('src'))

import torch
import traceback
import pickle
import io

class CPU_Unpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module == 'torch.storage' and name == '_load_from_bytes':
            return lambda b: torch.load(io.BytesIO(b), map_location='cpu')
        else:
            return super().find_class(module, name)

try:
    from dnanrna.models import MendelianTransformer
    
    device = torch.device('cpu')
    ckpt_path = "models/checkpoints/transformer_retrained_augmented.pkl"
    print("Loading payload via CPU_Unpickler...")
    
    with open(ckpt_path, 'rb') as f:
        payload = CPU_Unpickler(f).load()
        
    print("Success. Payload type:", type(payload))
    if isinstance(payload, dict):
        print("Keys:", payload.keys())
except Exception as e:
    print(f"Error occurred: {e}")
    traceback.print_exc()
