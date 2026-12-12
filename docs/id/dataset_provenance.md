# Dataset Card & Provenance — DriverDrowsy Lite

## 1. Identitas, Sumber Resmi & Lisensi
- **Dataset:** **MRL Eye Dataset (`mrlEyes_2018_01`)** — *Media Research Lab (MRL), VSB – Technical University of Ostrava*.
- **Sumber Resmi:** [MRL Eye Dataset — VSB](http://mrl.cs.vsb.cz/eyedataset) serta arsip `Day58_EyeClosure/mrlEyes_2018_01.zip` (`341,866,898` bytes, SHA-256 sumber `17ff89928005cb6e63a53fe020e419060279ff59e57555cfa49693fc1865fdfc` sesuai `PACKAGE_MANIFEST.json`).
- **Lisensi & Atribusi:** Wajib mencantumkan atribusi kepada *MRL Eye Dataset, Media Research Lab, VSB – Technical University of Ostrava*. Ketentuan lisensi distribusi ulang wajib diperiksa langsung di halaman sumber resmi MRL (*belum diverifikasi secara terpisah di luar catatan manifest/notebook*).
- **Kegunaan & Batasan Dataset:** Berisi potongan citra mata (`52–299` px) dengan metadata nama file (`subjek`, `gender`, `glasses`, `eye` terbuka/tertutup, `reflections`, `lighting`, `sensor`), **tanpa label kantuk (*drowsiness*)**.

## 2. Audit Integritas, Duplikat & Split Subjek
- Dari `84,898` PNG (`37` subjek, `0` file rusak/`unparsed`), ditemukan `38` grup duplikat MD5 (`33` grup berlabel konflik, `0` duplikat lintas subjek); `71` gambar dihapus sehingga tersisa **`84,827` gambar bersih** (`41,911` `closed`, `42,916` `open`).
- Split dilakukan secara *disjoint* per subjek (`seed = 42`): `train` (`25` subjek, `59,420` gambar), `val` (`6` subjek, `12,503` gambar), `test` (`6` subjek, `12,904` gambar). Rincian di [`../../reports/dataset_audit.json`](../../reports/dataset_audit.json), [`../../reports/leakage_audit.json`](../../reports/leakage_audit.json), dan [`../../reports/split_summary.csv`](../../reports/split_summary.csv).

## 3. Penyimpanan & Cara Memperoleh Kembali
- Data mentah tidak disimpan di Git (`datasets/` dilarang di root).
- Unduh dari [MRL Eye Dataset](http://mrl.cs.vsb.cz/eyedataset) atau gunakan arsip yang sesuai dengan `PACKAGE_MANIFEST.json`, lalu jalankan [`../../notebooks/day58_driver_drowsy_lite.ipynb`](../../notebooks/day58_driver_drowsy_lite.ipynb).
