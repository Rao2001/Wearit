"""
AI Try-On Engine — OOTDiffusion via HuggingFace Inference API.

Replaces the old Pillow composite approach with real AI try-on.
Model: levihsu/OOTDiffusion (free HuggingFace Inference API)

Retry logic handles model cold-start 503s (model loading).
"""

import asyncio
import base64
import io
import os
import time

import requests

HF_API_TOKEN = os.getenv("HF_API_TOKEN", "")
OOTD_API_URL = "https://api-inference.huggingface.co/models/levihsu/OOTDiffusion"

# Retry settings for model cold-start
MAX_RETRIES = 4
RETRY_DELAY_S = 8   # seconds between retries on 503


async def run_ootd_tryon(
    person_img_bytes: bytes,
    garment_img_bytes: bytes,
    category: str = "upperbody",
) -> bytes:
    """
    Call HuggingFace OOTDiffusion to generate a photorealistic try-on result.

    Args:
        person_img_bytes: JPEG/PNG bytes of the person's photo.
        garment_img_bytes: PNG bytes of the extracted garment (transparent bg).
        category: 'upperbody' | 'lowerbody' | 'dress'

    Returns:
        Raw image bytes (JPEG) of the AI-generated result.

    Raises:
        RuntimeError: If API token is missing or all retries fail.
        ValueError: If HF API returns an unexpected error.
    """
    if not HF_API_TOKEN:
        raise RuntimeError(
            "HF_API_TOKEN is not set. "
            "Get a free token at https://huggingface.co/settings/tokens "
            "and add it to backend/.env"
        )

    loop = asyncio.get_event_loop()
    return await loop.run_in_executor(
        None,
        _call_ootd_sync,
        person_img_bytes,
        garment_img_bytes,
        category,
    )


def _call_ootd_sync(
    person_img_bytes: bytes,
    garment_img_bytes: bytes,
    category: str,
) -> bytes:
    """Synchronous HF API call with retry — runs in thread pool."""
    headers = {
        "Authorization": f"Bearer {HF_API_TOKEN}",
        "Content-Type": "application/json",
    }

    person_b64  = base64.b64encode(person_img_bytes).decode()
    garment_b64 = base64.b64encode(garment_img_bytes).decode()

    payload = {
        "inputs": {
            "person_image":  person_b64,
            "garment_image": garment_b64,
            "category":      category,
        }
    }

    last_error: Exception | None = None

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            resp = requests.post(
                OOTD_API_URL,
                headers=headers,
                json=payload,
                timeout=120,
            )

            # 503 = model is still loading on HF side → wait and retry
            if resp.status_code == 503:
                estimated = resp.json().get("estimated_time", RETRY_DELAY_S)
                wait = min(float(estimated), 30)
                print(
                    f"[WearIt] OOTDiffusion model loading "
                    f"(attempt {attempt}/{MAX_RETRIES}), "
                    f"retrying in {wait:.0f}s…"
                )
                time.sleep(wait)
                continue

            if resp.status_code == 401:
                raise RuntimeError(
                    "Invalid HuggingFace API token. "
                    "Check HF_API_TOKEN in your backend/.env"
                )

            if resp.status_code != 200:
                detail = _safe_json_error(resp)
                raise ValueError(
                    f"OOTDiffusion API error {resp.status_code}: {detail}"
                )

            # Success — HF returns raw image bytes
            content_type = resp.headers.get("content-type", "")
            if "image" in content_type or len(resp.content) > 1000:
                return resp.content

            # Sometimes HF wraps result in JSON with base64
            try:
                data = resp.json()
                if isinstance(data, list) and data:
                    img_b64 = data[0].get("generated_image") or data[0].get("image")
                    if img_b64:
                        return base64.b64decode(img_b64)
                if isinstance(data, dict):
                    img_b64 = data.get("generated_image") or data.get("image")
                    if img_b64:
                        return base64.b64decode(img_b64)
            except Exception:
                pass

            # If we get here, just return raw content anyway
            return resp.content

        except requests.Timeout:
            last_error = RuntimeError(
                "OOTDiffusion timed out (>120s). "
                "The model may be under heavy load — please try again."
            )
            print(f"[WearIt] OOTDiffusion timeout on attempt {attempt}")
            time.sleep(RETRY_DELAY_S)
            continue

        except (RuntimeError, ValueError):
            raise  # propagate auth / API errors immediately

        except Exception as e:
            last_error = RuntimeError(f"OOTDiffusion request failed: {e}")
            print(f"[WearIt] OOTDiffusion error attempt {attempt}: {e}")
            time.sleep(RETRY_DELAY_S)
            continue

    raise last_error or RuntimeError("OOTDiffusion: all retries exhausted")


def _safe_json_error(resp: requests.Response) -> str:
    """Extract a human-readable error string from an API error response."""
    try:
        data = resp.json()
        return data.get("error", str(data))[:200]
    except Exception:
        return resp.text[:200]
