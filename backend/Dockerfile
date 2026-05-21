# ── WearIt FastAPI Backend ────────────────────────────────────
# Python 3.11 slim + rembg (ONNX CPU)

FROM python:3.11-slim

# Install system deps for rembg/Pillow
RUN apt-get update && apt-get install -y \
    libgl1-mesa-glx \
    libglib2.0-0 \
    libsm6 \
    libxext6 \
    libxrender-dev \
    wget \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy and install Python deps
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Pre-download rembg model so first request is instant
RUN python -c "from rembg import remove; from PIL import Image; import io; remove(Image.new('RGB', (10,10)))"

# Copy application code
COPY . .

# Expose port
EXPOSE 8000

# Start server
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--workers", "2"]
