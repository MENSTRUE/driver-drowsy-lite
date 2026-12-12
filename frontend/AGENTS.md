# frontend/AGENTS.md — DriverDrowsy Lite

Aturan khusus pengembangan frontend React + TypeScript (`frontend/`):
- **Data Nyata & Batas Klaim:** Seluruh status, inferensi, simulasi PERCLOS, grafik benchmark, dan aset visual wajib terhubung ke `API_BASE` (`http://localhost:8000`), sambil menampilkan batas klaim riset (*eye crop* & PERCLOS belum tervalidasi).
- **Tanpa Emoji & Type Strict:** Dilarang menggunakan emoji di kode maupun UI; pertahankan `strict: true` dan pastikan `npm run build` lolos tanpa error.
