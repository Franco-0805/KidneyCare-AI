from datasets import load_dataset
from pathlib import Path
from collections import defaultdict
import random


# ==========================================
# CONFIG
# ==========================================

TARGET_CLASSES = {
    "pizza": "Pizza",
    "sushi": "Sushi",
    "seaweed_salad": "Seaweed Salad",
    "steak": "Steak",
}

TRAIN_PER_CLASS = 80
VAL_PER_CLASS = 20
TEST_PER_CLASS = 20

SEED = 42


# ==========================================
# PATHS
# ==========================================

ML_DIR = Path(__file__).resolve().parent
DATASET_DIR = ML_DIR / "dataset"

TRAIN_DIR = DATASET_DIR / "train"
VAL_DIR = DATASET_DIR / "validation"
TEST_DIR = DATASET_DIR / "test"


# ==========================================
# CREATE DIRECTORIES
# ==========================================

for display_name in TARGET_CLASSES.values():

    (TRAIN_DIR / display_name).mkdir(
        parents=True,
        exist_ok=True
    )

    (VAL_DIR / display_name).mkdir(
        parents=True,
        exist_ok=True
    )

    (TEST_DIR / display_name).mkdir(
        parents=True,
        exist_ok=True
    )


# ==========================================
# LOAD FOOD-101 IN STREAMING MODE
# ==========================================

print("Loading Food-101 in streaming mode...")

train_stream = load_dataset(
    "ethz/food101",
    split="train",
    streaming=True
)

test_stream = load_dataset(
    "ethz/food101",
    split="validation",
    streaming=True
)

print("Streaming dataset loaded.")


# ==========================================
# HELPER
# ==========================================

def collect_samples(
    stream,
    needed_per_class
):
    collected = defaultdict(list)

    label_feature = stream.features["label"]

    for item in stream:

        label_id = item["label"]

        label_name = label_feature.int2str(
            label_id
        )

        if label_name not in TARGET_CLASSES:
            continue

        if (
            len(collected[label_name])
            >= needed_per_class
        ):
            continue

        image = item["image"].convert("RGB")

        collected[label_name].append(image)

        print(
            f"\rCollected: "
            + " | ".join(
                [
                    f"{name}="
                    f"{len(collected[name])}"
                    for name
                    in TARGET_CLASSES.keys()
                ]
            ),
            end=""
        )

        if all(
            len(collected[name])
            >= needed_per_class
            for name in TARGET_CLASSES
        ):
            break

    print()

    return collected


# ==========================================
# COLLECT TRAIN + VALIDATION
# ==========================================

print("\nCollecting train/validation images...")

train_val_samples = collect_samples(
    train_stream,
    TRAIN_PER_CLASS + VAL_PER_CLASS
)


# ==========================================
# COLLECT TEST
# ==========================================

print("\nCollecting test images...")

test_samples = collect_samples(
    test_stream,
    TEST_PER_CLASS
)


# ==========================================
# SAVE TRAIN + VALIDATION
# ==========================================

random.seed(SEED)

for source_name, display_name in TARGET_CLASSES.items():

    images = train_val_samples[source_name]

    random.shuffle(images)

    train_images = images[
        :TRAIN_PER_CLASS
    ]

    val_images = images[
        TRAIN_PER_CLASS:
        TRAIN_PER_CLASS + VAL_PER_CLASS
    ]

    for index, image in enumerate(
        train_images
    ):
        image.save(
            TRAIN_DIR
            / display_name
            / f"{index:04d}.jpg"
        )

    for index, image in enumerate(
        val_images
    ):
        image.save(
            VAL_DIR
            / display_name
            / f"{index:04d}.jpg"
        )


# ==========================================
# SAVE TEST
# ==========================================

for source_name, display_name in TARGET_CLASSES.items():

    images = test_samples[source_name]

    for index, image in enumerate(images):

        image.save(
            TEST_DIR
            / display_name
            / f"{index:04d}.jpg"
        )


# ==========================================
# SUMMARY
# ==========================================

print("\nDataset preparation complete.")

for source_name, display_name in TARGET_CLASSES.items():

    print(
        f"{display_name}: "
        f"{TRAIN_PER_CLASS} train, "
        f"{VAL_PER_CLASS} validation, "
        f"{TEST_PER_CLASS} test"
    )

print(
    f"\nTotal images: "
    f"{len(TARGET_CLASSES) * (TRAIN_PER_CLASS + VAL_PER_CLASS + TEST_PER_CLASS)}"
)