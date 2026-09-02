"""Canonicalize common kidney-related indicator names, values, and units."""

import re


NAME_ALIASES = {
    "uric acid": "Uric Acid",
    "serum uric acid": "Uric Acid",
    "urate": "Uric Acid",
    "尿酸": "Uric Acid",
    "肌酐": "Creatinine",
    "血肌酐": "Creatinine",
    "creatinine": "Creatinine",
    "serum creatinine": "Creatinine",
    "egfr": "eGFR",
    "estimated glomerular filtration rate": "eGFR",
    "估算肾小球滤过率": "eGFR",
    "肾小球滤过率": "eGFR",
    "urea": "Urea",
    "blood urea": "Urea",
    "尿素": "Urea",
    "blood urea nitrogen": "BUN",
    "bun": "BUN",
    "尿素氮": "BUN",
    "urine protein": "Urine Protein",
    "urinary protein": "Urine Protein",
    "尿蛋白": "Urine Protein",
    "urine albumin": "Urine Albumin",
    "urine microalbumin": "Urine Albumin",
    "尿白蛋白": "Urine Albumin",
    "albumin creatinine ratio": "Urine ACR",
    "urine albumin creatinine ratio": "Urine ACR",
    "urine albumin-to-creatinine ratio": "Urine ACR",
    "acr": "Urine ACR",
    "尿白蛋白肌酐比": "Urine ACR",
    "potassium": "Potassium",
    "钾": "Potassium",
    "serum potassium": "Potassium",
    "sodium": "Sodium",
    "钠": "Sodium",
    "serum sodium": "Sodium",
    "phosphorus": "Phosphorus",
    "phosphate": "Phosphorus",
    "磷": "Phosphorus",
}

STATUS_ALIASES = {
    "normal": "normal",
    "within range": "normal",
    "正常": "normal",
    "high": "high",
    "above range": "high",
    "偏高": "high",
    "高": "high",
    "low": "low",
    "below range": "low",
    "偏低": "low",
    "低": "low",
    "abnormal": "abnormal",
    "异常": "abnormal",
}

VALUE_ALIASES = {
    "淡黄色": "Pale yellow",
    "黄色": "Yellow",
    "清晰": "Clear",
    "透明": "Clear",
    "浑浊": "Cloudy",
    "阴性": "Negative",
    "阳性": "Positive",
    "未见": "Not detected",
}


def _clean_key(value):
    return re.sub(r"\s+", " ", str(value or "").strip().casefold())


def _number(value):
    if isinstance(value, (int, float)):
        return float(value)
    match = re.fullmatch(
        r"\s*[<>≤≥]?\s*(-?\d+(?:\.\d+)?)\s*",
        str(value or "").replace(",", ""),
    )
    return float(match.group(1)) if match else None


def _display_number(value):
    rounded = round(value, 2)
    return str(int(rounded)) if rounded.is_integer() else str(rounded)


def normalize_indicator(indicator):
    """Return a stable English representation without inventing missing data."""
    item = dict(indicator)
    name_key = _clean_key(item.get("name"))
    name_without_abbreviation = re.sub(r"\s*\([^)]*\)\s*", "", name_key)
    name = NAME_ALIASES.get(
        name_key,
        NAME_ALIASES.get(
            name_without_abbreviation,
            str(item.get("name") or "Unknown").strip(),
        ),
    )
    unit_key = _clean_key(item.get("unit")).replace("μ", "µ")
    value = _number(item.get("value"))
    unit = str(item.get("unit") or "").strip()

    if name in {"Uric Acid", "Creatinine"}:
        if unit_key in {"mg/dl", "mg / dl"} and value is not None:
            factor = 59.48 if name == "Uric Acid" else 88.4
            value *= factor
            unit = "µmol/L"
        elif unit_key in {"umol/l", "µmol/l", "umol / l", "µmol / l"}:
            unit = "µmol/L"
    elif name == "eGFR":
        unit = "mL/min/1.73m²"
    elif unit_key in {"mmol/l", "mmol / l"}:
        unit = "mmol/L"
    elif unit_key in {"mg/l", "mg / l"}:
        unit = "mg/L"
    elif unit_key in {"mg/g", "mg / g"}:
        unit = "mg/g"

    if value is not None:
        item["value"] = _display_number(value)
    else:
        item["value"] = VALUE_ALIASES.get(
            str(item.get("value") or "").strip(),
            item.get("value"),
        )
    item["name"] = name
    item["unit"] = unit
    item["status"] = STATUS_ALIASES.get(
        _clean_key(item.get("status")),
        "unknown",
    )
    return item


def normalize_indicators(indicators):
    return [normalize_indicator(indicator) for indicator in indicators]
