# Backend placeholder.
# FastAPI implementation will be added after the UI stage.
import os
import sys
import json
from fastapi import Form
from pathlib import Path
ROOT_DIR = Path(__file__).resolve().parents[2]
sys.path.append(str(ROOT_DIR))
from ml.predict import predict_food
from fastapi.middleware.cors import CORSMiddleware
from app.llm_service import generate_recommendation
from fastapi import FastAPI, File ,UploadFile, HTTPException
from dotenv import load_dotenv
from openai import OpenAI
from pypdf import PdfReader
from io import BytesIO
from PIL import Image
from pydantic import BaseModel
from app.database import Base
from app.models import Report
from app.database import engine
from app.database import SessionLocal
from app.food_database import FOOD_DATABASE
from app.nutrition_database import NUTRITION_DATABASE
from app.nutrition_service import get_nutrition
import pytesseract
import json


# ====================================
# Schema 
# ====================================
class ValidationResult (BaseModel):
    isMedicalReport: bool
    reason: str

class Indicator(BaseModel):
 name: str
 value: str
 unit: str
 status: str
 meaning: str


#Medical Report
class MedicalReportResult(BaseModel):
    indicators: list[Indicator]
    summary: str
    possibleConditions: list[str]
    followUp: list[str]


#FoodVision Result
class FoodVisionResult(BaseModel):
    foodName: str
    ingredients: list[str]
    cookingMethod: str
    visibleFatLevel: str
    servingSize: str


#Food Analysis
class FoodAnalysisResult(BaseModel):
    foodName: str
    ingredients: list[str]
    cookingMethod: str
    visibleFatLevel: str
    servingSize: str





#load and ivoke the api key from the .env file
load_dotenv()
client = OpenAI(
  api_key=os.getenv("DEEPSEEK_API_KEY"),
  base_url="https://api.deepseek.com"
)


app = FastAPI()

Base.metadata.create_all(
    bind=engine
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def root():
    return {
        "message": "Hello World"
    }

# ====================================
# ENDPOINT: Food ingredient
# ====================================

@app.post("/api/diet/analyze")
async def analyze_food(file: UploadFile = File(...),report: str | None = Form(None)):

    allowed_types = [
        "image/jpeg",
        "image/png"
    ]

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only JPG and PNG food images are supported."
        )

    file_bytes = await file.read()

    image = Image.open(BytesIO(file_bytes))

    print("Width:", image.width)
    print("Height:", image.height)
    print("Mode:", image.mode)


    medical_reprot = None
    if report:
        medical_report = json.loads(report)
        print(medical_report)

    # 以后这里会替换成真正的 CV 模型 

    food_name = predict_food(image) # detect the food name 

     #exception handling
    food = FOOD_DATABASE.get(food_name) # retrive the relative data from the database 

    if not food:
        raise HTTPException(
         status_code= 400,
         detail="Food not supported"
        )

    
    nutrition = get_nutrition(food_name)

    recommendation = generate_recommendation(
        report=medical_report,
        food_name=food_name,
        nutrition=nutrition
)
#combine
    return {
        "foodName": food_name,
        **food,
        **nutrition,
        **recommendation
    }

# ====================================
# ENDPOINT: 医疗报告分析
# ====================================
@app.post("/api/reports/analyze")
async def analyze_report(file:UploadFile=File(...)):
    # ====== ERROR HANDLING ======
    # 1.check file type 
    allowed_types = ["application/pdf",
                     "image/jpeg",
                     "image/png"
                     ]
    

    if file.content_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Only PDF JPG and PNG fiels are supported."
        )
    # ====== MAIN PROCESSING ======
    try:
     #pdf  
      
        #2. read the upload file
        file_bytes = await file.read()
    
        #3 extract text 
        report_text = ""

        if file.content_type == "application/pdf":
            reader = PdfReader(BytesIO(file_bytes))

            for page in reader.pages:
                page_text = page.extract_text()
                if page_text:
                    report_text += page_text + "\n"

    #png jpg
        elif file.content_type in [
            "image/jpeg",
            "image/png"
        ]:
    
            image = Image.open(
                BytesIO(file_bytes)
                )
            
            report_text = pytesseract.image_to_string(image)               

        # ====== ERROR HANDLING ======
        print(report_text)

        if not report_text.strip():

            raise HTTPException(
                status_code=400,
                detail="No text could be extracted from the PDF report."
            )
        # ====== MAIN PROCESSING: AI Validation ======
        #5. validate the file is medical report
        validation_response = client.chat.completions.create(
            model="deepseek-v4-flash",

            response_format={
                "type": "json_object"
            },
            messages=[
                {
            "role": "system",
            "content": """
        You are a document validation component for KidneyCare AI.
        Determine whether the provided document is a medical report,
        laboratory report, blood test report, urine test report,
        kidney-related medical report, or another clinical test report.
        Return JSON only in exactly this structure:
           {
        "isMedicalReport": true,
        "reason": ""
}
"""
        },

        {
            "role": "user",
            "content": report_text[:5000]
        }
            ]     
        )
        # 6. Get validation result from DeepSeek
        validation_text = validation_response.choices[0].message.content
        # 7. JSON string -> Python dictionary
        validation_dict = json.loads(validation_text)
        # 8. Validate structure using Pydantic
        validation =ValidationResult(
            **validation_dict
        )
        # ====== ERROR HANDLING: Validate Medical Report ======
        # 9. Reject non-medical documents
        if not validation.isMedicalReport:
            raise HTTPException(
                status_code=400,
                detail={
                    "message": "The uploaded file is not a valid medical report.",
                    "reason": validation.reason
                }
            )
 #analysis_response 
        analysis_response = client.chat.completions.create(
            model="deepseek-v4-flash",
            response_format={
                "type": "json_object"
            },
            messages=[
             {
            "role": "system",
            "content": """
     You are the medical report extraction component of KidneyCare AI.
     Extract the laboratory indicators from the provided medical report.
     Return JSON only in exactly this structure:
{
  "indicators": [
    {
      "name": "",
      "value": "",
      "unit": "",
      "status": "",
      "meaning": ""
    }
  ],
  "summary": "",
  "possibleConditions": [],
  "followUp": []
}
Rules:
- Only use information available in the report.
- Do not invent laboratory values.
- Preserve units from the report.
- If the report provides a reference range or abnormal flag, use it to determine status.
- If status cannot be determined, use "unknown".
- Keep the explanation concise.
- Do not make a definitive diagnosis.
"""
        },
        {
            "role": "user",
            "content": report_text
        }
            ]

        )
       # DeepSeek response -> JSON string
        analysis_text = analysis_response.choices[0].message.content
        # JSON string -> Python dict
        analysis_dict = json.loads(analysis_text)
        # Check structure with Pydantic
        analysis = MedicalReportResult(
         **analysis_dict )


        db = SessionLocal()

        try:
            new_report = Report(
                filename=file.filename,
                summary=analysis.summary,
                indicators=json.dumps([indicator.model_dump() for indicator in analysis.indicators]),
                possible_conditions=json.dumps(analysis.possibleConditions),
                follow_up=json.dumps(analysis.followUp) )

            db.add(new_report)
            db.commit()
            db.refresh(new_report)
            
        finally:    
            db.close()


        # Return real analysis result
        return analysis.model_dump()


        
        # ====== ENDPOINT SUCCESS RESPONSE ======
        return{
          "filename": file.filename,
          "message": "PDF text extracted successfully",
          "text": report_text
        } 

    # ====== ERROR HANDLING: Global Exception Handler ======
    except HTTPException :
        raise

    except Exception as e:
        print("ACTUAL ERROR:", repr(e))

        raise HTTPException(
            status_code=500,
            detail=f"Failed to process the uploaded PDF: {str(e)}"

        )   
        
@app.get("/api/reports/history")
def get_report():
    db = SessionLocal()
    try:
        reports = (
        db.query(Report)
        .order_by(Report.created_at.desc())
        .all()
        )
        result = []
        for report in reports:
            result.append(
                {
                   "id": report.id,
                    "filename": report.filename,
                    "summary": report.summary,
                    "indicators": json.loads(report.indicators),
                    "possibleConditions": json.loads(report.possible_conditions),
                    "followUp": json.loads(report.follow_up),
                    "createdAt": report.created_at.isoformat()
                }
            )
                
        return result
    finally:                       
        db.close()

# ====================================
# ENDPOINT: AI 连接测试
# ====================================
@app.get("/api/ai-test")
def ai_test():
    # ====== MAIN PROCESSING ======
    responses= client.chat.completions.create(
        model="deepseek-v4-flash",
        messages = [
            {
                "role": "user",
                "content": "Reply with exactly: KidneyCare AI connected"
            }
        ]
    )

    return { "message": responses.choices[0].message.content }
