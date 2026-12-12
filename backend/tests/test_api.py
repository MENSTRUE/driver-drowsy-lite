import io
import sys
from pathlib import Path

from fastapi.testclient import TestClient
from PIL import Image

BACKEND_DIR = Path(__file__).resolve().parents[1]
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app.main import app  # noqa: E402


def _make_eye_png(shade: int = 120) -> bytes:
    img = Image.new("L", (84, 84), color=shade)
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    return buf.getvalue()


def test_health_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/health")
        assert resp.status_code == 200
        body = resp.json()
        assert body["onnx_loaded"] is True
        assert body["architecture"] == "tiny_cnn"
        assert body["input_size"] == 64


def test_model_info_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/model-info")
        assert resp.status_code == 200
        body = resp.json()
        assert body["onnx_loaded"] is True
        assert body["classes"] == ["open", "closed"]


def test_predict_valid_eye_crop() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/predict",
            files={"file": ("s0001_eye.png", _make_eye_png(125), "image/png")},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["verdict"] in ("OPEN", "CLOSED")
        assert 0.0 <= body["prob_closed"] <= 1.0
        assert abs((body["prob_closed"] + body["prob_open"]) - 1.0) < 1e-4
        assert body["preprocessed_preview_data_url"].startswith("data:image/png;base64,")


def test_predict_rejects_invalid_image() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/predict",
            files={"file": ("corrupt.txt", b"not-an-image", "text/plain")},
        )
        assert resp.status_code == 422


def test_predict_rejects_invalid_threshold() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/predict",
            files={"file": ("eye.png", _make_eye_png(), "image/png")},
            data={"threshold": "1.5"},
        )
        assert resp.status_code == 422


def test_batch_sequence_and_perclos() -> None:
    with TestClient(app) as client:
        files = [
            ("files", (f"frame_{i}.png", _make_eye_png(60 + i * 25), "image/png"))
            for i in range(5)
        ]
        resp = client.post("/api/v1/predict/batch", files=files, data={"window": "3"})
        assert resp.status_code == 200
        body = resp.json()
        assert body["count"] == 5
        assert len(body["perclos_series"]) == 3


def test_perclos_simulate_endpoint() -> None:
    with TestClient(app) as client:
        resp = client.post(
            "/api/v1/perclos/simulate",
            json={"closed_flags": [0, 1, 1, 0], "window": 2},
        )
        assert resp.status_code == 200
        body = resp.json()
        assert body["perclos_series"] == [0.5, 1.0, 0.5]


def test_analytics_overview() -> None:
    with TestClient(app) as client:
        resp = client.get("/api/v1/analytics/overview")
        assert resp.status_code == 200
        body = resp.json()
        assert "csv_reports" in body
        assert "json_reports" in body
        assert "plots" in body
        assert "examples" in body
