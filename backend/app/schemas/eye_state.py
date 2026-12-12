from typing import Any
from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    status: str
    onnx_loaded: bool
    model_file: str | None
    architecture: str
    input_size: int
    classes: list[str]
    default_temperature: float
    default_threshold: float
    available_checkpoints: list[str]


class ModelInfoResponse(BaseModel):
    onnx_loaded: bool
    model_file: str | None
    architecture: str
    input_name: str | None
    input_shape: list[Any]
    output_shape: list[Any]
    classes: list[str]
    default_temperature: float
    default_threshold: float
    available_checkpoints: list[str]
    metadata: dict[str, Any]


class PredictResponse(BaseModel):
    filename: str
    image_width: int
    image_height: int
    architecture: str
    verdict: str
    is_closed: bool
    prob_closed: float
    prob_open: float
    logits: list[float]
    temperature: float
    threshold: float
    brightness_mean: float
    contrast_std: float
    low_light_warning: bool
    inference_ms: float
    preprocessed_preview_data_url: str


class BatchFrameItem(BaseModel):
    index: int
    filename: str
    verdict: str
    is_closed: bool
    prob_closed: float
    brightness_mean: float


class BatchPredictResponse(BaseModel):
    count: int
    closed_count: int
    open_count: int
    closed_ratio: float
    window: int
    perclos_series: list[float]
    max_perclos: float | None
    temperature: float
    threshold: float
    total_inference_ms: float
    frames: list[BatchFrameItem]


class PerclosRequest(BaseModel):
    closed_flags: list[int] = Field(..., min_length=1, max_length=500)
    window: int = Field(default=5, ge=1, le=120)


class PerclosResponse(BaseModel):
    window: int
    n_frames: int
    closed_ratio: float
    perclos_series: list[float]
    max_perclos: float | None
    note: str
