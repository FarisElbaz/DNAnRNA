# Deep-Dive Analysis: Model1 Genomic Prediction Pipeline

This document provides a comprehensive technical explanation of the `Model1.ipynb` notebook, detailing the architectural choices, data engineering strategies, and biological logic implemented in the Mendelian mutation prediction pipeline.

---

## 1. Project Objective
The primary goal of this pipeline is to predict the **genotype of a child** (Class 0: Reference, Class 1: Heterozygous, Class 2: Homozygous Mutated) based on the genotypes of their biological **Father and Mother**. This is a **supervised classification task** designed to model Mendelian inheritance and detect potential de novo mutations or complex inheritance patterns.

---

## 2. Data Engineering Pipeline

### 2.1 Trio Recovery Logic
The pipeline starts with raw genomic data in PLINK format (`.bed`, `.fam`).
- **The Challenge**: A standard genotype file contains thousands of individuals, but they are not inherently grouped into families.
- **The Solution**: The code cross-references the **1000 Genomes Project (1kGP)** pedigree info with the local `.fam` file.
- **Process**: 
    1. Load pedigree file (`sampleID`, `fatherID`, `motherID`).
    2. Create a fast lookup map (`id_to_idx`).
    3. Iterate through pedigree rows: if the child and both parents are present in the dataset, they are added to the **Trio list**.
    4. Result: **542 complete trios** successfully recovered.

### 2.2 Feature Selection (Dimensionality Reduction)
Genomic data consists of millions of SNPs (Single Nucleotide Polymorphisms), many of which are non-informative (identical across all samples).
- **Technique**: "Lean" scanning.
- **Logic**: The code processes the 3.36M features in batches of 100,000. It calculates the **variance** of each SNP. 
- **Filter**: Any SNP with variance < 0.001 is discarded.
- **Outcome**: The feature set is reduced from **3.36M down to ~1.59M**, significantly reducing the memory footprint and improving training speed.

---

## 3. Modeling Architectures

The notebook documents an evolutionary path through different neural architectures:

### 3.1 DNAConvolutionalPredictor (1D-CNN)
- **Concept**: Uses convolutional kernels to scan the genome.
- **Purpose**: Capturing local patterns (Linkage Disequilibrium).
- **Limitation**: Primarily looks at single tracks; early versions used regression-style losses which were less effective for discrete inheritance classes.

### 3.2 MendelianCNN (Multi-Channel CNN)
- **Improvement**: Treats Father and Mother as two separate "channels" (like Red and Blue in an image).
- **Core Logic**: kernels (size=3) see the target SNP and its immediate neighbors simultaneously for both parents, allowing the model to look for biological correlations.

### 3.3 MendelianUNet (1D U-Net)
- **Strategy**: Uses an "Encoder-Decoder" structure with **Skip Connections**.
- **Reasoning**: U-Nets are famous in medical imaging for preserving fine-grained detail (local SNPs) while also understanding broad context (genomic regions).

### 3.4 MendelianTransformer (The Current SOTA)
- **The Choice**: This is the most successful model in the pipeline.
- **Self-Attention**: Instead of a fixed window, the model uses attention heads to dynamicall decide which SNPs in a 1,024-SNP window are relevant to the child's prediction.
- **Positional Encoding**: Injects "DNA coordinates" into the tokens so the model understands the relative physical distance between mutations.

---

## 4. The "Biological" Secret Sauce

### 4.1 MendelianViolationLoss
Standard CE (Cross-Entropy) loss doesn't know about biology. This custom loss adds a **Penalty** for "Impossible Predictions":
- **Constraint A**: If Father=0 and Mother=0, Child must be 0. If the model predicts 1 or 2, it receives a heavy penalty.
- **Constraint B**: If Father=2 and Mother=2, Child must be 2. If the model predicts 0 or 1, it receives a heavy penalty.
- **Impact**: This forces the neural network to learn the **Laws of Segregation**.

### 4.2 Weighted Class Handling
Genetic data is extremely imbalanced (Reference alleles outnumber mutations 1000:1).
- **Weighted MSE/CE**: Mutations (Class 1 and 2) are weighted **15x to 50x higher** than Class 0. This prevents the model from achieving "fake" high accuracy by simply guessing 0 for everything.

---

## 5. Intelligence & Optimization

### 5.1 Optuna Hyperparameter Tuning
Instead of guessing, the pipeline uses Bayesian Optimization to find:
- `d_model`: Optimal width of the Transformer.
- `nhead`: Number of attention heads.
- `class_weights`: The perfect balance to maximize the **Macro F1-Score**.
- Result: Found a configuration that achieved a **0.83 Macro F1**, balancing precision and recall across all genotypes.

### 5.2 Hardware Acceleration (RTX 4070 Super)
The code is heavily optimized for modern GPUs:
- **AMP (Automatic Mixed Precision)**: `autocast('cuda')` allows the model to use 16-bit math for speed and 32-bit math for accuracy where needed.
- **Memory Safety**: Uses `pin_memory=True` and `DataLoader` with `num_workers` to keep the GPU saturated without crashing the CPU RAM.

---

## 6. How to Read the Results Table
At the end of the notebook, the comparison table ranks models:
1. **Transformer (Optuna)**: Highest generalizable performance (~0.83 F1). Recommended for whole-genome applications.
2. **XGBoost (Windowed)**: Achieves near 100% accuracy on **Training** markers, but drops significantly on **Unseen Families** (Overfitting).
3. **CNN/UNet**: Good baselines (~0.80 F1) but lack the sophisticated long-range reasoning of the Transformer.

---
**Documented by Antigravity AI**
