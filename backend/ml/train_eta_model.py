"""
Train ETA prediction model using scikit-learn and export to ONNX.

Features (Africa/Nairobi timezone):
  - distance_km
  - map_eta_min
  - hour (0-23)
  - day_of_week (Monday = 0 .. Sunday = 6)

Chronological split: older 80% trips for training, newer 20% for testing.
Compares Model MAE against Map ETA MAE and records whether ONNX should be active.
If insufficient real delivered trips exist (< 20), clearly labeled SYNTHETIC_TEST_DATA
is used ONLY to validate the training & ONNX export pipeline, and active serving
remains on Map ETA fallback until enough real data is collected.
"""

from __future__ import annotations

import argparse
import json
import math
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

import numpy as np
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from skl2onnx import convert_sklearn
from skl2onnx.common.data_types import FloatTensorType

NAIROBI_TZ = ZoneInfo("Africa/Nairobi")
MIN_REAL_TRIPS = 20


def to_nairobi_hour_dow(iso_ts: str) -> tuple[int, int]:
    dt = datetime.fromisoformat(iso_ts.replace("Z", "+00:00")).astimezone(NAIROBI_TZ)
    return dt.hour, dt.weekday()  # Monday = 0


def generate_synthetic_test_trips(count: int = 80) -> list[dict]:
    """Clearly labeled synthetic trips used ONLY when real DB trips < MIN_REAL_TRIPS."""
    rng = np.random.default_rng(42)
    base = datetime(2026, 1, 1, 8, 0, tzinfo=timezone.utc)
    trips = []
    for i in range(count):
        placed = base + timedelta(hours=i * 3)
        hour, dow = to_nairobi_hour_dow(placed.isoformat())
        distance_km = float(np.round(rng.uniform(1.0, 18.0), 2))
        map_eta_min = float(np.round(distance_km * 2.6 + 6.0, 2))
        rush = 7.5 if (11 <= hour <= 14 or 17 <= hour <= 20) else 0.0
        weekend = -2.0 if dow >= 5 else 0.0
        noise = float(rng.normal(0.0, 1.5))
        actual_min = max(5.0, float(np.round(map_eta_min + rush + weekend + noise, 2)))
        trips.append(
            {
                "placedAt": placed.isoformat(),
                "distanceKm": distance_km,
                "mapEtaMinutes": map_eta_min,
                "actualDeliveryMinutes": actual_min,
                "synthetic": True,
            }
        )
    return trips


def load_trips(input_path: Path | None) -> tuple[list[dict], str, int]:
    real_trips: list[dict] = []
    if input_path and input_path.exists():
        raw = json.loads(input_path.read_text(encoding="utf-8"))
        for row in raw:
            if (
                row.get("distanceKm") is not None
                and row.get("mapEtaMinutes") is not None
                and row.get("actualDeliveryMinutes") is not None
                and row.get("placedAt")
            ):
                real_trips.append(row)

    real_trips.sort(key=lambda r: r["placedAt"])
    if len(real_trips) >= MIN_REAL_TRIPS:
        return real_trips, "real", len(real_trips)

    return generate_synthetic_test_trips(80), "SYNTHETIC_TEST_DATA", len(real_trips)


def build_feature_matrix(trips: list[dict]) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    features = []
    y_actual = []
    y_map = []
    for t in trips:
        hour, dow = to_nairobi_hour_dow(t["placedAt"])
        features.append(
            [
                float(t["distanceKm"]),
                float(t["mapEtaMinutes"]),
                float(hour),
                float(dow),
            ]
        )
        y_actual.append(float(t["actualDeliveryMinutes"]))
        y_map.append(float(t["mapEtaMinutes"]))
    return (
        np.asarray(features, dtype=np.float32),
        np.asarray(y_actual, dtype=np.float32),
        np.asarray(y_map, dtype=np.float32),
    )


def main() -> None:
    parser = argparse.ArgumentParser(description="Train ETA model and export ONNX")
    parser.add_argument("--input", type=Path, default=Path(__file__).parent / "trips_export.json")
    parser.add_argument("--output-dir", type=Path, default=Path(__file__).parent)
    args = parser.parse_args()

    trips, data_source, real_count = load_trips(args.input)
    X, y, map_eta = build_feature_matrix(trips)

    split_idx = max(1, math.floor(len(trips) * 0.8))
    X_train, X_test = X[:split_idx], X[split_idx:]
    y_train, y_test = y[:split_idx], y[split_idx:]
    map_test = map_eta[split_idx:]

    model = GradientBoostingRegressor(
        n_estimators=80,
        max_depth=3,
        learning_rate=0.08,
        random_state=42,
    )
    model.fit(X_train, y_train)
    preds = model.predict(X_test)

    model_mae = float(round(mean_absolute_error(y_test, preds), 4))
    map_eta_mae = float(round(mean_absolute_error(y_test, map_test), 4))

    initial_type = [("float_input", FloatTensorType([None, 4]))]
    onnx_model = convert_sklearn(model, initial_types=initial_type, target_opset=15)

    args.output_dir.mkdir(parents=True, exist_ok=True)
    onnx_path = args.output_dir / "eta_model.onnx"
    meta_path = args.output_dir / "eta_model.meta.json"

    onnx_path.write_bytes(onnx_model.SerializeToString())

    use_onnx = data_source == "real" and real_count >= MIN_REAL_TRIPS and model_mae < map_eta_mae
    meta = {
        "dataSource": data_source,
        "realTripCount": real_count,
        "minRealTripsRequired": MIN_REAL_TRIPS,
        "trainSamples": int(len(X_train)),
        "testSamples": int(len(X_test)),
        "modelMaeMinutes": model_mae,
        "mapEtaMaeMinutes": map_eta_mae,
        "useOnnxModel": use_onnx,
        "timezone": "Africa/Nairobi",
        "features": ["distance_km", "map_eta_min", "hour", "day_of_week_mon0"],
        "trainedAt": datetime.now(timezone.utc).isoformat(),
    }
    meta_path.write_text(json.dumps(meta, indent=2), encoding="utf-8")
    print(json.dumps(meta))


if __name__ == "__main__":
    main()
