# Simplified Dockerfile for pre-built frontend deployment
FROM python:3.10-slim
WORKDIR /app

# Install runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the application code, models, and the pre-built webapp/dist folder
# .dockerignore now allows webapp/dist but still excludes node_modules and Dataset/
COPY . .

# Expose Hugging Face Spaces port
EXPOSE 7860

# Run the FastAPI server
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "7860"]
