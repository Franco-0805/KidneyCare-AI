from pathlib import Path
from collections import Counter
import shutil
import yaml


# ==========================================
# Paths
# ==========================================

ML_DIR = Path(__file__).resolve().parent

SOURCE_DIR = ML_DIR / "dataset_yolo_multi"
OUTPUT_DIR = ML_DIR / "dataset_yolo_100"

SOURCE_YAML = SOURCE_DIR / "data.yaml"


# ==========================================
# Load original class names
# ==========================================

with open(SOURCE_YAML, "r", encoding="utf-8") as f:
    source_config = yaml.safe_load(f)

names_data = source_config["names"]

# Ultralytics YAML may store names as list or dict
if isinstance(names_data, dict):
    class_names = [
        names_data[i]
        if i in names_data
        else names_data[str(i)]
        for i in range(len(names_data))
    ]
else:
    class_names = names_data

print("Original classes:", len(class_names))


# ==========================================
# Core classes we WANT to preserve
# ==========================================

CORE_CLASSES = [
    "rice",
    "fried rice",
    "pizza",
    "hamburger",
    "fried chicken",
    "steak",
    "sushi",
    "ramen noodle",
    "green salad",
    "french fries",
    "grilled salmon",
    "baked salmon",
    "fried fish",
    "sashimi",
    "toast",
    "croissant",
    "sandwiches",
    "udon noodle",
    "soba noodle",
    "fried noodle",
    "spaghetti",
    "sausage",
    "omelet",
    "egg sunny-side up",
    "scrambled egg",
    "cold tofu",
    "jiaozi",
    "beef curry",
    "chicken rice",
    "beef bowl",
    "rice ball",
    "hot dog",
    "pancake",
    "waffle",
    "muffin",
    "doughnut",
    "apple pie",
    "fried shrimp",
    "potato salad",
    "miso soup",
    "chinese soup",
    "hot & sour soup",
    "beef noodle soup",
    "fish ball soup",
    "wonton soup",
    "pho",
    "fried spring rolls",
    "xiao long bao",
    "chow mein",
    "kung pao chicken",
]


# ==========================================
# Count instances in TRAINING labels
# ==========================================

train_label_dir = SOURCE_DIR / "labels" / "train"

class_counts = Counter()

for label_file in train_label_dir.glob("*.txt"):

    with open(label_file, "r") as f:

        for line in f:

            parts = line.strip().split()

            if not parts:
                continue

            class_id = int(parts[0])

            class_counts[class_id] += 1


print("\nTop 20 classes by training instances:")

for class_id, count in class_counts.most_common(20):

    print(
        class_id,
        class_names[class_id],
        count
    )


# ==========================================
# Select classes
# ==========================================

name_to_id = {
    name.lower(): i
    for i, name in enumerate(class_names)
}

selected_old_ids = []


# First: preserve important KidneyCare classes
for name in CORE_CLASSES:

    old_id = name_to_id.get(name.lower())

    if old_id is not None:

        if old_id not in selected_old_ids:
            selected_old_ids.append(old_id)

    else:
        print(
            f"Warning: core class not found: {name}"
        )


# Second: fill remaining slots with
# highest-frequency classes
for old_id, count in class_counts.most_common():

    if old_id not in selected_old_ids:

        selected_old_ids.append(old_id)

    if len(selected_old_ids) >= 100:
        break


selected_old_ids = selected_old_ids[:100]


print("\nSelected classes:", len(selected_old_ids))


# ==========================================
# Remap IDs
# ==========================================

old_to_new = {
    old_id: new_id
    for new_id, old_id
    in enumerate(selected_old_ids)
}


new_class_names = [
    class_names[old_id]
    for old_id in selected_old_ids
]


print("\n========== 100 CLASS MAPPING ==========")

for new_id, old_id in enumerate(selected_old_ids):

    print(
        f"{new_id:3d}: "
        f"{class_names[old_id]} "
        f"(old={old_id}, "
        f"train_instances={class_counts[old_id]})"
    )


# ==========================================
# Rebuild dataset
# ==========================================

if OUTPUT_DIR.exists():

    print(
        "\nRemoving existing dataset_yolo_100..."
    )

    shutil.rmtree(OUTPUT_DIR)


for split in ["train", "val", "test"]:

    (OUTPUT_DIR / "images" / split).mkdir(
        parents=True,
        exist_ok=True
    )

    (OUTPUT_DIR / "labels" / split).mkdir(
        parents=True,
        exist_ok=True
    )


split_stats = {}


for split in ["train", "val", "test"]:

    source_image_dir = SOURCE_DIR / "images" / split
    source_label_dir = SOURCE_DIR / "labels" / split

    output_image_dir = OUTPUT_DIR / "images" / split
    output_label_dir = OUTPUT_DIR / "labels" / split

    kept_images = 0
    kept_instances = 0
    multi_food_images = 0

    for label_file in source_label_dir.glob("*.txt"):

        new_lines = []

        with open(label_file, "r") as f:

            for line in f:

                parts = line.strip().split()

                if len(parts) != 5:
                    continue

                old_id = int(parts[0])

                if old_id not in old_to_new:
                    continue

                new_id = old_to_new[old_id]

                new_line = (
                    f"{new_id} "
                    + " ".join(parts[1:])
                )

                new_lines.append(new_line)


        # If image contains none of our 100 classes,
        # don't include it.
        if not new_lines:
            continue


        # Find corresponding image
        image_path = None

        for extension in [
            ".jpg",
            ".jpeg",
            ".png",
            ".JPG",
            ".JPEG",
            ".PNG"
        ]:

            candidate = (
                source_image_dir
                / f"{label_file.stem}{extension}"
            )

            if candidate.exists():
                image_path = candidate
                break


        if image_path is None:

            print(
                "Warning: image not found:",
                label_file.stem
            )

            continue


        # Copy image
        shutil.copy2(
            image_path,
            output_image_dir / image_path.name
        )


        # Write remapped label
        output_label = (
            output_label_dir
            / label_file.name
        )

        with open(output_label, "w") as f:
            f.write("\n".join(new_lines))


        kept_images += 1
        kept_instances += len(new_lines)

        if len(new_lines) > 1:
            multi_food_images += 1


    split_stats[split] = {
        "images": kept_images,
        "instances": kept_instances,
        "multi_food_images": multi_food_images
    }


# ==========================================
# Write data.yaml
# ==========================================

yaml_data = {
    "path": str(OUTPUT_DIR.resolve()),
    "train": "images/train",
    "val": "images/val",
    "test": "images/test",
    "nc": len(new_class_names),
    "names": new_class_names
}


with open(
    OUTPUT_DIR / "data.yaml",
    "w",
    encoding="utf-8"
) as f:

    yaml.safe_dump(
        yaml_data,
        f,
        allow_unicode=True,
        sort_keys=False
    )


# ==========================================
# Final report
# ==========================================

print("\n========== DATASET SUMMARY ==========")

for split, stats in split_stats.items():

    print(
        f"{split}: "
        f"{stats['images']} images, "
        f"{stats['instances']} instances, "
        f"{stats['multi_food_images']} multi-food images"
    )


print("\nNumber of classes:", len(new_class_names))

print(
    "data.yaml:",
    OUTPUT_DIR / "data.yaml"
)

print("\nDone!")