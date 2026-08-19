import os
import random
import requests
import shutil
from pathlib import Path

LOW_RISK = [
    "apple",
    "vegetable salad",
    "oatmeal"
]

MODERATE_RISK = [
    "sushi",
    "fried rice",
    "chicken rice"
]

HIGH_RISK = [
    "fried chicken",
    "hamburger",
    "pizza"
]

BASE_DIR = Path("dataset")

RISK_GROUPS = {
    "low_risk": LOW_RISK,
    "moderate_risk": MODERATE_RISK,
    "high_risk": HIGH_RISK
}

API_URL = "https://api.openverse.org/v1/images/"


def download_images(query, output_dir, limit=20):

    params = {
        "q": query,
        "page_size": limit
    }

    response = requests.get(
        API_URL,
        params=params,
        timeout=30
    )

    data = response.json()

    count = 0

    for image in data.get("results", []):

        url = image.get("url")

        if not url:
            continue

        try:

            image_response = requests.get(
                url,
                timeout=10
            )

            extension = ".jpg"

            filename = (
                output_dir /
                f"{query}_{count}{extension}"
            )

            with open(filename, "wb") as file:
                file.write(image_response.content)

            count += 1

        except Exception:
            continue


for risk_level, foods in RISK_GROUPS.items():

    train_dir = BASE_DIR / "train" / risk_level
    val_dir = BASE_DIR / "validation" / risk_level

    train_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    val_dir.mkdir(
        parents=True,
        exist_ok=True
    )

    temp_dir = BASE_DIR / "temp"

    temp_dir.mkdir(
        exist_ok=True
    )

    for food in foods:

        print(f"Downloading {food}")

        download_images(
            food,
            temp_dir,
            limit=20
        )

    images = list(temp_dir.glob("*"))

    random.shuffle(images)

    train_images = images[:50]

    validation_images = images[50:60]

    for image in train_images:

        shutil.move(
            image,
            train_dir / image.name
        )

    for image in validation_images:

        shutil.move(
            image,
            val_dir / image.name
        )

    shutil.rmtree(temp_dir)

print("Dataset created successfully.")