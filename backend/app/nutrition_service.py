from app.nutrition_database import NUTRITION_DATABASE


def get_nutrition(food_name):
    nutrition = NUTRITION_DATABASE.get(food_name)

    if nutrition is None:
        return{
            "purine": "Unknown",

            "protein": "Unknown",

            "sodium": "Unknown",

            "potassium": "Unknown",

            "phosphorus": "Unknown",

            "calories": "Unknown",

            "fat": "Unknown",

            "carbohydrates": "Unknown",

            "sugar": "Unknown",

            "fiber": "Unknown",
        }
    return nutrition