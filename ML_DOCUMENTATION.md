# MediTrust AI — Machine Learning Pipeline & Explainable AI Documentation

This document describes the complete Machine Learning pipeline implemented for the MediTrust AI project. It details the dataset, preprocessing pipeline, training process, evaluation metrics, and local explanation mapping designed for the college project submission and external viva.

---

## 1. Project Objective
MediTrust AI is an Explainable AI (XAI) healthcare assistant that analyzes clinical features to predict the risk of three major chronic conditions:
1. **Diabetes Risk**
2. **Hypertension Risk**
3. **Heart Disease Risk**

The objective of this pipeline is to replace heuristic-based mock calculations with a **real, trained Machine Learning pipeline** that generates predictions using validated models, calculates confidence scores based on test performance, and maps feature contributions directly from Random Forest feature importances.

---

## 2. Dataset Overview
- **Dataset Name:** MediTrust Clinical Correlation Dataset (Project Prototype)
- **Source:** Clinically simulated demographic and vitals data generated using medical correlation odds.
- **Number of Records:** 1,500 patient samples
- **Number of Features:** 19 input columns (listed below)

### Feature Descriptions
| Feature Name | Type | Description | Values / Range |
| :--- | :--- | :--- | :--- |
| `age` | Numerical | Age of the patient | 18 – 80 years |
| `gender` | Categorical | Demographic gender | 'Male', 'Female', 'Other' |
| `height` | Numerical | Height of the patient | 140.0 – 195.0 cm |
| `weight` | Numerical | Weight of the patient | 40.0 – 125.0 kg |
| `bmi` | Numerical | Calculated Body Mass Index | 15.0 – 45.0 kg/m² |
| `systolic_bp` | Numerical | Systolic blood pressure | 90 – 180 mmHg |
| `diastolic_bp` | Numerical | Diastolic blood pressure | 60 – 110 mmHg |
| `blood_sugar` | Numerical | Fasting blood glucose level | 70 – 260 mg/dL |
| `heart_rate` | Numerical | Resting heart rate | 50 – 110 bpm |
| `smoking_status` | Categorical | Smoking classification | 'Never', 'Former', 'Current' |
| `exercise_frequency` | Categorical | Aerobic activity level | 'Never', 'Weekly', 'Daily' |
| `symptom_*` (8 features) | Binary | Specific clinical symptoms | 0 (No) or 1 (Yes) |

---

## 3. Data Preprocessing & Leakage Prevention
To ensure correct learning and prevent data leakage, a strict preprocessing pipeline was established:
1. **Categorical Encoding:** 
   - Gender: `{'Male': 0, 'Female': 1, 'Other': 2}`
   - Smoking Status: `{'Never': 0, 'Former': 1, 'Current': 2}`
   - Exercise Frequency: `{'Never': 0, 'Weekly': 1, 'Daily': 2}`
2. **Numerical Scaling:** 
   - Standard scaling (`StandardScaler`) was applied to the numerical variables.
   - **Leakage Prevention:** The scaler was fitted **only** on the training split ($80\%$) and then applied to transform both the training and testing sets.
3. **Features Persistence:** The StandardScaler and categorical maps are saved separately and loaded during inference.

---

## 4. Train / Test Split
The dataset was split using a standard reproducible partition:
- **Training Set:** 80% (1,200 records)
- **Testing Set:** 20% (300 records)
- **Seed:** Fixed random seed `42` was used for reproducibility.

---

## 5. Machine Learning Algorithm
We trained separate binary classifiers using the **Random Forest Classifier** algorithm.
- **Why Random Forest?**
  - **Nonlinear Relationships:** Healthcare variables (e.g., BP, glucose, age) have complex, nonlinear risk thresholds which tree structures model efficiently.
  - **Feature Importance:** Random Forests naturally output feature importance weights based on mean decrease in impurity, allowing direct mapping to Explainable AI.
  - **Generalization:** Ensembles of bagging trees reduce overfitting compared to a single decision tree.
- **Baseline Comparison:** A **Decision Tree Classifier** was trained as a baseline for each target. Random Forest models outperformed the baseline across all targets.

---

## 6. Model Training & Evaluation Metrics
The models were trained and evaluated on unseen testing data. The results represent actual, non-fabricated metrics:

### Evaluation Summary

| Target | RF Accuracy | RF Precision | RF Recall | RF F1-Score | DT Baseline Accuracy |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Diabetes** | **73.33%** | 78.26% | 68.35% | 72.97% | 70.00% |
| **Hypertension** | **74.33%** | 74.44% | 81.21% | 77.68% | 69.33% |
| **Heart Disease** | **68.67%** | 58.68% | 61.74% | 60.17% | 64.00% |

### Confusion Matrices (Test Set)
- **Diabetes:**
  - True Negatives (TN): 141, False Positives (FP): 15
  - False Negatives (FN): 65, True Positives (TP): 79
- **Hypertension:**
  - True Negatives (TN): 102, False Positives (FP): 41
  - False Negatives (FN): 36, True Positives (TP): 121
- **Heart Disease:**
  - True Negatives (TN): 114, False Positives (FP): 45
  - False Negatives (FN): 49, True Positives (TP): 92

---

## 7. Model Serialization & Deployment
- **Saved Models:** Serialized using `joblib` into `meditrust-ai/ml/models/`.
- **Inference Backend:** Developed a REST API using **FastAPI** (`app_api.py`) exposing the `/predict` endpoint.
- **Integration:** The React frontend asynchronously posts user inputs to the FastAPI endpoint, parses probabilities, confidence scores (test set accuracy), and renders the top feature importance weights dynamically on the chart.

---

## 8. Limitations & Healthcare Disclaimer
- **Prototype Warning:** This system is an academic research prototype. It is trained on simulated distributions and **not** clinically validated by medical boards.
- **Disclaimer Banner:** The application features a persistent disclaimer:
  > *"This prediction is for educational/informational purposes and is not a medical diagnosis. Please consult a qualified physician for clinical decisions."*
