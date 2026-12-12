# Frontend — DriverDrowsy Lite Console (Day 58)

Konsol operasional berbasis **React 18 + TypeScript (strict) + Vite 6 + Tailwind CSS + Recharts + Lucide Icons**.

## Fitur Utama (`src/pages/DriverDrowsyConsole.tsx`)
1. **Eye Inspector:** Unggah drag-and-drop potongan mata, slider **P(closed) Threshold** & **Temperature Scaling (T)** + tombol *Reset Defaults*, 4 kartu KPI (*Verdict*, *P(Closed)*, *P(Open)*, *Brightness*), peringatan *low-light*, perbandingan *Original Uploaded Eye Crop* vs *Exact ONNX Tensor Input (64x64 Grayscale)*, serta **Session Log** + **Export CSV**.
2. **PERCLOS Lab:** Unggah batch potongan mata (hingga `60` frame) atau klik *Interactive Frame Timeline Simulator* (`O`/`C`) + slider jendela `W` dengan grafik area PERCLOS (disertai catatan bahwa PERCLOS belum tervalidasi untuk deteksi kantuk).
3. **Benchmark & Robustness:** 5 kartu KPI held-out test & ONNX, grafik perbandingan model validasi (`validation_comparison.csv`), kurva *macro-F1* (`tiny_cnn` vs `mobilenet_v3_small`), grafik ketahanan sintetis (`robustness.csv`), dan inspektor tabel CSV.
4. **Plots & Evidence:** Galeri `assets/plots/` dan `assets/examples/` dengan lightbox zoom.

## Setup & Build (PowerShell)
```powershell
cd frontend
npm install
npm run build   # Terverifikasi: tsc -b && vite build (1995 modul, 0 error, 3.14s)
npm run dev     # Berjalan di http://localhost:5173
```
