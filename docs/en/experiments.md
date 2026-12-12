# Experiments & Champion Selection — DriverDrowsy Lite

## 1. Validation Results (`12,503` Images, `6` Subjects)
From [`../../reports/validation_comparison.csv`](../../reports/validation_comparison.csv):
- **`tiny_cnn`:** `macro_f1 = 0.9553`, `balanced_accuracy = 0.9553`, `recall_closed = 0.9639`, `roc_auc = 0.9885`, `43,234` parameters.
- **`mobilenet_v3_small`:** `macro_f1 = 0.9327`, `balanced_accuracy = 0.9327`, `recall_closed = 0.9726`, `roc_auc = 0.9862`, `1,519,906` parameters.
- **`hog_logreg`:** `macro_f1 = 0.8612`, `balanced_accuracy = 0.8621`, `recall_closed = 0.7860`, `roc_auc = 0.9485`.
- **`majority`:** `macro_f1 = 0.3328`, `balanced_accuracy = 0.5000`, `recall_closed = 0.0000`, `roc_auc = 0.5000`.

## 2. Champion Selection Rationale
`tiny_cnn` (`TinyEyeNet`) was selected as champion for achieving the highest validation `macro-F1` (`0.9553`) while using `~35x` fewer parameters than `mobilenet_v3_small`, making it well-suited for fast local CPU inference (`0.18 MB` ONNX). Calibration yielded `temperature = 1.510` and `threshold = 0.555` (`val macro-F1 = 0.9564`).
