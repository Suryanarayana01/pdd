import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { HealthProvider } from './context/HealthContext';
import { AuthProvider } from './context/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './components/layout/MainLayout';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import HealthAssessment from './pages/HealthAssessment';
import AIPrediction from './pages/AIPrediction';
import ExplainableAI from './pages/ExplainableAI';
import Reports from './pages/Reports';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

// Doctor Module Pages
import DoctorDashboard from './pages/doctor/DoctorDashboard';
import PatientRequestsList from './pages/doctor/PatientRequestsList';
import AIReportReview from './pages/doctor/AIReportReview';
import DoctorNotesPrescription from './pages/doctor/DoctorNotesPrescription';

// Consultation System Pages
import OnlineDoctorsList from './pages/consultation/OnlineDoctorsList';
import DoctorDetailsRatings from './pages/consultation/DoctorDetailsRatings';
import AppointmentBooking from './pages/consultation/AppointmentBooking';
import ChatConsultation from './pages/consultation/ChatConsultation';
import VideoConsultationUI from './pages/consultation/VideoConsultationUI';
import ConsultationSummary from './pages/consultation/ConsultationSummary';

function App() {
  return (
    <AuthProvider>
      <HealthProvider>
        <Router>
          <Routes>
            <Route element={<MainLayout />}>
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              
              {/* Protected Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/assessment" element={<HealthAssessment />} />
                <Route path="/prediction" element={<AIPrediction />} />
                <Route path="/explain-ai" element={<ExplainableAI />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />

                {/* Doctor Routes */}
                <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
                <Route path="/doctor/requests" element={<PatientRequestsList />} />
                <Route path="/doctor/review/:id" element={<AIReportReview />} />
                <Route path="/doctor/recommendation/:id" element={<DoctorNotesPrescription />} />

                {/* Consultation Routes */}
                <Route path="/consultation/doctors" element={<OnlineDoctorsList />} />
                <Route path="/consultation/doctor/:id" element={<DoctorDetailsRatings />} />
                <Route path="/consultation/book/:id" element={<AppointmentBooking />} />
                <Route path="/consultation/chat/:id" element={<ChatConsultation />} />
                <Route path="/consultation/video/:id" element={<VideoConsultationUI />} />
                <Route path="/consultation/summary/:id" element={<ConsultationSummary />} />
              </Route>
            </Route>
          </Routes>
        </Router>
      </HealthProvider>
    </AuthProvider>
  );
}

export default App;
