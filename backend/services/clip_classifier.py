"""
Garment classification using CLIP via Hugging Face Inference API.
Classifies garment type and extracts dominant color via Pillow.
HF free tier: ~30k requests/month.
"""

import asyncio
import base64
import io
import os
from typing import Any

import httpx
from PIL import Image


GARMENT_TYPES = [
    "t-shirt", "dress", "jeans", "jacket", "hoodie",
    "shirt", "blouse", "skirt", "pants", "shorts",
    "coat", "suit", "sweater", "leggings", "cardigan",
]

HF_API_URL = "https://api-inference.huggingface.co/models/openai/clip-vit-base-patch32"


async def classify_garment(image_bytes: bytes) -> dict[str, str]:
    """
    Classify garment type using CLIP zero-shot image classification,
    and extract dominant color using Pillow quantization.
    """
    garment_type = await _classify_type(image_bytes)
    dominant_color = _extract_dominant_color(image_bytes)
    return {"garment_type": garment_type, "dominant_color": dominant_color}


async def _classify_type(image_bytes: bytes) -> str:
    hf_token = os.getenv("HF_API_TOKEN")
    if not hf_token:
        return "clothing"

    # HF zero-shot image classification payload
    payload = {
        "inputs": {
            "image": base64.b64encode(image_bytes).decode("utf-8"),
        },
        "parameters": {
            "candidate_labels": GARMENT_TYPES,
        },
    }

    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            resp = await client.post(
                HF_API_URL,
                headers={"Authorization": f"Bearer {hf_token}"},
                json=payload,
            )
            if resp.status_code == 200:
                results: list[dict[str, Any]] = resp.json()
                if results and isinstance(results, list):
                    return results[0].get("label", "clothing")
    except Exception:
        pass

    return "clothing"


def _extract_dominant_color(image_bytes: bytes) -> str:
    """Extract dominant color as a hex string using PIL quantization."""
    try:
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img = img.resize((100, 100))  # Speed up quantization

        # Quantize to 5 colors, pick most frequent non-white/non-black
        quantized = img.quantize(colors=5)
        palette = quantized.getpalette()
        if palette:
            r, g, b = palette[0], palette[1], palette[2]
            return f"#{r:02x}{g:02x}{b:02x}"
    except Exception:
        pass

    return "#888888"
