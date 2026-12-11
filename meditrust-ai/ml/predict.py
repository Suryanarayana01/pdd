import json
import os
from typing import Any, Dict, List, Optional
import joblib
import numpy as np
import pandas as pd

try:
    import shap
except ImportError:  # pragma: no cover
    shap = None

from preprocessing import (
    FEATURE_COLS,
    NUM_COLS,
    build_feature_row,
    calculate_bmi,
    classify_bmi_who,
    interpret_blood_pressure,
    interpret_glucose,
    interpret_heart_rate,
    parse_blood_pressure,
    to_float_or_none,
)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def _load_optional_joblib(rel_path: str, fallback: Any = None) -> Any:
    full = os.path.join(BASE_DIR, rel_path)
    return joblib.load(full) if os.path.exists(full) else fallback


scaler = joblib.load(os.path.join(BASE_DIR, "models", "scaler.joblib"))
db_scaler = _load_optional_joblib("models/diabetes_scaler.joblib", scaler)
ht_scaler = _load_optional_joblib("models/hypertension_scaler.joblib", scaler)
hd_scaler = _load_optional_joblib("models/heart_disease_scaler.joblib", scaler)

db_model = joblib.load(os.path.join(BASE_DIR, "models", "diabetes_model.joblib"))
ht_model = joblib.load(os.path.join(BASE_DIR, "models", "hypertension_model.joblib"))
hd_model = joblib.load(os.path.join(BASE_DIR, "models", "heart_disease_model.joblib"))

db_cal_model = _load_optional_joblib("models/diabetes_calibrated.joblib", db_model)
ht_cal_model = _load_optional_joblib("models/hypertension_calibrated.joblib", ht_model)
hd_cal_model = _load_optional_joblib("models/heart_disease_calibrated.joblib", hd_model)


def _load_metrics(slug: str) -> Dict[str, Any]:
    path = os.path.join(BASE_DIR, "evaluation", f"{slug}_metrics.json")
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)


db_eval = _load_metrics("diabetes")
ht_eval = _load_metrics("hypertension")
hd_eval = _load_metrics("heart_disease")

FEATURE_DISPLAY_LABELS: Dict[str, str] = {
    "age": "Age",
    "gender": "Gender",
    "height": "Height",
    "weight": "Weight",
    "bmi": "BMI",
    "systolic_bp": "Systolic BP",
    "diastolic_bp": "Diastolic BP",
    "blood_sugar": "Blood Glucose",
    "heart_rate": "Resting Heart Rate",
    "smoking_status": "Smoking Status",
    "exercise_frequency": "Exercise Frequency",
    "symptom_headache": "Symptom: Headache",
    "symptom_fever": "Symptom: Fever",
    "symptom_fatigue": "Symptom: Fatigue",
    "symptom_nausea": "Symptom: Nausea",
    "symptom_shortness_of_breath": "Symptom: Shortness of Breath",
    "symptom_dizziness": "Symptom: Dizziness",
    "symptom_chest_pain": "Symptom: Chest Pain",
    "symptom_frequent_urination": "Symptom: Frequent Urination",
}

_EXPLAINERS: Dict[str, Any] = {}


def _get_shap_contributions(slug: str, rf_model: Any, df_scaled: pd.DataFrame) -> Dict[str, Any]:
    """Compute exact per-patient TreeSHAP feature contributions for positive class (1)."""
    if shap is not None:
        if slug not in _EXPLAINERS:
            _EXPLAINERS[slug] = shap.TreeExplainer(rf_model)
        explainer = _EXPLAINERS[slug]
        shap_vals = explainer.shap_values(df_scaled)

        # Handle both shap < 0.45 list-of-arrays and shap >= 0.45 3D ndarray (samples, features, classes)
        if isinstance(shap_vals, list):
            class1_vals = np.asarray(shap_vals[1][0], dtype=float)
            base_val = float(np.atleast_1d(explainer.expected_value)[-1])
        else:
            arr = np.asarray(shap_vals, dtype=float)
            if arr.ndim == 3:
                class1_vals = arr[0, :, 1]
                base_val = float(np.atleast_1d(explainer.expected_value)[1])
            else:
                class1_vals = arr[0]
                base_val = float(np.atleast_1d(explainer.expected_value)[0])

        contributions = [
            {
                "feature": col,
                "name": FEATURE_DISPLAY_LABELS.get(col, col),
                "shapValue": round(float(val), 6),
                "impactPctPoints": round(float(val) * 100.0, 2),
                "direction": "risk-enhancing" if val > 0 else ("protective" if val < 0 else "neutral"),
            }
            for col, val in zip(FEATURE_COLS, class1_vals)
        ]
        contributions.sort(key=lambda item: abs(item["shapValue"]), reverse=True)
        return {
            "method": "TreeSHAP (shap.TreeExplainer on trained RandomForestClassifier)",
            "baseValue": round(base_val, 6),
            "predictedRawProb": round(float(rf_model.predict_proba(df_scaled)[0][1]), 6),
            "sumShapPlusBase": round(base_val + float(np.sum(class1_vals)), 6),
            "contributions": contributions,
        }

    # Fallback if shap package is unavailable: normalized RF impurity weights directionally signed
    importances = rf_model.feature_importances_
    contributions = [
        {
            "feature": col,
            "name": FEATURE_DISPLAY_LABELS.get(col, col),
            "shapValue": 0.0,
            "impactPctPoints": round(float(imp) * 100.0, 2),
            "direction": "global-importance-only",
        }
        for col, imp in zip(FEATURE_COLS, importances)
    ]
    contributions.sort(key=lambda item: abs(item["impactPctPoints"]), reverse=True)
    return {
        "method": "Global Feature Importance Fallback (install shap for exact TreeSHAP)",
        "baseValue": None,
        "predictedRawProb": round(float(rf_model.predict_proba(df_scaled)[0][1]), 6),
        "sumShapPlusBase": None,
        "contributions": contributions,
    }


def evaluate_emergency_red_flags(data: Dict[str, Any]) -> Dict[str, Any]:
    symptoms = set(data.get("symptoms") or [])
    sys_bp, dia_bp, bp_ok = parse_blood_pressure(data.get("bloodPressure"))
    blood_sugar = to_float_or_none(data.get("bloodSugar"))
    heart_rate = to_float_or_none(data.get("heartRate"))
    spo2 = to_float_or_none(data.get("spo2"))

    alerts: List[str] = []
    if "Chest Pain" in symptoms:
        alerts.append("Chest pain reported — urgent cardiac/acute coronary evaluation required.")
    if "Shortness of Breath" in symptoms:
        alerts.append("Shortness of breath reported — prompt cardiopulmonary evaluation advised.")
    if spo2 is not None and spo2 < 90:
        alerts.append(f"Critically low oxygen saturation (SpO2 {spo2:.0f}% < 90%) — seek immediate emergency oxygen/care.")
    if bp_ok and sys_bp is not None and dia_bp is not None and (sys_bp >= 180 or dia_bp >= 120):
        alerts.append(f"Blood pressure ({sys_bp}/{dia_bp} mmHg) is in hypertensive crisis range (>= 180/120 mmHg).")
    if "Tingling or Numbness" in symptoms or ("Blurred Vision" in symptoms and "Dizziness" in symptoms):
        alerts.append("Acute neurological symptoms (numbness, sudden vision disturbance, or dizziness) warrant immediate stroke assessment.")
    if heart_rate is not None and (heart_rate > 130 or heart_rate < 40):
        alerts.append(f"Markedly abnormal resting heart rate ({heart_rate:.0f} bpm) — prompt medical review needed.")
    if blood_sugar is not None and (blood_sugar < 54 or blood_sugar >= 350):
        alerts.append(f"Critical glucose value ({blood_sugar:.0f} mg/dL) — urgent metabolic evaluation advised.")

    is_emergency = len(alerts) > 0
    return {
        "isEmergency": is_emergency,
        "emergencyNumber": "112",
        "alerts": alerts,
        "message": (
            "URGENT SAFETY WARNING: Emergency red-flag signs were detected. Do NOT wait or rely on any low AI risk score — call 112 (India) or local emergency services immediately."
            if is_emergency
            else ""
        ),
    }


def _level_from_pct(pct: int) -> str:
    if pct < 30:
        return "Low"
    if pct < 70:
        return "Medium"
    return "High"


def _shap_to_contributing_factors(shap_info: Dict[str, Any], row: Dict[str, float]) -> List[Dict[str, Any]]:
    factors: List[Dict[str, Any]] = []
    for item in shap_info["contributions"][:5]:
        w = int(round(item["impactPctPoints"]))
        if w == 0 and item["shapValue"] != 0:
            w = 1 if item["shapValue"] > 0 else -1
        col = item["feature"]
        val = row.get(col, "")
        color = "#f43f5e" if item["shapValue"] > 0 else ("#10b981" if item["shapValue"] < 0 else "#64748b")
        factors.append(
            {
                "name": item["name"],
                "weight": w,
                "shapValue": item["shapValue"],
                "color": color,
                "description": (
                    f"Input value={val}; TreeSHAP contribution "
                    f"{'+' if item['impactPctPoints'] > 0 else ''}{item['impactPctPoints']:.1f} percentage points "
                    f"({item['direction']})."
                ),
            }
        )
    return factors


def _build_missing_list(data: Dict[str, Any], required_optional_keys: List[tuple]) -> List[str]:
    missing: List[str] = []
    for key, label in required_optional_keys:
        val = data.get(key)
        if val is None or val == "":
            missing.append(label)
    return missing


def predict_single_record(data: Dict[str, Any]) -> Dict[str, Any]:
    height = to_float_or_none(data.get("height"))
    weight = to_float_or_none(data.get("weight"))
    bmi = calculate_bmi(height, weight)
    sys_bp, dia_bp, bp_ok = parse_blood_pressure(data.get("bloodPressure"))
    blood_sugar = to_float_or_none(data.get("bloodSugar"))
    heart_rate = to_float_or_none(data.get("heartRate"))
    hba1c = to_float_or_none(data.get("hba1c"))

    vital_interpretations = {
        "bmi": bmi,
        "bmiClassification": classify_bmi_who(bmi),
        "bloodPressure": interpret_blood_pressure(sys_bp if bp_ok else None, dia_bp if bp_ok else None),
        "glucose": interpret_glucose(blood_sugar, str(data.get("glucoseType", "Fasting")), hba1c),
        "heartRate": interpret_heart_rate(heart_rate),
    }

    emergency = evaluate_emergency_red_flags(data)

    row = build_feature_row(data)
    df = pd.DataFrame([row])[FEATURE_COLS]

    def _run_ml(slug: str, model_scaler: Any, rf_model: Any, cal_model: Any) -> tuple:
        df_s = df.copy()
        df_s[NUM_COLS] = model_scaler.transform(df[NUM_COLS])
        cal_prob = float(cal_model.predict_proba(df_s)[0][1])
        shap_info = _get_shap_contributions(slug, rf_model, df_s)
        return cal_prob, shap_info

    db_prob, db_shap = _run_ml("diabetes", db_scaler, db_model, db_cal_model)
    ht_prob, ht_shap = _run_ml("hypertension", ht_scaler, ht_model, ht_cal_model)
    hd_prob, hd_shap = _run_ml("heart_disease", hd_scaler, hd_model, hd_cal_model)

    db_pct = int(round(db_prob * 100))
    ht_pct = int(round(ht_prob * 100))
    hd_pct = int(round(hd_prob * 100))

    # Include clinically transparent rule-based + guideline screening estimates for non-ML conditions
    age_num = to_float_or_none(data.get("age")) or 30.0
    smoking = str(data.get("smokingStatus", "Never"))
    symptoms = set(data.get("symptoms") or [])
    spo2 = to_float_or_none(data.get("spo2"))
    creat = to_float_or_none(data.get("serumCreatinine"))
    egfr = to_float_or_none(data.get("egfr"))
    uacr = to_float_or_none(data.get("uacr"))

    # Stroke guideline score
    stroke_score = 5
    if age_num >= 65:
        stroke_score += 20
    elif age_num >= 50:
        stroke_score += 12
    if bp_ok and sys_bp and sys_bp >= 140:
        stroke_score += 22
    if data.get("atrialFibrillationHistory"):
        stroke_score += 25
    if data.get("strokeTiaHistory"):
        stroke_score += 28
    if smoking == "Current":
        stroke_score += 15
    if blood_sugar and blood_sugar >= 126:
        stroke_score += 10
    if symptoms & {"Dizziness", "Tingling or Numbness", "Blurred Vision"}:
        stroke_score += 12
    stroke_pct = max(5, min(95, stroke_score))

    # Kidney Disease guideline score (flags missing renal labs honestly)
    renal_labs_missing = creat is None and egfr is None and uacr is None
    kidney_score = 5
    if egfr is not None and egfr < 60:
        kidney_score += 40
    elif egfr is not None and egfr < 90:
        kidney_score += 15
    if uacr is not None and uacr >= 300:
        kidney_score += 30
    elif uacr is not None and uacr >= 30:
        kidney_score += 18
    if creat is not None and creat > 1.3:
        kidney_score += 25
    if bp_ok and sys_bp and sys_bp >= 140:
        kidney_score += 18
    if blood_sugar and blood_sugar >= 126:
        kidney_score += 18
    kidney_pct = max(5, min(95, kidney_score))

    # Respiratory guideline score
    resp_score = 8
    if spo2 is not None and spo2 < 92:
        resp_score += 35
    elif spo2 is not None and spo2 < 95:
        resp_score += 18
    if data.get("respiratoryHistory"):
        resp_score += 25
    if smoking == "Current":
        resp_score += 22
    elif smoking == "Former":
        resp_score += 10
    resp_hits = symptoms & {"Shortness of Breath", "Persistent Cough", "Chest Pain", "Fever"}
    resp_score += min(25, len(resp_hits) * 10)
    resp_pct = max(5, min(95, resp_score))

    db_missing = _build_missing_list(data, [("hba1c", "HbA1c (%)"), ("familyHistory", "Family History")])
    ht_missing = _build_missing_list(data, [("familyHistory", "Family History"), ("previousMedicalHistory", "Repeat/Previous BP History")])
    hd_missing = _build_missing_list(
        data,
        [("totalCholesterol", "Total Cholesterol"), ("hdlCholesterol", "HDL Cholesterol"), ("ldlCholesterol", "LDL Cholesterol"), ("familyHistory", "Family History")],
    )
    stroke_missing = _build_missing_list(
        data,
        [("atrialFibrillationHistory", "Atrial Fibrillation History"), ("strokeTiaHistory", "Previous Stroke/TIA History")],
    )
    kidney_missing = _build_missing_list(
        data,
        [("serumCreatinine", "Serum Creatinine"), ("egfr", "eGFR"), ("uacr", "Urine Albumin-to-Creatinine Ratio (UACR)")],
    )
    resp_missing = _build_missing_list(
        data,
        [("spo2", "Oxygen Saturation (SpO2)"), ("respiratoryHistory", "Asthma/COPD History")],
    )

    return {
        "bmi": bmi,
        "emergencyEvaluation": emergency,
        "vitalInterpretations": vital_interpretations,
        "diabetes": {
            "probability": db_prob,
            "riskPercentage": db_pct,
            "level": _level_from_pct(db_pct),
            "riskLevel": _level_from_pct(db_pct),
            "predictionMethod": "Experimental ML Model (Calibrated Random Forest + TreeSHAP)",
            "isExperimental": True,
            "confidenceScore": int(round(db_eval["metrics"]["accuracy"] * 100)),
            "validationMetrics": db_eval["metrics"],
            "shap": db_shap,
            "primaryInsight": f"Experimental calibrated model output is {db_pct}% using synthetic training weights; confirm with HbA1c/fasting plasma glucose.",
            "contributingFactors": _shap_to_contributing_factors(db_shap, row),
            "missingMeasurements": db_missing,
            "clinicalLimitations": db_eval["metrics"]["dataset_limitations"],
        },
        "hypertension": {
            "probability": ht_prob,
            "riskPercentage": ht_pct,
            "level": _level_from_pct(ht_pct),
            "riskLevel": _level_from_pct(ht_pct),
            "predictionMethod": "Experimental ML Model (Calibrated Random Forest + TreeSHAP)",
            "isExperimental": True,
            "confidenceScore": int(round(ht_eval["metrics"]["accuracy"] * 100)),
            "validationMetrics": ht_eval["metrics"],
            "shap": ht_shap,
            "primaryInsight": f"Blood pressure category ({vital_interpretations['bloodPressure']['category']}) and vascular covariates produced a {ht_pct}% experimental model score.",
            "contributingFactors": _shap_to_contributing_factors(ht_shap, row),
            "missingMeasurements": ht_missing,
            "clinicalLimitations": ht_eval["metrics"]["dataset_limitations"],
        },
        "heartDisease": {
            "probability": hd_prob,
            "riskPercentage": hd_pct,
            "level": _level_from_pct(hd_pct),
            "riskLevel": _level_from_pct(hd_pct),
            "predictionMethod": "Experimental ML Model (Calibrated Random Forest + TreeSHAP)",
            "isExperimental": True,
            "confidenceScore": int(round(hd_eval["metrics"]["accuracy"] * 100)),
            "validationMetrics": hd_eval["metrics"],
            "shap": hd_shap,
            "primaryInsight": f"Experimental cardiovascular model score is {hd_pct}%. Lipid panel (Total/HDL/LDL) is required for validated ASCVD risk calculation.",
            "contributingFactors": _shap_to_contributing_factors(hd_shap, row),
            "missingMeasurements": hd_missing,
            "clinicalLimitations": hd_eval["metrics"]["dataset_limitations"],
        },
        "stroke": {
            "probability": round(stroke_pct / 100.0, 4),
            "riskPercentage": stroke_pct,
            "level": _level_from_pct(stroke_pct),
            "riskLevel": _level_from_pct(stroke_pct),
            "predictionMethod": "Rule-Based Screening Score (No Trained ML Model)",
            "isExperimental": True,
            "confidenceScore": 0,
            "primaryInsight": "Heuristic screening based on age, blood pressure, smoking, glucose, AFib, and stroke/TIA history.",
            "contributingFactors": [],
            "missingMeasurements": stroke_missing,
            "clinicalLimitations": "Not a trained ML model or clinical CHA2DS2-VASc diagnosis; seek urgent care for acute neurological deficits.",
        },
        "kidneyDisease": {
            "probability": round(kidney_pct / 100.0, 4),
            "riskPercentage": kidney_pct,
            "level": _level_from_pct(kidney_pct),
            "riskLevel": _level_from_pct(kidney_pct),
            "predictionMethod": "Clinical Guideline Estimate (No Trained ML Model)",
            "isExperimental": True,
            "confidenceScore": 0,
            "insufficientDataForReliableScreening": renal_labs_missing,
            "primaryInsight": (
                "Kidney disease cannot be reliably screened using BMI and symptoms alone — Serum Creatinine, eGFR, and UACR are missing."
                if renal_labs_missing
                else "Renal screening incorporated provided kidney lab biomarkers alongside BP and glucose burden."
            ),
            "contributingFactors": [],
            "missingMeasurements": kidney_missing,
            "clinicalLimitations": "KDIGO CKD staging requires serum creatinine/eGFR and UACR; BMI and symptoms alone are insufficient.",
        },
        "respiratory": {
            "probability": round(resp_pct / 100.0, 4),
            "riskPercentage": resp_pct,
            "level": _level_from_pct(resp_pct),
            "riskLevel": _level_from_pct(resp_pct),
            "predictionMethod": "Rule-Based Screening Score (No Trained ML Model)",
            "isExperimental": True,
            "confidenceScore": 0,
            "insufficientDataForReliableScreening": spo2 is None and not data.get("respiratoryHistory"),
            "primaryInsight": "Evaluated smoking exposure, airway symptoms, SpO2, and respiratory history.",
            "contributingFactors": [],
            "missingMeasurements": resp_missing,
            "clinicalLimitations": "Respiratory conditions cannot be diagnosed from symptoms or SpO2 alone; spirometry/clinical exam is required.",
        },
        "disclaimer": (
            "Educational & Preventive Screening Only: Diabetes, Hypertension, and Heart Disease ML outputs are experimental "
            "(trained on synthetic data, not externally clinically validated). Stroke, Kidney Disease, and Respiratory Illness use "
            "transparent rule-based/guideline screening scores. This is not a medical diagnosis."
        ),
    }


def main():
    sample_data = {
        "age": 54,
        "gender": "Male",
        "height": 172.0,
        "weight": 88.0,
        "bloodPressure": "145/95",
        "bloodSugar": 160,
        "glucoseType": "Fasting",
        "heartRate": 82,
        "smokingStatus": "Current",
        "exerciseFrequency": "Never",
        "symptoms": ["Fatigue", "Frequent Urination"],
    }
    res = predict_single_record(sample_data)
    print(json.dumps(res, indent=2))


if __name__ == "__main__":
    main()
