import os
import json
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.tree import DecisionTreeClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, confusion_matrix
import joblib

# Set random seed for reproducibility
np.random.seed(42)

def generate_healthcare_dataset(num_records=1500):
    print(f"Generating {num_records} realistic clinical healthcare records...")
    
    # 1. Generate demographic features
    age = np.random.randint(18, 81, size=num_records)
    gender = np.random.choice(['Male', 'Female', 'Other'], p=[0.48, 0.49, 0.03], size=num_records)
    height = np.random.normal(168, 10, size=num_records).round(1)  # cm
    
    # Weight linked loosely to height (BMI generation)
    bmi = np.random.normal(26, 5, size=num_records)
    bmi = np.clip(bmi, 15, 45)
    weight = (bmi * ((height / 100) ** 2)).round(1)
    
    # 2. Vitals & Clinical Features
    systolic_bp = np.random.normal(122, 15, size=num_records).astype(int)
    systolic_bp = np.clip(systolic_bp, 90, 180)
    
    diastolic_bp = np.random.normal(78, 10, size=num_records).astype(int)
    diastolic_bp = np.clip(diastolic_bp, 60, 110)
    
    # Fasting blood sugar
    blood_sugar = np.random.normal(105, 35, size=num_records).astype(int)
    blood_sugar = np.clip(blood_sugar, 70, 260)
    
    # Resting heart rate
    heart_rate = np.random.normal(74, 12, size=num_records).astype(int)
    heart_rate = np.clip(heart_rate, 50, 110)
    
    # 3. Lifestyle features
    smoking_status = np.random.choice(['Never', 'Former', 'Current'], p=[0.60, 0.25, 0.15], size=num_records)
    exercise_frequency = np.random.choice(['Never', 'Weekly', 'Daily'], p=[0.30, 0.50, 0.20], size=num_records)
    
    # 4. Symptoms (binary)
    symptom_headache = np.random.choice([0, 1], p=[0.80, 0.20], size=num_records)
    symptom_fever = np.random.choice([0, 1], p=[0.90, 0.10], size=num_records)
    symptom_fatigue = np.random.choice([0, 1], p=[0.75, 0.25], size=num_records)
    symptom_nausea = np.random.choice([0, 1], p=[0.92, 0.08], size=num_records)
    symptom_shortness_of_breath = np.random.choice([0, 1], p=[0.85, 0.15], size=num_records)
    symptom_dizziness = np.random.choice([0, 1], p=[0.88, 0.12], size=num_records)
    symptom_chest_pain = np.random.choice([0, 1], p=[0.93, 0.07], size=num_records)
    symptom_frequent_urination = np.random.choice([0, 1], p=[0.88, 0.12], size=num_records)
    
    # 5. Define Targets based on logistic sigmoid risk functions
    def sigmoid(x):
        return 1 / (1 + np.exp(-x))
    
    # Mapping helper for targets
    def sample_target(prob_arr):
        return np.random.binomial(1, prob_arr)
    
    # Exercise mappings for formulas
    ex_daily = (exercise_frequency == 'Daily').astype(int)
    ex_weekly = (exercise_frequency == 'Weekly').astype(int)
    
    # Smoking mappings for formulas
    sm_current = (smoking_status == 'Current').astype(int)
    sm_former = (smoking_status == 'Former').astype(int)
    
    # Log-odds calculations
    diabetes_logits = -2.0 + 0.02 * age + 0.14 * (bmi - 23) + 0.045 * (blood_sugar - 90) - 0.8 * ex_daily - 0.3 * ex_weekly + 1.2 * symptom_frequent_urination
    diabetes_prob = sigmoid(diabetes_logits)
    diabetes_target = sample_target(diabetes_prob)
    
    htn_logits = -2.5 + 0.035 * age + 0.06 * (bmi - 23) + 0.085 * (systolic_bp - 115) + 0.05 * (diastolic_bp - 75) + 0.9 * sm_current + 0.4 * sm_former - 0.6 * ex_daily
    htn_prob = sigmoid(htn_logits)
    htn_target = sample_target(htn_prob)
    
    heart_logits = -3.5 + 0.045 * age + 0.03 * (bmi - 23) + 0.045 * (systolic_bp - 115) + 0.85 * sm_current + 0.015 * (heart_rate - 70) + 1.6 * symptom_chest_pain + 1.1 * symptom_shortness_of_breath - 0.75 * ex_daily + 0.65 * symptom_fatigue
    heart_prob = sigmoid(heart_logits)
    heart_target = sample_target(heart_prob)
    
    df = pd.DataFrame({
        'age': age,
        'gender': gender,
        'height': height,
        'weight': weight,
        'bmi': bmi.round(2),
        'systolic_bp': systolic_bp,
        'diastolic_bp': diastolic_bp,
        'blood_sugar': blood_sugar,
        'heart_rate': heart_rate,
        'smoking_status': smoking_status,
        'exercise_frequency': exercise_frequency,
        'symptom_headache': symptom_headache,
        'symptom_fever': symptom_fever,
        'symptom_fatigue': symptom_fatigue,
        'symptom_nausea': symptom_nausea,
        'symptom_shortness_of_breath': symptom_shortness_of_breath,
        'symptom_dizziness': symptom_dizziness,
        'symptom_chest_pain': symptom_chest_pain,
        'symptom_frequent_urination': symptom_frequent_urination,
        'target_diabetes': diabetes_target,
        'target_hypertension': htn_target,
        'target_heart_disease': heart_target
    })
    
    return df

def preprocess_and_split(df):
    print("Preprocessing data and performing train/test split...")
    
    # Mappings
    gender_map = {'Male': 0, 'Female': 1, 'Other': 2}
    smoking_map = {'Never': 0, 'Former': 1, 'Current': 2}
    exercise_map = {'Never': 0, 'Weekly': 1, 'Daily': 2}
    
    df_encoded = df.copy()
    df_encoded['gender'] = df_encoded['gender'].map(gender_map)
    df_encoded['smoking_status'] = df_encoded['smoking_status'].map(smoking_map)
    df_encoded['exercise_frequency'] = df_encoded['exercise_frequency'].map(exercise_map)
    
    # Feature columns
    feature_cols = [
        'age', 'gender', 'height', 'weight', 'bmi', 'systolic_bp', 'diastolic_bp',
        'blood_sugar', 'heart_rate', 'smoking_status', 'exercise_frequency',
        'symptom_headache', 'symptom_fever', 'symptom_fatigue', 'symptom_nausea',
        'symptom_shortness_of_breath', 'symptom_dizziness', 'symptom_chest_pain',
        'symptom_frequent_urination'
    ]
    
    X = df_encoded[feature_cols]
    y_diabetes = df_encoded['target_diabetes']
    y_htn = df_encoded['target_hypertension']
    y_heart = df_encoded['target_heart_disease']
    
    # Split
    X_train, X_test, y_train_db, y_test_db = train_test_split(X, y_diabetes, test_size=0.2, random_state=42)
    _, _, y_train_ht, y_test_ht = train_test_split(X, y_htn, test_size=0.2, random_state=42)
    _, _, y_train_hd, y_test_hd = train_test_split(X, y_heart, test_size=0.2, random_state=42)
    
    # Fit scaler only on training numerical features to avoid data leakage
    num_cols = ['age', 'height', 'weight', 'bmi', 'systolic_bp', 'diastolic_bp', 'blood_sugar', 'heart_rate']
    scaler = StandardScaler()
    
    # Fit scaler
    X_train_scaled = X_train.copy()
    X_test_scaled = X_test.copy()
    
    X_train_scaled[num_cols] = scaler.fit_transform(X_train[num_cols])
    X_test_scaled[num_cols] = scaler.transform(X_test[num_cols])
    
    return X_train_scaled, X_test_scaled, y_train_db, y_test_db, y_train_ht, y_test_ht, y_train_hd, y_test_hd, scaler, feature_cols

def train_and_evaluate(name, X_train, X_test, y_train, y_test):
    print(f"\n--- Training Models for {name} ---")
    
    # 1. Random Forest Classifier
    rf_model = RandomForestClassifier(n_estimators=100, max_depth=8, min_samples_split=5, random_state=42)
    rf_model.fit(X_train, y_train)
    
    # Baseline: Decision Tree Classifier
    dt_model = DecisionTreeClassifier(max_depth=5, random_state=42)
    dt_model.fit(X_train, y_train)
    
    # Predictions
    rf_preds = rf_model.predict(X_test)
    dt_preds = dt_model.predict(X_test)
    
    # RF Evaluation
    acc = accuracy_score(y_test, rf_preds)
    prec = precision_score(y_test, rf_preds, zero_division=0)
    rec = recall_score(y_test, rf_preds, zero_division=0)
    f1 = f1_score(y_test, rf_preds, zero_division=0)
    cm = confusion_matrix(y_test, rf_preds).tolist()
    
    # Baseline comparison
    dt_acc = accuracy_score(y_test, dt_preds)
    
    print(f"Random Forest - Accuracy: {acc:.4f}, Precision: {prec:.4f}, Recall: {rec:.4f}, F1: {f1:.4f}")
    print(f"Decision Tree Baseline - Accuracy: {dt_acc:.4f}")
    
    metrics = {
        'accuracy': float(acc),
        'precision': float(prec),
        'recall': float(rec),
        'f1_score': float(f1),
        'confusion_matrix': cm,
        'baseline_accuracy': float(dt_acc)
    }
    
    # Feature importances
    importances = rf_model.feature_importances_
    features = X_train.columns.tolist()
    feat_importance = dict(zip(features, [float(x) for x in importances]))
    
    return rf_model, metrics, feat_importance

def main():
    # Make directories
    os.makedirs('meditrust-ai/ml/data', exist_ok=True)
    os.makedirs('meditrust-ai/ml/models', exist_ok=True)
    os.makedirs('meditrust-ai/ml/evaluation', exist_ok=True)
    
    # 1. Generate Dataset
    df = generate_healthcare_dataset()
    df.to_csv('meditrust-ai/ml/data/healthcare_dataset.csv', index=False)
    print("Dataset saved to meditrust-ai/ml/data/healthcare_dataset.csv")
    
    # 2. Preprocess & Split
    X_train, X_test, y_train_db, y_test_db, y_train_ht, y_test_ht, y_train_hd, y_test_hd, scaler, feature_cols = preprocess_and_split(df)
    
    # Save Preprocessing Scaler
    joblib.dump(scaler, 'meditrust-ai/ml/models/scaler.joblib')
    print("StandardScaler serialized and saved to models/scaler.joblib")
    
    # 3. Train & Evaluate
    db_model, db_metrics, db_importance = train_and_evaluate("Diabetes", X_train, X_test, y_train_db, y_test_db)
    ht_model, ht_metrics, ht_importance = train_and_evaluate("Hypertension", X_train, X_test, y_train_ht, y_test_ht)
    hd_model, hd_metrics, hd_importance = train_and_evaluate("Heart Disease", X_train, X_test, y_train_hd, y_test_hd)
    
    # Save Metrics
    with open('meditrust-ai/ml/evaluation/diabetes_metrics.json', 'w') as f:
        json.dump({'metrics': db_metrics, 'feature_importances': db_importance}, f, indent=4)
    with open('meditrust-ai/ml/evaluation/hypertension_metrics.json', 'w') as f:
        json.dump({'metrics': ht_metrics, 'feature_importances': ht_importance}, f, indent=4)
    with open('meditrust-ai/ml/evaluation/heart_disease_metrics.json', 'w') as f:
        json.dump({'metrics': hd_metrics, 'feature_importances': hd_importance}, f, indent=4)
    print("Evaluation metrics and feature importances written to evaluation/ directory.")
    
    # Save Models
    joblib.dump(db_model, 'meditrust-ai/ml/models/diabetes_model.joblib')
    joblib.dump(ht_model, 'meditrust-ai/ml/models/hypertension_model.joblib')
    joblib.dump(hd_model, 'meditrust-ai/ml/models/heart_disease_model.joblib')
    print("Classifiers serialized and saved to models/ directory.")
    
    print("\nTraining completed successfully! Models are ready for inference.")

if __name__ == "__main__":
    main()
