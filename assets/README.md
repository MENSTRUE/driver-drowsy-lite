# Assets — DriverDrowsy Lite (Day 58)

Direktori ini menyimpan grafik evaluasi eksperimen, contoh prediksi & kesalahan, serta tangkapan layar aplikasi.

## Inventaris Subfolder
- **`plots/`:**
  - `01_dataset_overview.png` — Distribusi kelas, jumlah gambar per subjek, dan kecerahan.
  - `02_learning_curves.png` — Kurva loss dan *validation macro-F1* (`tiny_cnn` vs `mobilenet_v3_small`).
  - `03_test_evaluation.png` — Confusion matrix, ROC (`0.9987`), PR (`0.9986`), dan kalibrasi (`ECE=0.0093`) pada test set.
  - `04_per_subject_accuracy.png` — Akurasi test per subjek (`6` subjek baru).
  - `05_robustness.png` — Performa di bawah gangguan sintetis (`dark_x0.4`, `bright_x1.6`, `noise_0.08`, `blur`, `shift_8px`).
- **`examples/`:**
  - `ground_truth_samples.png`, `test_random_predictions.png`, `test_errors_high_confidence.png`.
- **`screenshots/` & `diagrams/`:** Direktori aset pendukung; tangkapan layar konsol web React saat ini belum terpasang.
