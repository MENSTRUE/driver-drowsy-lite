# Metodologi Riset — DriverDrowsy Lite

## 1. Perumusan Tugas & Split Anti-Leakage
Klasifikasi biner status mata (`closed = 1` vs `open = 0`) pada potongan citra mata. Karena frame dari orang yang sama sangat berkorelasi, pembagian data dilakukan ketat per subjek (*subject-disjoint*) agar evaluasi mencerminkan generalisasi ke subjek baru.

## 2. Pra-pemrosesan & Arsitektur
- Citra dikonversi ke *grayscale* (`L`), di-*resize* bilinear ke `64x64`, dan diskalakan ke `[0.0, 1.0]`.
- Augmentasi (`flip`, `affine`, kecerahan/kontras, *noise*) dan *class weighting* hanya diterapkan pada split `train`.
- Model yang dibandingkan: `majority`, `hog_logreg`, `tiny_cnn` (`TinyEyeNet` *depthwise-separable*, `43,234` parameter), dan `mobilenet_v3_small` (`1,519,906` parameter).

## 3. Kalibrasi Probabilitas & Threshold
- Pemilihan champion dilakukan murni berdasarkan *validation macro-F1*.
- *Temperature scaling* (`T = 1.510`) dan *threshold* (`0.555`) dioptimalkan pada `val` sebelum evaluasi akhir satu kali pada `test` dengan *bootstrap 95% CI* per subjek.
