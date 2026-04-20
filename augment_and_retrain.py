import numpy as np
import pandas as pd
import torch
import torch.nn as nn
from torch.utils.data import DataLoader, Dataset
from torch.optim import AdamW
from torch.amp import autocast, GradScaler
from pathlib import Path
from bed_reader import open_bed
import json
import sys
import os
import pickle
from sklearn.metrics import f1_score, classification_report

# Add src to path
sys.path.append(os.path.abspath("src"))
from dnanrna.models import MendelianTransformer
from dnanrna.datasets import MendelianDataset

print("Imports complete.")

# 1) In Silico Meiosis functions
def vectorized_mendelian_transmission(p):
    n = p.shape[0] * p.shape[1]
    t = np.where(p.reshape(n) == 2, 1, 0).reshape(p.shape)
    h = (p == 1)
    r = np.random.binomial(1, 0.5, size=p.shape)
    return np.where(h, r, t).astype(np.int8).reshape(p.shape)

def generate_synthetic_trios(founder_males, founder_females, n=200, seed=42):
    np.random.seed(seed)
    fi = np.random.randint(0, founder_males.shape[0], n)
    mi = np.random.randint(0, founder_females.shape[0], n)
    Xf = founder_males[fi]
    Xm = founder_females[mi]
    y = vectorized_mendelian_transmission(Xf.astype(np.int8)) + vectorized_mendelian_transmission(Xm.astype(np.int8))
    return Xf, Xm, y

# 2) Load Pedigree and find founders
ped_path = "data/raw/1kGP.3202_samples.pedigree_info.txt"
ped_df = pd.read_csv(ped_path, sep=r'\s+')
founders = ped_df[(ped_df['fatherID'] == '0') & (ped_df['motherID'] == '0')]
founder_males_ids = set(founders[founders['sex'] == 1]['sampleID'])
founder_females_ids = set(founders[founders['sex'] == 2]['sampleID'])

# 3) Load BED and get founder genotypes for Chr 21
bed21_path = "data/raw/chrom21_bed_biallelic.bed"
bed21 = open_bed(bed21_path)
fam21_path = "data/raw/chrom21_bed_biallelic.fam"
fam21 = pd.read_csv(fam21_path, sep=r'\s+', header=None, names=['FID', 'IID', 'PID', 'MID', 'Sex', 'Pheno'])

id_to_idx = {str(iid): i for i, iid in enumerate(fam21['IID'])}
male_indices = [id_to_idx[sid] for sid in founder_males_ids if sid in id_to_idx]
female_indices = [id_to_idx[sid] for sid in founder_females_ids if sid in id_to_idx]

print("Reading founder genotypes (Optimized)...")
all_genotypes21 = bed21.read(dtype='int8')
X_founder_males = all_genotypes21[male_indices]
X_founder_females = all_genotypes21[female_indices]
del all_genotypes21
print("Read founders.")

# 4) Generate Synthetic Trios
Xf_syn, Xm_syn, y_syn = generate_synthetic_trios(X_founder_males, X_founder_females, n=200)
X_syn = np.hstack([Xf_syn, Xm_syn])
y_syn = np.clip(y_syn, 0, 2)
print(f"Generated {X_syn.shape[0]} synthetic samples.")

# 5) Load existing training data
cache_path = "models/cache/chr21_fixed_split_v1.npz"
cache = np.load(cache_path, allow_pickle=True)
x_train = cache['x_train']
y_train = cache['y_train']

x_train_aug = np.concatenate([x_train, X_syn], axis=0).astype(np.int8)
y_train_aug = np.concatenate([y_train, y_syn], axis=0).astype(np.int8)
print(f"Augmented training data ready: {x_train_aug.shape[0]} samples.")

# 6) Retrain Model
params_path = "models/checkpoints/transformer_optuna_best_params.json"
with open(params_path, 'r') as f:
    best_params = json.load(f)['best_params']

device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
model = MendelianTransformer(
    d_model=best_params['d_model'],
    nhead=best_params['nhead'],
    num_layers=best_params['num_layers'],
    window_size=1024
).to(device)

ckpt_path = "models/checkpoints/transformer_optuna_best.pkl"
try:
    with open(ckpt_path, "rb") as f:
        payload = pickle.load(f)
    model.load_state_dict(payload['state_dict'])
    print("Loaded existing checkpoint.")
except:
    pass

train_ds = MendelianDataset(x_train_aug, y_train_aug, window_size=1024, stride=1024)
train_loader = DataLoader(train_ds, batch_size=128, shuffle=True)
optimizer = AdamW(model.parameters(), lr=best_params['lr'], weight_decay=best_params['weight_decay'])
class_weights = torch.tensor([1.0, best_params['class1_weight'], best_params['class2_weight']], dtype=torch.float32).to(device)
criterion = nn.CrossEntropyLoss(weight=class_weights)
scaler = GradScaler('cuda' if device.type == 'cuda' else 'cpu')

print("Starting training...")
for epoch in range(2):
    model.train()
    running_loss = 0.0
    for i, (Xb, yb) in enumerate(train_loader):
        Xb, yb = Xb.to(device), yb.to(device)
        optimizer.zero_grad()
        with autocast(device.type):
            logits = model(Xb)
            loss = criterion(logits, yb)
        scaler.scale(loss).backward()
        scaler.step(optimizer)
        scaler.update()
        running_loss += loss.item()
        if (i+1) % 500 == 0: print(f"  Batch {i+1}/{len(train_loader)} | Loss: {loss.item():.4f}")
    print(f"Epoch {epoch+1} | Loss: {running_loss/len(train_loader):.4f}")

# 7) Test on Chromosome 22
print("\n--- Evaluation on Chromosome 22 ---")
bed22_path = "data/raw/chr22_bed_biallelic.bed"
bed22 = open_bed(bed22_path)
fam22_path = "data/raw/chr22_bed_biallelic.fam"
fam22 = pd.read_csv(fam22_path, sep=r'\s+', header=None, names=['FID', 'IID', 'PID', 'MID', 'Sex', 'Pheno'])

id_to_idx22 = {str(iid): i for i, iid in enumerate(fam22['IID'])}
f_idx, m_idx, c_idx = [], [], []

for _, row in ped_df.iterrows():
    c_id, f_id, m_id = str(row['sampleID']), str(row['fatherID']), str(row['motherID'])
    if c_id in id_to_idx22 and f_id in id_to_idx22 and m_id in id_to_idx22:
        c_idx.append(id_to_idx22[c_id])
        f_idx.append(id_to_idx22[f_id])
        m_idx.append(id_to_idx22[m_id])

print(f"Found {len(c_idx)} trios in Chr 22. Reading genotypes (Fast)...")
all_genotypes22 = bed22.read(dtype='int8')
X_f22 = all_genotypes22[f_idx]
X_m22 = all_genotypes22[m_idx]
y_c22 = all_genotypes22[c_idx]
del all_genotypes22

if len(c_idx) > 0:
    print(f"Found {len(c_idx)} trios in Chr 22. Reading genotypes (Fast)...")
    all_genotypes22 = bed22.read(dtype='int8')
    X_f22 = all_genotypes22[f_idx]
    X_m22 = all_genotypes22[m_idx]
    y_c22 = all_genotypes22[c_idx]
    del all_genotypes22

    X_test22 = np.hstack([X_f22, X_m22])
    y_test22 = np.clip(y_c22, 0, 2)

    test_ds22 = MendelianDataset(X_test22, y_test22, window_size=1024, stride=1024)
    test_loader22 = DataLoader(test_ds22, batch_size=128, shuffle=False)

    model.eval()
    preds, targets = [], []
    with torch.no_grad():
        for Xb, yb in test_loader22:
            Xb = Xb.to(device)
            with autocast(device.type):
                logits = model(Xb)
            preds.extend(logits.argmax(1).cpu().numpy())
            targets.extend(yb.cpu().numpy())

    report = classification_report(targets, preds, target_names=['Class 0', 'Class 1', 'Class 2'], zero_division=0, output_dict=True)
    m_f1 = f1_score(targets, preds, average='macro')
    
    print("\nChromosome 22 Results:")
    print(classification_report(targets, preds, target_names=['Class 0', 'Class 1', 'Class 2'], zero_division=0))
    print(f"Macro F1 Score: {m_f1:.4f}")

    # Save metrics
    perf_path = "models/metrics/transformer_retrained_augmented_performance.json"
    perf_data = {
        "timestamp": pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S"),
        "model": "transformer_retrained_augmented",
        "test_set": "chr22_bed_biallelic",
        "n_training_samples": x_train_aug.shape[0],
        "macro_f1": m_f1,
        "classification_report": report
    }
    
    # Append if exists
    if os.path.exists(perf_path):
        with open(perf_path, "r") as f:
            try:
                history = json.load(f)
                if not isinstance(history, list): history = [history]
            except:
                history = []
    else:
        history = []
        
    history.append(perf_data)
    with open(perf_path, "w") as f:
        json.dump(history, f, indent=2)
    print(f"Metrics saved to {perf_path}")
else:
    print("Error: No trios found in Chromosome 22 for testing.")

# Save
save_path = "models/checkpoints/transformer_retrained_augmented.pkl"
with open(save_path, "wb") as f:
    pickle.dump({"state_dict": model.state_dict(), "best_params": best_params}, f)
print(f"Done. Saved to {save_path}")
