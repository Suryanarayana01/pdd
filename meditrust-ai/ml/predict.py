import sys
import joblib
import pandas as pd
import numpy as np

# Load preprocessing pipeline and models
import os
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
scaler = joblib.load(os.path.join(BASE_DIR, 'models', 'scaler.joblib'))
db_model = joblib.load(os.path.join(BASE_DIR, 'models', 'diabetes_model.joblib'))
ht_model = joblib.load(os.path.join(BASE_DIR, 'models', 'hypertension_model.joblib'))
hd_model = joblib.load(os.path.join(BASE_DIR, 'models', 'heart_disease_model.joblib'))

# Feature column definitions
feature_cols = [
    'age', 'gender', 'height', 'weight', 'bmi', 'systolic_bp', 'diastolic_bp',
    'blood_sugar', 'heart_rate', 'smoking_status', 'exercise_frequency',
    'symptom_headache', 'symptom_fever', 'symptom_fatigue', 'symptom_nausea',
    'symptom_shortness_of_breath', 'symptom_dizziness', 'symptom_chest_pain',
    'symptom_frequent_urination'
]

num_cols = ['age', 'height', 'weight', 'bmi', 'systolic_bp', 'diastolic_bp', 'blood_sugar', 'heart_rate']

gender_map = {'Male': 0, 'Female': 1, 'Other': 2}
smoking_map = {'Never': 0, 'Former': 1, 'Current': 2}
exercise_map = {'Never': 0, 'Weekly': 1, 'Daily': 2}

def predict_single_record(data):
    # Calculate BMI
    h_m = data['height'] / 100.0
    bmi = round(data['weight'] / (h_m ** 2), 2)
    
    # Parse blood pressure
    sys_bp, dia_bp = map(int, data['bloodPressure'].split('/'))
    
    # Build raw dictionary
    record = {
        'age': data['age'],
        'gender': gender_map.get(data['gender'], 2),
        'height': data['height'],
        'weight': data['weight'],
        'bmi': bmi,
        'systolic_bp': sys_bp,
        'diastolic_bp': dia_bp,
        'blood_sugar': data['bloodSugar'],
        'heart_rate': data['heartRate'],
        'smoking_status': smoking_map.get(data['smokingStatus'], 0),
        'exercise_frequency': exercise_map.get(data['exerciseFrequency'], 1),
        'symptom_headache': 1 if 'Headache' in data['symptoms'] else 0,
        'symptom_fever': 1 if 'Fever' in data['symptoms'] else 0,
        'symptom_fatigue': 1 if 'Fatigue' in data['symptoms'] else 0,
        'symptom_nausea': 1 if 'Nausea' in data['symptoms'] else 0,
        'symptom_shortness_of_breath': 1 if 'Shortness of Breath' in data['symptoms'] else 0,
        'symptom_dizziness': 1 if 'Dizziness' in data['symptoms'] else 0,
        'symptom_chest_pain': 1 if 'Chest Pain' in data['symptoms'] else 0,
        'symptom_frequent_urination': 1 if 'Frequent Urination' in data['symptoms'] else 0,
    }
    
    # Convert to DataFrame
    df = pd.DataFrame([record])[feature_cols]
    
    # Preprocess (StandardScaler for numerical features)
    df_scaled = df.copy()
    df_scaled[num_cols] = scaler.transform(df[num_cols])
    
    # Run predictions (predict_proba)
    db_prob = db_model.predict_proba(df_scaled)[0][1]
    ht_prob = ht_model.predict_proba(df_scaled)[0][1]
    hd_prob = hd_model.predict_proba(df_scaled)[0][1]
    
    def get_risk_level(prob):
        pct = prob * 100
        if pct < 30: return 'Low'
        if pct < 70: return 'Medium'
        return 'High'
        
    return {
        'diabetes': {'probability': db_prob, 'level': get_risk_level(db_prob)},
        'hypertension': {'probability': ht_prob, 'level': get_risk_level(ht_prob)},
        'heartDisease': {'probability': hd_prob, 'level': get_risk_level(hd_prob)},
        'bmi': bmi
    }

def main():
    # Demonstration sample
    sample_data = {
        'age': 54,
        'gender': 'Male',
        'height': 172.0,
        'weight': 88.0,
        'bloodPressure': '145/95',
        'bloodSugar': 160,
        'heartRate': 82,
        'smokingStatus': 'Current',
        'exerciseFrequency': 'Never',
        'symptoms': ['Fatigue', 'Frequent Urination']
    }
    
    print("--- Running Test Prediction CLI Demo ---")
    print(f"Sample Input: {sample_data}\n")
    
    res = predict_single_record(sample_data)
    
    print("Results:")
    for cond, prediction in res.items():
        if cond == 'bmi':
            print(f"Calculated BMI: {prediction}")
        else:
            print(f"- {cond.capitalize()}: {prediction['probability']*100:.2f}% risk ({prediction['level']})")

if __name__ == "__main__":
    main()
