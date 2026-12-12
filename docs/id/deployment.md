# Deployment & Kesiapan Produksi — DriverDrowsy Lite

## 1. Status Kesiapan
Prototipe riset lokal (*local prototype*) — **belum production-ready**.

## 2. Konfigurasi Lingkungan (`.env.example`)
- `APP_ENV=development`, `MODEL_DIR=./models`, `REPORTS_DIR=./reports`, `API_HOST=0.0.0.0`, `API_PORT=8000`, `CORS_ORIGINS=http://localhost:5173,...`, `VITE_API_BASE_URL=http://localhost:8000`.

## 3. Keamanan & Checklist Kesiapan
- Gambar diproses di RAM (`io.BytesIO`) tanpa disimpan ke disk; input & parameter divalidasi (`HTTP 422`).
- Belum memiliki autentikasi API, *rate limiting*, TLS, atau Docker/CI.
- **Checklist sebelum produksi:** tambah modul *auto-crop* mata, validasi PERCLOS pada video berlabel kantuk, tambah autentikasi API + batas ukuran upload + HTTPS + Docker & CI.
