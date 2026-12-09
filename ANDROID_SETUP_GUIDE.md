# MediTrust AI — Beginner's Android Studio Setup & Google Pixel 9a Guide

Welcome to the **MediTrust AI** Android Application setup guide. Everything in the project has been pre-configured and repaired so you can open, build, and run the app directly on your physical **Google Pixel 9a** without manual troubleshooting.

---

## 1. Quick Verification Summary

| Component | Status | Configured Value |
| :--- | :---: | :--- |
| **Correct Project Path** | ✅ | `C:\Users\sunny\OneDrive\Documents\PDD_Surya\meditrust-android` |
| **Android Studio** | ✅ | Version 2025.3.4 (Build AI-253.32098.37) |
| **JDK (Java)** | ✅ | Embedded JetBrains Runtime (JBR) OpenJDK 21.0.10 |
| **Gradle Version** | ✅ | Gradle 9.4.1 (configured in `gradle-wrapper.properties`) |
| **Android Gradle Plugin** | ✅ | AGP 9.2.1 |
| **Compile SDK / Target SDK**| ✅ | API 36.1 (Android 15 / 16 Preview) |
| **Min SDK** | ✅ | API 34 (Android 14) |
| **Target Physical Device** | ✅ | Google Pixel 9a |
| **Firebase Project** | ✅ | `meditrust-ai` (Project # `879820126479`) |
| **Pre-Built Debug APK** | ✅ | `app/build/outputs/apk/debug/app-debug.apk` (76.7 MB) |

---

## 2. Step-by-Step Instructions: Opening the Project in Android Studio

### Step 1: Launch Android Studio
1. Open **Android Studio** from your Start menu or Desktop.
2. Android Studio will automatically load the project because we have pre-configured `recentProjects.xml` to point to:
   ```
   C:\Users\sunny\OneDrive\Documents\PDD_Surya\meditrust-android
   ```
3. If Android Studio opens to the "Welcome" dialog instead:
   - Click **Open** (or **File > Open**).
   - Navigate to: `C:\Users\sunny\OneDrive\Documents\PDD_Surya\meditrust-android`.
   - Click **OK**.

> ⚠️ **Important:** Do NOT open `C:\Users\sunny\AndroidStudioProjects\meditrust-android`. That folder is an older backup. Always open `C:\Users\sunny\OneDrive\Documents\PDD_Surya\meditrust-android`.

---

### Step 2: Automatic Gradle Sync
1. When the project opens, Android Studio will automatically sync Gradle.
2. We have pre-configured Gradle to use the embedded **jbr-21** JDK in `.idea/gradle.xml`.
3. Wait for the bottom status bar to display: **"Gradle sync finished"** (usually takes 15–30 seconds).

---

### Step 3: Prepare Your Google Pixel 9a (Physical Device)

#### A. Enable Developer Options
1. On your Pixel 9a, open **Settings**.
2. Scroll to the bottom and tap **About phone**.
3. Scroll down to **Build number** at the bottom.
4. **Tap "Build number" 7 times** rapidly. You will see a message: *"You are now a developer!"*.

#### B. Enable USB Debugging
1. Go back to **Settings > System > Developer options**.
2. Scroll down to the **Debugging** section.
3. Turn ON **USB debugging**.

#### C. Connect Phone to Computer
1. Plug your Pixel 9a into your computer using a USB-C data cable.
2. Unlock your phone screen.
3. A popup will appear on your phone screen: **"Allow USB debugging?"**
4. Check the box **"Always allow from this computer"** and tap **Allow**.

---

### Step 4: Run the App from Android Studio

1. Look at the top toolbar in Android Studio:
   - In the **Configurations dropdown**, ensure **`app`** is selected. (We pre-configured this in `.idea/runConfigurations/app.xml`).
   - In the **Device dropdown**, you will see **"Google Pixel 9a"** (or your phone's model).
2. Click the green **Play (Run)** button ▶️ (or press **Shift + F10**).
3. Android Studio will install and launch **MediTrust AI** on your Pixel 9a.

---

## 3. Alternative: One-Click Command Line Installation (ADB)

If you prefer installing the pre-built APK directly without waiting for Android Studio:

1. Connect and unlock your Pixel 9a via USB.
2. Open **PowerShell** and run:

```powershell
# 1. Verify your phone is detected:
& "C:\Users\sunny\AppData\Local\Android\Sdk\platform-tools\adb.exe" devices

# 2. Install the pre-built debug APK:
cd C:\Users\sunny\OneDrive\Documents\PDD_Surya\meditrust-android
& "C:\Users\sunny\AppData\Local\Android\Sdk\platform-tools\adb.exe" install -r app\build\outputs\apk\debug\app-debug.apk

# 3. Launch the app on your phone screen:
& "C:\Users\sunny\AppData\Local\Android\Sdk\platform-tools\adb.exe" shell am start -n com.example.meditrust/.MainActivity
```

---

## 4. Application Features Verified

The application is completely configured as a **patient-only healthcare assistant**:
1. **Splash Screen:** Displays MediTrust AI branding and checks login state.
2. **Patient Registration & Login:** Direct authentication with Firebase `meditrust-ai`.
3. **Forgot / Reset Password:** Self-service password recovery email.
4. **Patient Dashboard:** Displays latest vitals, condition risks, and quick assessment launcher.
5. **Health Assessment:** Form capturing Age, Gender, Height, Weight, Blood Pressure, Blood Sugar, Heart Rate, Smoking Status, Exercise, and 8 clinical symptoms with input validation.
6. **AI Risk Prediction:** Tri-condition predictions for:
   - **Diabetes Risk**
   - **Hypertension Risk**
   - **Heart Disease Risk**
7. **Explainable AI (XAI):** Visualizes feature importance (+risk vs -protective factors) based on Random Forest feature importances.
8. **Health Recommendations:** Actionable lifestyle and clinical guidance customized to predicted risks.
9. **PDF Health Reports:** Generates and exports clinical report named strictly **`MediTrust_AI_Report.pdf`**.
10. **Logout & Session:** Persistent token storage with clean logout capability.

---

## 5. Troubleshooting Cheat Sheet

| Issue | Cause | Fix |
| :--- | :--- | :--- |
| **`<no module>` in Run button** | Run configuration missing module pointer | Pre-fixed in `.idea/runConfigurations/app.xml` targeting `meditrust.app.main`. If still unselected, click dropdown > Edit Configurations > select module `meditrust.app.main`. |
| **Phone shows "unauthorized"** | Phone screen is locked or prompt not accepted | Unlock your phone and tap **"Always allow from this computer"** on the USB debugging prompt. |
| **Device not listed in Android Studio** | USB cable is in "Charge Only" mode | On phone, swipe down notifications, tap "Charging this device via USB", and change to **"File Transfer"**. |
| **Gradle sync asks for JDK** | System Java 24 conflict | Pre-fixed in `.idea/gradle.xml` to use embedded `jbr-21` located at `C:\Program Files\Android\Android Studio\jbr`. |

