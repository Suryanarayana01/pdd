from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import json
import os
import pandas as pd

from predict import predict_single_record

app = FastAPI(title="MediTrust AI ML Inference API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class AssessmentData(BaseModel):
    age: float
    gender: str
    height: float
    weight: float
    bloodPressure: str
    bloodSugar: float
    glucoseType: Optional[str] = "Fasting"
    heartRate: float
    smokingStatus: str
    exerciseFrequency: str
    symptoms: List[str] = []
    # Optional clinical & lab parameters
    familyHistory: Optional[str] = None
    totalCholesterol: Optional[float] = None
    hdlCholesterol: Optional[float] = None
    ldlCholesterol: Optional[float] = None
    hba1c: Optional[float] = None
    serumCreatinine: Optional[float] = None
    egfr: Optional[float] = None
    uacr: Optional[float] = None
    spo2: Optional[float] = None
    previousMedicalHistory: Optional[str] = None
    medicationHistory: Optional[str] = None
    strokeTiaHistory: Optional[bool] = None
    atrialFibrillationHistory: Optional[bool] = None
    respiratoryHistory: Optional[str] = None


@app.post("/predict")
def predict(data: AssessmentData):
    try:
        payload = data.model_dump() if hasattr(data, "model_dump") else data.dict()
        result = predict_single_record(payload)
        result["dateGenerated"] = pd.Timestamp.now().strftime("%b %d, %Y")
        return result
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
        "SHAP/contributing factors, and preventive lifestyle habits clearly and empathetically. "
        "Do not prescribe medications or claim a formal medical diagnosis. Escalate emergency signs to 112."
    )
    user_text = f"{req.context}\n\nPatient Question: {req.message}".strip()
    payload = {
        "system_instruction": {"parts": [{"text": system_prompt}]},
        "contents": [{"role": "user", "parts": [{"text": user_text}]}],
        "generationConfig": {"temperature": 0.35, "maxOutputTokens": 550},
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
