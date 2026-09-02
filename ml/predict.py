from pathlib import Path

import torch
import torch.nn as nn
from PIL import Image
from torchvision.models import (
    mobilenet_v3_small,
    MobileNet_V3_Small_Weights
)


# ====================================
# Class names
# ====================================

class_names = [
    "Pizza",
    "Seaweed Salad",
    "Steak",
    "Sushi"
]


# ====================================
# Model path
# ====================================

# Current file:
# KidneyCare-AI/ml/predict.py
#
# Therefore:
# ML_DIR = KidneyCare-AI/ml/

ML_DIR = Path(__file__).resolve().parent

MODEL_PATH = (
    ML_DIR
    / "models"
    / "food_classifier.pth"
)


# ====================================
# Device
# ====================================

device = torch.device("cpu")


# ====================================
# Load MobileNet architecture
# ====================================

weights = MobileNet_V3_Small_Weights.DEFAULT

model = mobilenet_v3_small(
    weights=weights
)


# Original MobileNet output layer
# is replaced with our 4 food classes

model.classifier[3] = nn.Linear(
    in_features=1024,
    out_features=len(class_names)
)


# ====================================
# Load trained weights
# ====================================

model.load_state_dict(
    torch.load(
        MODEL_PATH,
        map_location=device,
        weights_only=False
    )
)

model.to(device)

model.eval()


# ====================================
# Image preprocessing
# ====================================

transform = weights.transforms()


# ====================================
# Food prediction
# ====================================

def predict_food(image: Image.Image) -> str:

    # Make sure image has 3 RGB channels
    image = image.convert("RGB")

    # PIL Image
    # ↓
    # Tensor [3, 224, 224]
    image_tensor = transform(image)

    # Add batch dimension
    #
    # [3, 224, 224]
    # ↓
    # [1, 3, 224, 224]

    image_tensor = image_tensor.unsqueeze(0)

    image_tensor = image_tensor.to(device)


    # ====================================
    # Model inference
    # ====================================

    with torch.no_grad():

        output = model(
            image_tensor
        )


    # ====================================
    # Convert logits → probability
    # ====================================

    probabilities = torch.softmax(
        output,
        dim=1
    )


    # Find class with highest probability

    confidence, predicted_index = torch.max(
        probabilities,
        dim=1
    )


    predicted_class = class_names[
        predicted_index.item()
    ]


    # Debug information

    print(
        "Prediction:",
        predicted_class
    )

    print(
        "Confidence:",
        f"{confidence.item() * 100:.2f}%"
    )


    # FastAPI needs the food name
    return predicted_class