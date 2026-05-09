---
title: DNAnRNA
emoji: 🧬
colorFrom: indigo
colorTo: purple
sdk: docker
app_file: api.py
pinned: false
tags:
- genomics
- bioinformatics
- pytorch
- mamba
- transformers
short_description: Deep learning engine for Mendelian inference and genetics.
---

# DNAnRNA: Deep Mendelian Inference Engine

**DNAnRNA** is a state-of-the-art deep learning framework designed to resolve complex genomic inheritance patterns and predict the functional impact of genetic variants. By leveraging spatial DNA architecture and Linkage Disequilibrium (LD) blocks, the system deterministically phases offspring genomes, outperforming traditional probabilistic models in identifying rare de novo mutations.

![Research Poster Preview](poster/poster.png)

## 🌟 Key Features

### 1. In Silico Meiosis Data Pipeline
A novel data augmentation strategy that utilizes vectorized Mendelian transmission probabilities to generate high-fidelity synthetic trio datasets. This resolves the critical "data scarcity" problem in rare disease research without the instability of GANs.

### 2. Mendelian Transformer Architecture
A custom Transformer model optimized for genomic sequences. 
- **Self-Attention:** Captures long-range dependencies between SNPs.
- **Custom Loss Function:** Implements a Mendelian Violation Penalty to ensure biological consistency.
- **Spatial Phasing:** Resolves the "1+1" heterozygous ambiguity through high-dimensional Linkage Disequilibrium (LD) block mapping.

### 3. Explainable AI (XAI)
Integrated Gradients and Attention Saliency maps provide mechanistic interpretability, allowing clinicians to verify that predictions are based on biologically relevant neighboring SNPs rather than spurious correlations.

### 4. Interactive Web Application
A full-stack deployment featuring:
- **FastAPI Backend:** High-performance model serving.
- **Vite + React Frontend:** Real-time genomic simulator and performance dashboard.
- **DNA Visualization:** Interactive helix and attention arc renderings.

---

## 🛠 Tech Stack

- **Deep Learning:** PyTorch, Captum (XAI)
- **Backend:** FastAPI, Uvicorn
- **Frontend:** React, Vite, Tailwind CSS, Framer Motion
- **Data Science:** NumPy, Pandas, Scikit-learn
- **Deployment:** Docker, Hugging Face Spaces

---

## 🚀 Getting Started

### Local Development

1. **Clone the repository:**
   ```bash
   git clone https://github.com/FarisElbaz/DNAnRNA.git
   cd DNAnRNA
   ```

2. **Install Dependencies:**
   ```bash
   pip install -r requirements.txt
   cd webapp && npm install
   ```

3. **Run the Backend:**
   ```bash
   python api.py
   ```

4. **Run the Frontend:**
   ```bash
   cd webapp
   npm run dev
   ```

### Docker Deployment
The project is containerized for easy deployment.
```bash
docker build -t dnanrna-app .
docker run -p 7860:7860 dnanrna-app
```

---

## 📊 Research & Documentation

- **Final Dissertation:** Located in `GradProjectDiagrams/FinalDissertation_FarisElbaz.pdf`
- **Research Poster:** View the standalone A1 poster at `poster/index.html`
- **Data Acquisition:** [Google Colab Notebook](https://colab.research.google.com/drive/1xrjfOJQCL9BYLM2RTc_DoyXHMnbYDiaF?usp=sharing)

---

## 🎓 Credits
- **Student:** Faris Elbaz
- **Supervisor:** Dr. Nada Gaballah & Eng. Mostafa Badr
- **Institution:** Coventry University

---
*Developed as a Final Year Project for the Department of Computing.*
