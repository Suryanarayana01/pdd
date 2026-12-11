import os
import json
import numpy as np
import pandas as pd
import joblib
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.calibration import CalibratedClassifierCV
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    brier_score_loss,
    confusion_matrix,
)

try:
    from sklearn.frozen import FrozenEstimator
except ImportError:  # pragma: no cover
    FrozenEstimator = None

from preprocessing import FEATURE_COLS, NUM_COLS, preprocess_dataframe

np.random.seed(42)
BASE_DIR = os.path.dirname(os.path.abspath(__file__))


def generate_healthcare_dataset(num_records=1500):
    print(f"Generating {num_records} synthetic training records (for experimental prototype ML only)...")
    age = np.random.randint(18, 81, size=num_records)
    gender = np.random.choice(["Male", "Female", "Other"], p=[0.48, 0.49, 0.03], size=num_records)
    height = np.random.normal(168, 10, size=num_records).round(1)

    bmi = np.clip(np.random.normal(26, 5, size=num_records), 15, 45)
    weight = (bmi * ((height / 100) ** 2)).round(1)

    systolic_bp = np.clip(np.random.normal(122, 15, size=num_records).astype(int), 90, 180)
    diastolic_bp = np.clip(np.random.normal(78, 10, size=num_records).astype(int), 60, 110)
    blood_sugar = np.clip(np.random.normal(105, 35, size=num_records).astype(int), 70, 260)
    heart_rate = np.clip(np.random.normal(74, 12, size=num_records).astype(int), 50, 110)

    smoking_status = np.random.choice(["Never", "Former", "Current"], p=[0.60, 0.25, 0.15], size=num_records)
    exercise_frequency = np.random.choice(["Never", "Weekly", "Daily"], p=[0.30, 0.50, 0.20], size=num_records)

    symptom_headache = np.random.choice([0, 1], p=[0.80, 0.20], size=num_records)
    symptom_fever = np.random.choice([0, 1], p=[0.90, 0.10], size=num_records)
    symptom_fatigue = np.random.choice([0, 1], p=[0.75, 0.25], size=num_records)
    symptom_nausea = np.random.choice([0, 1], p=[0.92, 0.08], size=num_records)
    symptom_shortness_of_breath = np.random.choice([0, 1], p=[0.85, 0.15], size=num_records)
    symptom_dizziness = np.random.choice([0, 1], p=[0.88, 0.12], size=num_records)
    symptom_chest_pain = np.random.choice([0, 1], p=[0.93, 0.07], size=num_records)
    symptom_frequent_urination = np.random.choice([0, 1], p=[0.88, 0.12], size=num_records)

    def sigmoid(x):
        return 1 / (1 + np.exp(-x))

    ex_daily = (exercise_frequency == "Daily").astype(int)
    ex_weekly = (exercise_frequency == "Weekly").astype(int)
    sm_current = (smoking_status == "Current").astype(int)
    sm_former = (smoking_status == "Former").astype(int)

    diabetes_prob = sigmoid(-2.0 + 0.02 * age + 0.14 * (bmi - 23) + 0.045 * (blood_sugar - 90) - 0.8 * ex_daily - 0.3 * ex_weekly + 1.2 * symptom_frequent_urination)
    diabetes_target = np.random.binomial(1, diabetes_prob)

    htn_prob = sigmoid(-2.5 + 0.035 * age + 0.06 * (bmi - 23) + 0.085 * (systolic_bp - 115) + 0.05 * (diastolic_bp - 75) + 0.9 * sm_current + 0.4 * sm_former - 0.6 * ex_daily)
    htn_target = np.random.binomial(1, htn_prob)

    heart_prob = sigmoid(-3.5 + 0.045 * age + 0.03 * (bmi - 23) + 0.045 * (systolic_bp - 115) + 0.85 * sm_current + 0.015 * (heart_rate - 70) + 1.6 * symptom_chest_pain + 1.1 * symptom_shortness_of_breath - 0.75 * ex_daily + 0.65 * symptom_fatigue)
    heart_target = np.random.binomial(1, heart_prob)

    return pd.DataFrame({
        "age": age,
        "gender": gender,
        "height": height,
        "weight": weight,
        "bmi": bmi.round(1),
        "systolic_bp": systolic_bp,
        "diastolic_bp": diastolic_bp,
        "blood_sugar": blood_sugar,
        "heart_rate": heart_rate,
        "smoking_status": smoking_status,
        "exercise_frequency": exercise_frequency,
        "symptom_headache": symptom_headache,
        "symptom_fever": symptom_fever,
        "symptom_fatigue": symptom_fatigue,
        "symptom_nausea": symptom_nausea,
        "symptom_shortness_of_breath": symptom_shortness_of_breath,
        "symptom_dizziness": symptom_dizziness,
        "symptom_chest_pain": symptom_chest_pain,
        "symptom_frequent_urination": symptom_frequent_urination,
        "target_diabetes": diabetes_target,
        "target_hypertension": htn_target,
        "target_heart_disease": heart_target,
    })


def train_and_evaluate(name, X_raw, y):
    # Strictly isolated Train (60%) / Calibration (20%) / Test (20%) split
    X_train_val, X_test, y_train_val, y_test = train_test_split(
        X_raw, y, test_size=0.20, random_state=42, stratify=y
    )
    X_train, X_cal, y_train, y_cal = train_test_split(
        X_train_val, y_train_val, test_size=0.25, random_state=42, stratify=y_train_val
    )

    scaler = StandardScaler()
    X_train_s = X_train.copy()
    X_cal_s = X_cal.copy()
    X_test_s = X_test.copy()
    X_train_s[NUM_COLS] = scaler.fit_transform(X_train[NUM_COLS])
    X_cal_s[NUM_COLS] = scaler.transform(X_cal[NUM_COLS])
    X_test_s[NUM_COLS] = scaler.transform(X_test[NUM_COLS])

    rf_model = RandomForestClassifier(
        n_estimators=120, max_depth=8, min_samples_split=5, class_weight="balanced_subsample", random_state=42
    )
    rf_model.fit(X_train_s, y_train)

    if FrozenEstimator is not None:
        cal_model = CalibratedClassifierCV(FrozenEstimator(rf_model), method="sigmoid")
    else:
        cal_model = CalibratedClassifierCV(rf_model, method="sigmoid", cv="prefit")
    cal_model.fit(X_cal_s, y_cal)

    dt_model = DecisionTreeClassifier(max_depth=5, random_state=42)
    dt_model.fit(X_train_s, y_train)

    raw_probs = rf_model.predict_proba(X_test_s)[:, 1]
    cal_probs = cal_model.predict_proba(X_test_s)[:, 1]
    cal_preds = (cal_probs >= 0.5).astype(int)
    dt_preds = dt_model.predict(X_test_s)

    acc = float(accuracy_score(y_test, cal_preds))
    prec = float(precision_score(y_test, cal_preds, zero_division=0))
    rec = float(recall_score(y_test, cal_preds, zero_division=0))
    f1 = float(f1_score(y_test, cal_preds, zero_division=0))
    roc_auc = float(roc_auc_score(y_test, cal_probs))
    brier_raw = float(brier_score_loss(y_test, raw_probs))
    brier_cal = float(brier_score_loss(y_test, cal_probs))
    cm = confusion_matrix(y_test, cal_preds).tolist()
    dt_acc = float(accuracy_score(y_test, dt_preds))

    pos_rate_total = float(y.mean())
    pos_rate_test = float(y_test.mean())

    metrics = {
        "accuracy": acc,
        "precision": prec,
        "recall": rec,
        "f1_score": f1,
        "roc_auc": roc_auc,
        "brier_score_uncalibrated": brier_raw,
        "brier_score_calibrated": brier_cal,
        "confusion_matrix": cm,
        "baseline_accuracy": dt_acc,
        "test_set_size": int(len(y_test)),
        "positive_prevalence_total": round(pos_rate_total, 4),
        "positive_prevalence_test": round(pos_rate_test, 4),
        "calibration_method": "Platt Sigmoid Scaling (CalibratedClassifierCV on isolated 20% calibration split)",
        "validation_status": "Experimental (Synthetic cohort only — not externally validated on real patient cohorts)",
        "dataset_limitations": (
            f"Trained on 1,500 synthetically generated records (class balance: {pos_rate_total*100:.1f}% positive) "
            "using 19 baseline features. Optional lab biomarkers (HbA1c, lipids, creatinine, eGFR, UACR, SpO2) are not in the training matrix."
        ),
    }

    feat_importance = dict(zip(FEATURE_COLS, [float(x) for x in rf_model.feature_importances_]))
    print(
        f"[{name}] Acc={acc:.3f}, Prec={prec:.3f}, Rec={rec:.3f}, F1={f1:.3f}, "
        f"AUC={roc_auc:.3f}, Brier={brier_raw:.4f}->{brier_cal:.4f}"
    )
    return scaler, rf_model, cal_model, metrics, feat_importance


def main():
    os.makedirs(os.path.join(BASE_DIR, "data"), exist_ok=True)
    os.makedirs(os.path.join(BASE_DIR, "models"), exist_ok=True)
    os.makedirs(os.path.join(BASE_DIR, "evaluation"), exist_ok=True)

    df = generate_healthcare_dataset()
    df.to_csv(os.path.join(BASE_DIR, "data", "healthcare_dataset.csv"), index=False)

    X_raw = preprocess_dataframe(df)

    targets = [
        ("Diabetes", "target_diabetes", "diabetes"),
        ("Hypertension", "target_hypertension", "hypertension"),
        ("Heart Disease", "target_heart_disease", "heart_disease"),
    ]

    shared_scaler = None
    for label, col, slug in targets:
        scaler, rf_model, cal_model, metrics, feat_imp = train_and_evaluate(label, X_raw, df[col])
        if shared_scaler is None:
            shared_scaler = scaler
        joblib.dump(scaler, os.path.join(BASE_DIR, "models", f"{slug}_scaler.joblib"))
        joblib.dump(rf_model, os.path.join(BASE_DIR, "models", f"{slug}_model.joblib"))
        joblib.dump(cal_model, os.path.join(BASE_DIR, "models", f"{slug}_calibrated.joblib"))
        with open(os.path.join(BASE_DIR, "evaluation", f"{slug}_metrics.json"), "w", encoding="utf-8") as f:
            json.dump({"metrics": metrics, "feature_importances": feat_imp}, f, indent=4)

    joblib.dump(shared_scaler, os.path.join(BASE_DIR, "models", "scaler.joblib"))
    print("Saved scaler, Random Forest base models, calibrated models, and validation metrics.")


if __name__ == "__main__":
    main()
