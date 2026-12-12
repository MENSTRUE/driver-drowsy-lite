# Model Card — DriverDrowsy Lite (`tiny_cnn` / `eye_state.onnx`)

## 1. Identity & Intended Use
- **Champion Architecture:** `tiny_cnn` (`TinyEyeNet`, `43,234` parameters), exported to `models/eye_state.onnx` (`~0.18 MB`, Git LFS).
- **Intended Use:** Research prototype for binary eye-state classification (`open` vs `closed`) on `64x64` grayscale eye crops.
- **Out-of-Scope Use:** Not a validated driver drowsiness detector, not a face/eye detector, and not a safety-critical vehicle system.

## 2. Inputs, Outputs & Held-Out Metrics
- **Input:** `float32` tensor `(N, 1, 64, 64)` in `[0.0, 1.0]` (`L -> 64x64 BILINEAR -> / 255.0`).
- **Output:** Logits `[open, closed]`; calibrated probability `softmax(logits / 1.510)[:, 1]` compared against `threshold = 0.555`.
- **Held-Out Test (`12,904` images, `6` unseen subjects):** `accuracy = 0.9824`, `macro_f1 = 0.9824` (`95% CI: 0.9447 – 0.9875`), `precision_closed = 0.9763`, `recall_closed = 0.9877`, `roc_auc = 0.9987`, `ece = 0.0093`.

## 3. Bias, Limitations & Privacy
- Glasses (`glasses=1`), specific sensors (`sensor=02`, `recall_closed=0.5349`), and synthetic perturbations (`noise_0.08` `macro-F1=0.6373`, `dark_x0.4` `macro-F1=0.8605`) impact reliability.
- Uploaded images are processed in RAM only and never written to server disk.
