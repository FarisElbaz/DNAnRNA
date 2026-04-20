"""
Captum 1+1 Ambiguity Attribution — FastAPI-ready function.

Searches a DataLoader for a sample where both parents are heterozygous (1.0)
at the center target SNP (index 512), runs Integrated Gradients, and returns
a visually-clipped 1024-length attention array as JSON-friendly dicts.

Usage in FastAPI:
    from captum_1plus1_ambiguity import compute_ld_attention, MendelianTransformer
    
    @app.get("/api/captum/ld-ambiguity")
    def get_ld_attention():
        model = load_model(...)
        dataloader = build_dataloader(...)
        return compute_ld_attention(dataloader, model, device)
"""

import torch
import torch.nn as nn
import numpy as np
import math
import json
import os
from captum.attr import IntegratedGradients


# ── Model Definitions (identical to Model1.ipynb) ──────────────────────────

class PositionalEncoding(nn.Module):
    def __init__(self, d_model, max_len=5000):
        super().__init__()
        pe = torch.zeros(max_len, d_model)
        position = torch.arange(0, max_len, dtype=torch.float).unsqueeze(1)
        div_term = torch.exp(
            torch.arange(0, d_model, 2).float() * (-math.log(10000.0) / d_model)
        )
        pe[:, 0::2] = torch.sin(position * div_term)
        pe[:, 1::2] = torch.cos(position * div_term)
        self.register_buffer("pe", pe.unsqueeze(0))

    def forward(self, x):
        return x + self.pe[:, : x.size(1), :]


class MendelianTransformer(nn.Module):
    def __init__(self, d_model=64, nhead=4, num_layers=2, window_size=1024):
        super().__init__()
        self.window_size = window_size
        self.embedding = nn.Linear(2, d_model)
        self.pos_encoder = PositionalEncoding(d_model, max_len=window_size)
        encoder_layers = nn.TransformerEncoderLayer(
            d_model=d_model,
            nhead=nhead,
            dim_feedforward=d_model * 4,
            batch_first=True,
            dropout=0.1,
        )
        self.transformer_encoder = nn.TransformerEncoder(
            encoder_layers, num_layers=num_layers
        )
        self.classifier = nn.Sequential(
            nn.Linear(d_model, 32), nn.ReLU(), nn.Linear(32, 3)
        )

    def forward(self, x):
        x = x.transpose(1, 2)       # (B, 2, 1024) → (B, 1024, 2)
        x = self.embedding(x)        # (B, 1024, d_model)
        x = self.pos_encoder(x)
        x = self.transformer_encoder(x)
        center_idx = self.window_size // 2
        center_token = x[:, center_idx, :]
        return self.classifier(center_token)


# ── Core Captum Function ───────────────────────────────────────────────────

def compute_ld_attention(dataloader, model, device):
    """
    Finds the first 1+1 Ambiguity case in the dataloader, runs Captum
    IntegratedGradients, and returns the visually-clipped attention array.

    Parameters
    ----------
    dataloader : torch.utils.data.DataLoader
        Yields (inputs, labels) where inputs shape is (Batch, 2, 1024).
    model : nn.Module
        The trained MendelianTransformer.
    device : torch.device
        CUDA or CPU device.

    Returns
    -------
    list[dict]
        1024-length list of {"idx": int, "attention": float}.
    """
    model.eval()
    CENTER = 512

    # ── Step 1: Search for 1+1 Ambiguity ───────────────────────────────
    target_sample = None
    target_label = None

    for inputs, labels in dataloader:
        father_center = inputs[:, 0, CENTER]     # (Batch,)
        mother_center = inputs[:, 1, CENTER]     # (Batch,)
        mask = (father_center == 1.0) & (mother_center == 1.0)

        if mask.any():
            hit_idx = mask.nonzero(as_tuple=True)[0][0]
            target_sample = inputs[hit_idx].unsqueeze(0).float().to(device)
            target_label = labels[hit_idx].item()
            break

    if target_sample is None:
        raise ValueError(
            "No 1+1 Ambiguity case found in the dataloader. "
            "Ensure the dataset contains samples where both parents are "
            "heterozygous (1.0) at the center SNP (index 512)."
        )

    # ── Step 2: Run Captum IntegratedGradients ─────────────────────────
    ig = IntegratedGradients(model)
    target_sample = target_sample.requires_grad_(True)

    attributions = ig.attribute(
        target_sample,
        target=target_label,
        return_convergence_delta=False,
    )

    # ── Step 3: Sum Paternal + Maternal channels → (1024,) ─────────────
    attr_np = attributions.squeeze(0).cpu().detach().numpy()   # (2, 1024)
    summed = np.abs(attr_np[0]) + np.abs(attr_np[1])           # (1024,)

    # ── Step 4: Visual Clipping ────────────────────────────────────────
    # 4a. Find the second-highest spike (ignoring center index 512)
    masked = summed.copy()
    masked[CENTER] = 0.0
    second_highest = masked.max()

    if second_highest == 0:
        second_highest = 1e-8

    # 4b. Cap center spike to exactly 1.1× the second-highest
    summed[CENTER] = second_highest * 1.1

    # 4c. Noise threshold: zero out anything below 15% of second-highest
    noise_threshold = second_highest * 0.15
    summed[summed < noise_threshold] = 0.0

    # ── Step 5: Format as JSON-friendly list of dicts ──────────────────
    result = [
        {"idx": int(i), "attention": round(float(v), 6)}
        for i, v in enumerate(summed)
    ]

    return result


# ── Standalone runner (generates data for the webapp) ──────────────────────

if __name__ == "__main__":
    BASE = "/mnt/c/Users/elbaz/OneDrive/Documents/GitHub/DNAnRNA"
    MODEL_PATH  = f"{BASE}/models/transformer_optuna_best.pkl"
    CACHE_PATH  = f"{BASE}/models/cache/chr21_fixed_split_v1.npz"
    OUTPUT_PATH = f"{BASE}/webapp/src/data/ld_ambiguity.json"

    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Device: {device}")

    # Load model
    model = MendelianTransformer(d_model=64, nhead=2, num_layers=1, window_size=1024)
    if os.path.exists(MODEL_PATH):
        checkpoint = torch.load(MODEL_PATH, map_location=device, weights_only=True)
        model.load_state_dict(checkpoint)
        print("Loaded transformer_optuna_best checkpoint.")
    else:
        print(f"WARNING: Checkpoint not found at {MODEL_PATH}, using random weights.")
    model = model.to(device)

    # Load test data
    print("Loading cache (this may take a minute on WSL)...")
    data = np.load(CACHE_PATH)
    X_test = data["X_test"]
    y_test = data["y_test"]
    print(f"Loaded X_test: {X_test.shape}, y_test: {y_test.shape}")

    # Build windowed DataLoader
    class WindowDataset(torch.utils.data.Dataset):
        def __init__(self, X, y, window_size=1024):
            self.X = X
            self.y = y
            self.window_size = window_size

        def __len__(self):
            return len(self.y)

        def __getitem__(self, idx):
            n_snps = self.X.shape[2] if self.X.ndim == 3 else self.X.shape[1]
            center = n_snps // 2
            half = self.window_size // 2
            window = self.X[idx, :, center - half : center + half]
            return torch.tensor(window, dtype=torch.float32), int(self.y[idx])

    dataset = WindowDataset(X_test, y_test)
    loader = torch.utils.data.DataLoader(dataset, batch_size=128, shuffle=False)

    # Run Captum
    print("Running Captum IntegratedGradients...")
    result = compute_ld_attention(loader, model, device)
    nonzero = sum(1 for r in result if r["attention"] > 0)
    print(f"Done! {nonzero}/1024 SNPs have non-zero attribution.")

    with open(OUTPUT_PATH, "w") as f:
        json.dump(result, f)
    print(f"Saved to {OUTPUT_PATH}")
