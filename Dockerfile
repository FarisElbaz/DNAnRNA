# Stage 1: Build the Vite frontend
# Using full node image to ensure all build tools are available
FROM node:20 AS build-stage
WORKDIR /webapp

# Install dependencies
COPY webapp/package*.json ./
RUN npm install

# Copy source and build
COPY webapp/ ./
RUN npm run build

# Stage 2: Runtime (Python)
FROM python:3.10-slim
WORKDIR /app

# Install runtime dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python requirements
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy the application code (excluding files in .dockerignore)
COPY . .

# Copy the built frontend from the build stage to the location api.py expects
RUN mkdir -p webapp/dist
COPY --from=build-stage /webapp/dist ./webapp/dist

# Expose Hugging Face Spaces port
EXPOSE 7860

# Run the FastAPI server
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "7860"]
