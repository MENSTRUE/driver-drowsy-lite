from fastapi import APIRouter, File, Form, HTTPException, UploadFile
from PIL import UnidentifiedImageError

from app.inference.eye_onnx_runtime import compute_perclos, runtime
from app.schemas.eye_state import (
    BatchPredictResponse,
    ModelInfoResponse,
    PerclosRequest,
    PerclosResponse,
    PredictResponse,
)
from app.services.eye_service import eye_service

router = APIRouter(prefix="/api/v1", tags=["eye-state"])


@router.get("/model-info", response_model=ModelInfoResponse)
def get_model_info() -> dict:
    return eye_service.get_model_info()


@router.post("/predict", response_model=PredictResponse)
async def predict_eye_state(
    file: UploadFile = File(...),
    threshold: float | None = Form(None),
    temperature: float | None = Form(None),
) -> dict:
    if threshold is not None and not (0.01 <= threshold <= 0.99):
        raise HTTPException(status_code=422, detail="threshold must be between 0.01 and 0.99.")
    if temperature is not None and not (0.1 <= temperature <= 10.0):
        raise HTTPException(status_code=422, detail="temperature must be between 0.1 and 10.0.")

    raw_bytes = await file.read()
    if not raw_bytes:
        raise HTTPException(status_code=422, detail="Uploaded file is empty.")

    try:
        return runtime.predict_one(
            image_bytes=raw_bytes,
            filename=file.filename or "eye_crop.png",
            threshold=threshold,
            temperature=temperature,
        )
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=422, detail="Uploaded file is not a valid image.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.post("/predict/batch", response_model=BatchPredictResponse)
async def predict_eye_sequence(
    files: list[UploadFile] = File(...),
    window: int = Form(5),
    threshold: float | None = Form(None),
    temperature: float | None = Form(None),
) -> dict:
    if not files or len(files) > 60:
        raise HTTPException(status_code=422, detail="Upload between 1 and 60 eye crop images.")
    if not (1 <= window <= 60):
        raise HTTPException(status_code=422, detail="window must be between 1 and 60.")
    if threshold is not None and not (0.01 <= threshold <= 0.99):
        raise HTTPException(status_code=422, detail="threshold must be between 0.01 and 0.99.")
    if temperature is not None and not (0.1 <= temperature <= 10.0):
        raise HTTPException(status_code=422, detail="temperature must be between 0.1 and 10.0.")

    items: list[tuple[str, bytes]] = []
    for f in files:
        raw = await f.read()
        if not raw:
            raise HTTPException(status_code=422, detail=f"File {f.filename} is empty.")
        items.append((f.filename or "frame.png", raw))

    try:
        return runtime.predict_batch(
            items=items,
            window=window,
            threshold=threshold,
            temperature=temperature,
        )
    except UnidentifiedImageError as exc:
        raise HTTPException(status_code=422, detail="One or more uploaded files are not valid images.") from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc


@router.post("/perclos/simulate", response_model=PerclosResponse)
def simulate_perclos(payload: PerclosRequest) -> dict:
    if any(f not in (0, 1) for f in payload.closed_flags):
        raise HTTPException(status_code=422, detail="closed_flags must contain only 0 (open) or 1 (closed).")

    series = compute_perclos(payload.closed_flags, payload.window)
    closed_ratio = sum(payload.closed_flags) / len(payload.closed_flags)
    return {
        "window": payload.window,
        "n_frames": len(payload.closed_flags),
        "closed_ratio": round(closed_ratio, 4),
        "perclos_series": series,
        "max_perclos": max(series) if series else None,
        "note": "Unvalidated research utility. MRL Eyes 2018_01 contains still images without drowsiness labels.",
    }


@router.get("/analytics/overview")
def get_analytics_overview() -> dict:
    return eye_service.get_analytics_overview()
