import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, Activity, Lock, Mail } from 'lucide-react';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Login() {
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!emailOrMobile || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    const emailTrimmed = emailOrMobile.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed);
    if (!isEmail) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      const result = await login(emailOrMobile, password);
      if (result.success) {
        navigate('/dashboard');
      } else {
        setError(result.error || 'Invalid email or password.');
      }
    } catch (err: unknown) {
      console.error(err);
      let userFriendlyMessage = 'An error occurred during sign in.';
      const authErr = err as { code?: string; message?: string };
      if (authErr && authErr.code) {
        if (authErr.code.includes('api-key-not-valid') || authErr.code.includes('invalid-api-key')) {
          userFriendlyMessage = 'Firebase Web API key is not configured for this deployment. Add VITE_FIREBASE_* variables in GitHub Actions settings, or use sandbox login (patient.sandbox@meditrust.ai / sandbox123).';
        } else {
          switch (authErr.code) {
            case 'auth/invalid-email':
              userFriendlyMessage = 'The email address is badly formatted.';
              break;
            case 'auth/user-not-found':
            case 'auth/wrong-password':
            case 'auth/invalid-credential':
              userFriendlyMessage = 'Incorrect email or password.';
              break;
            case 'auth/too-many-requests':
              userFriendlyMessage = 'Too many unsuccessful attempts. Please try again later or reset your password.';
              break;
            default:
              userFriendlyMessage = authErr.message || userFriendlyMessage;
          }
        }
      }
      setError(userFriendlyMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center py-12 px-4">
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-4 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-600 font-medium">Checking authentication...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 glass-card p-8 rounded-2xl shadow-xl">
        {/* MediTrust AI Logo and Branding */}
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-teal-600 text-white rounded-2xl shadow-lg shadow-teal-600/30 mb-3">
            <Activity size={26} />
          </div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">MediTrust AI</h1>
          <p className="text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1 rounded-full border border-teal-100 inline-block mt-1">
            Explainable AI for Predictive Healthcare
          </p>
        </div>

        {/* Clean Login Heading */}
        <div className="text-center -mt-2">
          <h2 className="text-xl font-bold text-slate-800 tracking-tight">Sign In to Your Account</h2>
          <p className="mt-1 text-sm text-slate-500">
            Enter your credentials to access your secure health dashboard.
          </p>
        </div>

        {/* Login Form */}
        <form className="mt-6 space-y-5" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="bg-red-50 text-red-700 p-3.5 rounded-xl text-sm font-semibold border border-red-200 leading-relaxed">
              ⚠️ {error}
            </div>
          )}

          <div>
            <label htmlFor="email-address" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Mail size={18} />
              </div>
              <input
                id="email-address"
                name="emailOrMobile"
                type="email"
                autoComplete="email"
                required
                value={emailOrMobile}
                onChange={e => setEmailOrMobile(e.target.value)}
                className="block w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div>
            <label htmlFor="password" className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                <Lock size={18} />
              </div>
              <input
                id="password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                required
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="block w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-300 rounded-xl text-slate-900 text-sm font-medium placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white transition-all"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none bg-transparent border-none cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Remember Me and Forgot Password */}
          <div className="flex items-center justify-between pt-1">
            <div className="flex items-center">
              <input
                id="remember-me"
                name="remember-me"
                type="checkbox"
                checked={rememberMe}
                onChange={e => setRememberMe(e.target.checked)}
                className="h-4 w-4 text-teal-600 focus:ring-teal-500 border-slate-300 rounded cursor-pointer"
              />
              <label htmlFor="remember-me" className="ml-2 block text-sm text-slate-700 font-medium cursor-pointer">
                Remember me
              </label>
            </div>

            <div className="text-sm">
              <Link to="/forgot-password" className="font-semibold text-teal-600 hover:text-teal-700 transition-colors">
                Forgot password?
              </Link>
            </div>
          </div>

          {/* Sign In Button */}
          <div>
            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer shadow-md shadow-teal-600/25 transition-all"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Signing in...
                </span>
              ) : (
                'Sign In'
              )}
            </button>
          </div>
        </form>

        <GoogleSignInButton
          disabled={isSubmitting}
          onError={(msg) => setError(msg || null)}
        />

        {/* Register Link */}
        <div className="text-center pt-3 border-t border-slate-100">
          <p className="text-sm text-slate-600">
            Don't have an account?{' '}
            <Link to="/register" className="font-bold text-teal-600 hover:text-teal-700 transition-colors">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
