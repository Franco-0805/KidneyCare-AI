"""Targeted fine-tuning for the augmented 100-class V1 model."""

from pathlib import Path

import torch
from ultralytics import YOLO


ML_DIR = Path(__file__).resolve().parent
PROJECT_DIR = ML_DIR.parent
DATA_YAML = ML_DIR / "dataset_yolo_100_v1_compact" / "data.yaml"
STARTING_MODEL = (
    PROJECT_DIR
    / "runs"
    / "detect"
    / "runs"
    / "food_yolo_100_finetune_5"
    / "weights"
    / "best.pt"
)

device = "mps" if torch.backends.mps.is_available() else "cpu"
print("Using device:", device)

model = YOLO(str(STARTING_MODEL))
model.train(
    data=str(DATA_YAML),
    epochs=5,
    imgsz=320,
    batch=32,
    device=device,
    workers=0,
    project=str(PROJECT_DIR / "runs" / "detect" / "runs"),
    name="food_yolo_100_v1_fast",
    patience=3,
    freeze=10,
    seed=20260903,
    deterministic=True,
    hsv_h=0.015,
    hsv_s=0.6,
    hsv_v=0.4,
    degrees=5.0,
    translate=0.1,
    scale=0.4,
    fliplr=0.5,
    mosaic=0.5,
    mixup=0.05,
)
