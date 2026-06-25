from fastapi import APIRouter, UploadFile, File, HTTPException
from agents.counterfeit_detector import check_currency

router = APIRouter(prefix="/api/currency", tags=["Currency Detection"])


@router.post("/check")
async def check_note(file: UploadFile = File(...)):
    """Upload a currency note image. Returns GENUINE / FAKE / UNCERTAIN verdict."""
    if not file.content_type or not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image (JPEG, PNG, WebP)")

    contents = await file.read()
    media_type = file.content_type or "image/jpeg"
    result = check_currency(image_bytes=contents, media_type=media_type)
    return result
