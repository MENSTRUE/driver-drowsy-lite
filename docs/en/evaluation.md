# Evaluation & Error Analysis — DriverDrowsy Lite

## 1. Held-Out Test Summary
Evaluated on `12,904` images across `6` unseen subjects (`reports/test_metrics.json`, `reports/test_per_class.csv`):
- `accuracy`: `0.9824` | `balanced_accuracy`: `0.9826` | `macro_f1`: `0.9824` (`95% CI: 0.9447 – 0.9875`).
- Class `open` (`6,638`): `precision = 0.9883`, `recall = 0.9774`, `f1 = 0.9828`.
- Class `closed` (`6,266`): `precision = 0.9763`, `recall = 0.9877`, `f1 = 0.9820`.
- `roc_auc = 0.9987`, `pr_auc = 0.9986`, `ece = 0.0093`.

## 2. Per-Subject, Subgroup & Robustness Diagnostics
- **Per Subject (`reports/test_per_subject.csv`):** Accuracy spans `0.9416` (`s0028`) to `0.9963` (`s0004`).
- **Subgroups (`reports/test_subgroups.csv`):** `glasses=1` shows accuracy `0.9639` and false-closed rate `0.0612` (`glasses=0`: accuracy `0.9880`, false-closed rate `0.0147`); `sensor=02` records `recall_closed = 0.5349`.
- **Synthetic Perturbations (`reports/robustness.csv`):** `clean` (`0.9824`), `blur` (`0.9799`), `bright_x1.6` (`0.9727`), `shift_8px` (`0.9620`), `dark_x0.4` (`0.8605`), and `noise_0.08` (`0.6373`).
