# Troubleshooting — DriverDrowsy Lite

| Gejala | Penyebab | Solusi |
|---|---|---|
| Prediksi tidak akurat pada foto wajah penuh | Model menerima potongan mata `64x64`, bukan seluruh wajah. | Gunakan potongan satu mata (*eye crop*, misal sampel `.png` MRL Eyes). |
| Frontend membuka `localhost:5174` dan `API OFFLINE` | Port `8000` / `5173` masih dipakai proses sebelumnya. | Hentikan proses di port `8000`, `5173`, `5174` lalu jalankan `.\scripts\run_dev.ps1`. |
| `eye_state.onnx` berukuran kecil (~130 byte) | Pointer Git LFS belum ditarik. | Jalankan `git lfs install` dan `git lfs pull`. |
| Warning `BlockingPortal` di `pytest` | Deprecation internal `starlette`/`anyio`. | Aman diabaikan jika seluruh `8/8` test berstatus `PASSED`. |
