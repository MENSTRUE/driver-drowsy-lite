# Limitations & Claim Boundaries — DriverDrowsy Lite

## 1. Technical & Data Limitations
- **Requires Eye Crops:** No built-in face/eye localization; uploading a full face image violates the `64x64` eye-crop contract.
- **PERCLOS Unvalidated for Drowsiness:** MRL Eyes 2018_01 lacks drowsiness labels; PERCLOS utilities are unvalidated on drowsiness sequences.
- **Subject, Sensor & Perturbation Sensitivity:** Degradation appears under `noise_0.08` (`macro-F1 = 0.6373`), `dark_x0.4` (`0.8605`), and `sensor = 02` (`recall_closed = 0.5349`) on the test set.
- **Local Prototype Only:** Not suitable for vehicle safety or unmonitored production deployment.

## 2. Claim Boundaries
- Per-image eye state (`open`/`closed`) **!=** drowsiness detection or driving fitness.
- Test performance across `6` held-out subjects **!=** guaranteed generalization across all cameras/environments.
