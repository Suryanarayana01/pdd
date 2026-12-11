import os
import sys
import unittest

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from predict import (  # noqa: E402
    predict_single_record,
    scaler,
    db_model,
    ht_model,
    hd_model,
    db_cal_model,
    ht_cal_model,
    hd_cal_model,
)
from preprocessing import parse_blood_pressure, calculate_bmi  # noqa: E402


class TestMLPipeline(unittest.TestCase):
    def setUp(self):
        self.sample_input = {
            "age": 45,
            "gender": "Female",
            "height": 165.0,
            "weight": 68.0,
            "bloodPressure": "125/82",
            "bloodSugar": 110,
            "glucoseType": "Fasting",
            "heartRate": 72,
            "smokingStatus": "Never",
            "exerciseFrequency": "Weekly",
            "symptoms": ["Fatigue"],
        }

    def test_model_loading(self):
        self.assertIsNotNone(scaler)
        for m in (db_model, ht_model, hd_model, db_cal_model, ht_cal_model, hd_cal_model):
            self.assertIsNotNone(m)

    def test_all_six_predictions_and_calibration(self):
        res = predict_single_record(self.sample_input)
        expected_bmi = round(68.0 / (1.65 ** 2), 1)
        self.assertEqual(res["bmi"], expected_bmi)

        for key in ("diabetes", "hypertension", "heartDisease"):
            self.assertIn(key, res)
            self.assertTrue(res[key]["isExperimental"])
            self.assertIn("Experimental ML Model", res[key]["predictionMethod"])
            self.assertGreaterEqual(res[key]["probability"], 0.0)
            self.assertLessEqual(res[key]["probability"], 1.0)
            self.assertIn("roc_auc", res[key]["validationMetrics"])
            self.assertIn("brier_score_calibrated", res[key]["validationMetrics"])
            self.assertIn("confusion_matrix", res[key]["validationMetrics"])

        for key in ("stroke", "kidneyDisease", "respiratory"):
            self.assertIn(key, res)
            self.assertEqual(res[key]["confidenceScore"], 0)
            self.assertNotIn("Experimental ML Model", res[key]["predictionMethod"])

    def test_missing_optional_measurements_not_fabricated(self):
        res = predict_single_record(self.sample_input)
        self.assertTrue(res["kidneyDisease"]["insufficientDataForReliableScreening"])
        self.assertIn("Serum Creatinine", res["kidneyDisease"]["missingMeasurements"])
        self.assertIn("eGFR", res["kidneyDisease"]["missingMeasurements"])
        self.assertIn("Urine Albumin-to-Creatinine Ratio (UACR)", res["kidneyDisease"]["missingMeasurements"])
        self.assertIn("HbA1c (%)", res["diabetes"]["missingMeasurements"])
        self.assertIn("Oxygen Saturation (SpO2)", res["respiratory"]["missingMeasurements"])

    def test_invalid_measurements_handled_gracefully(self):
        sys_bp, dia_bp, ok = parse_blood_pressure("invalid-bp-format")
        self.assertFalse(ok)
        self.assertIsNone(sys_bp)
        self.assertIsNone(dia_bp)
        self.assertIsNone(calculate_bmi(-10, 70))

        bad = self.sample_input.copy()
        bad["bloodPressure"] = "invalid"
        res = predict_single_record(bad)
        self.assertEqual(res["vitalInterpretations"]["bloodPressure"]["category"], "Invalid or Missing Reading")

    def test_emergency_red_flag_priority(self):
        urgent = self.sample_input.copy()
        urgent["bloodPressure"] = "190/122"
        urgent["symptoms"] = ["Chest Pain", "Shortness of Breath"]
        res = predict_single_record(urgent)
        self.assertTrue(res["emergencyEvaluation"]["isEmergency"])
        self.assertEqual(res["emergencyEvaluation"]["emergencyNumber"], "112")
        self.assertGreaterEqual(len(res["emergencyEvaluation"]["alerts"]), 3)

    def test_shap_explanation_consistency(self):
        res = predict_single_record(self.sample_input)
        for key in ("diabetes", "hypertension", "heartDisease"):
            shap_info = res[key]["shap"]
            self.assertGreater(len(shap_info["contributions"]), 0)
            if shap_info["sumShapPlusBase"] is not None:
                self.assertAlmostEqual(shap_info["sumShapPlusBase"], shap_info["predictedRawProb"], places=3)


if __name__ == "__main__":
    unittest.main()
