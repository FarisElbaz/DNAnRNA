import torch
import torch.nn as nn


class MendelianLoss(nn.Module):
    def __init__(self, ce_weights, violation_penalty=5.0):
        super().__init__()
        self.ce = nn.CrossEntropyLoss(weight=ce_weights)
        self.penalty = violation_penalty

    def forward(self, logits, targets, inputs, window_size=1024):
        # 1. Base classification loss (checks all SNPs)
        base_loss = self.ce(logits, targets)

        # 2. Get parental genotypes for the WHOLE sequence
        # inputs shape: (Batch, 2, Length)
        parent_1 = inputs[:, 0, :]  # (Batch, Length)
        parent_2 = inputs[:, 1, :]  # (Batch, Length)

        # 3. Check for Mendelian violations across all SNPs
        # Shapes are now (Batch, Length) & (Batch, Length), which matches perfectly
        
        # Violation 1: Parents (1,1) [Hetero x Hetero] cannot have (None)
        # Actually (1,1) can have anything, but (2,2) cannot have 0.
        # Let's use the standard Mendelian logic for all SNPs:
        
        # (2,2) [HomoMut x HomoMut] -> Child MUST be 2. If 0 or 1, it's a violation.
        v_22_bad = ((parent_1 == 2) & (parent_2 == 2)) & (targets != 2)
        
        # (0,0) [HomoRef x HomoRef] -> Child MUST be 0. If 1 or 2, it's a violation.
        v_00_bad = ((parent_1 == 0) & (parent_2 == 0)) & (targets != 0)
        
        # (0,2) or (2,0) [HomoRef x HomoMut] -> Child MUST be 1. If 0 or 2, it's a violation.
        v_02_bad = (((parent_1 == 0) & (parent_2 == 2)) | ((parent_1 == 2) & (parent_2 == 0))) & (targets != 1)

        # Combine violations
        violations = v_22_bad | v_00_bad | v_02_bad
        
        penalty = violations.float().mean() * self.penalty_weight
        
        return base_loss + penalty

