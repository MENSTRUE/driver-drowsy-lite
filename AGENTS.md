# AGENTS.md — DriverDrowsy Lite (Day 58 / 100 Days of Projects)

Aturan operasional wajib bagi *coding agent* dan engineer pada repository `driver-drowsy-lite`.

## 1. Project Context & Source-of-Truth Priority
1. **Bukti Eksperimen & Audit:** `reports/*.json`, `reports/*.csv`, `reports/*.yaml`, dan `notebooks/day58_driver_drowsy_lite.ipynb`.
2. **Kontrak Model & Checkpoint:** `models/model_metadata.json`, `models/eye_state.onnx` (Git LFS), `models/tiny_cnn.pt`, `models/mobilenet_v3_small.pt`.
3. **Kode Aplikasi:** `backend/app/**`, `backend/tests/**`, `frontend/src/**`, dan `scripts/run_dev.ps1`.
4. **Dokumentasi:** `README.md`, `docs/id/*.md`, `docs/en/*.md`, serta `README.md` per subfolder.

## 2. Filesystem Invariants
- Pertahankan struktur standar: `notebooks/`, `models/`, `reports/`, `assets/`, `backend/`, `frontend/`, `docs/`, `scripts/`.
- **Dilarang** membuat folder `datasets/` atau `src/` di root repository.
- **Dilarang** memasukkan `models/` atau checkpoint ke `.gitignore`; gunakan Git LFS (`.gitattributes`) untuk `*.onnx`.

## 3. Before – Now – Next
- **Before:** Eksperimen notebook MRL Eyes 2018_01 (`84,827` gambar bersih, `37` subjek, `tiny_cnn` champion `macro-F1 test = 0.9824`, `eye_state.onnx` `0.18 MB`).
- **Now:** Repository tersinkronisasi, backend FastAPI lulus `8/8 pytest`, frontend React lolos `tsc -b && vite build`, dan konsol aktif di `http://localhost:5173`.
- **Next:** Modul *auto-crop* mata opsional, tangkapan layar UI di `assets/screenshots/`, evaluasi sekuens berlabel kantuk untuk PERCLOS, serta Docker & CI.

## 4. Scientific Integrity & Claim Boundaries
- Wajib membedakan tegas: *implemented vs planned*, *verified vs assumed*, *validation vs test*, *eye state classification (`open`/`closed`) vs drowsiness detection*, dan *research prototype vs production-ready*.
- Dilarang mengarang metrik; selalu rujuk ke artefak di `reports/` dan `models/model_metadata.json`.

## 5. Model, Preprocessing & Anti-Leakage Invariants
- Split dataset wajib *subject-disjoint* (`subject_overlap = 0`, `exact_md5_overlap = 0`).
- Preprocessing inferensi ONNX wajib mempertahankan kontrak `PIL convert('L') -> resize 64x64 BILINEAR -> / 255.0` (`float32` `(N, 1, 64, 64)`) dengan kalibrasi bawaan `temperature = 1.51` dan `threshold = 0.555` dari `models/model_metadata.json`.

## 6. Coding, Security & Testing Standards
- **Backend (`backend/AGENTS.md`):** FastAPI modular, validasi input & threshold (`HTTP 422`), proses gambar di RAM saja, wajib lulus `pytest -v` (`8/8`).
- **Frontend (`frontend/AGENTS.md`):** TypeScript `strict: true`, **nol emoji** di seluruh kode/UI, tampilkan batas klaim (*eye crop* & *unvalidated PERCLOS*), wajib lulus `npm run build`.
- **Bilingual Docs Sync:** Jaga keseimbangan cakupan `README.md`, `docs/id/`, dan `docs/en/` serta validitas seluruh tautan relatif.

## 7. Prohibited Actions & Definition of Done
- **Dilarang:** Mengubah artefak eksperimen secara diam-diam, mengabaikan kegagalan test, menggunakan emoji di kode/UI, atau membocorkan kredensial.
- **Definition of Done:** Seluruh test `pytest` hijau, `npm run build` hijau tanpa error, tautan relatif valid, dan commit menggunakan *Conventional Commits*.
