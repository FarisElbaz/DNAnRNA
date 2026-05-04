# Full-stack Docker image for DNAnRNA
FROM python:3.10-slim
WORKDIR /app

# Install git and git-lfs so LFS model files are pulled at build time
RUN apt-get update && apt-get install -y --no-install-recommends \
    git \
    git-lfs \
    curl \
    && rm -rf /var/lib/apt/lists/* \
    && git lfs install

# Install Python requirements first (cached layer)
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy everything (model .pkl files are LFS pointers resolved by git-lfs above)
COPY . .

# Expose Hugging Face Spaces port
EXPOSE 7860

# Run the FastAPI server
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "7860"]
