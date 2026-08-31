// Export all screens here for the gallery
export { Splash } from './auth/Splash';
export { Welcome } from './auth/Welcome';
export { Onboarding1 } from './auth/Onboarding1';
export { Onboarding2 } from './auth/Onboarding2';
export { Onboarding3 } from './auth/Onboarding3';
export { ChooseRole } from './auth/ChooseRole';
export { PatientLogin } from './auth/PatientLogin';
export { DoctorLogin } from './auth/DoctorLogin';
export { PatientSignUp } from './auth/PatientSignUp';
export { DoctorSignUp } from './auth/DoctorSignUp';
export { OTPVerification } from './auth/OTPVerification';
export { ForgotPassword } from './auth/ForgotPassword';

export { PatientDashboard } from './patient/PatientDashboard';
export { PatientProfileSetup } from './patient/PatientProfileSetup';
export { HealthDetailsForm } from './patient/HealthDetailsForm';
export { SymptomsSelection } from './patient/SymptomsSelection';
export { MedicalHistoryInput } from './patient/MedicalHistoryInput';
export { ConsentPrivacy } from './patient/ConsentPrivacy';
export { AIPredictionLoading } from './patient/AIPredictionLoading';
export { PredictionResult } from './patient/PredictionResult';
export { ExplainPrediction } from './patient/ExplainPrediction';
export { RiskAnalysisGraph } from './patient/RiskAnalysisGraph';
export { MedicalReportDownload } from './patient/MedicalReportDownload';
export { PredictionHistoryTimeline } from './patient/PredictionHistoryTimeline';

export { DoctorDashboard } from './doctor/DoctorDashboard';
export { PatientRequestsList } from './doctor/PatientRequestsList';
export { PatientDetails } from './doctor/PatientDetails';
export { AIReportReview } from './doctor/AIReportReview';
export { DoctorRecommendationForm } from './doctor/DoctorRecommendationForm';
export { ConsultationApproval } from './doctor/ConsultationApproval';
export { DoctorNotesPrescription } from './doctor/DoctorNotesPrescription';
export { DoctorProfile } from './doctor/DoctorProfile';

export { OnlineDoctorsList } from './consultation/OnlineDoctorsList';
export { DoctorDetailsRatings } from './consultation/DoctorDetailsRatings';
export { AppointmentBooking } from './consultation/AppointmentBooking';
export { ChatConsultation } from './consultation/ChatConsultation';
export { VideoConsultationUI } from './consultation/VideoConsultationUI';
export { ConsultationSummary } from './consultation/ConsultationSummary';

export { TransparencyDashboard } from './ethical/TransparencyDashboard';
export { BiasDetectionAnalysis } from './ethical/BiasDetectionAnalysis';
export { AIConfidenceScore } from './ethical/AIConfidenceScore';
export { AIvsDoctorComparison } from './ethical/AIvsDoctorComparison';
export { DataPrivacyDashboard } from './ethical/DataPrivacyDashboard';
export { ConsentManagement } from './ethical/ConsentManagement';

export { Notifications } from './utility/Notifications';
export { Settings } from './utility/Settings';
export { HelpSupport } from './utility/HelpSupport';
export { AboutApp } from './utility/AboutApp';
export { FeedbackRating } from './utility/FeedbackRating';
export { LogoutConfirmation } from './utility/LogoutConfirmation';

// Placeholder export moved to PlaceholderScreen.tsx (JSX cannot live in a .ts file)
export { PlaceholderScreen } from './PlaceholderScreen';

// Export new interactive detail screens
export { HealthScoreDetail } from './patient/HealthScoreDetail';
export { HeartRateDetail } from './patient/HeartRateDetail';
export { RiskAlertsDetail } from './patient/RiskAlertsDetail';
export { ActivityDetail } from './patient/ActivityDetail';
export { AIAssistant } from './patient/AIAssistant';
export { Reminders } from './utility/Reminders';
export { EmergencySupport } from './utility/EmergencySupport';
export { ReportsList } from './patient/ReportsList';