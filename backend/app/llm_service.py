import os
import json

from dotenv import load_dotenv
from openai import OpenAI
from pydantic import BaseModel

#1.load api key 
load_dotenv()
client = OpenAI(
    api_key=os.getenv("DEEPSEEK_API_KEY"),
    base_url="https://api.deepseek.com"
)


#2.define expected output
class RecommendationResult(BaseModel):
    recommendedPortion: str
    frequency: str
    limitAdvice: str
    personalizedReason: str




# 3. Generate Recommendation
def generate_recommendation(
    report,
    food_name,
    nutrition

):

    response = client.chat.completions.create(
        model="deepseek-chat",
        response_format={
            "type": "json_object"
        },

        messages=[
            {
                "role": "system",
                "content": """
You are the dietary recommendation component
of KidneyCare AI.
Your task is to generate cautious,
personalized dietary guidance based on:
1. The user's medical report

2. The identified food

3. The food's nutritional information

Pay particular attention to kidney-related

factors such as:
- uric acid
- eGFR
- urine protein
- creatinine
- sodium
- potassium
- phosphorus
- protein
- purine

Do not make a definitive medical diagnosis.

Return JSON only in exactly this structure:

{
    "recommendedPortion": "",
    "frequency": "",
    "limitAdvice": "",
    "personalizedReason": ""
}

"""

            },

            {

                "role": "user",

                "content": f"""

Medical report:
{report}
Food name:
{food_name}
Nutrition information:
{nutrition}
"""
            }
        ]
    )
    recommendation_text = (
        response
        .choices[0]
        .message
        .content
    )
    recommendation_dict = json.loads(
        recommendation_text
    )
    recommendation = RecommendationResult(
        **recommendation_dict

    )

    return recommendation.model_dump()