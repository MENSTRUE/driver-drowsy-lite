# Backend — DriverDrowsy Lite API (Day 58)

Layanan inferensi **FastAPI** berbasis **ONNX Runtime** (`eye_state.onnx`) untuk klasifikasi status mata (`open` vs `closed`) dan utilitas PERCLOS.

## Arsitektur Modul (`backend/app/`)
- `main.py`: Inisialisasi FastAPI, *lifespan* pemuatan `eye_state.onnx` + `model_metadata.json`, CORS (`localhost:5173–5177`), dan *mount* `/static/plots` serta `/static/examples`.
- `core/config.py` & `core/logging.py`: Konfigurasi `pydantic-settings` dan logger.
- `inference/eye_onnx_runtime.py`: Preprocessing `L -> 64x64 BILINEAR -> /255.0`, inferensi ONNX CPU, *temperature-scaled softmax*, evaluasi `threshold`, diagnostik `brightness_mean`/`contrast_std` (`low_light_warning < 45`), pratinjau tensor `64x64` Base64, dan fungsi `compute_perclos`.
- `schemas/eye_state.py` & `services/eye_service.py`: Skema Pydantic dan pembacaan laporan/aset.
- `api/routes/health.py` & `api/routes/eye_state.py`: Definisi endpoint REST.

## Endpoint API
| Method | Endpoint | Fungsi |
|---|---|---|
| `GET` | `/health` | Status ONNX, arsitektur, ukuran input `64`, kelas, `temperature`, `threshold`, checkpoint. |
| `GET` | `/api/v1/model-info` | Metadata lengkap, bentuk tensor input/output, dan daftar checkpoint. |
| `POST` | `/api/v1/predict` | Prediksi 1 potongan mata (`file`, opsional `threshold`, `temperature`). |
| `POST` | `/api/v1/predict/batch` | Prediksi batch hingga `60` potongan mata + deret PERCLOS (`window`). |
| `POST` | `/api/v1/perclos/simulate` | Simulasi *sliding-window* PERCLOS dari `closed_flags` (`0`/`1`) dan `window`. |
| `GET` | `/api/v1/analytics/overview` | Cuplikan CSV/JSON dari `reports/` serta daftar `plots` dan `examples`. |

## Setup, Pengujian & Jalankan (PowerShell)
```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
.\.venv\Scripts\python.exe -m uvicorn app.main:app --reload --port 8000
```
*Hasil uji terverifikasi:* **8/8 tests passed** dalam `3.91s`.
