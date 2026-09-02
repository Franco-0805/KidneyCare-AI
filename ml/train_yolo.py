from ultralytics import YOLO
import torch


# ==========================================
# Device
# ==========================================

device = "mps" if torch.backends.mps.is_available() else "cpu"

print("Using device:", device)


# ==========================================
# Load trained 100-class YOLO
# ==========================================

model = YOLO(
    "../runs/detect/runs/food_yolo_100_test/weights/best.pt"
)


# ==========================================
# Continue training
# ==========================================

results = model.train(
    data="dataset_yolo_100/data.yaml",

    epochs=5,
    imgsz=640,
    batch=8,

    device=device,
    workers=0,

    project="runs",
    name="food_yolo_100_finetune_5"
)