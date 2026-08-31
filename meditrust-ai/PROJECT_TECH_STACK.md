# Project: MediTrust AI
## Title: Explainable Artificial Intelligence for Predictive Healthcare

This document details the software architecture, tech stack, and primary features of the final MediTrust AI web application.

---

### Tech Stack

#### Frontend:
* **React** (v19)
* **TypeScript**
* **Vite** (Build Tool)

#### Routing:
* **React Router** (v7)

#### Authentication:
* **Firebase Authentication**

#### Backend:
* **FastAPI** (Python 3.13)
* **Uvicorn** (ASGI Web Server)

#### Machine Learning:
* **Python**
* **Scikit-Learn** & **Random Forest Classifiers**
* Existing serialization: `.joblib` models (stored in `ml/models/`)
    * `diabetes_model.joblib`
    * `heart_disease_model.joblib`
    * `hypertension_model.joblib`
    * `scaler.joblib`

---

### Main Functionality

* **Login/Register**: User access control with secure Firebase authentication.
* **Dashboard**: Unified interface showing recent metrics, system status, and navigation to key features.
* **Health Assessment**: Form interface allowing entry of clinical vitals (age, BP, BMI, blood sugar, symptoms, etc.).
* **AI Health Prediction**: FastAPI-powered inference pipeline computing probabilities for Diabetes, Hypertension, and Heart Disease risk.
* **Explainable AI**: Visual contribution chart mapping feature importances (e.g., impact of high blood sugar on Diabetes risk) to make predictions transparent.
* **Health History**: Log of past assessments and prediction outputs to monitor health trends.
* **Reports/PDF generation**: Client-side export of comprehensive clinical reports into downloadable PDF documents.
* **AI Health Assistant**: Interactive helper screen providing context-aware guidance on prediction results.
* **Emergency Support**: Direct reference contact pages for critical vitals thresholds or immediate consultation needs.
* **Feedback**: Form for collecting user feedback regarding model reliability and application usability.
* **Profile/Settings**: Configuration panel for updating demographic parameters, credentials, and app preferences.
