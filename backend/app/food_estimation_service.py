import json
import os
from functools import lru_cache
from typing import Literal

from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel, Field


load_dotenv()


class FoodEstimationError(RuntimeError):
    """Raised when a safe, validated food estimate cannot be produced."""


class FoodNutritionEstimate(BaseModel):
    category: str = Field(min_length=1, max_length=80)
    ingredients: list[str] = Field(min_length=1, max_length=20)
    cookingMethod: str = Field(min_length=1, max_length=80)
    visibleFatLevel: Literal["Low", "Medium", "High"]
    servingSize: str = Field(min_length=1, max_length=40)
    purine: Literal["Low", "Medium", "High"]
    protein_g: float = Field(ge=0, le=150)
    sodium_mg: float = Field(ge=0, le=10000)
    potassium_mg: float = Field(ge=0, le=5000)
    phosphorus_mg: float = Field(ge=0, le=3000)
    calories_kcal: float = Field(ge=0, le=3000)
    fat_g: float = Field(ge=0, le=300)
    carbohydrates_g: float = Field(ge=0, le=500)
    sugar_g: float = Field(ge=0, le=300)
    fiber_g: float = Field(ge=0, le=100)
    estimateConfidence: Literal["low", "medium"]
    assumptions: str = Field(min_length=1, max_length=500)


def _format_number(value: float) -> str:
    rounded = round(value, 1)
    if rounded.is_integer():
        return str(int(rounded))
    return str(rounded)


def _parse_estimate(payload: str) -> FoodNutritionEstimate:
    try:
        return FoodNutritionEstimate.model_validate(json.loads(payload))
    except Exception as exc:
        raise FoodEstimationError(
            "DeepSeek returned an invalid nutrition estimate."
        ) from exc


@lru_cache(maxsize=256)
def estimate_food_and_nutrition(food_name: str):
    api_key = os.getenv("DEEPSEEK_API_KEY")
    if not api_key:
        raise FoodEstimationError("DEEPSEEK_API_KEY is not configured.")

    client = OpenAI(
        api_key=api_key,
        base_url="https://api.deepseek.com",
    )

    try:
        response = client.chat.completions.create(
            model="deepseek-chat",
            response_format={"type": "json_object"},
            temperature=0,
            messages=[
                {
                    "role": "system",
                    "content": """
You estimate nutrition for a food-information application.
Use one typical prepared serving and return JSON only.
Values must be plausible estimates, not medical facts. Do not give medical
advice. Use low confidence when recipes, sauces, broth, or portions vary.

Return exactly these fields:
{
  "category": "",
  "ingredients": [""],
  "cookingMethod": "",
  "visibleFatLevel": "Low|Medium|High",
  "servingSize": "",
  "purine": "Low|Medium|High",
  "protein_g": 0,
  "sodium_mg": 0,
  "potassium_mg": 0,
  "phosphorus_mg": 0,
  "calories_kcal": 0,
  "fat_g": 0,
  "carbohydrates_g": 0,
  "sugar_g": 0,
  "fiber_g": 0,
  "estimateConfidence": "low|medium",
  "assumptions": ""
}
""",
                },
                {
                    "role": "user",
                    "content": f"Food detected by the image model: {food_name}",
                },
            ],
        )
        content = response.choices[0].message.content
        if not content:
            raise FoodEstimationError("DeepSeek returned an empty response.")
        estimate = _parse_estimate(content)
    except FoodEstimationError:
        raise
    except Exception as exc:
        raise FoodEstimationError(
            "DeepSeek nutrition estimation is temporarily unavailable."
        ) from exc

    food = {
        "category": estimate.category,
        "ingredients": estimate.ingredients,
        "cookingMethod": estimate.cookingMethod,
        "visibleFatLevel": estimate.visibleFatLevel,
        "servingSize": estimate.servingSize,
    }
    nutrition = {
        "purine": estimate.purine,
        "protein": f"{_format_number(estimate.protein_g)} g",
        "sodium": f"{_format_number(estimate.sodium_mg)} mg",
        "potassium": f"{_format_number(estimate.potassium_mg)} mg",
        "phosphorus": f"{_format_number(estimate.phosphorus_mg)} mg",
        "calories": f"{_format_number(estimate.calories_kcal)} kcal",
        "fat": f"{_format_number(estimate.fat_g)} g",
        "carbohydrates": f"{_format_number(estimate.carbohydrates_g)} g",
        "sugar": f"{_format_number(estimate.sugar_g)} g",
        "fiber": f"{_format_number(estimate.fiber_g)} g",
        "dataType": "ai_estimate",
        "estimateConfidence": estimate.estimateConfidence,
        "nutritionNote": estimate.assumptions,
    }
    return food, nutrition
