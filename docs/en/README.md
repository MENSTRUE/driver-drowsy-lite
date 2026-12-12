# English Documentation — DriverDrowsy Lite (Day 58)

Complete technical documentation for **DriverDrowsy Lite** (*100 Days of Projects — Day 58*), covering binary eye-state classification (`open` vs `closed`) on eye crops using **MRL Eyes 2018_01**, champion **`tiny_cnn` (`eye_state.onnx`)**, a **FastAPI** backend, and a **React + TypeScript** console.

## Reading Guide
1. **[Dataset Provenance & Card](dataset_provenance.md)** — MRL Eyes 2018_01, duplicate/label-conflict audit, and subject-disjoint split.
2. **[Methodology](methodology.md)** — `64x64` grayscale preprocessing, baselines vs CNNs, and temperature scaling.
3. **[Experiments](experiments.md)** — Comparison of `majority`, `hog_logreg`, `tiny_cnn`, and `mobilenet_v3_small`.
4. **[Model Card](model_card.md)** — Intended use, ONNX I/O, held-out test metrics, bias, and limitations.
5. **[Evaluation](evaluation.md)** — Test metrics (`macro-F1 = 0.9824`), per-subject, subgroup, and synthetic robustness results.
6. **[Architecture](architecture.md)** — FastAPI + ONNX Runtime pipeline, API endpoints, and 4-tab React console.
7. **[Reproducibility & Recovery](reproducibility.md)** — Local setup, Git LFS, checksums, backup, and disaster recovery.
8. **[Deployment](deployment.md)** — `.env` settings, security posture, and production readiness checklist.
9. **[Limitations](limitations.md)** — Strict claim boundaries (eye crop vs drowsiness detection, unvalidated PERCLOS, noise/low light).
10. **[Troubleshooting](troubleshooting.md)** — Common issues in Windows PowerShell and browser.

> Indonesian version: [`docs/id/README.md`](../id/README.md) | Main entry point: [`README.md`](../../README.md)
