# MediTrust AI — Project Test Cases & Role-Based Validation Matrix

This document defines evaluator-ready test cases for the MediTrust AI Web Application (`meditrust-ai`) and Native Android Application (`meditrust-android`), with special emphasis on the **Patient & Doctor Role-Based Architecture**.

---

## Part 1: Core System Test Cases (TC01 - TC12)

### TC01 - Application launches
* **Test Case ID:** TC01
* **Test Scenario:** Verify that the MediTrust AI web application successfully compiles, launches, and renders the initial landing page/login screen.
* **Preconditions:** Node.js development server is running (`npm run dev`) or production build is served.
* **Test Steps:**
  1. Open a web browser.
  2. Navigate to `http://localhost:5173`.
  3. Wait for the page to load completely.
* **Expected Result:** The application loads quickly, displaying the landing/welcome page with navigation links to Login/Register, without console or runtime errors.
* **Actual Result:** Application renders responsive landing page with role-aware CTA buttons and clean navigation.
* **Status:** PASS

---

### TC02 - User registration
* **Test Case ID:** TC02
* **Test Scenario:** Verify that a new user can successfully register an account using the Register page.
* **Preconditions:** User is on the Register page (`/register`).
* **Test Steps:**
  1. Select "Register as Patient".
  2. Enter valid Name, Email, and strong password meeting all 6 criteria.
  3. Click "Register".
* **Expected Result:** Account is created in Firebase Authentication. The user is redirected to the Patient Dashboard (`/dashboard`).
* **Actual Result:** Firebase creates user with serialized role metadata and navigates directly to `/dashboard`.
* **Status:** PASS

---

### TC03 - Existing user login
* **Test Case ID:** TC03
* **Test Scenario:** Verify that an existing user can successfully log in using valid registered credentials.
* **Preconditions:** User has a registered account.
* **Test Steps:**
  1. Navigate to `/login`.
  2. Enter registered credentials and click "Sign in".
* **Expected Result:** Authenticates with Firebase and navigates to the role-specific dashboard.
* **Actual Result:** Authenticates and routes to `/dashboard` for patients or `/doctor/dashboard` for doctors.
* **Status:** PASS

---

### TC04 - Invalid login
* **Test Case ID:** TC04
* **Test Scenario:** Verify that the application prevents login when invalid credentials are provided.
* **Preconditions:** User is on `/login`.
* **Test Steps:**
  1. Enter an invalid email or incorrect password.
  2. Click "Sign in".
* **Expected Result:** Login is blocked, and an error message is displayed.
* **Actual Result:** Clear error notification is displayed in red alert card.
* **Status:** PASS

---

### TC05 - Dashboard loads after login
* **Test Case ID:** TC05
* **Test Scenario:** Verify that the Patient Dashboard loads and renders user-specific widgets.
* **Preconditions:** Patient is logged in.
* **Test Steps:**
  1. Navigate to `/dashboard`.
* **Expected Result:** Dashboard loads health metric cards, AI summary, recent assessments, and quick actions.
* **Actual Result:** All widgets render with loaded user data and responsive glass-card styling.
* **Status:** PASS

---

### TC06 - Health assessment validation
* **Test Case ID:** TC06
* **Test Scenario:** Verify that the health assessment form enforces range validation on inputs.
* **Preconditions:** User is on `/assessment`.
* **Test Steps:**
  1. Enter invalid clinical bounds (e.g., negative blood pressure or extreme blood sugar).
  2. Attempt to submit.
* **Expected Result:** Form blocks submission with inline validation errors.
* **Actual Result:** Validation feedback is triggered on invalid fields.
* **Status:** PASS

---

### TC07 - AI prediction generation
* **Test Case ID:** TC07
* **Test Scenario:** Verify that submitting valid vitals returns risk predictions from ML model.
* **Preconditions:** User submits valid vitals in assessment.
* **Test Steps:**
  1. Fill in age, BP, glucose, heart rate, lifestyle factors.
  2. Click "Submit Assessment".
* **Expected Result:** Risk percentages for Diabetes, Hypertension, and Heart Disease are generated and displayed.
* **Actual Result:** Model prediction results computed and displayed with risk cards.
* **Status:** PASS

---

### TC08 - Explainable AI results
* **Test Case ID:** TC08
* **Test Scenario:** Verify that the results page renders XAI feature contribution charts.
* **Preconditions:** Assessment completed.
* **Test Steps:**
  1. Navigate to `/explain-ai`.
* **Expected Result:** Interactive charts explain clinical factor contributions.
* **Actual Result:** Charts display relative weight and impact of blood pressure, glucose, BMI, and lifestyle factors.
* **Status:** PASS

---

### TC09 - Health history
* **Test Case ID:** TC09
* **Test Scenario:** Verify that past assessments are logged and retrievable in Reports/History.
* **Preconditions:** At least one assessment has been submitted.
* **Test Steps:**
  1. Navigate to `/reports`.
* **Expected Result:** Chronological list of past assessments is displayed.
* **Actual Result:** Assessment logs populate with timestamps, scores, and downloadable summaries.
* **Status:** PASS

---

### TC10 - PDF report generation
* **Test Case ID:** TC10
* **Test Scenario:** Verify that the user can download a clinical PDF report.
* **Preconditions:** User is on `/reports`.
* **Test Steps:**
  1. Click "Download PDF".
* **Expected Result:** Dynamic PDF document generated with MediTrust clinical layout.
* **Actual Result:** PDF is generated and downloaded cleanly.
* **Status:** PASS

---

### TC11 - Logout
* **Test Case ID:** TC11
* **Test Scenario:** Verify that a user can securely log out of their session.
* **Preconditions:** User is logged in.
* **Test Steps:**
  1. Click "Logout" in Navbar.
* **Expected Result:** Firebase signs out, auth context is cleared, and user is redirected to landing page without session flash.
* **Actual Result:** Session is cleared and user is redirected to `/`.
* **Status:** PASS

---

### TC12 - API fallback handling
* **Test Case ID:** TC12
* **Test Scenario:** Verify that the frontend handles offline backend gracefully.
* **Preconditions:** ML API offline.
* **Test Steps:**
  1. Submit assessment form.
* **Expected Result:** Graceful fallback calculation with clear user feedback.
* **Actual Result:** Safe fallbacks execute without runtime errors.
* **Status:** PASS

---

## Part 2: Role-Based Authentication & Separation Test Cases (TC-ROLE-001 - TC-ROLE-020)

### TC-ROLE-001 - Role Selector Display on Entry
* **Test Case ID:** TC-ROLE-001
* **Component:** Web (`Login.tsx`) & Android (`LoginScreen.kt`)
* **Test Scenario:** Verify that the Login screen displays prominent `[ 👤 Patient ]` and `[ 🩺 Doctor ]` role selector tabs upon entry.
* **Preconditions:** User opens the application in unauthenticated state.
* **Test Steps:**
  1. Open `/login` on Web or launch app on Android.
  2. Verify top toggle contains "Patient" and "Doctor".
* **Expected Result:** Role toggle is clearly displayed with default set to Patient and dynamic UI adjusting based on active tab.
* **Actual Result:** Role tabs toggle seamlessly between Patient and Doctor modes.
* **Status:** PASS

---

### TC-ROLE-002 - Patient Login Flow
* **Test Case ID:** TC-ROLE-002
* **Component:** Web (`Login.tsx`) & Android (`LoginScreen.kt`)
* **Test Scenario:** Verify that logging in as Patient redirects exclusively to the Patient Dashboard (`/dashboard`).
* **Preconditions:** Valid patient credentials exist.
* **Test Steps:**
  1. Select "Patient" role tab on login.
  2. Enter patient email and password.
  3. Click "Sign in as Patient".
* **Expected Result:** User is authenticated and navigated to `/dashboard`. Navbar shows Patient links.
* **Actual Result:** Navigates to `/dashboard` with Patient navigation.
* **Status:** PASS

---

### TC-ROLE-003 - Patient Registration & Password Policy
* **Test Case ID:** TC-ROLE-003
* **Component:** Web (`Register.tsx`) & Android (`RegisterScreen.kt`)
* **Test Scenario:** Verify that registering as Patient enforces 6-point strong password validation and saves `role: 'patient'`.
* **Preconditions:** User on `/register`.
* **Test Steps:**
  1. Select "Register as Patient".
  2. Enter Name, Email, and test password criteria checklist.
  3. Submit registration.
* **Expected Result:** Real-time checklist validates 8+ chars, uppercase, lowercase, number, symbol, and name exclusion. Saves `role: 'patient'`.
* **Actual Result:** All 6 checklist items check dynamically and user registers as patient.
* **Status:** PASS

---

### TC-ROLE-004 - Google Sign-In as Patient
* **Test Case ID:** TC-ROLE-004
* **Component:** Web (`Login.tsx`, `AuthContext.tsx`)
* **Test Scenario:** Verify that Google Sign-In popup authenticates and initializes profile with `'patient'` role.
* **Preconditions:** Google Auth enabled in Firebase.
* **Test Steps:**
  1. On Patient login mode, click "Continue with Google".
  2. Complete Google authentication popup.
* **Expected Result:** Profile initializes with patient role and navigates to `/dashboard`.
* **Actual Result:** Google user profile is created with patient role and redirected to `/dashboard`.
* **Status:** PASS

---

### TC-ROLE-005 - Doctor Login with Medical Credentials
* **Test Case ID:** TC-ROLE-005
* **Component:** Web (`Login.tsx`) & Android (`LoginScreen.kt`)
* **Test Scenario:** Verify that logging in as Doctor redirects directly to the Doctor Dashboard (`/doctor/dashboard`).
* **Preconditions:** Registered doctor account exists.
* **Test Steps:**
  1. Select "Doctor" role tab on login.
  2. Enter doctor medical email and password.
  3. Click "Sign in as Doctor".
* **Expected Result:** Authenticates and redirects to `/doctor/dashboard`. Navbar displays Doctor-specific links.
* **Actual Result:** Directly opens `/doctor/dashboard` with Clinician Console banner.
* **Status:** PASS

---

### TC-ROLE-006 - Clinician Sandbox Auto-Login
* **Test Case ID:** TC-ROLE-006
* **Component:** Web (`AuthContext.tsx`, `Login.tsx`) & Android (`AuthViewModel.kt`, `LoginScreen.kt`)
* **Test Scenario:** Verify that the sandbox clinician credentials (`doctor.sandbox@meditrust.ai` / `sandbox123`) work instantly on both Web and Native Android.
* **Preconditions:** Fresh or existing session.
* **Test Steps:**
  1. Select "Doctor" tab.
  2. Use credentials `doctor.sandbox@meditrust.ai` and `sandbox123`.
  3. Click Sign in.
* **Expected Result:** Auto-seeding / instant authentication succeeds and opens `/doctor/dashboard`.
* **Actual Result:** Doctor Sandbox console opens immediately with doctor role assigned.
* **Status:** PASS

---

### TC-ROLE-007 - Doctor Registration Flow
* **Test Case ID:** TC-ROLE-007
* **Component:** Web (`Register.tsx`) & Android (`RegisterScreen.kt`)
* **Test Scenario:** Verify that selecting "Register as Doctor" registers user with `role: 'doctor'` and navigates to Doctor Dashboard.
* **Preconditions:** User on `/register`.
* **Test Steps:**
  1. Select "Register as Doctor".
  2. Enter Doctor Name, Medical Email, and strong password.
  3. Click "Register".
* **Expected Result:** Creates user with `role: 'doctor'` and navigates to `/doctor/dashboard`.
* **Actual Result:** Doctor profile registered and navigated to `/doctor/dashboard`.
* **Status:** PASS

---

### TC-ROLE-008 - Invalid Credentials Handling for Both Roles
* **Test Case ID:** TC-ROLE-008
* **Component:** Web & Android Login Screens
* **Test Scenario:** Verify that invalid credentials show user-friendly error banners without crashing or redirecting.
* **Preconditions:** User on login screen.
* **Test Steps:**
  1. Enter invalid password for patient.
  2. Enter invalid password for doctor.
* **Expected Result:** Shows clear error message (e.g., "Incorrect email or password").
* **Actual Result:** Error alert displays inline with no unauthorized redirection.
* **Status:** PASS

---

### TC-ROLE-009 - Patient Dashboard Redirection & Navigation Scope
* **Test Case ID:** TC-ROLE-009
* **Component:** Web (`Navbar.tsx`, `App.tsx`) & Android
* **Test Scenario:** Verify that logged-in Patients only see patient navigation items: Home, Dashboard, AI Health Check, Find Doctor, Explainable AI, Reports, Settings.
* **Preconditions:** Logged in as Patient.
* **Test Steps:**
  1. Observe navigation header and links.
* **Expected Result:** No clinician links (`My Patients`, `Patient Requests`, `Doctor Dashboard`) are visible to the Patient.
* **Actual Result:** Patient navigation is strictly confined to patient health management features.
* **Status:** PASS

---

### TC-ROLE-010 - Patient Guard on Doctor Routes
* **Test Case ID:** TC-ROLE-010
* **Component:** Web (`ProtectedRoute.tsx`)
* **Test Scenario:** Verify that a logged-in Patient attempting to directly access `/doctor/dashboard`, `/doctor/patients`, or `/doctor/requests` is blocked and redirected to `/dashboard`.
* **Preconditions:** Logged in as Patient.
* **Test Steps:**
  1. Manually type URL `http://localhost:5173/doctor/dashboard` in browser address bar.
  2. Press Enter.
* **Expected Result:** `ProtectedRoute` checks role, blocks access to doctor console, and redirects patient to `/dashboard`.
* **Actual Result:** Patient is immediately redirected to `/dashboard`.
* **Status:** PASS

---

### TC-ROLE-011 - Doctor Dashboard Redirection & Navigation Scope
* **Test Case ID:** TC-ROLE-011
* **Component:** Web (`Navbar.tsx`, `DoctorDashboard.tsx`) & Android
* **Test Scenario:** Verify that logged-in Doctors only see clinician navigation items: Dashboard, My Patients, Appointments, Patient Requests, My Profile, Settings, Logout.
* **Preconditions:** Logged in as Doctor.
* **Test Steps:**
  1. Observe navigation header and links.
* **Expected Result:** Navigation displays doctor-specific tools and metrics.
* **Actual Result:** Doctor navbar shows dedicated clinician tools.
* **Status:** PASS

---

### TC-ROLE-012 - Doctor Guard on Patient Routes
* **Test Case ID:** TC-ROLE-012
* **Component:** Web (`ProtectedRoute.tsx`)
* **Test Scenario:** Verify that a logged-in Doctor attempting to access `/dashboard` or `/assessment` is redirected to `/doctor/dashboard`.
* **Preconditions:** Logged in as Doctor.
* **Test Steps:**
  1. Manually type URL `http://localhost:5173/dashboard` in browser address bar.
  2. Press Enter.
* **Expected Result:** `ProtectedRoute` redirects Doctor to `/doctor/dashboard`.
* **Actual Result:** Doctor is redirected to `/doctor/dashboard`.
* **Status:** PASS

---

### TC-ROLE-013 - Doctor "My Patients" Screen
* **Test Case ID:** TC-ROLE-013
* **Component:** Web (`DoctorPatientsList.tsx`) & Android (`DoctorPatientsScreen.kt`)
* **Test Scenario:** Verify that the Doctor can view the patient roster, search by name/condition, filter by risk level, and inspect vitals.
* **Preconditions:** Logged in as Doctor on `/doctor/patients`.
* **Test Steps:**
  1. Open "My Patients" screen.
  2. Type patient name in search bar.
  3. Click "High Risk" filter button.
* **Expected Result:** Patient list filters instantly showing vital cards, AI diagnoses, and "Review Report" buttons.
* **Actual Result:** Search and risk filters update patient roster smoothly.
* **Status:** PASS

---

### TC-ROLE-014 - Doctor "Appointments" Screen Management
* **Test Case ID:** TC-ROLE-014
* **Component:** Web (`DoctorAppointments.tsx`) & Android (`DoctorAppointmentsScreen.kt`)
* **Test Scenario:** Verify that the Doctor can manage Upcoming, Pending, and Completed appointments with Accept/Decline/Start Call actions.
* **Preconditions:** Logged in as Doctor on `/doctor/appointments`.
* **Test Steps:**
  1. Navigate to Appointments.
  2. Switch between Upcoming, Pending, and Completed tabs.
  3. Click "Accept" on a Pending appointment.
* **Expected Result:** Pending appointment is accepted and moved to Upcoming schedule with feedback notice.
* **Actual Result:** State updates instantly with visual confirmation.
* **Status:** PASS

---

### TC-ROLE-015 - Doctor AI Report Review & Clinical Recommendations
* **Test Case ID:** TC-ROLE-015
* **Component:** Web (`AIReportReview.tsx`, `DoctorNotesPrescription.tsx`)
* **Test Scenario:** Verify that the Doctor can inspect patient AI prediction findings and write clinical recommendations and prescriptions.
* **Preconditions:** Logged in as Doctor.
* **Test Steps:**
  1. Open AI Review Queue item.
  2. Review patient vitals and feature contributions.
  3. Add doctor notes and approve report.
* **Expected Result:** AI report is reviewed, doctor notes saved, and request marked as Approved.
* **Actual Result:** Review workflow updates patient consultation status.
* **Status:** PASS

---

### TC-ROLE-016 - Native Android Role Selection Screen
* **Test Case ID:** TC-ROLE-016
* **Component:** Android (`LoginScreen.kt`, `Screen.kt`)
* **Test Scenario:** Verify that the Android Jetpack Compose app provides interactive `[ Patient ] [ Doctor ]` role tabs with zero WebView dependencies.
* **Preconditions:** Android app running on emulator / test suite.
* **Test Steps:**
  1. Launch Android app.
  2. Toggle between Patient and Doctor tabs.
* **Expected Result:** Native Material 3 UI updates smoothly with role-specific labels and helper cards.
* **Actual Result:** 100% native Compose UI executes without WebViews or Capacitor.
* **Status:** PASS

---

### TC-ROLE-017 - Native Android Doctor Dashboard & Navigation
* **Test Case ID:** TC-ROLE-017
* **Component:** Android (`DoctorDashboardScreen.kt`, `MainActivity.kt`)
* **Test Scenario:** Verify that Doctor login in Android opens the native Doctor Dashboard with summary cards (Total Patients, AI Reviews, Today's Schedule).
* **Preconditions:** Log in with `doctor.sandbox@meditrust.ai` on Android.
* **Test Steps:**
  1. Log in on Android.
* **Expected Result:** Navigates to `Screen.DoctorDashboard` showing doctor metrics and review queue cards.
* **Actual Result:** Native Doctor Dashboard renders with clinical header and stats.
* **Status:** PASS

---

### TC-ROLE-018 - Native Android My Patients & Appointments Screens
* **Test Case ID:** TC-ROLE-018
* **Component:** Android (`DoctorPatientsScreen.kt`, `DoctorAppointmentsScreen.kt`)
* **Test Scenario:** Verify that navigating to Patients and Appointments in Android renders native lists with search, filters, and action buttons.
* **Preconditions:** Doctor logged in on Android.
* **Test Steps:**
  1. Click "My Patients" button on Doctor Dashboard.
  2. Click "Appointments" button on Doctor Dashboard.
* **Expected Result:** Renders native Compose patient roster and appointment management screens.
* **Actual Result:** Both screens navigate and display data cleanly.
* **Status:** PASS

---

### TC-ROLE-019 - Session Persistence on Refresh for Both Roles
* **Test Case ID:** TC-ROLE-019
* **Component:** Web & Android Auth Context / ViewModels
* **Test Scenario:** Verify that refreshing the browser or relaunching the mobile app restores the user's role and appropriate dashboard without flashing the wrong screen.
* **Preconditions:** User is logged in as Doctor or Patient.
* **Test Steps:**
  1. Refresh the browser page (`F5` / reload).
  2. Observe loading state and final rendered page.
* **Expected Result:** Displays clean loading spinner while verifying Firebase auth, then directly restores the role-specific dashboard.
* **Actual Result:** Session is restored with zero UI flicker or wrong-dashboard flash.
* **Status:** PASS

---

### TC-ROLE-020 - Clean Role-Preserving Logout Flow
* **Test Case ID:** TC-ROLE-020
* **Component:** Web & Android Logout Flow
* **Test Scenario:** Verify that clicking Logout completely signs out Firebase Auth, clears local state, and returns the user to the landing/login screen where they can choose any role anew.
* **Preconditions:** User is logged in as Patient or Doctor.
* **Test Steps:**
  1. Click "Logout" button.
  2. Verify redirect to `/` or `/login`.
  3. Attempt to navigate back using browser Back button.
* **Expected Result:** User is logged out. Protected routes redirect back to `/login`. No leftover session is restored.
* **Actual Result:** Clean sign-out verified with protected routes safely guarded.
* **Status:** PASS
