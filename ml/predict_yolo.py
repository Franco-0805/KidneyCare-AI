from pathlib import Path

from ultralytics import YOLO


ML_DIR = Path(__file__).resolve().parent
PROJECT_DIR = ML_DIR.parent

# 直接使用最新训练结果，避免复制模型后发生版本不同步。
MODEL_PATH = (
    PROJECT_DIR
    / "runs"
    / "detect"
    / "runs"
    / "food_yolo_100_finetune_5"
    / "weights"
    / "best.pt"
)

if not MODEL_PATH.exists():
    raise FileNotFoundError(
        f"YOLO model was not found: {MODEL_PATH}"
    )

model = YOLO(str(MODEL_PATH))


def _box_iou(first, second):
    left = max(first[0], second[0])
    top = max(first[1], second[1])
    right = min(first[2], second[2])
    bottom = min(first[3], second[3])

    intersection = max(0, right - left) * max(0, bottom - top)
    first_area = max(0, first[2] - first[0]) * max(
        0, first[3] - first[1]
    )
    second_area = max(0, second[2] - second[0]) * max(
        0, second[3] - second[1]
    )
    union = first_area + second_area - intersection
    return intersection / union if union else 0


def _box_containment(first, second):
    left = max(first[0], second[0])
    top = max(first[1], second[1])
    right = min(first[2], second[2])
    bottom = min(first[3], second[3])
    intersection = max(0, right - left) * max(0, bottom - top)
    first_area = max(0, first[2] - first[0]) * max(
        0, first[3] - first[1]
    )
    second_area = max(0, second[2] - second[0]) * max(
        0, second[3] - second[1]
    )
    smaller_area = min(first_area, second_area)
    return intersection / smaller_area if smaller_area else 0


def _remove_duplicate_detections(detections, iou_threshold):
    kept = []

    for detection in sorted(
        detections,
        key=lambda item: item["confidence"],
        reverse=True,
    ):
        duplicate = any(
            detection["foodName"] == existing["foodName"]
            and (
                _box_iou(detection["box"], existing["box"])
                >= iou_threshold
                or _box_containment(
                    detection["box"], existing["box"]
                ) >= 0.70
            )
            for existing in kept
        )
        if not duplicate:
            kept.append(detection)

    return kept


def _read_result_boxes(result, x_offset=0, y_offset=0, mode="full"):
    detections = []

    for box in result.boxes:
        class_id = int(box.cls.item())
        coordinates = box.xyxy[0].detach().cpu().tolist()
        coordinates[0] += x_offset
        coordinates[1] += y_offset
        coordinates[2] += x_offset
        coordinates[3] += y_offset

        detections.append({
            "foodName": result.names[class_id],
            "confidence": float(box.conf.item()),
            "box": coordinates,
            "inferenceMode": mode,
        })

    return detections


def _overlapping_tiles(image):
    """Create four overlapping crops for mixed plates and small foods."""
    if not hasattr(image, "crop") or not hasattr(image, "size"):
        return []

    width, height = image.size
    if width < 320 or height < 320:
        return []

    # The slightly asymmetric overlap keeps common plate quadrants intact
    # instead of cutting directly through food near the centre.
    left_end = round(width * 0.58)
    right_start = round(width * 0.42)
    top_end = round(height * 0.62)
    bottom_start = round(height * 0.38)

    regions = [
        (0, 0, left_end, top_end),
        (right_start, 0, width, top_end),
        (0, bottom_start, left_end, height),
        (right_start, bottom_start, width, height),
    ]
    return [
        (image.crop(region), region[0], region[1])
        for region in regions
    ]


def detect_foods(
    image,
    confidence_threshold=0.20,
    iou_threshold=0.45,
    max_detections=20,
    use_tiled_fallback=True,
):
    """
    Run food detection.

    Use confidence_threshold=0.20 or higher in production.
    Lower thresholds such as 0.01 should only be used for debugging.
    """
    if not 0 <= confidence_threshold <= 1:
        raise ValueError(
            "confidence_threshold must be between 0 and 1"
        )

    if not 0 <= iou_threshold <= 1:
        raise ValueError(
            "iou_threshold must be between 0 and 1"
        )

    results = model.predict(
        source=image,
        conf=confidence_threshold,
        iou=iou_threshold,
        max_det=max_detections,
        verbose=False,
    )

    detected_foods = [
        detection
        for result in results
        for detection in _read_result_boxes(result)
    ]

    # A clear mixed-plate photo can still be out of distribution when the
    # training set mostly contains one large food per image. Only tile when
    # the full-image pass found nothing, so normal inference stays fast.
    if not detected_foods and use_tiled_fallback:
        tiles = _overlapping_tiles(image)
        if tiles:
            tile_results = model.predict(
                source=[tile[0] for tile in tiles],
                conf=confidence_threshold,
                iou=iou_threshold,
                max_det=max_detections,
                verbose=False,
            )
            for result, (_, x_offset, y_offset) in zip(
                tile_results,
                tiles,
            ):
                detected_foods.extend(
                    _read_result_boxes(
                        result,
                        x_offset=x_offset,
                        y_offset=y_offset,
                        mode="tiled_fallback",
                    )
                )

    detected_foods = _remove_duplicate_detections(
        detected_foods,
        iou_threshold=iou_threshold,
    )

    return detected_foods[:max_detections]
