# Reproducibility, Backup & Disaster Recovery — DriverDrowsy Lite

## 1. Zero-Training Inference Reproduction (Windows PowerShell)
```powershell
git lfs install
git clone https://github.com/MENSTRUE/driver-drowsy-lite.git
cd driver-drowsy-lite
git lfs pull

Get-FileHash models\eye_state.onnx, models\tiny_cnn.pt, models\mobilenet_v3_small.pt -Algorithm SHA256 | Format-Table -AutoSize

cd backend
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
.\.venv\Scripts\python.exe -m pytest -v
cd ..

cd frontend
npm install
npm run build
cd ..

.\scripts\run_dev.ps1
```

## 2. Notebook Reproduction & Disaster Recovery
- Re-run `notebooks/day58_driver_drowsy_lite.ipynb` (`seed = 42`) with MRL Eyes `2018_01` per `reports/experiment_config.json` and `reports/dataset_audit.json`.
- Maintain an offline backup of `models/` and `reports/artifact_manifest.json` against LFS quota limits and verify SHA-256 hashes during recovery.
