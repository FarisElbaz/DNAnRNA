import random

import numpy as np
import torch
from torch.utils.data import Dataset


class MendelianDataset(Dataset):
    def __init__(self, X, y, window_size=1024, stride=1024):
        self.X = X
        self.y = y
        self.window_size = window_size
        self.stride = stride
        self.num_families = X.shape[0]
        # Infer SNP count from targets so this dataset works for full and demo slices.
        self.num_snps = y.shape[1]

        self.windows_per_family = (self.num_snps - self.window_size) // self.stride + 1
        self.total_samples = self.num_families * self.windows_per_family

    def __len__(self):
        return self.total_samples

    def __getitem__(self, idx):
        family_idx = idx // self.windows_per_family
        window_idx = idx % self.windows_per_family

        start_snp = window_idx * self.stride
        end_snp = start_snp + self.window_size

        father_window = self.X[family_idx, start_snp:end_snp]
        mother_start = start_snp + self.num_snps
        mother_end = end_snp + self.num_snps
        mother_window = self.X[family_idx, mother_start:mother_end]

        if random.random() > 0.5:
            x_window = np.vstack((father_window, mother_window))
        else:
            x_window = np.vstack((mother_window, father_window))

        x_tensor = torch.tensor(x_window, dtype=torch.float32)

        center_snp = start_snp + (self.window_size // 2)
        y_target = self.y[family_idx, center_snp]
        y_tensor = torch.tensor(y_target, dtype=torch.long)

        return x_tensor, y_tensor
