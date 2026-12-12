# Notebooks — DriverDrowsy Lite (Day 58)

Direktori ini menyimpan notebook eksperimen *end-to-end* untuk klasifikasi status mata terbuka/tertutup (`open` vs `closed`).

## Daftar Notebook
| File | Ukuran | Deskripsi |
|---|---|---|
| [`day58_driver_drowsy_lite.ipynb`](day58_driver_drowsy_lite.ipynb) | Notebook eksperimen | Audit MRL Eyes 2018_01 (`84,898` PNG -> `84,827` bersih, `37` subjek), *subject-disjoint split* (`25` train / `6` val / `6` test), perbandingan `majority`, `hog_logreg`, `tiny_cnn`, dan `mobilenet_v3_small`, kalibrasi *temperature* & *threshold* pada `val`, evaluasi `test` + *subject bootstrap 95% CI*, analisis error & ketahanan sintetis, ekspor `eye_state.onnx`, utilitas PERCLOS, serta pembuatan laporan & visual. |

## Urutan Eksekusi & Reproducibility
1. **Lingkungan Asal:** Notebook dijalankan pada GPU (`Tesla T4`, `seed = 42`, `img_size = 64`, `epochs = 20`, `patience = 4`; lihat [`../reports/experiment_config.json`](../reports/experiment_config.json)).
2. **Dataset Input:** MRL Eyes `2018_01` (lihat [`../reports/dataset_audit.json`](../reports/dataset_audit.json) dan `PACKAGE_MANIFEST.json`).
3. **Keluaran:** `models/eye_state.onnx`, `models/tiny_cnn.pt`, `models/mobilenet_v3_small.pt`, `models/model_metadata.json`, berkas di `reports/`, dan gambar di `assets/`.
4. **Tanpa Training Ulang:** Gunakan artefak siap pakai di `models/` (`git lfs pull`) untuk menjalankan backend FastAPI dan frontend React.
