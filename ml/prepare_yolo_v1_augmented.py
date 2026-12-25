"""Build a reproducible YOLO dataset augmented with Food-101 images."""

import argparse
import os
import random
import shutil
from pathlib import Path

import yaml


ML_DIR = Path(__file__).resolve().parent
SOURCE = ML_DIR / "dataset_yolo_100"
FOOD101 = ML_DIR / "data" / "food-101"
OUTPUT = ML_DIR / "dataset_yolo_100_v1_augmented"
SEED = 20260903

# Extra images are deliberately concentrated on weak or important V1 classes.
# Counts are (train, validation, test). Food-101's official test images are
# split deterministically between our validation and external-style test sets.
AUGMENTATION = {
    "steak": (500, 100, 100),
    "pizza": (250, 50, 50),
    "hamburger": (250, 50, 50),
    "fried_rice": (200, 40, 40),
    "grilled_salmon": (200, 40, 40),
    "sushi": (200, 40, 40),
    "caesar_salad": (100, 20, 20),
    "greek_salad": (100, 20, 20),
}

CLASS_MAPPING = {
    "steak": "steak",
    "pizza": "pizza",
    "hamburger": "hamburger",
    "fried_rice": "fried rice",
    "grilled_salmon": "grilled salmon",
    "sushi": "sushi",
    "caesar_salad": "green salad",
    "greek_salad": "green salad",
}


def read_split(path):
    return [line.strip() for line in path.read_text().splitlines() if line.strip()]


def link_file(source, destination):
    destination.parent.mkdir(parents=True, exist_ok=True)
    try:
        os.link(source, destination)
    except OSError:
        shutil.copy2(source, destination)


def main(overwrite=False):
    if OUTPUT.exists():
        if not overwrite:
            raise FileExistsError(f"Output already exists: {OUTPUT}")
        shutil.rmtree(OUTPUT)

    config = yaml.safe_load((SOURCE / "data.yaml").read_text())
    names = config["names"]
    name_to_id = {name.casefold(): index for index, name in enumerate(names)}

    for split in ("train", "val", "test"):
        for kind in ("images", "labels"):
            destination = OUTPUT / kind / split
            destination.mkdir(parents=True, exist_ok=True)
            for source in (SOURCE / kind / split).iterdir():
                link_file(source, destination / source.name)

    train_items = read_split(FOOD101 / "meta" / "train.txt")
    test_items = read_split(FOOD101 / "meta" / "test.txt")
    rng = random.Random(SEED)
    added = {split: 0 for split in ("train", "val", "test")}

    for source_class, counts in AUGMENTATION.items():
        target_name = CLASS_MAPPING[source_class]
        class_id = name_to_id[target_name.casefold()]
        class_train = [x for x in train_items if x.startswith(source_class + "/")]
        class_test = [x for x in test_items if x.startswith(source_class + "/")]
        rng.shuffle(class_train)
        rng.shuffle(class_test)
        train_count, val_count, test_count = counts
        selections = {
            "train": class_train[:train_count],
            "val": class_test[:val_count],
            "test": class_test[val_count:val_count + test_count],
        }

        for split, identifiers in selections.items():
            for identifier in identifiers:
                source_image = FOOD101 / "images" / f"{identifier}.jpg"
                safe_name = identifier.replace("/", "_")
                output_stem = f"food101_{safe_name}"
                link_file(
                    source_image,
                    OUTPUT / "images" / split / f"{output_stem}.jpg",
                )
                # Food-101 is a classification dataset. A small margin avoids
                # teaching an exact image-border box while retaining the whole
                # single-food subject.
                (OUTPUT / "labels" / split / f"{output_stem}.txt").write_text(
                    f"{class_id} 0.5 0.5 0.96 0.96\n"
                )
                added[split] += 1

    output_config = {
        **config,
        "path": str(OUTPUT),
    }
    (OUTPUT / "data.yaml").write_text(
        yaml.safe_dump(output_config, allow_unicode=True, sort_keys=False)
    )
    print("Created:", OUTPUT)
    print("Food-101 images added:", added)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--overwrite", action="store_true")
    main(overwrite=parser.parse_args().overwrite)
