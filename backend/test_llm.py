from app.llm_service import generate_recommendation

report = {
    "eGFR": 68,
    "uric_acid": 460,
    "urine_protein": "2+"

}


food_name = "Pizza"
nutrition = {
    "purine": "Low",
    "protein": "22 g",
    "sodium": "1200 mg",
    "potassium": "280 mg",
    "phosphorus": "360 mg"

}
result = generate_recommendation(

    report=report,

    food_name=food_name,

    nutrition=nutrition

)

print(result)

print(type(result))