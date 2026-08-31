# MediTrust AI — Project Test Cases

This document defines evaluator-ready test cases for the main features of the MediTrust AI Web Application.

---

### TC01 - Application launches
* **Test Case ID:** TC01
* **Test Scenario:** Verify that the MediTrust AI web application successfully compiles, launches, and renders the initial landing page/login screen.
* **Preconditions:** The Node.js development server is running (`npm run dev`) or production build is served.
* **Test Steps:**
  1. Open a web browser.
  2. Navigate to the local URL (e.g., `http://localhost:5173`).
  3. Wait for the page to load completely.
* **Expected Result:** The application loads quickly, displaying the landing/welcome page with navigation links to Login/Register, without console or runtime errors.
* **Actual Result:** 
* **Status:** 

---

### TC02 - User registration
* **Test Case ID:** TC02
* **Test Scenario:** Verify that a new user can successfully register an account using the Register page.
* **Preconditions:** User is on the Register page. The email address used is not already registered in Firebase.
* **Test Steps:**
  1. Click on the "Register" or "Sign Up" button on the welcome page.
  2. Enter a valid email address (e.g., `newuser@example.com`).
  3. Enter a secure password (at least 6 characters).
  4. Confirm the password and fill in required profile fields.
  5. Click the "Create Account" or "Register" button.
* **Expected Result:** Account is successfully created in Firebase Authentication. The application automatically logs the user in and redirects them to the Onboarding or Dashboard page.
* **Actual Result:** 
* **Status:** 

---

### TC03 - Existing user login
* **Test Case ID:** TC03
* **Test Scenario:** Verify that an existing user can successfully log in using valid registered credentials.
* **Preconditions:** User has a registered account in Firebase.
* **Test Steps:**
  1. Navigate to the Login page (`/login`).
  2. Enter the registered email address.
  3. Enter the correct password.
  4. Click the "Login" button.
* **Expected Result:** Firebase authenticates the user successfully. The application navigates to the Patient or Doctor Dashboard.
* **Actual Result:** 
* **Status:** 

---

### TC04 - Invalid login
* **Test Case ID:** TC04
* **Test Scenario:** Verify that the application prevents login when invalid credentials are provided.
* **Preconditions:** User is on the Login page.
* **Test Steps:**
  1. Enter an unregistered email or incorrect password.
  2. Click the "Login" button.
* **Expected Result:** Login fails. An error message (e.g., "Invalid credentials" or "User not found") is displayed on screen, and the user remains on the Login page.
* **Actual Result:** 
* **Status:** 

---

### TC05 - Dashboard loads after login
* **Test Case ID:** TC05
* **Test Scenario:** Verify that the main Dashboard page successfully loads and renders user-specific panels and navigation.
* **Preconditions:** User is logged in.
* **Test Steps:**
  1. Complete login (TC03) or navigate to `/dashboard` while authenticated.
  2. Wait for data to load.
* **Expected Result:** The dashboard loads, showing personalized widgets (e.g., recent vitals logs, links to start assessments, model disclaimer banner) matching the authenticated user profile.
* **Actual Result:** 
* **Status:** 

---

### TC06 - Health assessment validation
* **Test Case ID:** TC06
* **Test Scenario:** Verify that the health assessment form enforces range validation on inputs.
* **Preconditions:** User is logged in and on the Health Assessment page.
* **Test Steps:**
  1. Enter invalid clinical bounds (e.g., age `200`, systolic blood pressure `-50`, blood sugar `1000`).
  2. Attempt to submit the form.
* **Expected Result:** The application prevents submission, highlighting the invalid fields with red borders or displaying descriptive validation error messages.
* **Actual Result:** 
* **Status:** 

---

### TC07 - AI prediction generation
* **Test Case ID:** TC07
* **Test Scenario:** Verify that submitting valid vitals returns risk predictions from the ML backend.
* **Preconditions:** FastAPI backend is running and reachable. User is on the Health Assessment page.
* **Test Steps:**
  1. Fill in all fields with normal vitals (e.g., Age: 45, Systolic BP: 120, Diastolic BP: 80, Blood Sugar: 90, BMI: 22.5).
  2. Click the "Submit Assessment" button.
* **Expected Result:** The frontend sends a request to FastAPI `POST /predict`. The API executes Random Forest models and returns risk percentages for Diabetes, Hypertension, and Heart Disease, which are displayed on the results screen.
* **Actual Result:** 
* **Status:** 

---

### TC08 - Explainable AI results
* **Test Case ID:** TC08
* **Test Scenario:** Verify that the results page renders the XAI feature contribution explanation chart.
* **Preconditions:** Vitals submitted and predictions retrieved successfully (TC07).
* **Test Steps:**
  1. Observe the results screen after submission.
  2. Inspect the feature importance / contribution chart.
* **Expected Result:** An interactive explanation chart (e.g., bar chart or radar chart using Recharts) is rendered, showing the exact clinical factors contributing most to the risk probabilities.
* **Actual Result:** 
* **Status:** 

---

### TC09 - Health history
* **Test Case ID:** TC09
* **Test Scenario:** Verify that past assessments are logged and retrievable in the Health History section.
* **Preconditions:** User has submitted at least one assessment.
* **Test Steps:**
  1. Navigate to the Health History section.
  2. Wait for records to populate.
* **Expected Result:** A chronological list of past assessments is displayed, showing previous vitals, prediction dates, and computed risk levels.
* **Actual Result:** 
* **Status:** 

---

### TC10 - PDF report generation
* **Test Case ID:** TC10
* **Test Scenario:** Verify that the user can download a clinical PDF report containing their vitals and AI predictions.
* **Preconditions:** User has completed an assessment and is on the Results page.
* **Test Steps:**
  1. Click the "Download PDF Report" or "Generate Report" button.
  2. Wait for the browser download prompt.
* **Expected Result:** A PDF document is dynamically generated client-side (using `jspdf`/`html2canvas`) and downloaded, displaying the MediTrust logo, assessment date, user demographic data, vitals logs, model predictions, and explanation chart.
* **Actual Result:** 
* **Status:** 

---

### TC11 - Logout
* **Test Case ID:** TC11
* **Test Scenario:** Verify that a user can securely log out of their session.
* **Preconditions:** User is logged in.
* **Test Steps:**
  1. Click the "Logout" or "Sign Out" button in the navigation header.
* **Expected Result:** Firebase Auth signs the user out. The local auth state is cleared, and the application immediately redirects the user back to the landing/login page.
* **Actual Result:** 
* **Status:** 

---

### TC12 - FastAPI unavailable/fallback handling
* **Test Case ID:** TC12
* **Test Scenario:** Verify that the frontend handles FastAPI server disconnection gracefully.
* **Preconditions:** Stop the FastAPI backend process (e.g., stop `app_api.py`). User is on the Health Assessment page.
* **Test Steps:**
  1. Submit a valid health assessment form.
  2. Wait for the response.
* **Expected Result:** The frontend attempts to contact the prediction API, detects that it is offline, and gracefully displays a descriptive notice to the user (e.g., "ML Prediction Server is offline. Please try again later.") rather than crashing or showing a blank page.
* **Actual Result:** 
* **Status:** 
