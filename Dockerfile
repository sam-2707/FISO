# FISO Enterprise Docker Image
FROM python:3.11-slim

# Set working directory
WORKDIR /app

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Copy requirements first for better caching
<<<<<<< HEAD
COPY requirements-minimal.txt .
RUN pip install --no-cache-dir -r requirements-minimal.txt
=======
COPY requirements-enterprise.txt .
RUN pip install --no-cache-dir -r requirements-enterprise.txt
>>>>>>> dc0a2b070ef65222c46f27ca4c5946e355643d78

# Copy application code
COPY . .

# Create necessary directories
RUN mkdir -p logs data

# Expose port
EXPOSE 8000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:8000/api/health || exit 1

# Start command
CMD ["uvicorn", "api.enterprise_server:app", "--host", "0.0.0.0", "--port", "8000"]
