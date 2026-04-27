# Stage 1: Build the Vite frontend
FROM node:20-slim AS build-stage
WORKDIR /app/webapp
# Copy package files and install dependencies separately to leverage cache
COPY webapp/package*.json ./
RUN npm install
# Copy the rest of the webapp and build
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

# Copy the application code and models (context is the root directory)
# .dockerignore will handle excluding Dataset/ and node_modules/
COPY . .

# Copy the built frontend from the build stage to the correct location for api.py
COPY --from=build-stage /app/webapp/dist /app/webapp/dist

# Expose Hugging Face Spaces port
EXPOSE 7860

# Run the FastAPI server
CMD ["uvicorn", "api:app", "--host", "0.0.0.0", "--port", "7860"]
