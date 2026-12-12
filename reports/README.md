# Reports — DriverDrowsy Lite (Day 58)

Direktori ini menyimpan berkas audit data, pemisahan subjek, histori pelatihan, perbandingan model, evaluasi held-out test, uji ketahanan, dan validasi ONNX.

## Kelompok Berkas Utama
| Kategori | Berkas |
|---|---|
| **Audit & Split** | `dataset_audit.json`, `leakage_audit.json`, `split_summary.csv`, `split_manifest.csv`, `attribute_distribution.csv`, `unparsed_files.csv`, `artifact_manifest.json` |
| **Konfigurasi & Pelatihan** | `experiment_config.json`, `skipped_experiments.json`, `history_tiny_cnn.csv`, `history_mobilenet_v3_small.csv` |
| **Seleksi & ONNX** | `validation_comparison.csv`, `validation_selection.json`, `onnx_validation.json` |
| **Evaluasi Test & Error** | `test_metrics.json`, `test_per_class.csv`, `test_per_subject.csv`, `test_subgroups.csv`, `robustness.csv`, `test_predictions.csv`, `test_errors.csv` |

Endpoint `GET /api/v1/analytics/overview` membaca berkas CSV (maks `200` baris/file) dan JSON (<=250 KB) dari folder ini untuk ditampilkan pada tab **Benchmark & Robustness** di frontend.
