# Evaluasi & Analisis Error — DriverDrowsy Lite

## 1. Ringkasan Held-Out Test
Dievaluasi pada `12,904` gambar dari `6` subjek baru (`reports/test_metrics.json`, `reports/test_per_class.csv`):
- `accuracy`: `0.9824` | `balanced_accuracy`: `0.9826` | `macro_f1`: `0.9824` (`95% CI: 0.9447 – 0.9875`).
- Kelas `open` (`6,638`): `precision = 0.9883`, `recall = 0.9774`, `f1 = 0.9828`.
- Kelas `closed` (`6,266`): `precision = 0.9763`, `recall = 0.9877`, `f1 = 0.9820`.
- `roc_auc = 0.9987`, `pr_auc = 0.9986`, `ece = 0.0093`.

## 2. Analisis per Subjek, Subkelompok & Ketahanan Sintetis
- **Per Subjek (`reports/test_per_subject.csv`):** Akurasi `0.9416` (`s0028`) hingga `0.9963` (`s0004`).
- **Subkelompok (`reports/test_subgroups.csv`):** `glasses=1` memiliki akurasi `0.9639` dan *false closed rate* `0.0612` (`glasses=0`: akurasi `0.9880`, *false closed rate* `0.0147`); `sensor=02` mencatat `recall_closed = 0.5349`.
- **Ketahanan Sintetis (`reports/robustness.csv`):** `clean` (`0.9824`), `blur` (`0.9799`), `bright_x1.6` (`0.9727`), `shift_8px` (`0.9620`), `dark_x0.4` (`0.8605`), dan `noise_0.08` (`0.6373`).
