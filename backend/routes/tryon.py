from fastapi import APIRouter, UploadFile, File, Form, HTTPException
from fastapi.responses import Response
import os

from services.tryon_engine import run_ootd_tryon

router = APIRouter()


@router.post("/try-on")
async def ai_tryon(
    garment: UploadFile = File(..., description="Extracted garment PNG (transparent background)"),
    person_photo: UploadFile = File(..., description="User's photo (JPEG/PNG)"),
    category: str = Form("upperbody", description="upperbody | lowerbody | dress"),
    session_id: str = Form(None, description="Optional Supabase session ID to track status"),
):
    """
    AI-powered virtual try-on using OOTDiffusion (HuggingFace Inference API).

    Accepts:
      - garment: extracted garment PNG (background removed)
      - person_photo: user's own photo
      - category: garment category (default: upperbody)
      - session_id: optional, for status tracking

    Returns:
      Photorealistic JPEG image of the person wearing the garment.
    """
    # Validate inputs
    if not garment.content_type or not garment.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="garment must be an image file")
    if not person_photo.content_type or not person_photo.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="person_photo must be an image file")
    if category not in ("upperbody", "lowerbody", "dress"):
        raise HTTPException(status_code=400, detail="category must be one of: upperbody, lowerbody, dress")

    garment_bytes = await garment.read()
    person_bytes  = await person_photo.read()

    if len(garment_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Garment image too large (max 20MB)")
    if len(person_bytes) > 20 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Person photo too large (max 20MB)")

    try:
        result_bytes = await run_ootd_tryon(person_bytes, garment_bytes, category)
        return Response(
            content=result_bytes,
            media_type="image/jpeg",
            headers={"Content-Disposition": "inline; filename=tryon_result.jpg"},
        )
    except RuntimeError as e:
        # Config / token / timeout errors
        raise HTTPException(status_code=503, detail=str(e))
    except ValueError as e:
        # API-level errors
        raise HTTPException(status_code=502, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Try-on failed: {str(e)}")
