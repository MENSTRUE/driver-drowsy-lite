# Eksperimen & Pemilihan Champion — DriverDrowsy Lite

## 1. Hasil Validasi (`12,503` Gambar, `6` Subjek)
Dari [`../../reports/validation_comparison.csv`](../../reports/validation_comparison.csv):
- **`tiny_cnn`:** `macro_f1 = 0.9553`, `balanced_accuracy = 0.9553`, `recall_closed = 0.9639`, `roc_auc = 0.9885`, `43,234` parameter.
- **`mobilenet_v3_small`:** `macro_f1 = 0.9327`, `balanced_accuracy = 0.9327`, `recall_closed = 0.9726`, `roc_auc = 0.9862`, `1,519,906` parameter.
- **`hog_logreg`:** `macro_f1 = 0.8612`, `balanced_accuracy = 0.8621`, `recall_closed = 0.7860`, `roc_auc = 0.9485`.
- **`majority`:** `macro_f1 = 0.3328`, `balanced_accuracy = 0.5000`, `recall_closed = 0.0000`, `roc_auc = 0.5000`.

## 2. Alasan Pemilihan Champion
`tiny_cnn` (`TinyEyeNet`) dipilih sebagai champion karena mencapai *validation macro-F1* tertinggi (`0.9553`), melampaui `mobilenet_v3_small` dan `hog_logreg`, serta berukuran jauh lebih ringkas (`~35x` lebih sedikit parameter dibanding `mobilenet_v3_small`), sehingga sangat cocok untuk inferensi CPU lokal (`0.18 MB` ONNX). Kalibrasi menghasilkan `temperature = 1.510` dan `threshold = 0.555` (`val macro-F1 = 0.9564`).
