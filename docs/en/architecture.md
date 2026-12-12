# System Architecture — DriverDrowsy Lite

## 1. FastAPI Backend (`backend/app/`)
- **Startup (`lifespan`):** Loads `models/model_metadata.json` and `models/eye_state.onnx` into `onnxruntime.InferenceSession` (`CPUExecutionProvider`).
- **Inference (`inference/eye_onnx_runtime.py`):** Converts image to `64x64` bilinear grayscale `[0, 1]`, computes `brightness_mean` & `contrast_std` (`low_light_warning` when `brightness < 45`), runs ONNX, applies `softmax(logits / temperature)` & `threshold`, and encodes a `64x64` Base64 PNG preview.
- **Endpoints:** `GET /health`, `GET /api/v1/model-info`, `POST /api/v1/predict`, `POST /api/v1/predict/batch`, `POST /api/v1/perclos/simulate`, and `GET /api/v1/analytics/overview`.

## 2. React Frontend (`frontend/src/`)
- Four-tab console (*Eye Inspector*, *PERCLOS Lab*, *Benchmark & Robustness*, *Plots & Evidence*) built with React 18, TypeScript strict, Tailwind CSS, and Recharts, calling `http://localhost:8000`.
