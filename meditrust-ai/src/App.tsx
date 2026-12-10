import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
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
import AIAssistant from './pages/AIAssistant';
import Profile from './pages/Profile';
import Settings from './pages/Settings';

function App() {
  const routerBasename = import.meta.env.BASE_URL === '/'
    ? '/'
    : import.meta.env.BASE_URL.replace(/\/+$/, '');

  return (
    <AuthProvider>
      <HealthProvider>
        <Router basename={routerBasename}>
          <Routes>
            <Route element={<MainLayout />}>
              {/* Public Routes */}
              <Route path="/" element={<LandingPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
              <Route path="/reset-password" element={<ResetPassword />} />
              
              {/* Common Protected Core Healthcare Routes */}
              <Route element={<ProtectedRoute />}>
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/assessment" element={<HealthAssessment />} />
                <Route path="/health-assessment" element={<HealthAssessment />} />
                <Route path="/prediction" element={<AIPrediction />} />
                <Route path="/ai-prediction" element={<AIPrediction />} />
                <Route path="/explain-ai" element={<ExplainableAI />} />
                <Route path="/explainable-ai" element={<ExplainableAI />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/ai-assistant" element={<AIAssistant />} />
                <Route path="/profile" element={<Profile />} />
                <Route path="/settings" element={<Settings />} />
              </Route>

              {/* Catch-all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Route>
          </Routes>
        </Router>
      </HealthProvider>
    </AuthProvider>
  );
}

export default App;
