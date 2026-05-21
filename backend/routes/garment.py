from fastapi import APIRouter, UploadFile, File, HTTPException
from fastapi.responses import Response
import io

from services.background_removal import remove_background
from services.clip_classifier import classify_garment

router = APIRouter()


@router.post("/extract-garment")
async def extract_garment(file: UploadFile = File(...)):
    """
    Accept a clothing image, remove background using rembg,
    and return a transparent-background PNG.
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    contents = await file.read()
    if len(contents) > 20 * 1024 * 1024:  # 20MB limit
        raise HTTPException(status_code=413, detail="Image too large (max 20MB)")

    try:
        result_bytes = await remove_background(contents)
        return Response(
            content=result_bytes,
            media_type="image/png",
            headers={"Content-Disposition": "inline; filename=extracted.png"},
        )
    except ValueError as e:
        # Person / skin detected in image
        raise HTTPException(status_code=422, detail=str(e))
    except RuntimeError as e:
        # rembg unavailable (numpy conflict)
        raise HTTPException(status_code=503, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Background removal failed: {str(e)}")


@router.post("/classify-garment")
async def classify_garment_endpoint(file: UploadFile = File(...)):
    """
    Classify the garment type and dominant color using CLIP via HF API.
    Returns: { garment_type: str, dominant_color: str }
    """
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    contents = await file.read()

    try:
        result = await classify_garment(contents)
        return result
    except Exception as e:
        # Non-critical — return sensible defaults
        return {"garment_type": "clothing", "dominant_color": "#888888"}
