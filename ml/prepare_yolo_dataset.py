from pathlib import Path
from collections import defaultdict
from PIL import Image
import hashlib
import random
import shutil
import yaml


# =========================================================
# Configuration
# =========================================================

SOURCE_ROOT = Path("data/uecfood256/UECFOOD256")
OUTPUT_ROOT = Path("dataset_yolo_multi")

SEED = 42
TRAIN_RATIO = 0.70
VAL_RATIO = 0.15

random.seed(SEED)


# =========================================================
# Read category names
# =========================================================

category_file = SOURCE_ROOT / "category.txt"

categories = {}

with open(category_file, "r", encoding="utf-8") as f:
    next(f)  # skip: id name

    for line in f:
        line = line.strip()

        if not line:
            continue

        parts = line.split("\t", 1)

        class_id = int(parts[0])
        class_name = parts[1]

        categories[class_id] = class_name


print("Number of classes:", len(categories))


# =========================================================
# Collect annotations by IMAGE CONTENT
# =========================================================

# hash ->
# {
#     "image_path": Path,
#     "annotations": [(class_id, x1, y1, x2, y2), ...]
# }

images = {}


for class_id in sorted(categories.keys()):

    class_dir = SOURCE_ROOT / str(class_id)
    bb_file = class_dir / "bb_info.txt"

    if not bb_file.exists():
        continue

    with open(bb_file, "r", encoding="utf-8") as f:

        next(f)  # skip header

        for line in f:

            parts = line.strip().split()

            if len(parts) != 5:
                continue

            image_id, x1, y1, x2, y2 = parts

            image_path = class_dir / f"{image_id}.jpg"

            if not image_path.exists():
                continue

            # Calculate hash from actual image bytes
            image_hash = hashlib.md5(
                image_path.read_bytes()
            ).hexdigest()

            if image_hash not in images:
                images[image_hash] = {
                    "image_path": image_path,
                    "annotations": []
                }

            images[image_hash]["annotations"].append(
                (
                    class_id - 1,   # UEC 1-256 -> YOLO 0-255
                    float(x1),
                    float(y1),
                    float(x2),
                    float(y2)
                )
            )


print("Unique images after hash merge:", len(images))


# =========================================================
# Remove duplicate annotations
# =========================================================

for image_hash, data in images.items():

    unique_annotations = []

    seen = set()

    for ann in data["annotations"]:

        if ann not in seen:
            seen.add(ann)
            unique_annotations.append(ann)

    data["annotations"] = unique_annotations


# =========================================================
# Global train / val / test split
# =========================================================

image_hashes = list(images.keys())

random.shuffle(image_hashes)

total = len(image_hashes)

train_end = int(total * TRAIN_RATIO)
val_end = train_end + int(total * VAL_RATIO)

splits = {
    "train": image_hashes[:train_end],
    "val": image_hashes[train_end:val_end],
    "test": image_hashes[val_end:]
}


print(
    "Split:",
    {name: len(items) for name, items in splits.items()}
)


# =========================================================
# Create folders
# =========================================================

if OUTPUT_ROOT.exists():
    shutil.rmtree(OUTPUT_ROOT)


for split in ["train", "val", "test"]:

    (OUTPUT_ROOT / "images" / split).mkdir(
        parents=True,
        exist_ok=True
    )

    (OUTPUT_ROOT / "labels" / split).mkdir(
        parents=True,
        exist_ok=True
    )


# =========================================================
# Convert to YOLO format
# =========================================================

skipped_boxes = 0


for split_name, hashes in splits.items():

    print(f"Processing {split_name}...")

    for image_hash in hashes:

        data = images[image_hash]

        source_image = data["image_path"]

        # Use hash as filename to avoid filename collisions
        output_name = f"{image_hash}.jpg"

        output_image = (
            OUTPUT_ROOT /
            "images" /
            split_name /
            output_name
        )

        shutil.copy2(
            source_image,
            output_image
        )


        # Get actual image dimensions
        with Image.open(source_image) as img:

            image_width, image_height = img.size


        yolo_lines = []


        for (
            class_id,
            x1,
            y1,
            x2,
            y2
        ) in data["annotations"]:

            # Clamp coordinates to image boundaries
            x1 = max(0, min(x1, image_width))
            x2 = max(0, min(x2, image_width))

            y1 = max(0, min(y1, image_height))
            y2 = max(0, min(y2, image_height))


            box_width = x2 - x1
            box_height = y2 - y1


            if box_width <= 0 or box_height <= 0:

                skipped_boxes += 1
                continue


            x_center = (x1 + x2) / 2
            y_center = (y1 + y2) / 2


            # Normalize
            x_center /= image_width
            y_center /= image_height

            box_width /= image_width
            box_height /= image_height


            yolo_lines.append(
                f"{class_id} "
                f"{x_center:.6f} "
                f"{y_center:.6f} "
                f"{box_width:.6f} "
                f"{box_height:.6f}"
            )


        label_path = (
            OUTPUT_ROOT /
            "labels" /
            split_name /
            f"{image_hash}.txt"
        )


        with open(label_path, "w") as f:

            f.write("\n".join(yolo_lines))


print("Skipped invalid boxes:", skipped_boxes)


# =========================================================
# Create data.yaml
# =========================================================

class_names = [
    categories[i]
    for i in sorted(categories.keys())
]


yaml_data = {
    "path": str(OUTPUT_ROOT.resolve()),
    "train": "images/train",
    "val": "images/val",
    "test": "images/test",
    "names": {
        i: name
        for i, name in enumerate(class_names)
    }
}


with open(
    OUTPUT_ROOT / "data.yaml",
    "w",
    encoding="utf-8"
) as f:

    yaml.safe_dump(
        yaml_data,
        f,
        allow_unicode=True,
        sort_keys=False
    )


print("\nConversion finished!")
print("Unique images:", total)
print("data.yaml:", OUTPUT_ROOT / "data.yaml")