import base64
import io
import json
import time
from typing import Any

import numpy as np
import onnxruntime as ort
from PIL import Image

from app.core.config import settings
from app.core.logging import get_logger

logger = get_logger("eye_onnx_runtime")


def compute_perclos(closed_flags: list[int], window: int) -> list[float]:
    arr = np.asarray(closed_flags, dtype=np.float64)
    if window < 1 or len(arr) < window:
        return []
    vals = np.convolve(arr, np.ones(window, dtype=np.float64) / float(window), mode="valid")
    return [round(float(v), 4) for v in vals]


def softmax_binary(logits: np.ndarray, temperature: float) -> np.ndarray:
    scaled = logits.astype(np.float64) / max(float(temperature), 1e-4)
    shifted = scaled - np.max(scaled, axis=-1, keepdims=True)
    exps = np.exp(shifted)
    return exps / np.sum(exps, axis=-1, keepdims=True)


class EyeStateOnnxRuntime:
    def __init__(self) -> None:
        self.session: ort.InferenceSession | None = None
        self.input_name: str | None = None
        self.input_shape: list[Any] = []
        self.output_shape: list[Any] = []
        self.input_size: int = 64
        self.model_file: str | None = None
        self.architecture: str = "tiny_cnn"
        self.classes: list[str] = ["open", "closed"]
        self.default_temperature: float = 1.51
        self.default_threshold: float = 0.555
        self.metadata: dict[str, Any] = {}
        self.available_checkpoints: list[str] = []

    def load(self) -> None:
        model_dir = settings.model_path
        if not model_dir.exists():
            logger.warning("Model directory not found: %s", model_dir)
            return

        self.available_checkpoints = sorted(
            [p.name for p in model_dir.iterdir() if p.is_file() and p.suffix in {".onnx", ".pt"}]
        )

        meta_file = model_dir / "model_metadata.json"
        if meta_file.exists():
            try:
                self.metadata = json.loads(meta_file.read_text(encoding="utf-8"))
                self._parse_metadata(self.metadata)
            except Exception as exc:
                logger.warning("Failed to parse model_metadata.json: %s", exc)

        onnx_candidates = [model_dir / "eye_state.onnx"] + sorted(model_dir.glob("*.onnx"))
        onnx_path = next((p for p in onnx_candidates if p.exists() and p.stat().st_size > 1024), None)
        if onnx_path is None:
            logger.warning("No valid ONNX model found in %s", model_dir)
            return

        self.session = ort.InferenceSession(str(onnx_path), providers=["CPUExecutionProvider"])
        inp = self.session.get_inputs()[0]
        out = self.session.get_outputs()[0]
        self.input_name = inp.name
        self.input_shape = list(inp.shape)
        self.output_shape = list(out.shape)
        self.model_file = onnx_path.name

        if len(inp.shape) == 4 and isinstance(inp.shape[2], int) and inp.shape[2] > 0:
            self.input_size = int(inp.shape[2])

        logger.info(
            "Loaded %s | arch=%s | input=%s %s | T=%.3f | thr=%.3f",
            self.model_file,
            self.architecture,
            self.input_name,
            self.input_shape,
            self.default_temperature,
            self.default_threshold,
        )

    def _parse_metadata(self, meta: dict[str, Any]) -> None:
        if isinstance(meta.get("architecture"), str):
            self.architecture = meta["architecture"]
        if isinstance(meta.get("classes"), list) and len(meta["classes"]) == 2:
            self.classes = [str(c) for c in meta["classes"]]
        if isinstance(meta.get("temperature"), (int, float)):
            self.default_temperature = float(meta["temperature"])
        if isinstance(meta.get("threshold"), (int, float)):
            self.default_threshold = float(meta["threshold"])
        inp = meta.get("input")
        if isinstance(inp, dict) and isinstance(inp.get("shape"), list) and len(inp["shape"]) == 4:
            if isinstance(inp["shape"][2], int):
                self.input_size = int(inp["shape"][2])

    def _preprocess(self, image_bytes: bytes) -> tuple[np.ndarray, int, int, float, float, str]:
        with Image.open(io.BytesIO(image_bytes)) as im:
            gray = im.convert("L")
            orig_w, orig_h = gray.size
            resized = gray.resize((self.input_size, self.input_size), Image.Resampling.BILINEAR)

        arr_u8 = np.asarray(resized, dtype=np.uint8)
        arr_f = arr_u8.astype(np.float32)
        brightness = float(arr_f.mean())
        contrast = float(arr_f.std())
        tensor = (arr_f / 255.0)[None, None, :, :]

        # Export 64x64 exact model input preview scaled cleanly for UI inspection
        preview = resized.resize((192, 192), Image.Resampling.NEAREST)
        buf = io.BytesIO()
        preview.save(buf, format="PNG")
        b64 = base64.b64encode(buf.getvalue()).decode("ascii")
        preview_url = f"data:image/png;base64,{b64}"

        return np.ascontiguousarray(tensor, dtype=np.float32), orig_w, orig_h, brightness, contrast, preview_url

    def predict_one(
        self,
        image_bytes: bytes,
        filename: str,
        threshold: float | None = None,
        temperature: float | None = None,
    ) -> dict[str, Any]:
        if self.session is None or self.input_name is None:
            raise RuntimeError("ONNX model is not loaded. Verify models/eye_state.onnx exists.")

        thr = self.default_threshold if threshold is None else float(threshold)
        temp = self.default_temperature if temperature is None else float(temperature)

        tensor, orig_w, orig_h, brightness, contrast, preview_url = self._preprocess(image_bytes)

        t0 = time.perf_counter()
        raw_logits = self.session.run(None, {self.input_name: tensor})[0]
        inference_ms = (time.perf_counter() - t0) * 1000.0

        probs = softmax_binary(raw_logits, temp)[0]
        p_open = float(probs[0])
        p_closed = float(probs[1])
        is_closed = bool(p_closed >= thr)
        verdict = "CLOSED" if is_closed else "OPEN"

        return {
            "filename": filename,
            "image_width": orig_w,
            "image_height": orig_h,
            "architecture": self.architecture,
            "verdict": verdict,
            "is_closed": is_closed,
            "prob_closed": round(p_closed, 6),
            "prob_open": round(p_open, 6),
            "logits": [round(float(raw_logits[0, 0]), 4), round(float(raw_logits[0, 1]), 4)],
            "temperature": round(temp, 4),
            "threshold": round(thr, 4),
            "brightness_mean": round(brightness, 2),
            "contrast_std": round(contrast, 2),
            "low_light_warning": bool(brightness < 45.0),
            "inference_ms": round(inference_ms, 3),
            "preprocessed_preview_data_url": preview_url,
        }

    def predict_batch(
        self,
        items: list[tuple[str, bytes]],
        window: int = 5,
        threshold: float | None = None,
        temperature: float | None = None,
    ) -> dict[str, Any]:
        if self.session is None or self.input_name is None:
            raise RuntimeError("ONNX model is not loaded. Verify models/eye_state.onnx exists.")

        thr = self.default_threshold if threshold is None else float(threshold)
        temp = self.default_temperature if temperature is None else float(temperature)

        tensors = []
        meta_rows = []
        for fname, raw_bytes in items:
            tensor, _w, _h, brightness, _contrast, _url = self._preprocess(raw_bytes)
            tensors.append(tensor[0])
            meta_rows.append((fname, brightness))

        batch_tensor = np.ascontiguousarray(np.stack(tensors, axis=0), dtype=np.float32)

        t0 = time.perf_counter()
        raw_logits = self.session.run(None, {self.input_name: batch_tensor})[0]
        total_ms = (time.perf_counter() - t0) * 1000.0

        probs = softmax_binary(raw_logits, temp)
        frames = []
        closed_flags = []
        for idx, ((fname, brightness), p_row) in enumerate(zip(meta_rows, probs), start=1):
            p_closed = float(p_row[1])
            is_closed = bool(p_closed >= thr)
            closed_flags.append(1 if is_closed else 0)
            frames.append(
                {
                    "index": idx,
                    "filename": fname,
                    "verdict": "CLOSED" if is_closed else "OPEN",
                    "is_closed": is_closed,
                    "prob_closed": round(p_closed, 4),
                    "brightness_mean": round(brightness, 2),
                }
            )

        n = len(closed_flags)
        closed_count = int(sum(closed_flags))
        open_count = n - closed_count
        series = compute_perclos(closed_flags, min(window, max(1, n)))

        return {
            "count": n,
            "closed_count": closed_count,
            "open_count": open_count,
            "closed_ratio": round(closed_count / max(1, n), 4),
            "window": window,
            "perclos_series": series,
            "max_perclos": max(series) if series else None,
            "temperature": round(temp, 4),
            "threshold": round(thr, 4),
            "total_inference_ms": round(total_ms, 3),
            "frames": frames,
        }


runtime = EyeStateOnnxRuntime()
