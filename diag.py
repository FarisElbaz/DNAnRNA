import os, sys, pickle, io, torch, traceback
sys.path.append('src')
os.environ['KMP_DUPLICATE_LIB_OK'] = 'TRUE'

class CPU_Unpickler(pickle.Unpickler):
    def find_class(self, module, name):
        if module == 'torch.storage' and name == '_load_from_bytes':
            return lambda b: torch.load(io.BytesIO(b), map_location='cpu', weights_only=False)
        return super().find_class(module, name)

ckpt_dir = 'models/checkpoints'
files = [
    'transformer_base.pkl',
    'transformer_fixedsplit.pkl',
    'mendelianssm_parity_8192snp_w1024.pkl',
    'mendelianssm_demo_8192snp_w1024.pkl',
    'dna_conv.pkl',
    'dnaconvolutionalpredictor_1.pkl',
    'dnaconvolutionalpredictor_2.pkl',
]

for fname in files:
    path = os.path.join(ckpt_dir, fname)
    print(f"\n{'='*60}")
    print(f"FILE: {fname}")
    try:
        with open(path, 'rb') as f:
            payload = CPU_Unpickler(f).load()
        if isinstance(payload, dict):
            print(f"  type: dict, keys = {list(payload.keys())}")
            if 'state_dict' in payload:
                sd = payload['state_dict']
                keys = list(sd.keys())
                print(f"  state_dict: {len(keys)} keys")
                print(f"  first 5 keys: {keys[:5]}")
                # check embedding shape to infer d_model
                for k in keys:
                    if 'embedding' in k and 'weight' in k:
                        print(f"  {k}: shape={sd[k].shape}")
                        break
            if 'model_kwargs' in payload:
                print(f"  model_kwargs: {payload['model_kwargs']}")
            if 'best_params' in payload:
                print(f"  best_params: {payload['best_params']}")
            if 'window_size' in payload:
                print(f"  window_size: {payload['window_size']}")
        else:
            print(f"  type: {type(payload).__name__}")
            if hasattr(payload, 'state_dict'):
                try:
                    sd = payload.state_dict()
                    print(f"  state_dict keys (first 5): {list(sd.keys())[:5]}")
                except Exception as e2:
                    print(f"  state_dict error: {e2}")
    except Exception as e:
        print(f"  ERROR: {e}")
        traceback.print_exc()

print("\nDone.")
