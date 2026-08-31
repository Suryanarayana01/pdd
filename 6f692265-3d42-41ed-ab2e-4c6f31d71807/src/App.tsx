import React, { useState, createElement } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { MobileFrame } from './components/ds/MobileFrame';
import { AuthProvider } from './context/AuthContext';
import { HealthProvider } from './context/HealthContext';
import {
  Splash,
  Welcome,
  Onboarding1,
  Onboarding2,
  Onboarding3,
  ChooseRole,
  PatientLogin,
  DoctorLogin,
  PatientSignUp,
  DoctorSignUp,
  OTPVerification,
  ForgotPassword,
  PatientDashboard,
  PatientProfileSetup,
  HealthDetailsForm,
  SymptomsSelection,
  MedicalHistoryInput,
  ConsentPrivacy,
  AIPredictionLoading,
  PredictionResult,
  ExplainPrediction,
  RiskAnalysisGraph,
  MedicalReportDownload,
  PredictionHistoryTimeline,
  DoctorDashboard,
  PatientRequestsList,
  PatientDetails,
  AIReportReview,
  DoctorRecommendationForm,
  ConsultationApproval,
  DoctorNotesPrescription,
  DoctorProfile,
  OnlineDoctorsList,
  DoctorDetailsRatings,
  AppointmentBooking,
  ChatConsultation,
  VideoConsultationUI,
  ConsultationSummary,
  TransparencyDashboard,
  BiasDetectionAnalysis,
  AIConfidenceScore,
  AIvsDoctorComparison,
  DataPrivacyDashboard,
  ConsentManagement,
  Notifications,
  Settings,
  HelpSupport,
  AboutApp,
  FeedbackRating,
  LogoutConfirmation,
  PlaceholderScreen,
  
  // Custom interactive screens
  HealthScoreDetail,
  HeartRateDetail,
  RiskAlertsDetail,
  ActivityDetail,
  AIAssistant,
  Reminders,
  EmergencySupport,
  ReportsList
} from './screens';
import { ChevronLeft, ChevronRight, X, LayoutGrid } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

// Screen Registry
const screenRegistry = [
  {
    id: 'A1',
    section: 'A',
    name: 'Splash Screen',
    component: Splash,
    statusTheme: 'dark'
  },
  {
    id: 'A2',
    section: 'A',
    name: 'Welcome Screen',
    component: Welcome
  },
  {
    id: 'A3',
    section: 'A',
    name: 'Onboarding 1',
    component: Onboarding1
  },
  {
    id: 'A4',
    section: 'A',
    name: 'Onboarding 2',
    component: Onboarding2
  },
  {
    id: 'A5',
    section: 'A',
    name: 'Onboarding 3',
    component: Onboarding3
  },
  {
    id: 'A6',
    section: 'A',
    name: 'Choose Role',
    component: ChooseRole
  },
  {
    id: 'A7',
    section: 'A',
    name: 'Patient Login',
    component: PatientLogin
  },
  {
    id: 'A8',
    section: 'A',
    name: 'Doctor Login',
    component: DoctorLogin
  },
  {
    id: 'A9',
    section: 'A',
    name: 'Patient Sign Up',
    component: PatientSignUp
  },
  {
    id: 'A10',
    section: 'A',
    name: 'Doctor Sign Up',
    component: DoctorSignUp
  },
  {
    id: 'A11',
    section: 'A',
    name: 'OTP Verification',
    component: OTPVerification
  },
  {
    id: 'A12',
    section: 'A',
    name: 'Forgot Password',
    component: ForgotPassword
  },
  // Section B
  {
    id: 'B1',
    section: 'B',
    name: 'Patient Dashboard',
    component: PatientDashboard,
    showNav: true
  },
  {
    id: 'B2',
    section: 'B',
    name: 'Patient Profile Setup',
    component: PatientProfileSetup
  },
  {
    id: 'B3',
    section: 'B',
    name: 'Health Details Form',
    component: HealthDetailsForm
  },
  {
    id: 'B4',
    section: 'B',
    name: 'Symptoms Selection',
    component: SymptomsSelection
  },
  {
    id: 'B5',
    section: 'B',
    name: 'Medical History Input',
    component: MedicalHistoryInput
  },
  {
    id: 'B6',
    section: 'B',
    name: 'Consent & Privacy',
    component: ConsentPrivacy
  },
  {
    id: 'B7',
    section: 'B',
    name: 'AI Prediction Loading',
    component: AIPredictionLoading,
    statusTheme: 'dark'
  },
  {
    id: 'B8',
    section: 'B',
    name: 'Prediction Result',
    component: PredictionResult
  },
  {
    id: 'B9',
    section: 'B',
    name: 'Explain Prediction',
    component: ExplainPrediction
  },
  {
    id: 'B10',
    section: 'B',
    name: 'Risk Analysis Graph',
    component: RiskAnalysisGraph
  },
  {
    id: 'B11',
    section: 'B',
    name: 'Medical Report Download',
    component: MedicalReportDownload
  },
  {
    id: 'B12',
    section: 'B',
    name: 'Prediction History',
    component: PredictionHistoryTimeline
  },
  // Section C
  {
    id: 'C1',
    section: 'C',
    name: 'Doctor Dashboard',
    component: DoctorDashboard,
    showNav: true
  },
  {
    id: 'C2',
    section: 'C',
    name: 'Patient Requests List',
    component: PatientRequestsList
  },
  {
    id: 'C3',
    section: 'C',
    name: 'Patient Details',
    component: PatientDetails
  },
  {
    id: 'C4',
    section: 'C',
    name: 'AI Report Review',
    component: AIReportReview
  },
  {
    id: 'C5',
    section: 'C',
    name: 'Doctor Recommendation Form',
    component: DoctorRecommendationForm
  },
  {
    id: 'C6',
    section: 'C',
    name: 'Consultation Approval',
    component: ConsultationApproval
  },
  {
    id: 'C7',
    section: 'C',
    name: 'Doctor Notes & Prescription',
    component: DoctorNotesPrescription
  },
  {
    id: 'C8',
    section: 'C',
    name: 'Doctor Profile',
    component: DoctorProfile
  },
  // Section D
  {
    id: 'D1',
    section: 'D',
    name: 'Online Doctors List',
    component: OnlineDoctorsList
  },
  {
    id: 'D2',
    section: 'D',
    name: 'Doctor Details & Ratings',
    component: DoctorDetailsRatings
  },
  {
    id: 'D3',
    section: 'D',
    name: 'Appointment Booking',
    component: AppointmentBooking
  },
  {
    id: 'D4',
    section: 'D',
    name: 'Chat Consultation',
    component: ChatConsultation
  },
  {
    id: 'D5',
    section: 'D',
    name: 'Video Consultation UI',
    component: VideoConsultationUI,
    statusTheme: 'dark'
  },
  {
    id: 'D6',
    section: 'D',
    name: 'Consultation Summary',
    component: ConsultationSummary
  },
  // Section E
  {
    id: 'E1',
    section: 'E',
    name: 'Transparency Dashboard',
    component: TransparencyDashboard
  },
  {
    id: 'E2',
    section: 'E',
    name: 'Bias Detection Analysis',
    component: BiasDetectionAnalysis
  },
  {
    id: 'E3',
    section: 'E',
    name: 'AI Confidence Score',
    component: AIConfidenceScore
  },
  {
    id: 'E4',
    section: 'E',
    name: 'AI vs Doctor Comparison',
    component: AIvsDoctorComparison
  },
  {
    id: 'E5',
    section: 'E',
    name: 'Data Privacy Dashboard',
    component: DataPrivacyDashboard
  },
  {
    id: 'E6',
    section: 'E',
    name: 'Consent Management',
    component: ConsentManagement
  },
  // Section F
  {
    id: 'F1',
    section: 'F',
    name: 'Notifications',
    component: Notifications
  },
  {
    id: 'F2',
    section: 'F',
    name: 'Settings',
    component: Settings,
    showNav: true
  },
  {
    id: 'F3',
    section: 'F',
    name: 'Help & Support',
    component: HelpSupport
  },
  {
    id: 'F4',
    section: 'F',
    name: 'About App',
    component: AboutApp
  },
  {
    id: 'F5',
    section: 'F',
    name: 'Feedback & Rating',
    component: FeedbackRating
  },
  {
    id: 'F6',
    section: 'F',
    name: 'Logout Confirmation',
    component: LogoutConfirmation
  },
  // Custom Dynamic Views
  {
    id: 'G1',
    section: 'B',
    name: 'Health Score Breakdown',
    component: HealthScoreDetail
  },
  {
    id: 'G2',
    section: 'B',
    name: 'Heart Rate Details',
    component: HeartRateDetail
  },
  {
    id: 'G3',
    section: 'B',
    name: 'Active Risks',
    component: RiskAlertsDetail
  },
  {
    id: 'G4',
    section: 'B',
    name: 'Activity Overview',
    component: ActivityDetail
  },
  {
    id: 'G5',
    section: 'B',
    name: 'AI Chat Assistant',
    component: AIAssistant
  },
  {
    id: 'G6',
    section: 'F',
    name: 'Reminders Manager',
    component: Reminders
  },
  {
    id: 'G7',
    section: 'F',
    name: 'Emergency Center',
    component: EmergencySupport
  },
  {
    id: 'G8',
    section: 'B',
    name: 'Reports Logs',
    component: ReportsList,
    showNav: true
  }
];

const sections = [
  {
    id: 'A',
    title: 'Entry & Authentication',
    count: 12,
    desc: 'Onboarding, login, and registration flows.'
  },
  {
    id: 'B',
    title: 'Patient Module',
    count: 12,
    desc: 'Dashboards, health forms, and AI predictions.'
  },
  {
    id: 'C',
    title: 'Doctor Module',
    count: 8,
    desc: 'Analytics, patient requests, and AI reviews.'
  },
  {
    id: 'D',
    title: 'Consultation System',
    count: 6,
    desc: 'Doctor lists, booking, chat, and video UI.'
  },
  {
    id: 'E',
    title: 'Ethical AI & Transparency',
    count: 6,
    desc: 'Bias detection, confidence scores, and privacy.'
  },
  {
    id: 'F',
    title: 'Settings & Utility',
    count: 6,
    desc: 'Notifications, support, and app settings.'
  }
];

export function Gallery() {
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  
  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (focusedIndex !== null && focusedIndex < screenRegistry.length - 1) {
      setFocusedIndex(focusedIndex + 1);
    }
  };
  
  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (focusedIndex !== null && focusedIndex > 0) {
      setFocusedIndex(focusedIndex - 1);
    }
  };
  
  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-brand-blue/20">
      {/* Subtle Background Grid */}
      <div className="fixed inset-0 pointer-events-none bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNDAiIGhlaWdodD0iNDAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMTQ4LDE2MywxODQsMC4xNSkiLz48L3N2Zz4=')]"></div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-xl border-b border-slate-200/50 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gradient-to-br from-brand-blue to-brand-teal rounded-lg flex items-center justify-center text-white shadow-md">
              <LayoutGrid size={18} />
            </div>
            <h1 className="font-bold text-lg tracking-tight text-brand-dark">
              MediTrust AI{' '}
              <span className="text-slate-400 font-normal ml-2">
                Mobile Gallery
              </span>
            </h1>
          </div>
          <nav className="hidden md:flex space-x-6 text-sm font-medium text-slate-500">
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#section-${s.id}`}
                className="hover:text-brand-blue transition-colors"
              >
                Section {s.id}
              </a>
            ))}
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12 relative z-10">
        <div className="mb-16 max-w-2xl">
          <h2 className="text-4xl font-extrabold text-brand-dark mb-4 tracking-tight">
            Design System & Gallery
          </h2>
          <p className="text-lg text-slate-500 leading-relaxed">
            A complete functional mobile healthcare application. Featuring role-based Patient & Doctor portals, AI predictions, and custom dropdown overlays.
          </p>
        </div>

        {sections.map((section) => {
          const sectionScreens = screenRegistry.filter(
            (s) => s.section === section.id
          );
          if (sectionScreens.length === 0) return null;
          return (
            <section
              key={section.id}
              id={`section-${section.id}`}
              className="mb-24 scroll-mt-24"
            >
              <div className="flex items-baseline space-x-4 mb-8 pb-4 border-b border-slate-200">
                <div className="w-10 h-10 rounded-xl bg-brand-blue/10 text-brand-blue flex items-center justify-center font-bold text-xl">
                  {section.id}
                </div>
                <div>
                  <h3 className="text-2xl font-bold text-brand-dark">
                    {section.title}
                  </h3>
                  <p className="text-slate-500 mt-1">
                    {section.desc}{' '}
                    <span className="text-slate-400 text-sm ml-2">
                      ({sectionScreens.length} screens)
                    </span>
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-8 gap-y-12 justify-items-center">
                {sectionScreens.map((screen) => {
                  const globalIndex = screenRegistry.findIndex(
                    (s) => s.id === screen.id
                  );
                  const ScreenComponent = screen.component;
                  const activeTab = screen.id === 'B1' ? 'home' : screen.id === 'G8' ? 'history' : screen.id === 'F2' ? 'profile' : 'home';
                  return (
                    <div
                      key={screen.id}
                      className="flex flex-col items-center group cursor-pointer"
                      onClick={() => setFocusedIndex(globalIndex)}
                    >
                      <div className="relative transition-transform duration-300 group-hover:-translate-y-2 group-hover:shadow-2xl rounded-[2.5rem]">
                        <div className="absolute inset-0 bg-brand-blue/0 group-hover:bg-brand-blue/5 transition-colors z-20 rounded-[2.5rem] pointer-events-none"></div>
                        <div className="scale-[0.65] origin-top">
                          <MobileFrame
                            showBottomNav={screen.showNav}
                            activeTab={activeTab as any}
                            statusTheme={screen.statusTheme as any}
                            className="pointer-events-none"
                          >
                            <ScreenComponent />
                          </MobileFrame>
                        </div>
                      </div>
                      <div className="mt-[-250px] text-center z-10 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full shadow-sm border border-slate-100">
                        <span className="text-xs font-bold text-brand-blue mr-2">
                          {screen.id}
                        </span>
                        <span className="text-sm font-medium text-slate-700">
                          {screen.name}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </main>

      {/* Focused Preview Overlay */}
      <AnimatePresence>
        {focusedIndex !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/90 backdrop-blur-sm flex items-center justify-center"
            onClick={() => setFocusedIndex(null)}
          >
            <button className="absolute top-6 right-6 text-white/70 hover:text-white p-2 bg-white/10 rounded-full transition-colors">
              <X size={24} />
            </button>

            <button
              className={`absolute left-8 p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors ${focusedIndex === 0 ? 'opacity-30 cursor-not-allowed' : ''}`}
              onClick={handlePrev}
              disabled={focusedIndex === 0}
            >
              <ChevronLeft size={32} />
            </button>

            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute -top-12 left-0 right-0 text-center text-white">
                <span className="font-bold text-brand-tealLight mr-2">
                  {screenRegistry[focusedIndex].id}
                </span>
                <span className="font-medium text-lg">
                  {screenRegistry[focusedIndex].name}
                </span>
              </div>

              <div className="shadow-2xl shadow-brand-blue/20 rounded-[2.5rem]">
                <MobileFrame
                  showBottomNav={screenRegistry[focusedIndex].showNav}
                  activeTab={screenRegistry[focusedIndex].id === 'B1' ? 'home' : screenRegistry[focusedIndex].id === 'G8' ? 'history' : screenRegistry[focusedIndex].id === 'F2' ? 'profile' : 'home'}
                  statusTheme={screenRegistry[focusedIndex].statusTheme as any}
                >
                  {createElement(screenRegistry[focusedIndex].component)}
                </MobileFrame>
              </div>
            </motion.div>

            <button
              className={`absolute right-8 p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors ${focusedIndex === screenRegistry.length - 1 ? 'opacity-30 cursor-not-allowed' : ''}`}
              onClick={handleNext}
              disabled={focusedIndex === screenRegistry.length - 1}
            >
              <ChevronRight size={32} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <HealthProvider>
        <Router>
          <Routes>
            <Route path="/" element={<Gallery />} />
            <Route path="/splash" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame statusTheme="dark"><Splash /></MobileFrame></div>
            } />
            <Route path="/welcome" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><Welcome /></MobileFrame></div>
            } />
            <Route path="/onboarding" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><Onboarding1 /></MobileFrame></div>
            } />
            <Route path="/onboarding2" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><Onboarding2 /></MobileFrame></div>
            } />
            <Route path="/onboarding3" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><Onboarding3 /></MobileFrame></div>
            } />
            <Route path="/role-selection" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><ChooseRole /></MobileFrame></div>
            } />
            <Route path="/login/patient" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><PatientLogin /></MobileFrame></div>
            } />
            <Route path="/login/doctor" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><DoctorLogin /></MobileFrame></div>
            } />
            <Route path="/signup/patient" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><PatientSignUp /></MobileFrame></div>
            } />
            <Route path="/signup/doctor" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><DoctorSignUp /></MobileFrame></div>
            } />
            <Route path="/forgot-password" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><ForgotPassword /></MobileFrame></div>
            } />
            <Route path="/dashboard/patient" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame showBottomNav={true} activeTab="home"><PatientDashboard /></MobileFrame></div>
            } />
            <Route path="/dashboard/doctor" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame showBottomNav={true} activeTab="home"><DoctorDashboard /></MobileFrame></div>
            } />
            
            {/* Interactive assessment and results routes */}
            <Route path="/assessment" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><HealthDetailsForm /></MobileFrame></div>
            } />
            <Route path="/prediction-loading" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame statusTheme="dark"><AIPredictionLoading /></MobileFrame></div>
            } />
            <Route path="/prediction" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><PredictionResult /></MobileFrame></div>
            } />
            <Route path="/explain-ai" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><ExplainPrediction /></MobileFrame></div>
            } />
            <Route path="/reports" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame showBottomNav={true} activeTab="history"><ReportsList /></MobileFrame></div>
            } />
            <Route path="/notifications" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><Notifications /></MobileFrame></div>
            } />
            <Route path="/settings" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame showBottomNav={true} activeTab="profile"><Settings /></MobileFrame></div>
            } />

            {/* Health Assistant and Reminders */}
            <Route path="/ai-assistant" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><AIAssistant /></MobileFrame></div>
            } />
            <Route path="/reminders" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><Reminders /></MobileFrame></div>
            } />
            <Route path="/emergency" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><EmergencySupport /></MobileFrame></div>
            } />

            {/* Dashboard detailed cards */}
            <Route path="/health-score-detail" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><HealthScoreDetail /></MobileFrame></div>
            } />
            <Route path="/heart-rate-detail" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><HeartRateDetail /></MobileFrame></div>
            } />
            <Route path="/risk-alerts-detail" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><RiskAlertsDetail /></MobileFrame></div>
            } />
            <Route path="/activity-detail" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><ActivityDetail /></MobileFrame></div>
            } />

            {/* Doctor Routes */}
            <Route path="/doctor/patient-details/:id" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><PatientDetails /></MobileFrame></div>
            } />
            <Route path="/doctor/review/:id" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><AIReportReview /></MobileFrame></div>
            } />

            {/* Consultation Routes */}
            <Route path="/consultation/doctors" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame showBottomNav={true} activeTab="consult"><OnlineDoctorsList /></MobileFrame></div>
            } />
            <Route path="/consultation/chat/:id" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame><ChatConsultation /></MobileFrame></div>
            } />
            <Route path="/consultation/video/:id" element={
              <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8"><MobileFrame statusTheme="dark"><VideoConsultationUI /></MobileFrame></div>
            } />

            {/* Fallback preview route for screen gallery listing */}
            {screenRegistry.map((screen) => (
              <Route key={screen.id} path={`/preview/${screen.id}`} element={
                <div className="min-h-screen bg-slate-900 flex items-center justify-center py-8">
                  <MobileFrame 
                    showBottomNav={screen.showNav} 
                    activeTab={screen.id === 'B1' ? 'home' : screen.id === 'G8' ? 'history' : screen.id === 'F2' ? 'profile' : 'home'} 
                    statusTheme={screen.statusTheme as any}
                  >
                    {React.createElement(screen.component)}
                  </MobileFrame>
                </div>
              } />
            ))}
          </Routes>
        </Router>
      </HealthProvider>
    </AuthProvider>
  );
}
export default App;