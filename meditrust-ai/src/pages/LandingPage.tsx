import { ArrowRight, ShieldCheck, Activity, BrainCircuit } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LandingPage() {
  const { isAuthenticated, loading } = useAuth();

  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-20 pb-32">
        <div className="absolute inset-0 bg-gradient-to-br from-primary-50 to-teal-50 -z-10" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-100 text-teal-800 text-sm font-medium mb-6">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-teal-500"></span>
            </span>
            Next-Gen Mental &amp; Predictive Healthcare
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold text-slate-900 tracking-tight mb-8">
            Understand Your Health with <br className="hidden md:block" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-500 to-primary-600">
              Explainable AI
            </span>
          </h1>
          <p className="max-w-2xl mx-auto text-xl text-slate-600 mb-10">
            MindTrack AI monitors your mood, stress, sleep, behavior, and clinical vitals in real time using Explainable AI—delivering personalized mental wellness and predictive health insights across Web and Android.
          </p>
          
          {loading ? (
            <div className="flex flex-col sm:flex-row justify-center items-center gap-4 py-2">
              <div className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-slate-500 bg-white/80 border border-slate-200 rounded-xl shadow-sm">
                <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin mr-3"></div>
                Checking authentication...
              </div>
            </div>
          ) : (
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              {isAuthenticated ? (
                <>
                  <Link to="/assessment" className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-teal-500 hover:bg-teal-600 rounded-xl transition-all shadow-lg shadow-teal-500/30 hover:shadow-teal-500/50 hover:-translate-y-1">
                    Start Health Assessment <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link to="/dashboard" className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all">
                    Go to Dashboard
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/assessment" className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-white bg-teal-500 hover:bg-teal-600 rounded-xl transition-all shadow-lg shadow-teal-500/30 hover:shadow-teal-500/50 hover:-translate-y-1">
                    Start Health Assessment <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                  <Link to="/login" className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all">
                    Login to Dashboard
                  </Link>
                </>
              )}
            </div>
          )}
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Why Choose MindTrack AI?</h2>
            <p className="text-slate-600 max-w-2xl mx-auto">Our cross-platform system pairs real-time AI mood and behavioral tracking with transparent clinical risk screening to support whole-person wellness.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="glass-card p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-teal-100 rounded-xl flex items-center justify-center mb-6 text-teal-600">
                <BrainCircuit size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Explainable AI</h3>
              <p className="text-slate-600">See the exact factors contributing to your health predictions. No black boxes, just transparent insights.</p>
            </div>
            <div className="glass-card p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-primary-100 rounded-xl flex items-center justify-center mb-6 text-primary-600">
                <Activity size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Predictive Analysis</h3>
              <p className="text-slate-600">Identify potential health risks before they become emergencies based on your unique health profile.</p>
            </div>
            <div className="glass-card p-8 rounded-2xl hover:-translate-y-2 transition-transform duration-300">
              <div className="w-14 h-14 bg-purple-100 rounded-xl flex items-center justify-center mb-6 text-purple-600">
                <ShieldCheck size={28} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 mb-3">Secure & Private</h3>
              <p className="text-slate-600">Your health data is encrypted and secure. You have full control over who sees your medical information.</p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-slate-900 relative overflow-hidden">
        <div className="absolute top-0 right-0 -mt-20 -mr-20 w-80 h-80 bg-teal-500 rounded-full blur-3xl opacity-20" />
        <div className="absolute bottom-0 left-0 -mb-20 -ml-20 w-80 h-80 bg-primary-500 rounded-full blur-3xl opacity-20" />
        
        <div className="max-w-4xl mx-auto px-4 text-center relative z-10">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">Take Control of Your Health Journey</h2>
          <p className="text-slate-300 text-lg mb-10">Join users leveraging MindTrack AI to monitor mental wellness, track stress and sleep, and proactively manage long-term health.</p>
          <Link to={isAuthenticated ? "/assessment" : "/register"} className="inline-flex items-center justify-center px-8 py-4 text-base font-semibold text-slate-900 bg-white hover:bg-slate-100 rounded-xl transition-all shadow-xl hover:-translate-y-1">
            {isAuthenticated ? 'Start Health Assessment' : 'Create Your Free Account'}
          </Link>
        </div>
      </section>
    </div>
  );
}
