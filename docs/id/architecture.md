# Arsitektur Sistem — DriverDrowsy Lite

## 1. Backend FastAPI (`backend/app/`)
- **Startup (`lifespan`):** Memuat `models/model_metadata.json` dan `models/eye_state.onnx` ke `onnxruntime.InferenceSession` (`CPUExecutionProvider`).
- **Inferensi (`inference/eye_onnx_runtime.py`):** Mengubah gambar ke grayscale `64x64` bilinear `[0, 1]`, menghitung `brightness_mean` & `contrast_std` (`low_light_warning` bila `brightness < 45`), menjalankan ONNX, menerapkan `softmax(logits / temperature)` & `threshold`, serta menghasilkan pratinjau tensor `64x64` PNG Base64.
- **Endpoint:** `GET /health`, `GET /api/v1/model-info`, `POST /api/v1/predict`, `POST /api/v1/predict/batch`, `POST /api/v1/perclos/simulate`, dan `GET /api/v1/analytics/overview`.

## 2. Frontend React (`frontend/src/`)
- Konsol 4 tab (*Eye Inspector*, *PERCLOS Lab*, *Benchmark & Robustness*, *Plots & Evidence*) menggunakan React 18, TypeScript strict, Tailwind CSS, dan Recharts, terhubung ke `http://localhost:8000`.
