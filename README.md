# Day 58/100 — DriverDrowsy Lite

> **Dokumentasi Bilingual:** [Bahasa Indonesia (`docs/id/README.md`)](docs/id/README.md) | [English (`docs/en/README.md`)](docs/en/README.md) | [Indeks Dokumentasi (`docs/README.md`)](docs/README.md)

**DriverDrowsy Lite** adalah komponen persepsi klasifikasi status mata (**open vs closed**) pada potongan citra mata (*eye crop*) berbasis **TinyEyeNet (`models/eye_state.onnx`, `~0.18 MB`, Git LFS)**, dilengkapi layanan inferensi lokal **FastAPI** dan konsol operasional **React + TypeScript + Tailwind CSS + Recharts**. Proyek ini dibangun sebagai bagian dari seri *100 Days of Projects* (Day 58) menggunakan dataset publik **MRL Eyes 2018_01** dengan *subject-disjoint split* agar evaluasi generalisasi ke subjek yang tidak terlihat saat pelatihan tetap jujur dan bebas kebocoran identitas.

---

## 1. Ringkasan Eksekutif

- **Identitas Proyek:** Day 58 dari *100 Days of Projects* (`https://github.com/MENSTRUE/driver-drowsy-lite.git`).
- **Masalah & Batas Klaim Inti:** Penutupan mata berkepanjangan berkaitan dengan pemantauan kantuk pengemudi, namun proyek ini secara tegas membatasi klaim pada **klasifikasi status mata (`open` vs `closed`) per potongan mata** — **bukan** detektor kantuk tervalidasi (dataset tidak memiliki label kantuk), **bukan** detektor wajah/lokalisasi mata, dan **bukan** sistem keselamatan kendaraan produksi.
- **Pendekatan & Champion:** Membandingkan baseline (*majority class* & *HOG + Logistic Regression*) serta dua CNN (`tiny_cnn` vs `mobilenet_v3_small`) pada input `64x64` grayscale. **`tiny_cnn` (`TinyEyeNet`, `43,234` parameter)** terpilih sebagai champion (`validation macro-F1 = 0.9553`, melampaui `mobilenet_v3_small` `0.9327` dan `hog_logreg` `0.8612` dengan parameter jauh lebih ringkas), dikalibrasi dengan *temperature scaling* (`T = 1.510`) dan *threshold* (`0.555`) pada validasi, lalu diekspor ke `models/eye_state.onnx` (`0.18 MB`, `0.22 ms` median latensi ONNX CPU pada benchmark notebook, `100%` *decision agreement* pada *test set*).
- **Metrik Held-Out Test (6 Subjek Baru, 12.904 Gambar):** `accuracy = 0.9824`, `balanced_accuracy = 0.9826`, `macro_f1 = 0.9824` (`95% CI` *subject bootstrap*: `0.9447 – 0.9875`), `precision_closed = 0.9763`, `recall_closed = 0.9877`, `roc_auc = 0.9987`, `pr_auc = 0.9986`, dan `ece = 0.0093`.
- **Status Saat Ini:** Prototipe *full-stack* lokal berjalan end-to-end — backend FastAPI lulus **8/8 automated pytest** (`3.91s`), frontend TypeScript + Vite lulus **production build** (`3.14s`, `1.995` modul, 0 error), dan aplikasi terverifikasi aktif di `http://localhost:5173` (`ONNX READY (64x64)`). **Belum** *production-ready* (memerlukan input potongan mata, tanpa autentikasi API, tanpa Docker/CI, dan utilitas PERCLOS belum tervalidasi untuk deteksi kantuk).
- **Kejujuran Bukti:** Seluruh angka metrik, split, dan validasi ONNX di atas berasal dari hasil eksekusi notebook Day 58 yang tercatat di `reports/` dan `models/model_metadata.json`. Tangkapan layar UI di `assets/screenshots/` belum tersedia dan ditandai secara transparan.

---

## 2. Pernyataan Masalah, Target Pengguna, Tujuan & Ruang Lingkup

### Pernyataan Masalah Nyata
Penutupan mata yang berlangsung lama menjadi salah satu sinyal visual yang dikaji dalam pemantauan kantuk pengemudi, namun model klasifikasi status mata sering tampak terlalu optimistis jika split data dilakukan acak per gambar (karena frame dari subjek/kamera yang sama saling mirip). Diperlukan model ringan yang teruji pada subjek baru serta antarmuka inspeksi yang transparan mengenai batas cakupan risetnya.

### Target Pengguna & Kasus Penggunaan
- **AI/ML & Computer Vision Engineer:** Mempelajari *subject-disjoint split* pada data biometrik/wajah-mata, kalibrasi probabilitas (*temperature scaling* + *ECE*), perbandingan CNN ringan vs *HOG + Logistic Regression*, serta paritas ekspor ONNX.
- **Peneliti & Mahasiswa:** Mengaudit keandalan model lintas atribut (`glasses`, `reflections`, `lighting`, `sensor`) serta menguji gangguan sintetis (*dark*, *bright*, *noise*, *blur*, *shift*).
- **Pengembang Prototipe Aplikasi:** Menguji klasifikasi potongan mata (`OPEN`/`CLOSED`) dan eksperimen urutan frame *sliding-window* PERCLOS secara lokal.

### Pertanyaan Penelitian
1. Seberapa baik model ringan (`tiny_cnn`) menggeneralisasi ke subjek baru yang tidak terlihat saat pelatihan (`test` disjoint per subjek)?
2. Apakah CNN (`tiny_cnn`, `mobilenet_v3_small`) lebih baik daripada baseline *HOG + Logistic Regression* (`hog_logreg`)?
3. Pada kondisi apa (kacamata, pencahayaan, refleksi, sensor, serta gangguan sintetis) model paling sering melakukan kesalahan?

### Ruang Lingkup, Non-Goals & Batas Klaim
| Dievaluasi / Diimplementasikan di Sini | TIDAK Dievaluasi / Di Luar Cakupan (`Non-Goals`) |
|---|---|
| Klasifikasi biner status mata (`open` vs `closed`) pada potongan mata (`eye crop`) `64x64` grayscale. | Deteksi kantuk / *drowsiness* tervalidasi (MRL Eyes 2018_01 tidak memiliki label kantuk; ambang & durasi PERCLOS belum divalidasi). |
| Generalisasi ke subjek baru (`6` subjek pada `val`, `6` subjek pada `test` disjoint). | Deteksi wajah penuh atau lokalisasi mata otomatis (*eye crop* harus disediakan/diunggah). |
| Konsistensi ekspor ONNX (`onnx.checker`, paritas probabilitas, *decision agreement*, latensi inferensi ONNX CPU). | Performa di kendaraan nyata, kepatuhan SOP/keselamatan, autentikasi produksi, atau Docker/CI. |

---

## 3. Before – Now – Next

| Fase | Status & Ringkasan |
|---|---|
| **Before** | Eksperimen riset berjalan di notebook dengan `84.827` gambar bersih dari `37` subjek MRL Eyes 2018_01, menghasilkan `tiny_cnn` champion (`macro-F1 test = 0.9824`), `eye_state.onnx` (`0.18 MB`), checkpoint `.pt`, 15+ laporan/visual, serta arsip `day58_eye_closure_artifacts.zip`. |
| **Now** | Repository `MENSTRUE/driver-drowsy-lite` lengkap dengan struktur standar, artefak model & laporan terunggah (termasuk `eye_state.onnx` via Git LFS), backend FastAPI lulus **8/8 pytest**, frontend React + Recharts lulus **Vite production build**, dan konsol web aktif di `http://localhost:5173` dengan 4 tab (*Eye Inspector*, *PERCLOS Lab*, *Benchmark & Robustness*, *Plots & Evidence*). |
| **Next** | Menambahkan modul deteksi wajah + *auto-crop* mata opsional, menangkap & mengarsipkan tangkapan layar UI ke `assets/screenshots/`, menguji pada dataset/video eksternal berlabel kantuk untuk validasi PERCLOS, serta menambahkan Dockerfile dan GitHub Actions CI. |

---

## 4. Status Implementasi & Kematangan Fitur

| Komponen / Fitur | Status | Bukti Verifikasi |
|---|---|---|
| Notebook Riset End-to-End & Ekspor ONNX | **Implemented** | `notebooks/day58_driver_drowsy_lite.ipynb` (`84,827` gambar bersih, `37` subjek) |
| Model Champion `tiny_cnn` (`eye_state.onnx`) & Checkpoints `.pt` | **Implemented & Loaded** | `models/eye_state.onnx` (`0.18 MB`, Git LFS), `tiny_cnn.pt`, `mobilenet_v3_small.pt`, `model_metadata.json`; paritas di `reports/onnx_validation.json` |
| Backend FastAPI (`/health`, `/model-info`, `/predict`, `/predict/batch`, `/perclos/simulate`, `/analytics/overview`) | **Implemented & Tested** | `pytest backend/tests -v` (**8/8 passed** dalam `3.91s`) |
| Frontend React DriverDrowsy Console (4 Tab + Export CSV + Low-Light Warning) | **Implemented & Built** | `tsc -b && vite build` (`1.995` modul, 0 error TypeScript, `3.14s`) |
| Utilitas PERCLOS *Sliding-Window* | **Implemented (Unvalidated for Drowsiness)** | Endpoint `/api/v1/perclos/simulate` & `/api/v1/predict/batch` teruji unit/API; akurasi deteksi kantuk belum divalidasi |
| Deteksi Wajah / *Auto-Crop* Mata & Streaming Kamera Real-Time | **Planned** | Saat ini input harus berupa potongan citra mata (*eye crop*) |
| Autentikasi API, Docker & CI/CD | **Planned** | Belum diimplementasikan (prototipe lokal) |

---

## 5. Arsitektur Sistem & Alur Kerja End-to-End

```mermaid
flowchart LR
    U[Pengguna / Peneliti] -->|Upload Eye Crop PNG/JPG/WEBP + T/thr| FE[React + Tailwind + Recharts :5173]
    FE -->|POST /api/v1/predict atau /predict/batch| API[FastAPI Backend :8000]
    API -->|PIL convert L -> Resize 64x64 Bilinear -> /255| ONNX[ONNX Runtime eye_state.onnx]
    ONNX -->|Logits -> Softmax T=1.510 -> Threshold thr=0.555| RES[OPEN / CLOSED + Brightness + Preview 64x64]
    RES -->|JSON + Base64 Preview| FE
    API -->|GET /api/v1/analytics/overview| REP[(reports/*.csv & *.json)]
    API -->|Static /static/plots & /examples| ASS[(assets/plots & examples)]
```

### Alur Kerja End-to-End
1. **Audit & Split Subjek (`notebooks/day58_driver_drowsy_lite.ipynb`):** Mem-parse metadata nama file MRL Eyes `2018_01`, memeriksa integritas dan duplikat MD5/dHash, membuang grup konflik label, lalu membagi `37` subjek secara *disjoint* ke `train` (`25` subjek), `val` (`6` subjek), dan `test` (`6` subjek).
2. **Pelatihan, Kalibrasi & Ekspor:** Melatih baseline dan CNN, memilih champion `tiny_cnn` murni berdasarkan *validation macro-F1* (`0.9553`), mengoptimalkan *temperature scaling* (`T=1.510`) dan *threshold* (`0.555`) hanya pada `val`, mengevaluasi `test` sekali dengan *bootstrap* per subjek, lalu mengekspor `models/eye_state.onnx` (`opset 17`).
3. **Startup & Inferensi Lokal:** FastAPI memuat `eye_state.onnx` dan `model_metadata.json` saat startup (`lifespan`), menerima unggahan *eye crop* via multipart form di RAM, mengembalikan status `OPEN`/`CLOSED`, probabilitas terkalibrasi, peringatan *low-light* (`brightness < 45`), serta pratinjau tensor `64x64` grayscale.

---

## 6. Dataset, Provenance, Lisensi, Audit & Anti-Leakage

### Sumber Dataset, Versi, Penyimpanan & Cara Memperoleh Kembali
- **Dataset:** **MRL Eye Dataset (`mrlEyes_2018_01`)** — dikurasi oleh *Media Research Lab (MRL), VSB – Technical University of Ostrava*.
- **Sumber & Referensi Resmi:** Portal resmi [MRL Eye Dataset — VSB](http://mrl.cs.vsb.cz/eyedataset) serta arsip paket lokal/Kaggle yang dicatat pada `PACKAGE_MANIFEST.json` (`Day58_EyeClosure/mrlEyes_2018_01.zip`, ukuran `341,866,898` bytes, SHA-256 sumber `17ff89928005cb6e63a53fe020e419060279ff59e57555cfa49693fc1865fdfc`; pada lingkungan pelatihan tercatat di `/kaggle/input/datasets/loliwibu/day-58`).
- **Lisensi & Atribusi:** Atribusi wajib kepada *MRL Eye Dataset, Media Research Lab, VSB – Technical University of Ostrava*. Ketentuan lisensi/penggunaan dataset resmi wajib diperiksa langsung di halaman sumber MRL sebelum redistribusi (`belum diverifikasi secara independen di luar catatan notebook/manifest`).
- **Kebijakan Penyimpanan & Re-Akuisisi:** Data mentah **tidak disimpan di repository Git** (`datasets/` dilarang di root sesuai `AGENTS.md`). Untuk memperoleh kembali: unduh `mrlEyes_2018_01` dari [MRL Eye Dataset](http://mrl.cs.vsb.cz/eyedataset) (atau arsip paket yang tersedia sesuai `PACKAGE_MANIFEST.json`), cocokkan SHA-256 bila diperlukan, lalu jalankan notebook.

### Definisi Label & Atribut Metadata
Label MRL Eyes terbaca dari pola nama file `sXXXX_YYYYY_g_gl_eye_ref_light_sensor.png`:
- **Target `closed`:** `1` = mata tertutup (`eye == "0"`), `0` = mata terbuka (`eye == "1"`).
- **Atribut konteks:** `subject` (`s0001..`), `gender` (`0`/pria, `1`/wanita), `glasses` (`0`/`1`), `reflections` (`0`/`1`/`2`), `lighting` (`0`/buruk, `1`/baik), `sensor` (`01..03`), serta metrik piksel `brightness` dan `contrast`.

### Audit Integritas, Duplikat, Kebocoran & Distribusi Split
Berdasarkan hasil audit notebook yang tersimpan di [`reports/dataset_audit.json`](reports/dataset_audit.json), [`reports/leakage_audit.json`](reports/leakage_audit.json), dan [`reports/split_summary.csv`](reports/split_summary.csv):
- **Integritas & Pembersihan:** `84,898` file PNG terdeteksi dan seluruhnya ter-parse (`unparsed = 0`, `corrupt = 0`, `folder_mismatch = 0`) dari `37` subjek (`width/height` `52–299` px). Ditemukan `38` grup duplikat eksak MD5 (`33` grup berlabel konflik, `0` duplikat lintas subjek), sehingga `71` gambar dihapus dan tersisa **`84,827` gambar bersih** (`41,911` `closed` dan `42,916` `open`).
- **Split *Disjoint* per Subjek (`70/15/15` target, `seed = 42`):** Mencegah kebocoran identitas/kamera antar-split (`subject_overlap = 0`, `exact_md5_overlap = 0`):

| Split | Jumlah Subjek | Jumlah Gambar | Proporsi `closed` |
|---|---|---|---|
| `train` | `25` | `59,420` | `0.4944` |
| `val` | `6` | `12,503` | `0.5012` |
| `test` | `6` | `12,904` | `0.4856` |

*(Catatan leakage audit: ditemukan tabrakan `dHash 8x8` terhadap `train` pada `50` gambar `val` dan `250` gambar `test`, yang dicatat di `leakage_audit.json` sebagai kemiripan visual tekstur mata pada subjek berbeda, bukan duplikat eksak.)*

---

## 7. Metodologi, Eksperimen, Kalibrasi & Pemilihan Champion

### Preprocessing & Arsitektur Kandidat
Semua model menerima citra *grayscale* (`L`) yang di-*resize* bilinear ke `64x64` lalu diskalakan ke `[0.0, 1.0]` (`N x 1 x 64 x 64`, `float32`). Augmentasi acak (*flip*, *affine*, kecerahan/kontras, *noise*) diterapkan hanya pada `train`, dengan *class weighting* untuk keseimbangan kelas.

Kandidat yang diuji (`seed = 42`, maks `20` epoch, `patience = 4`, `batch_size = 256`, `weight_decay = 1e-4`):
1. **`majority`:** Baseline kelas mayoritas pada `train` (bukan kandidat deployment).
2. **`hog_logreg`:** Fitur *Histogram of Oriented Gradients* (`8x8` sel, `2x2` blok, `9` orientasi) + `StandardScaler` + `LogisticRegression` (`C=0.01`, `class_weight="balanced"`) sebagai baseline non-CNN.
3. **`tiny_cnn` (`TinyEyeNet`):** CNN *depthwise-separable* ringan (`24 -> 48 -> 96 -> 128 -> 160` kanal + *adaptive avg pool* + *dropout 0.25* + linear `2` kelas), `43,234` parameter, dilatih dari nol (`lr = 1e-3`).
4. **`mobilenet_v3_small`:** *Transfer learning* `MobileNet_V3_Small_Weights.IMAGENET1K_V1` (`1,519,906` parameter, `lr = 3e-4`, upsample `128x128` RGB normalisasi ImageNet di dalam `forward`).

### Perbandingan Validasi & Pemilihan Champion
Aturan pemilihan ditetapkan sebelum pelatihan: champion dipilih di antara CNN berdasarkan *validation macro-F1* tertinggi (dengan aturan parameter lebih kecil bila selisih `<= 0.002`), menggunakan `test` set secara ketat hanya setelah model, *temperature*, dan *threshold* dikunci:

| Model | Val Macro-F1 | Val Balanced Acc | Val Recall (`closed`) | Val ROC-AUC | Parameter | Peran |
|---|---|---|---|---|---|---|
| **`tiny_cnn`** | **`0.9553`** | **`0.9553`** | `0.9639` | **`0.9885`** | **`43,234`** | **Champion Terpilih** |
| `mobilenet_v3_small` | `0.9327` | `0.9327` | `0.9726` | `0.9862` | `1,519,906` | Pembanding CNN |
| `hog_logreg` | `0.8612` | `0.8621` | `0.7860` | `0.9485` | — | Baseline Klasik |
| `majority` | `0.3328` | `0.5000` | `0.0000` | `0.5000` | — | Baseline Trivial |

- **Kalibrasi & Threshold (Hanya pada `val`):** *Temperature scaling* (`T = 1.510`) dan optimasi *threshold* `P(closed)` (`0.555`) menghasilkan *validation macro-F1* `0.9564` (tersimpan di [`reports/validation_selection.json`](reports/validation_selection.json)).

---

## 8. Metrik Held-Out Test, Error Analysis & Bukti Visual

### Metrik Evaluasi Final pada `test` Set (`12,904` Gambar, `6` Subjek Baru)
Dari [`reports/test_metrics.json`](reports/test_metrics.json) dan [`reports/test_per_class.csv`](reports/test_per_class.csv):
- **Overall Held-Out Test:** `accuracy = 0.9824`, `balanced_accuracy = 0.9826`, `macro_f1 = 0.9824` (**95% CI *subject bootstrap*:** `0.9447 – 0.9875`; *balanced accuracy 95% CI*: `0.9375 – 0.9881`; baseline mayoritas `0.5144`).
- **Metrik Per-Kelas (`threshold = 0.555`, `temperature = 1.510`):**
  - `open` (`6,638` sampel): `precision = 0.9883`, `recall = 0.9774`, `f1-score = 0.9828`.
  - `closed` (`6,266` sampel): `precision = 0.9763`, `recall = 0.9877`, `f1-score = 0.9820`.
- **Ranking & Kalibrasi:** `roc_auc = 0.9987`, `pr_auc = 0.9986`, `ece = 0.0093`.

### Error Analysis, Subkelompok & Uji Ketahanan Sintetis
Berdasarkan [`reports/test_per_subject.csv`](reports/test_per_subject.csv), [`reports/test_subgroups.csv`](reports/test_subgroups.csv), dan [`reports/robustness.csv`](reports/robustness.csv):
- **Per Subjek Uji (`6` subjek):** Akurasi berada pada rentang `0.9416` (`s0028`) hingga `0.9963` (`s0004`); pada `s0004` dan `s0008` tidak terdapat sampel `closed` (`n_closed = 0`, sehingga *false closed rate* `NaN`).
- **Per Subkelompok Atribut:** Pada pengguna berkacamata (`glasses = 1`), akurasi `0.9639` dan *false closed rate* `0.0612` dibandingkan `glasses = 0` (`accuracy = 0.9880`, *false closed rate* `0.0147`); pada `sensor = 02`, *recall_closed* tercatat `0.5349` (`n_closed = 43`).
- **Gangguan Sintetis pada `test` (`robustness.csv`):** `clean` (`macro-F1 = 0.9824`, `recall_closed = 0.9877`), `blur` (`0.9799` / `0.9853`), `bright_x1.6` (`0.9727` / `0.9596`), `shift_8px` (`0.9620` / `0.9703`), `dark_x0.4` (`0.8605` / `0.9960`), dan penurunan tajam pada `noise_0.08` (`macro-F1 = 0.6373`, `recall_closed = 0.3664`).

### Grafik & Contoh Prediksi Eksperimen (`assets/plots/` & `assets/examples/`)

![Ringkasan Dataset MRL Eyes 2018_01](assets/plots/01_dataset_overview.png)
*Distribusi kelas, jumlah gambar per subjek, dan histogram kecerahan pada dataset bersih (`assets/plots/01_dataset_overview.png`).*

![Kurva Pembelajaran TinyEyeNet vs MobileNetV3-Small](assets/plots/02_learning_curves.png)
*Kurva loss dan validation macro-F1 selama pelatihan `tiny_cnn` dan `mobilenet_v3_small` (`assets/plots/02_learning_curves.png`).*

![Evaluasi Final Held-Out Test](assets/plots/03_test_evaluation.png)
*Confusion matrix, kurva ROC (`AUC=0.9987`), kurva Precision-Recall (`AP=0.9986`), dan diagram reliabilitas kalibrasi (`ECE=0.0093`) pada test set (`assets/plots/03_test_evaluation.png`).*

![Akurasi Test per Subjek](assets/plots/04_per_subject_accuracy.png)
*Variasi akurasi held-out test pada 6 subjek yang tidak terlihat saat pelatihan (`assets/plots/04_per_subject_accuracy.png`).*

![Uji Ketahanan Sintetis pada Test Set](assets/plots/05_robustness.png)
*Perbandingan macro-F1 dan recall kelas tertutup di bawah gangguan kecerahan, blur, pergeseran 8px, dan noise (`assets/plots/05_robustness.png`).*

![Sampel Ground Truth Potongan Mata](assets/examples/ground_truth_samples.png)
*Contoh potongan mata berlabel `open` dan `closed` dari dataset MRL Eyes (`assets/examples/ground_truth_samples.png`).*

![Contoh Prediksi Acak pada Test Set](assets/examples/test_random_predictions.png)
*Contoh hasil prediksi acak model champion pada split test (`assets/examples/test_random_predictions.png`).*

![Kesalahan dengan Confidence Tertinggi](assets/examples/test_errors_high_confidence.png)
*Analisis kesalahan prediksi dengan tingkat kepercayaan tertinggi untuk inspeksi kasus sulit (`assets/examples/test_errors_high_confidence.png`).*

### Tangkapan Layar Aplikasi (`assets/screenshots/`)
<!-- AUTO_SCREENSHOTS_START -->
![DriverDrowsy Lite Screenshot 1](assets/screenshots/Screenshot%202026-12-12%20201201.png)
*Tangkapan layar 1 (ssets/screenshots/Screenshot 2026-12-12 201201.png).*

![DriverDrowsy Lite Screenshot 2](assets/screenshots/Screenshot%202026-12-12%20201301.png)
*Tangkapan layar 2 (ssets/screenshots/Screenshot 2026-12-12 201301.png).*

![DriverDrowsy Lite Screenshot 3](assets/screenshots/Screenshot%202026-12-12%20201313.png)
*Tangkapan layar 3 (ssets/screenshots/Screenshot 2026-12-12 201313.png).*

![DriverDrowsy Lite Screenshot 4](assets/screenshots/Screenshot%202026-12-12%20201324.png)
*Tangkapan layar 4 (ssets/screenshots/Screenshot 2026-12-12 201324.png).*

<!-- AUTO_SCREENSHOTS_END -->

---

## 9. Artefak Model, Checksum, Backend API, Frontend & Struktur Aktual

### Artefak Model & Kontrak Inferensi
Folder `models/` **tidak di-ignore oleh Git**. `models/eye_state.onnx` (`~0.18 MB`) dikelola lewat **Git LFS** (`.gitattributes`), sedangkan `tiny_cnn.pt`, `mobilenet_v3_small.pt`, dan `model_metadata.json` tersimpan langsung di repository. Berdasarkan [`reports/onnx_validation.json`](reports/onnx_validation.json), paritas ONNX vs PyTorch mencapai `max_abs_prob_diff = 2.18e-6`, `decision_agreement = 1.0` (`100%`), serta median latensi ONNX CPU `0.22 ms` (`p95 = 0.30 ms`) pada benchmark inferensi model di notebook.

### Endpoint Backend FastAPI (`backend/app/`) & Fitur Frontend React (`frontend/src/`)
- **Endpoint API (`8/8 pytest` lulus):** `GET /health`, `GET /api/v1/model-info`, `POST /api/v1/predict` (multipart `file`, opsional `threshold`, `temperature`), `POST /api/v1/predict/batch` (hingga `60` frame + `window` PERCLOS), `POST /api/v1/perclos/simulate` (JSON `closed_flags`, `window`), dan `GET /api/v1/analytics/overview` (CSV/JSON laporan dibatasi aman maks `200` baris + daftar `plots`/`examples`), ditambah `/static/plots` dan `/static/examples`.
- **Konsol Frontend (`http://localhost:5173`):** 4 tab utama (*Eye Inspector* dengan slider threshold & temperature, peringatan *low-light* `< 45`, pratinjau tensor `64x64`, & *Session Log* + *Export CSV*; *PERCLOS Lab* dengan batch upload & *Interactive Frame Timeline Simulator*; *Benchmark & Robustness* dengan grafik Recharts & inspektor CSV; serta *Plots & Evidence* dengan modal zoom).

### Struktur Repository Aktual
```text
driver-drowsy-lite/
├── README.md
├── AGENTS.md
├── LICENSE
├── .gitignore
├── .gitattributes
├── .env.example
├── notebooks/
│   ├── README.md
│   └── day58_driver_drowsy_lite.ipynb
├── models/
│   ├── README.md
│   ├── eye_state.onnx                  # Champion TinyEyeNet ONNX (Git LFS)
│   ├── tiny_cnn.pt
│   ├── mobilenet_v3_small.pt
│   └── model_metadata.json
├── reports/
│   ├── README.md
│   └── ... (berkas audit, metrik, split, robustness & manifest)
├── assets/
│   ├── README.md
│   ├── plots/                          # 5 grafik evaluasi PNG
│   ├── examples/                       # 3 gambar sampel & error PNG
│   ├── screenshots/
│   └── diagrams/
├── backend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── requirements.txt
│   ├── app/ (main.py, api/, core/, inference/, schemas/, services/)
│   └── tests/ (test_api.py)
├── frontend/
│   ├── README.md
│   ├── AGENTS.md
│   ├── package.json
│   └── src/ (App.tsx, main.tsx, pages/, services/, styles/, types/)
├── docs/
│   ├── README.md
│   ├── id/ (11 berkas dokumentasi lengkap Bahasa Indonesia)
│   └── en/ (11 berkas dokumentasi lengkap English)
└── scripts/
    ├── README.md
    └── run_dev.ps1
```

---

## 10. Instalasi, Reproducibility, Backup, Disaster Recovery & Pengujian (Windows PowerShell)

### Prasyarat Hardware & Software
- **OS & Shell:** Windows 10/11 (PowerShell 5.1+ / 7+), Linux, atau macOS.
- **Software:** Python `3.11+`, Node.js `18+` & `npm`, Git + **Git LFS**.
- **Hardware:** CPU standar (RAM `>= 4 GB`); GPU CUDA opsional hanya jika melatih ulang notebook.

### Unduh Model, Verifikasi Checksum, Setup, Uji & Jalankan Tanpa Training Ulang
```powershell
git lfs install
git clone https://github.com/MENSTRUE/driver-drowsy-lite.git
cd driver-drowsy-lite
git lfs pull

# 1. Verifikasi SHA-256 artefak model (bandingkan dengan reports\artifact_manifest.json)
Get-FileHash models\eye_state.onnx, models\tiny_cnn.pt, models\mobilenet_v3_small.pt -Algorithm SHA256 |
    Select-Object @{Name="File";Expression={(Split-Path $_.Path -Leaf)}}, Hash | Format-Table -AutoSize

# 2. Setup Backend & Jalankan Automated Tests (8/8)
cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

# 3. Setup Frontend & Jalankan Production Build
cd frontend
npm install
npm run build
cd ..

# 4. Jalankan Backend (:8000) & Frontend (:5173)
.\scripts\run_dev.ps1
```

### Backup & Disaster Recovery
- **Kode, Notebook, Laporan & Checkpoint `.pt`:** Tersimpan di GitHub (`https://github.com/MENSTRUE/driver-drowsy-lite.git`).
- **Model ONNX (`eye_state.onnx`):** Tersimpan melalui **Git LFS**; simpan salinan cadangan lokal `models/` dan `reports/artifact_manifest.json` untuk pemulihan cepat bila kuota bandwidth LFS terbatas.
- **Pemulihan Total:** Clone repository -> `git lfs pull` -> cocokkan SHA-256 dengan `reports/artifact_manifest.json` -> bangun ulang `backend\.venv` dan `frontend\node_modules` -> jalankan `pytest -v` (`8/8`) dan `npm run build`.

---

## 11. Keterbatasan, Keamanan, Roadmap, Troubleshooting & FAQ

### Keterbatasan Utama & Keamanan
1. **Memerlukan Input Potongan Mata (*Eye Crop*):** Aplikasi belum menyertakan deteksi wajah/lokalisasi mata; mengunggah foto wajah penuh akan mengecilkan seluruh wajah ke `64x64` dan menghasilkan prediksi yang tidak valid.
2. **Bukan Detektor Kantuk Tervalidasi:** MRL Eyes 2018_01 berisi gambar diam tanpa label kantuk; utilitas PERCLOS bersifat eksperimental dan ambang kantuknya belum divalidasi.
3. **Sensitivitas Noise & Cahaya Gelap:** Uji ketahanan sintetis menunjukkan penurunan performa pada `noise_0.08` (`macro-F1 = 0.6373`) dan `dark_x0.4` (`0.8605`), serta variasi antar-subjek dan sensor (`sensor = 02` memiliki `recall_closed = 0.5349` pada test set).
4. **Keamanan & Privasi:** Gambar diproses di memori (`io.BytesIO`) tanpa disimpan ke disk server. Prototipe lokal ini belum memiliki autentikasi API, *rate limiting*, TLS, atau Docker.

### Roadmap Prioritas
- **P0:** Tambah tangkapan layar UI ke `assets/screenshots/` serta tambah modul deteksi wajah + *auto-crop* mata opsional.
- **P1:** Evaluasi eksternal dan validasi sekuens video berlabel kantuk untuk menguji utilitas PERCLOS.
- **P2:** Tambah autentikasi API, `Dockerfile` + `docker-compose.yml`, dan GitHub Actions CI (`pytest` + `npm run build`).

### Troubleshooting Ringkas & FAQ
- **Prediksi meleset saat mengunggah foto wajah penuh?** Pastikan yang diunggah adalah potongan satu mata (*eye crop*), bukan wajah penuh.
- **Frontend terbuka di `localhost:5174` dan `API OFFLINE`?** Tutup server lama pada port `8000` / `5173–5174` lalu jalankan `.\scripts\run_dev.ps1` dari folder proyek aktif (`day 58`).
- **File `models/eye_state.onnx` berukuran sangat kecil (`~130 B`)?** Jalankan `git lfs install` dan `git lfs pull`.
- **Detail lengkap:** Lihat [`docs/id/troubleshooting.md`](docs/id/troubleshooting.md) dan [`docs/id/limitations.md`](docs/id/limitations.md).

---

## 12. Lisensi & Referensi Dokumentasi

- **Lisensi Kode Repository:** [MIT License](LICENSE) — Copyright (c) 2026 Wafa Bila Syaefurokhman.
- **Atribusi Dataset:** MRL Eye Dataset, *Media Research Lab (MRL), VSB – Technical University of Ostrava* ([http://mrl.cs.vsb.cz/eyedataset](http://mrl.cs.vsb.cz/eyedataset)). Periksa ketentuan penggunaan resmi pada halaman sumber sebelum redistribusi.
- **Dokumentasi Lengkap:**
  - Bahasa Indonesia: [`docs/id/README.md`](docs/id/README.md)
  - English: [`docs/en/README.md`](docs/en/README.md)
  - Aturan AI Agent: [`AGENTS.md`](AGENTS.md)
