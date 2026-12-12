# Scripts — DriverDrowsy Lite (Day 58)

Direktori ini berisi skrip pengembangan lokal untuk Windows PowerShell.

## Daftar Skrip
- **`run_dev.ps1`:** Membuka dua jendela PowerShell terpisah untuk menjalankan backend FastAPI (`uvicorn app.main:app --reload --port 8000` via `backend\.venv\Scripts\python.exe` tanpa `Activate.ps1`) dan frontend Vite (`npm run dev` pada port `5173`).

## Penggunaan
Dari root repository (`PS D:\porto\100 day\day 58>`):
```powershell
.\scripts\run_dev.ps1
```
