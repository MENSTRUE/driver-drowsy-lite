from fastapi import APIRouter

from app.schemas.eye_state import HealthResponse
from app.services.eye_service import eye_service

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse)
def health_check() -> dict:
    return eye_service.get_health()
