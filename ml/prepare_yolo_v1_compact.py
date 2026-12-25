"""Create a compact fine-tuning set with target classes plus rehearsal data."""

import os
import random
import shutil
from collections import defaultdict
from pathlib import Path

import yaml


ML_DIR = Path(__file__).resolve().parent
SOURCE = ML_DIR / "dataset_yolo_100_v1_augmented"
OUTPUT = ML_DIR / "dataset_yolo_100_v1_compact"
SEED = 20260903
TARGET_NAMES = {
    "steak", "pizza", "hamburger", "fried rice", "grilled salmon",
    "sushi", "green salad",
}
REHEARSAL_PER_CLASS = {"train": 5, "val": 3, "test": 3}


def link(source, destination):
    try:
        os.link(source, destination)
    except OSError:
        shutil.copy2(source, destination)


def main():
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    config = yaml.safe_load((SOURCE / "data.yaml").read_text())
    names = config["names"]
    targets = {names.index(name) for name in TARGET_NAMES}
    rng = random.Random(SEED)

    for split in ("train", "val", "test"):
        image_out = OUTPUT / "images" / split
        label_out = OUTPUT / "labels" / split
        image_out.mkdir(parents=True)
        label_out.mkdir(parents=True)
        by_class = defaultdict(list)
        mandatory = set()

        for label in (SOURCE / "labels" / split).glob("*.txt"):
            class_ids = {
                int(line.split()[0])
                for line in label.read_text().splitlines()
                if line.strip()
            }
            if label.stem.startswith("food101_") or class_ids & targets:
                mandatory.add(label.stem)
            for class_id in class_ids:
                if class_id not in targets:
                    by_class[class_id].append(label.stem)

        selected = set(mandatory)
        for candidates in by_class.values():
            rng.shuffle(candidates)
            selected.update(candidates[:REHEARSAL_PER_CLASS[split]])

        for stem in sorted(selected):
            source_label = SOURCE / "labels" / split / f"{stem}.txt"
            source_image = next((SOURCE / "images" / split).glob(f"{stem}.*"))
            link(source_label, label_out / source_label.name)
            link(source_image, image_out / source_image.name)
        print(split, "images:", len(selected))

    config["path"] = str(OUTPUT)
    (OUTPUT / "data.yaml").write_text(
        yaml.safe_dump(config, allow_unicode=True, sort_keys=False)
    )


if __name__ == "__main__":
    main()
