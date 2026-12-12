# Dataset Card & Provenance — DriverDrowsy Lite

## 1. Identity, Official Source & License
- **Dataset:** **MRL Eye Dataset (`mrlEyes_2018_01`)** — *Media Research Lab (MRL), VSB – Technical University of Ostrava*.
- **Official Source:** [MRL Eye Dataset — VSB](http://mrl.cs.vsb.cz/eyedataset) and archive `Day58_EyeClosure/mrlEyes_2018_01.zip` (`341,866,898` bytes, source SHA-256 `17ff89928005cb6e63a53fe020e419060279ff59e57555cfa49693fc1865fdfc` per `PACKAGE_MANIFEST.json`).
- **License & Attribution:** Attribute *MRL Eye Dataset, Media Research Lab, VSB – Technical University of Ostrava*. Verify redistribution terms directly on the official MRL page (*not independently verified outside the manifest/notebook notes*).
- **Scope & Limitations:** Contains eye-crop images (`52–299` px) with filename metadata (`subject`, `gender`, `glasses`, `eye` open/closed, `reflections`, `lighting`, `sensor`), **without drowsiness labels**.

## 2. Integrity, Duplicate Audit & Subject Split
- Out of `84,898` PNGs (`37` subjects, `0` corrupt/`unparsed` files), `38` exact MD5 duplicate groups were found (`33` conflicting-label groups, `0` cross-subject duplicate groups); `71` images were removed, leaving **`84,827` clean images** (`41,911` `closed`, `42,916` `open`).
- Subject-disjoint split (`seed = 42`): `train` (`25` subjects, `59,420` images), `val` (`6` subjects, `12,503` images), `test` (`6` subjects, `12,904` images). See [`../../reports/dataset_audit.json`](../../reports/dataset_audit.json), [`../../reports/leakage_audit.json`](../../reports/leakage_audit.json), and [`../../reports/split_summary.csv`](../../reports/split_summary.csv).

## 3. Storage & Re-Acquisition
- Raw data is excluded from Git (`datasets/` is forbidden at the root).
- Download from [MRL Eye Dataset](http://mrl.cs.vsb.cz/eyedataset) or use the archive matching `PACKAGE_MANIFEST.json`, then run [`../../notebooks/day58_driver_drowsy_lite.ipynb`](../../notebooks/day58_driver_drowsy_lite.ipynb).
