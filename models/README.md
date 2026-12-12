# Models — DriverDrowsy Lite (Day 58)

Direktori ini menyimpan model champion ONNX, checkpoint PyTorch, dan metadata model. **Folder ini tidak pernah di-ignore oleh Git.**

## Inventaris Artefak Model
| Berkas | Peran | Penyimpanan |
|---|---|---|
| `eye_state.onnx` | Model champion `tiny_cnn` (`TinyEyeNet`, `43,234` parameter, `~0.18 MB`) untuk inferensi ONNX CPU | **Git LFS** |
| `tiny_cnn.pt` | Bobot terbaik `tiny_cnn` (champion berdasarkan `validation macro-F1 = 0.9553`) | Git |
| `mobilenet_v3_small.pt` | Bobot terbaik `mobilenet_v3_small` (`1,519,906` parameter, `validation macro-F1 = 0.9327`) | Git |
| [`model_metadata.json`](model_metadata.json) | Kelas (`["open", "closed"]`), kontrak input `["batch", 1, 64, 64]`, `temperature = 1.51`, `threshold = 0.555` | Git |

## Resep Inferensi Tanpa Training Ulang
1. Jalankan `git lfs pull` lalu verifikasi SHA-256 terhadap [`../reports/artifact_manifest.json`](../reports/artifact_manifest.json).
2. Konversi potongan mata ke *grayscale* (`L`), *resize* bilinear ke `64x64`, lalu bagi `255.0` (`float32` `(1, 1, 64, 64)`).
3. Jalankan `onnxruntime.InferenceSession` (`CPUExecutionProvider`), hitung `softmax(logits / 1.51)[:, 1]`, dan tetapkan `closed` bila `>= 0.555` (dapat disesuaikan di API/UI).
4. **Batasan:** Input harus berupa potongan mata (*eye crop*), bukan wajah penuh; tidak mengevaluasi kantuk secara langsung.
