# backend/AGENTS.md — DriverDrowsy Lite

Aturan khusus pengembangan backend FastAPI (`backend/`):
- **Kontrak ONNX (`eye_state.onnx`):** Muat `models/model_metadata.json` dan `models/eye_state.onnx` via `onnxruntime.InferenceSession` (`CPUExecutionProvider`). Terapkan `L` grayscale -> `64x64` bilinear -> `/ 255.0` (`float32`), *temperature scaling*, dan *threshold* terkalibrasi.
- **Validasi & Keamanan:** Tolak gambar kosong/korup atau parameter `threshold`/`temperature`/`window` di luar batas dengan HTTP `422`. Proses file hanya di RAM (`io.BytesIO`).
- **Pengujian:** Setiap perubahan pada `backend/app/` wajib lulus `.\backend\.venv\Scripts\python.exe -m pytest backend\tests -v`.
