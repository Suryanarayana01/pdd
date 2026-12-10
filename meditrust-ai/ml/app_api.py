from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List
import joblib
import pandas as pd
import numpy as np
import os
import json

app = FastAPI(title="MediTrust AI ML Inference API")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load preprocessing pipeline and models
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
scaler = joblib.load(os.path.join(BASE_DIR, 'models', 'scaler.joblib'))
db_model = joblib.load(os.path.join(BASE_DIR, 'models', 'diabetes_model.joblib'))
ht_model = joblib.load(os.path.join(BASE_DIR, 'models', 'hypertension_model.joblib'))
hd_model = joblib.load(os.path.join(BASE_DIR, 'models', 'heart_disease_model.joblib'))

# Load accuracy metrics to use as confidence scores
with open(os.path.join(BASE_DIR, 'evaluation', 'diabetes_metrics.json')) as f:
    db_metrics = json.load(f)
with open(os.path.join(BASE_DIR, 'evaluation', 'hypertension_metrics.json')) as f:
    ht_metrics = json.load(f)
with open(os.path.join(BASE_DIR, 'evaluation', 'heart_disease_metrics.json')) as f:
    hd_metrics = json.load(f)

db_accuracy = int(db_metrics['metrics']['accuracy'] * 100)
ht_accuracy = int(ht_metrics['metrics']['accuracy'] * 100)
hd_accuracy = int(hd_metrics['metrics']['accuracy'] * 100)

db_importances = db_metrics['feature_importances']
ht_importances = ht_metrics['feature_importances']
hd_importances = hd_metrics['feature_importances']

class AssessmentData(BaseModel):
    age: float
    gender: str
    height: float
    weight: float
    bloodPressure: str
    bloodSugar: float
    heartRate: float
    smokingStatus: str
    exerciseFrequency: str
    symptoms: List[str]

# Maps
gender_map = {'Male': 0, 'Female': 1, 'Other': 2}
smoking_map = {'Never': 0, 'Former': 1, 'Current': 2}
exercise_map = {'Never': 0, 'Weekly': 1, 'Daily': 2}

feature_cols = [
    'age', 'gender', 'height', 'weight', 'bmi', 'systolic_bp', 'diastolic_bp',
    'blood_sugar', 'heart_rate', 'smoking_status', 'exercise_frequency',
    'symptom_headache', 'symptom_fever', 'symptom_fatigue', 'symptom_nausea',
    'symptom_shortness_of_breath', 'symptom_dizziness', 'symptom_chest_pain',
    'symptom_frequent_urination'
]

num_cols = ['age', 'height', 'weight', 'bmi', 'systolic_bp', 'diastolic_bp', 'blood_sugar', 'heart_rate']

@app.post("/predict")
def predict(data: AssessmentData):
    try:
        # Calculate BMI
        h_m = data.height / 100.0
        bmi = round(data.weight / (h_m ** 2), 2)
        
        # Parse blood pressure
        try:
            sys_bp, dia_bp = map(int, data.bloodPressure.split('/'))
        except Exception:
            sys_bp, dia_bp = 120, 80
            
        record = {
            'age': data.age,
            'gender': gender_map.get(data.gender, 2),
            'height': data.height,
            'weight': data.weight,
            'bmi': bmi,
            'systolic_bp': sys_bp,
            'diastolic_bp': dia_bp,
            'blood_sugar': data.bloodSugar,
            'heart_rate': data.heartRate,
            'smoking_status': smoking_map.get(data.smokingStatus, 0),
            'exercise_frequency': exercise_map.get(data.exerciseFrequency, 1),
            'symptom_headache': 1 if 'Headache' in data.symptoms else 0,
            'symptom_fever': 1 if 'Fever' in data.symptoms else 0,
            'symptom_fatigue': 1 if 'Fatigue' in data.symptoms else 0,
            'symptom_nausea': 1 if 'Nausea' in data.symptoms else 0,
            'symptom_shortness_of_breath': 1 if 'Shortness of Breath' in data.symptoms else 0,
            'symptom_dizziness': 1 if 'Dizziness' in data.symptoms else 0,
            'symptom_chest_pain': 1 if 'Chest Pain' in data.symptoms else 0,
            'symptom_frequent_urination': 1 if 'Frequent Urination' in data.symptoms else 0,
        }
        
        df = pd.DataFrame([record])[feature_cols]
        df_scaled = df.copy()
        df_scaled[num_cols] = scaler.transform(df[num_cols])
        
        # Predictions
        db_prob = db_model.predict_proba(df_scaled)[0][1]
        ht_prob = ht_model.predict_proba(df_scaled)[0][1]
        hd_prob = hd_model.predict_proba(df_scaled)[0][1]
        
        db_pct = round(db_prob * 100)
        ht_pct = round(ht_prob * 100)
        hd_pct = round(hd_prob * 100)
        
        def get_level(pct):
            if pct < 30: return 'Low'
            if pct < 70: return 'Medium'
            return 'High'
            
        # Explanations using Random Forest feature importances
        # Diabetes Explanations
        db_sugar_w = int(db_importances['blood_sugar'] * (100 if data.bloodSugar > 100 else -50))
        db_bmi_w = int(db_importances['bmi'] * (100 if bmi > 25 else -50))
        db_ex_w = int(db_importances['exercise_frequency'] * (-100 if data.exerciseFrequency == 'Daily' else (-50 if data.exerciseFrequency == 'Weekly' else 100)))
        
        diabetes_prediction = {
            'riskPercentage': db_pct,
            'riskLevel': get_level(db_pct),
            'confidenceScore': db_accuracy,
            'primaryInsight': "Elevated blood sugar and BMI are primary drivers." if db_pct > 50 else "Healthy metrics indicate low risk.",
            'contributingFactors': [
                {'name': 'Blood Sugar', 'weight': db_sugar_w, 'color': '#f43f5e', 'description': f"Fasting blood sugar of {data.bloodSugar} mg/dL (importance score: {db_importances['blood_sugar']:.2f})."},
                {'name': 'BMI', 'weight': db_bmi_w, 'color': '#f59e0b', 'description': f"Calculated BMI is {bmi} (importance score: {db_importances['bmi']:.2f})."},
                {'name': 'Activity Level', 'weight': db_ex_w, 'color': '#10b981', 'description': f"Exercise level: {data.exerciseFrequency} (importance score: {db_importances['exercise_frequency']:.2f})."}
            ]
        }
        
        # Hypertension Explanations
        ht_bp_w = int(ht_importances['systolic_bp'] * (100 if sys_bp > 120 else -50))
        ht_age_w = int(ht_importances['age'] * (100 if data.age > 40 else -50))
        ht_sm_w = int(ht_importances['smoking_status'] * (100 if data.smokingStatus == 'Current' else (50 if data.smokingStatus == 'Former' else -100)))
        
        htn_prediction = {
            'riskPercentage': ht_pct,
            'riskLevel': get_level(ht_pct),
            'confidenceScore': ht_accuracy,
            'primaryInsight': "High systolic pressure and lifestyle factors increase risk." if ht_pct > 50 else "Blood pressure is well within normal ranges.",
            'contributingFactors': [
                {'name': 'Blood Pressure', 'weight': ht_bp_w, 'color': '#f43f5e', 'description': f"Systolic pressure of {sys_bp} mmHg (importance score: {ht_importances['systolic_bp']:.2f})."},
                {'name': 'Age', 'weight': ht_age_w, 'color': '#94a3b8', 'description': f"Age is {int(data.age)} (importance score: {ht_importances['age']:.2f})."},
                {'name': 'Smoking', 'weight': ht_sm_w, 'color': '#f59e0b', 'description': f"Smoking status: {data.smokingStatus} (importance score: {ht_importances['smoking_status']:.2f})."}
            ]
        }
        
        # Heart Disease Explanations
        hd_bp_w = int(hd_importances['systolic_bp'] * (100 if sys_bp > 120 else -50))
        hd_sym_w = int(hd_importances['symptom_chest_pain'] * 100 if 'Chest Pain' in data.symptoms else (hd_importances['symptom_shortness_of_breath'] * 100 if 'Shortness of Breath' in data.symptoms else 0))
        hd_ex_w = int(hd_importances['exercise_frequency'] * (-100 if data.exerciseFrequency == 'Daily' else (-50 if data.exerciseFrequency == 'Weekly' else 100)))
        hd_sm_w = int(hd_importances['smoking_status'] * (100 if data.smokingStatus == 'Current' else (50 if data.smokingStatus == 'Former' else -100)))
        
        heart_prediction = {
            'riskPercentage': hd_pct,
            'riskLevel': get_level(hd_pct),
            'confidenceScore': hd_accuracy,
            'primaryInsight': "Multiple compounding risk factors detected. Consult a physician." if hd_pct > 50 else "Your overall cardiovascular profile is strong.",
            'contributingFactors': [
                {'name': 'Blood Pressure', 'weight': hd_bp_w, 'color': '#f43f5e', 'description': f"Systolic pressure: {sys_bp} mmHg (importance score: {hd_importances['systolic_bp']:.2f})."},
                {'name': 'Symptoms', 'weight': hd_sym_w, 'color': '#0ea5e9', 'description': f"Reported symptoms (importance score: {hd_importances['symptom_chest_pain']:.2f})."},
                {'name': 'Activity Level', 'weight': hd_ex_w, 'color': '#10b981', 'description': f"Exercise: {data.exerciseFrequency} (importance score: {hd_importances['exercise_frequency']:.2f})."},
                {'name': 'Smoking', 'weight': hd_sm_w, 'color': '#f59e0b', 'description': f"Smoking status: {data.smokingStatus} (importance score: {hd_importances['smoking_status']:.2f})."}
            ]
        }
        
        # Formulate output structure matching context exactly
        return {
            'diabetes': diabetes_prediction,
            'hypertension': htn_prediction,
            'heartDisease': heart_prediction,
            'dateGenerated': pd.Timestamp.now().strftime('%b %d, %Y'),
            'disclaimer': "This prediction is for educational/informational purposes and is not a medical diagnosis."
        }
        
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

class ChatRequest(BaseModel):
    message: str
    context: str = ""


@app.post("/chat")
def chat_with_gemini(req: ChatRequest):
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    if not api_key:
        raise HTTPException(status_code=503, detail="GEMINI_API_KEY not configured on ML server")

    import urllib.request
    import urllib.error

    endpoint = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key={api_key}"
    system_prompt = (
        "You are MediTrust AI Health Assistant for patients. Explain health risks, clinical metrics, "
        "explainable AI contributing factors, and preventive lifestyle habits clearly and empathetically. "
        "Do not prescribe medications or claim a formal medical diagnosis. Keep answers concise and structured."
    )
    user_text = f"{req.context}\n\nPatient Question: {req.message}".strip()
    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_text}]}],
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 500},
    }

    request = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=12) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            text = (
                body.get("candidates", [{}])[0]
                .get("content", {})
                .get("parts", [{}])[0]
                .get("text", "")
            )
            if not text:
                raise HTTPException(status_code=502, detail="Empty Gemini response")
            return {"reply": text, "provider": "gemini"}
    except urllib.error.HTTPError as e:
        raise HTTPException(status_code=502, detail=f"Gemini API HTTP error: {e.code}")
    except Exception as e:
        raise HTTPException(status_code=502, detail=f"Gemini request failed: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app_api:app", host="127.0.0.1", port=8000, reload=False)
