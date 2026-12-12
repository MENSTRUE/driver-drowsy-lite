# Dokumentasi Bahasa Indonesia — DriverDrowsy Lite (Day 58)

Dokumentasi teknis lengkap **DriverDrowsy Lite** (*100 Days of Projects — Day 58*) untuk klasifikasi biner status mata (`open` vs `closed`) pada potongan citra mata menggunakan **MRL Eyes 2018_01**, champion **`tiny_cnn` (`eye_state.onnx`)**, backend **FastAPI**, dan konsol **React + TypeScript**.

## Peta Bacaan
1. **[Dataset Provenance & Card](dataset_provenance.md)** — MRL Eyes 2018_01, audit duplikat/konflik label, dan *subject-disjoint split*.
2. **[Metodologi](methodology.md)** — Preprocessing `64x64` grayscale, baseline vs CNN, dan *temperature scaling*.
3. **[Eksperimen](experiments.md)** — Perbandingan `majority`, `hog_logreg`, `tiny_cnn`, dan `mobilenet_v3_small`.
4. **[Model Card](model_card.md)** — Intended use, input/output ONNX, metrik held-out test, bias, dan batasan.
5. **[Evaluasi](evaluation.md)** — Metrik test (`macro-F1 = 0.9824`), per-subjek, subkelompok, dan uji ketahanan sintetis.
6. **[Arsitektur](architecture.md)** — Pipeline FastAPI + ONNX Runtime, endpoint API, dan konsol React 4-tab.
7. **[Reproducibility & Pemulihan](reproducibility.md)** — Setup lokal, Git LFS, checksum, backup, dan *disaster recovery*.
8. **[Deployment](deployment.md)** — Konfigurasi `.env`, keamanan, dan *production readiness checklist*.
9. **[Keterbatasan](limitations.md)** — Batas klaim ketat (*eye crop* vs detektor kantuk, *unvalidated* PERCLOS, noise/gelap).
10. **[Troubleshooting](troubleshooting.md)** — Solusi masalah umum di Windows PowerShell & browser.

> English version: [`docs/en/README.md`](../en/README.md) | Ringkasan utama: [`README.md`](../../README.md)
