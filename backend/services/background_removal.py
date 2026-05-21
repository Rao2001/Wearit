"""
Background removal service — rembg (U2Net ONNX) with skin/face verification.

Pipeline:
  1. rembg removes background → transparent RGBA PNG
  2. Skin-tone heuristic checks if a *person* was uploaded instead of a garment
  3. Raises ValueError if a person is detected so the route returns HTTP 422
  4. MD5 in-memory cache for repeat uploads

Fix for NumPy 2.x / onnxruntime conflict:
  pip install "numpy<2" --force-reinstall
"""

import asyncio
import hashlib
import io

from PIL import Image

# ── rembg import (graceful fallback) ─────────────────────────
try:
    from rembg import remove as _rembg_remove
    REMBG_AVAILABLE = True
    print("[WearIt] ✅ rembg loaded — background removal active")
except Exception as _e:
    REMBG_AVAILABLE = False
    print(f"[WearIt] ⚠️  rembg unavailable: {_e}")
    print("[WearIt]    Fix: pip install 'numpy<2' --force-reinstall  then restart")

# ── Cache ─────────────────────────────────────────────────────
_cache: dict[str, bytes] = {}
_MAX_CACHE = 50


# ─────────────────────────────────────────────────────────────
#  Public API
# ─────────────────────────────────────────────────────────────

async def remove_background(image_bytes: bytes) -> bytes:
    """
    Remove background and return transparent PNG.
    Raises ValueError if a person (skin/face) is detected in the result.
    Raises RuntimeError if rembg is unavailable.
    """
    if not REMBG_AVAILABLE:
        raise RuntimeError(
            "Background removal is unavailable — rembg/onnxruntime failed to load. "
            "Run: pip install 'numpy<2' --force-reinstall  then restart the server."
        )

    cache_key = hashlib.md5(image_bytes).hexdigest()
    if cache_key in _cache:
        return _cache[cache_key]

    loop = asyncio.get_event_loop()
    result_bytes = await loop.run_in_executor(None, _process_sync, image_bytes)

    # LRU eviction
    if len(_cache) >= _MAX_CACHE:
        _cache.pop(next(iter(_cache)))
    _cache[cache_key] = result_bytes
    return result_bytes


# ─────────────────────────────────────────────────────────────
#  Sync helpers (run in thread pool)
# ─────────────────────────────────────────────────────────────

def _process_sync(image_bytes: bytes) -> bytes:
    """Full pipeline: bg removal → skin check → PNG bytes."""
    # Step 1 — Remove background
    input_img = Image.open(io.BytesIO(image_bytes)).convert("RGBA")
    output_img: Image.Image = _rembg_remove(input_img)          # type: ignore[arg-type]

    # Step 2 — Verify no person present
    _verify_no_person(output_img)

    # Step 3 — Trim transparent borders (cleaner overlay)
    output_img = _trim_transparency(output_img)

    # Step 4 — Encode
    buf = io.BytesIO()
    output_img.save(buf, format="PNG", optimize=True)
    return buf.getvalue()


def _verify_no_person(img: Image.Image) -> None:
    """
    Heuristic skin-tone detector.
    Examines the top 40 % of the image (where a face would be).
    If > 8 % of opaque pixels in that zone are skin-toned → person detected.
    Raises ValueError so the route returns HTTP 422.
    """
    w, h = img.size
    face_zone_h = int(h * 0.40)

    # Crop to potential face zone
    face_crop = img.crop((0, 0, w, face_zone_h)).convert("RGBA")
    pixels = list(face_crop.getdata())

    opaque = [p for p in pixels if p[3] > 40]          # alpha > 40 = not transparent
    if not opaque:
        return  # fully transparent in face zone → no person

    skin = [p for p in opaque if _is_skin(p[0], p[1], p[2])]
    ratio = len(skin) / len(opaque)

    if ratio > 0.08:                                    # > 8 % skin-toned opaque pixels
        raise ValueError(
            f"Person detected in the uploaded image (skin ratio {ratio:.1%}). "
            "Please upload a photo of the clothing item only — "
            "no mannequins, models, or selfies."
        )


def _is_skin(r: int, g: int, b: int) -> bool:
    """
    Broad skin-tone check across common ethnicities using RGB ranges
    derived from published skin-detection literature.
    """
    if r < 60 or g < 40 or b < 20:          # too dark to be skin
        return False
    if r < g or r < b:                       # red channel must dominate
        return False

    # YCbCr skin range (widely used in CV)
    y  =  0.299 * r + 0.587 * g + 0.114 * b
    cb = -0.169 * r - 0.331 * g + 0.500 * b + 128
    cr =  0.500 * r - 0.419 * g - 0.081 * b + 128

    return (80 <= y <= 240) and (77 <= cb <= 127) and (133 <= cr <= 173)


def _trim_transparency(img: Image.Image) -> Image.Image:
    """Crop away fully-transparent border to reduce PNG file size."""
    try:
        bbox = img.split()[-1].getbbox()   # alpha channel bounding box
        if bbox:
            return img.crop(bbox)
    except Exception:
        pass
    return img
