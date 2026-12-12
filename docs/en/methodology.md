# Methodology — DriverDrowsy Lite

## 1. Task Formulation & Anti-Leakage Split
Binary eye-state classification (`closed = 1` vs `open = 0`) on eye crops. Because frames from the same person are highly correlated, splitting is enforced strictly by subject so evaluation measures generalization to unseen subjects.

## 2. Preprocessing & Architectures
- Images are converted to grayscale (`L`), bilinear-resized to `64x64`, and scaled to `[0.0, 1.0]`.
- Data augmentations (`flip`, `affine`, brightness/contrast, `noise`) and class weighting are applied only to `train`.
- Evaluated models: `majority`, `hog_logreg`, `tiny_cnn` (depthwise-separable `TinyEyeNet`, `43,234` parameters), and `mobilenet_v3_small` (`1,519,906` parameters).

## 3. Calibration & Thresholding
- Champion selection uses validation `macro-F1` exclusively.
- Temperature scaling (`T = 1.510`) and decision threshold (`0.555`) are tuned on `val` prior to a single held-out `test` evaluation with subject-level `95% CI` bootstrap.
