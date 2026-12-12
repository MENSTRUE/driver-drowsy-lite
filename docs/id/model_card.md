# Model Card — DriverDrowsy Lite (`tiny_cnn` / `eye_state.onnx`)

## 1. Identitas & Penggunaan yang Dimaksud
- **Arsitektur Champion:** `tiny_cnn` (`TinyEyeNet`, `43,234` parameter), diekspor ke `models/eye_state.onnx` (`~0.18 MB`, Git LFS).
- **Intended Use:** Prototipe klasifikasi biner status mata (`open` vs `closed`) pada citra potongan mata (`eye crop`) `64x64` grayscale.
- **Out-of-Scope Use:** Bukan detektor kantuk/kelelahan pengemudi yang tervalidasi, bukan pendeteksi wajah/mata otomatis, dan bukan sistem keselamatan kendaraan.

## 2. Input, Output & Metrik Held-Out Test
- **Input:** Tensor `float32` `(N, 1, 64, 64)` dalam rentang `[0.0, 1.0]` (`L -> 64x64 BILINEAR -> / 255.0`).
- **Output:** Logits `[open, closed]`; probabilitas terkalibrasi `softmax(logits / 1.510)[:, 1]` dibanding `threshold = 0.555`.
- **Test Set (`12,904` gambar, `6` subjek baru):** `accuracy = 0.9824`, `macro_f1 = 0.9824` (`95% CI: 0.9447 – 0.9875`), `precision_closed = 0.9763`, `recall_closed = 0.9877`, `roc_auc = 0.9987`, `ece = 0.0093`.

## 3. Bias, Keterbatasan & Etika/Privasi
- Subkelompok kacamata (`glasses=1`) dan sensor tertentu (`sensor=02`, `recall_closed=0.5349`) serta gangguan `noise_0.08` (`macro-F1=0.6373`) dan `dark_x0.4` (`macro-F1=0.8605`) menunjukkan sensitivitas terhadap kondisi visual tertentu.
- Tidak menyimpan foto ke disk server saat inferensi API.
