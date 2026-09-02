import os
import random
import shutil

SOURCE_DIR = "data/food-101/images"
OUTPUT_DIR = "dataset_30"

SELECTED_CLASSES = [
    "beet_salad",
    "bibimbap",
    "caesar_salad",
    "chicken_curry",
    "chicken_wings",
    "club_sandwich",
    "dumplings",
    "edamame",
    "eggs_benedict",
    "fish_and_chips",
    "french_fries",
    "fried_rice",
    "greek_salad",
    "grilled_salmon",
    "hamburger",
    "hot_dog",
    "miso_soup",
    "omelette",
    "pad_thai",
    "peking_duck",
    "pho",
    "pizza",
    "pork_chop",
    "ramen",
    "sashimi",
    "seaweed_salad",
    "spaghetti_bolognese",
    "steak",
    "sushi",
    "tuna_tartare",
]

TRAIN_RATIO = 0.70
VAL_RATIO = 0.15
TEST_RATIO = 0.15

random.seed(42)

for class_name in SELECTED_CLASSES:

    source_class_dir = os.path.join(SOURCE_DIR, class_name)

    images = [
        file
        for file in os.listdir(source_class_dir)
        if file.lower().endswith((".jpg", ".jpeg", ".png"))
    ]

    random.shuffle(images)

    total = len(images)

    train_end = int(total * TRAIN_RATIO)
    val_end = train_end + int(total * VAL_RATIO)

    splits = {
        "train": images[:train_end],
        "validation": images[train_end:val_end],
        "test": images[val_end:]
    }

    for split_name, split_images in splits.items():

        destination = os.path.join(
            OUTPUT_DIR,
            split_name,
            class_name
        )

        os.makedirs(destination, exist_ok=True)

        for image_name in split_images:

            source = os.path.join(
                source_class_dir,
                image_name
            )

            target = os.path.join(
                destination,
                image_name
            )

            shutil.copy2(source, target)

    print(
        f"{class_name}: "
        f"train={len(splits['train'])}, "
        f"validation={len(splits['validation'])}, "
        f"test={len(splits['test'])}"
    )

print("\n30-class dataset preparation complete!")