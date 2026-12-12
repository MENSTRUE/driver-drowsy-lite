# Keterbatasan & Batasan Klaim — DriverDrowsy Lite

## 1. Keterbatasan Teknis & Data
- **Memerlukan Potongan Mata (*Eye Crop*):** Tidak ada detektor wajah/lokalisasi mata bawaan; foto wajah penuh tidak sesuai kontrak `64x64` potongan mata.
- **PERCLOS Belum Tervalidasi untuk Kantuk:** MRL Eyes 2018_01 tidak memiliki label kantuk; utilitas PERCLOS belum divalidasi pada data video kantuk nyata.
- **Variasi Subjek, Sensor & Gangguan:** Penurunan performa terlihat pada `noise_0.08` (`macro-F1 = 0.6373`), `dark_x0.4` (`0.8605`), serta `sensor = 02` (`recall_closed = 0.5349`) pada test set.
- **Prototipe Lokal:** Belum siap untuk deployment kendaraan atau produksi publik.

## 2. Batasan Klaim
- Status mata per gambar (`open`/`closed`) **!=** deteksi kantuk atau kelayakan berkendara.
- Akurasi pada split `test` (`6` subjek) **!=** jaminan performa pada seluruh kamera/lingkungan nyata.
