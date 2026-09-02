from pathlib import Path
from ultralytics import YOLO


# ====================================
# Paths
# ====================================

ML_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    ML_DIR
    / "models"
    / "food_yolo_100_finetune_5.pt"
)


# ====================================
# Load YOLO model
# ====================================

model = YOLO(MODEL_PATH)


# ====================================
# Detect foods
# ====================================

def detect_foods(image, confidence_threshold=0.25):

    results = model.predict(
        source=image,
        conf=confidence_threshold,
        verbose=False
    )

    detected_foods = []

    for result in results:

        for box in result.boxes:

            class_id = int(
                box.cls.item()
            )

            confidence = float(
                box.conf.item()
            )

            food_name = model.names[
                class_id
            ]

            coordinates = (
                box.xyxy[0]
                .cpu()
                .tolist()
            )

            detected_foods.append({
                "foodName": food_name,
                "confidence": confidence,
                "box": coordinates
            })

    return detected_foods
