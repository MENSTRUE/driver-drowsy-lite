# Troubleshooting — DriverDrowsy Lite

| Symptom | Cause | Fix |
|---|---|---|
| Inaccurate predictions on full-face uploads | Model expects a `64x64` eye crop rather than a full face. | Upload a single-eye crop (e.g., an MRL Eyes `.png` sample). |
| Frontend opens on `localhost:5174` with `API OFFLINE` | Port `8000` / `5173` is still occupied by an older server process. | Stop processes on ports `8000`, `5173`, `5174` and run `.\scripts\run_dev.ps1`. |
| `eye_state.onnx` is ~130 bytes | Git LFS object was not pulled. | Run `git lfs install` and `git lfs pull`. |
| `BlockingPortal` warning in `pytest` | Internal `starlette`/`anyio` deprecation notice. | Safe to ignore when all `8/8` tests pass. |
