import math
from typing import Any, Dict, List, Optional, Tuple
import pandas as pd

FEATURE_COLS: List[str] = [
    "age",
    "gender",
    "height",
    "weight",
    "bmi",
    "systolic_bp",
    "diastolic_bp",
    "blood_sugar",
    "heart_rate",
    "smoking_status",
    "exercise_frequency",
    "symptom_headache",
    "symptom_fever",
    "symptom_fatigue",
    "symptom_nausea",
    "symptom_shortness_of_breath",
    "symptom_dizziness",
    "symptom_chest_pain",
    "symptom_frequent_urination",
]

NUM_COLS: List[str] = [
    "age",
    "height",
    "weight",
    "bmi",
    "systolic_bp",
    "diastolic_bp",
    "blood_sugar",
    "heart_rate",
]

GENDER_MAP: Dict[str, int] = {"Male": 0, "Female": 1, "Other": 2}
SMOKING_MAP: Dict[str, int] = {"Never": 0, "Former": 1, "Current": 2}
EXERCISE_MAP: Dict[str, int] = {
    "Never": 0,
    "Rarely": 0,
    "Weekly": 1,
    "3–5 times per week": 2,
    "3-5 times per week": 2,
    "Daily": 2,
}


def to_float_or_none(value: Any) -> Optional[float]:
    if value is None or value == "":
        return None
    try:
        num = float(value)
        if math.isnan(num) or math.isinf(num):
            return None
        return num
    except (TypeError, ValueError):
        return None


def parse_blood_pressure(bp_raw: Any) -> Tuple[Optional[int], Optional[int], bool]:
    if not isinstance(bp_raw, str) or "/" not in bp_raw:
        return None, None, False
    parts = bp_raw.strip().split("/")
    if len(parts) != 2:
        return None, None, False
    try:
        sys_bp = int(round(float(parts[0])))
        dia_bp = int(round(float(parts[1])))
    except (TypeError, ValueError):
        return None, None, False
    if not (50 <= sys_bp <= 300 and 30 <= dia_bp <= 200):
        return None, None, False
    return sys_bp, dia_bp, True


def calculate_bmi(height_cm: Optional[float], weight_kg: Optional[float]) -> Optional[float]:
    if height_cm is None or weight_kg is None or height_cm <= 0 or weight_kg <= 0:
        return None
    h_m = height_cm / 100.0
    return round(weight_kg / (h_m ** 2), 1)


def classify_bmi_who(bmi: Optional[float]) -> Dict[str, str]:
    if bmi is None:
        return {
            "category": "Not Available",
            "source": "WHO Adult BMI Classification",
            "note": "Height or weight missing; BMI cannot be computed.",
        }
    if bmi < 18.5:
        cat = "Underweight (< 18.5 kg/m²)"
    elif bmi < 25.0:
        cat = "Normal Weight (18.5–24.9 kg/m²)"
    elif bmi < 30.0:
        cat = "Overweight (25.0–29.9 kg/m²)"
    elif bmi < 35.0:
        cat = "Obesity Class I (30.0–34.9 kg/m²)"
    elif bmi < 40.0:
        cat = "Obesity Class II (35.0–39.9 kg/m²)"
    else:
        cat = "Obesity Class III (>= 40.0 kg/m²)"
    return {
        "category": cat,
        "source": "World Health Organization (WHO)",
        "note": "BMI is a screening index of weight-for-height and does not diagnose body fatness or disease alone.",
    }


def interpret_blood_pressure(sys_bp: Optional[int], dia_bp: Optional[int]) -> Dict[str, Any]:
    if sys_bp is None or dia_bp is None:
        return {
            "category": "Invalid or Missing Reading",
            "systolicStatus": "Missing",
            "diastolicStatus": "Missing",
            "guideline": "ACC/AHA 2017 High Blood Pressure Guideline",
            "reason": "Valid systolic/diastolic reading (e.g., 120/80 mmHg) was not provided.",
            "repeatAdvice": "Enter a valid resting blood pressure measurement.",
            "isCrisis": False,
        }

    if sys_bp < 120:
        sys_cat = "Normal (< 120 mmHg)"
    elif sys_bp <= 129:
        sys_cat = "Elevated (120–129 mmHg)"
    elif sys_bp <= 139:
        sys_cat = "Stage 1 Hypertension range (130–139 mmHg)"
    elif sys_bp < 180:
        sys_cat = "Stage 2 Hypertension range (140–179 mmHg)"
    else:
        sys_cat = "Hypertensive Crisis range (>= 180 mmHg)"

    if dia_bp < 80:
        dia_cat = "Normal (< 80 mmHg)"
    elif dia_bp <= 89:
        dia_cat = "Stage 1 Hypertension range (80–89 mmHg)"
    elif dia_bp < 120:
        dia_cat = "Stage 2 Hypertension range (90–119 mmHg)"
    else:
        dia_cat = "Hypertensive Crisis range (>= 120 mmHg)"

    is_crisis = sys_bp >= 180 or dia_bp >= 120
    if is_crisis:
        overall = "Hypertensive Crisis Range"
        reason = f"Systolic ({sys_bp} mmHg) and/or diastolic ({dia_bp} mmHg) exceeds 180/120 mmHg."
        advice = "Repeat calmly after 5 minutes; if still >= 180/120 mmHg or accompanied by chest pain, shortness of breath, or neurological symptoms, seek emergency care (112) immediately."
    elif sys_bp >= 140 or dia_bp >= 90:
        overall = "Stage 2 Hypertension Range"
        reason = f"Highest category applies: systolic is {sys_bp} mmHg ({sys_cat}) and diastolic is {dia_bp} mmHg ({dia_cat})."
        advice = "A single reading does not confirm hypertension; take repeat standardized resting measurements on separate days and consult a clinician."
    elif (130 <= sys_bp <= 139) or (80 <= dia_bp <= 89):
        overall = "Stage 1 Hypertension Range"
        reason = f"Systolic {sys_bp} mmHg ({sys_cat}) and diastolic {dia_bp} mmHg ({dia_cat}) fall in ACC/AHA Stage 1 range."
        advice = "Confirm with repeat home/clinic blood pressure measurements over 2+ separate occasions."
    elif 120 <= sys_bp <= 129 and dia_bp < 80:
        overall = "Elevated Blood Pressure"
        reason = f"Systolic {sys_bp} mmHg is 120–129 while diastolic {dia_bp} mmHg remains < 80."
        advice = "Recheck in 3–6 months and reinforce sodium reduction & aerobic activity."
    else:
        overall = "Normal"
        reason = f"Both systolic ({sys_bp} mmHg) and diastolic ({dia_bp} mmHg) are < 120/80 mmHg."
        advice = "Maintain annual blood pressure checks."

    return {
        "category": overall,
        "systolicStatus": sys_cat,
        "diastolicStatus": dia_cat,
        "guideline": "ACC/AHA 2017 High Blood Pressure Guideline",
        "reason": reason,
        "repeatAdvice": advice,
        "isCrisis": is_crisis,
    }


def interpret_glucose(
    glucose: Optional[float],
    glucose_type: str = "Fasting",
    hba1c: Optional[float] = None,
) -> Dict[str, Any]:
    g_type = "Random" if str(glucose_type).strip().lower() == "random" else "Fasting"
    if glucose is None:
        return {
            "category": "Not Available",
            "glucoseType": g_type,
            "referenceRange": "Fasting normal: 70–99 mg/dL (ADA)" if g_type == "Fasting" else "Random screening: < 140 mg/dL (ADA; >= 200 with symptoms warrants confirmatory testing)",
            "hba1cCategory": interpret_hba1c(hba1c),
            "note": "Blood glucose measurement is missing; diabetes cannot be evaluated from one missing measurement.",
        }

    if g_type == "Fasting":
        ref = "Fasting Plasma Glucose (ADA): Normal 70–99 mg/dL | Prediabetes 100–125 mg/dL | Diabetes range >= 126 mg/dL"
        if glucose < 54:
            cat = "Clinically Significant Hypoglycemia Range (< 54 mg/dL)"
        elif glucose < 70:
            cat = "Low Fasting Glucose (< 70 mg/dL)"
        elif glucose <= 99:
            cat = "Normal Fasting Glucose (70–99 mg/dL)"
        elif glucose <= 125:
            cat = "Prediabetes / Impaired Fasting Glucose Range (100–125 mg/dL)"
        else:
            cat = "Hyperglycemic / Diabetes Screening Range (>= 126 mg/dL)"
    else:
        ref = "Random Blood Glucose (ADA): Typical < 140 mg/dL | >= 200 mg/dL with classic symptoms requires confirmatory testing"
        if glucose < 54:
            cat = "Clinically Significant Hypoglycemia Range (< 54 mg/dL)"
        elif glucose < 70:
            cat = "Low Random Glucose (< 70 mg/dL)"
        elif glucose < 140:
            cat = "Normal Random Glucose Range (< 140 mg/dL)"
        elif glucose < 200:
            cat = "Indeterminate Post-Meal / Random Glucose (140–199 mg/dL)"
        else:
            cat = "Markedly Elevated Random Glucose (>= 200 mg/dL)"

    return {
        "category": cat,
        "glucoseType": g_type,
        "referenceRange": ref,
        "hba1cCategory": interpret_hba1c(hba1c),
        "note": "A single glucose reading cannot diagnose diabetes mellitus; ADA guidelines require confirmatory repeat fasting plasma glucose, 2-hr OGTT, or HbA1c testing by a physician.",
    }


def interpret_hba1c(hba1c: Optional[float]) -> str:
    if hba1c is None:
        return "Not provided (Normal < 5.7% | Prediabetes 5.7–6.4% | Diabetes >= 6.5%)"
    if hba1c < 5.7:
        return f"{hba1c:.1f}% — Normal HbA1c (< 5.7%)"
    if hba1c < 6.5:
        return f"{hba1c:.1f}% — Prediabetes HbA1c Range (5.7–6.4%)"
    return f"{hba1c:.1f}% — Elevated HbA1c Range (>= 6.5%)"


def interpret_heart_rate(hr: Optional[float]) -> Dict[str, str]:
    if hr is None:
        return {
            "category": "Not Available",
            "referenceRange": "Typical resting adult range: 60–100 bpm (AHA)",
            "note": "Resting heart rate was not provided.",
        }
    if hr < 50:
        cat = "Marked Bradycardia (< 50 bpm)"
        note = "Low resting heart rate may reflect athletic conditioning, medications (e.g., beta-blockers), or conduction issues—seek care if dizzy or fainting."
    elif hr < 60:
        cat = "Mild Bradycardia (50–59 bpm)"
        note = "Often normal in physically active adults or during sleep; interpret with symptoms and medications."
    elif hr <= 100:
        cat = "Normal Adult Resting Range (60–100 bpm)"
        note = "Within typical AHA adult resting pulse limits; heart rate alone cannot rule in or out heart disease."
    elif hr <= 120:
        cat = "Mild Sinus Tachycardia Range (101–120 bpm)"
        note = "Can reflect stress, fever, dehydration, caffeine, anemia, or cardiac strain; repeat after 5–10 minutes of rest."
    else:
        cat = "Marked Resting Tachycardia (> 120 bpm)"
        note = "Persistently elevated resting pulse > 120 bpm warrants prompt clinical evaluation; resting heart rate alone is non-diagnostic."

    return {
        "category": cat,
        "referenceRange": "60–100 bpm (American Heart Association adult resting reference)",
        "note": note,
    }


def build_feature_row(data: Dict[str, Any]) -> Dict[str, float]:
    age = to_float_or_none(data.get("age"))
    height = to_float_or_none(data.get("height"))
    weight = to_float_or_none(data.get("weight"))
    sys_bp, dia_bp, bp_ok = parse_blood_pressure(data.get("bloodPressure"))
    blood_sugar = to_float_or_none(data.get("bloodSugar"))
    heart_rate = to_float_or_none(data.get("heartRate"))
    bmi = calculate_bmi(height, weight)

    symptoms = data.get("symptoms") or []
    if not isinstance(symptoms, list):
        symptoms = []

    return {
        "age": float(age if age is not None else 35.0),
        "gender": float(GENDER_MAP.get(str(data.get("gender", "Other")), 2)),
        "height": float(height if height is not None else 170.0),
        "weight": float(weight if weight is not None else 70.0),
        "bmi": float(bmi if bmi is not None else 24.2),
        "systolic_bp": float(sys_bp if bp_ok and sys_bp is not None else 120.0),
        "diastolic_bp": float(dia_bp if bp_ok and dia_bp is not None else 80.0),
        "blood_sugar": float(blood_sugar if blood_sugar is not None else 95.0),
        "heart_rate": float(heart_rate if heart_rate is not None else 72.0),
        "smoking_status": float(SMOKING_MAP.get(str(data.get("smokingStatus", "Never")), 0)),
        "exercise_frequency": float(EXERCISE_MAP.get(str(data.get("exerciseFrequency", "Weekly")), 1)),
        "symptom_headache": 1.0 if "Headache" in symptoms else 0.0,
        "symptom_fever": 1.0 if "Fever" in symptoms else 0.0,
        "symptom_fatigue": 1.0 if "Fatigue" in symptoms else 0.0,
        "symptom_nausea": 1.0 if "Nausea" in symptoms else 0.0,
        "symptom_shortness_of_breath": 1.0 if "Shortness of Breath" in symptoms else 0.0,
        "symptom_dizziness": 1.0 if "Dizziness" in symptoms else 0.0,
        "symptom_chest_pain": 1.0 if "Chest Pain" in symptoms else 0.0,
        "symptom_frequent_urination": 1.0 if "Frequent Urination" in symptoms else 0.0,
    }


def preprocess_dataframe(df: pd.DataFrame) -> pd.DataFrame:
    df_encoded = df.copy()
    if df_encoded["gender"].dtype == object:
        df_encoded["gender"] = df_encoded["gender"].map(GENDER_MAP).fillna(2)
    if df_encoded["smoking_status"].dtype == object:
        df_encoded["smoking_status"] = df_encoded["smoking_status"].map(SMOKING_MAP).fillna(0)
    if df_encoded["exercise_frequency"].dtype == object:
        df_encoded["exercise_frequency"] = df_encoded["exercise_frequency"].map(EXERCISE_MAP).fillna(1)
    return df_encoded[FEATURE_COLS]
