import { Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff } from 'lucide-react';

export default function Register() {
  const [name, setName] = useState('');
  const [emailOrMobile, setEmailOrMobile] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'patient' | 'doctor'>('patient');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  // Strong Password validation rules
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const nameTrimmed = name.trim();
  const emailOrMobileTrimmed = emailOrMobile.trim();
  const containsName = nameTrimmed ? password.toLowerCase().includes(nameTrimmed.toLowerCase()) : false;
  const containsEmailOrMobile = emailOrMobileTrimmed ? password.toLowerCase().includes(emailOrMobileTrimmed.toLowerCase()) : false;
  const satisfiesNameEmail = !containsName && !containsEmailOrMobile;

  const isPasswordStrong = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar && satisfiesNameEmail;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !emailOrMobile || !password) {
      setError('Please fill in all fields.');
      return;
    }

    // Determine input type (email or mobile)
    const val = emailOrMobile.trim();
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
    const isMobile = /^(?:\+91)?[6-9]\d{9}$/.test(val);

    if (!isEmail) {
      if (isMobile) {
        setError('Firebase authentication requires an email address. Mobile registration is not supported.');
      } else {
        setError('Please enter a valid email address.');
      }
      return;
    }

    // Enforce strong password validation
    if (!isPasswordStrong) {
      setError('Password is too weak. Please meet all password requirements.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await register(name, val, '', password, role);
      if (success) {
        if (role === 'doctor') {
          navigate('/doctor/dashboard');
        } else {
          navigate('/dashboard');
        }
      }
    } catch (err: any) {
      console.error(err);
      let userFriendlyMessage = 'An error occurred during registration.';
      if (err && err.code) {
        switch (err.code) {
          case 'auth/email-already-in-use':
            userFriendlyMessage = 'A user with this email address already exists.';
            break;
          case 'auth/invalid-email':
            userFriendlyMessage = 'The email address is badly formatted.';
            break;
          case 'auth/operation-not-allowed':
            userFriendlyMessage = 'Email/password sign-in is not enabled in Firebase Console.';
            break;
          case 'auth/weak-password':
            userFriendlyMessage = 'The password is too weak. Firebase requires at least 6 characters.';
            break;
          default:
            userFriendlyMessage = err.message || userFriendlyMessage;
        }
      }
      setError(userFriendlyMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 glass-card p-8 rounded-2xl">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-slate-900">
            Create an account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 mb-6">
            Already have an account?{' '}
            <Link to="/login" className="font-medium text-teal-600 hover:text-teal-500">
              Sign in
            </Link>
          </p>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex bg-slate-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => setRole('patient')}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              role === 'patient'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Register as Patient
          </button>
          <button
            type="button"
            onClick={() => setRole('doctor')}
            className={`flex-1 py-2 text-sm font-semibold rounded-lg transition-all cursor-pointer ${
              role === 'doctor'
                ? 'bg-white text-slate-900 shadow-sm border border-slate-200/50'
                : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            Register as Doctor
          </button>
        </div>

        <form className="mt-6 space-y-6" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm font-medium border border-red-100">
              {error}
            </div>
          )}
          <input type="hidden" name="remember" defaultValue="true" />
          <div className="rounded-md shadow-sm -space-y-px">
            <div>
              <label htmlFor="full-name" className="sr-only">Full name</label>
              <input 
                id="full-name" 
                name="name" 
                type="text" 
                required 
                value={name}
                onChange={e => setName(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 rounded-t-md focus:outline-none focus:ring-teal-500 focus:border-teal-500 focus:z-10 sm:text-sm" 
                placeholder="Full name" 
              />
            </div>
            <div>
              <label htmlFor="email-or-mobile" className="sr-only">Email or Mobile Number</label>
              <input 
                id="email-or-mobile" 
                name="emailOrMobile" 
                type="text" 
                required 
                value={emailOrMobile}
                onChange={e => setEmailOrMobile(e.target.value)}
                className="appearance-none rounded-none relative block w-full px-3 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 focus:z-10 sm:text-sm" 
                placeholder="Email or Mobile Number" 
              />
            </div>
            <div className="relative">
              <label htmlFor="password" className="sr-only">Password</label>
              <input 
                id="password" 
                name="password" 
                type={showPassword ? 'text' : 'password'} 
                autoComplete="new-password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="appearance-none rounded-none relative block w-full pl-3 pr-10 py-2 border border-slate-300 placeholder-slate-500 text-slate-900 rounded-b-md focus:outline-none focus:ring-teal-500 focus:border-teal-500 focus:z-10 sm:text-sm" 
                placeholder="Password" 
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 focus:outline-none z-20 bg-transparent border-none cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Visual Password Checklist */}
          <div className="mt-3 p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs space-y-1">
            <p className="font-bold text-slate-700 mb-2">Password must contain:</p>
            <div className="flex items-center gap-2">
              <span className={hasMinLength ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {hasMinLength ? "✓" : "○"} At least 8 characters
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={hasUppercase ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {hasUppercase ? "✓" : "○"} One uppercase letter
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={hasLowercase ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {hasLowercase ? "✓" : "○"} One lowercase letter
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={hasNumber ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {hasNumber ? "✓" : "○"} One number
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={hasSpecialChar ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {hasSpecialChar ? "✓" : "○"} One special character
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className={satisfiesNameEmail ? "text-emerald-600 font-bold" : "text-slate-400"}>
                {satisfiesNameEmail ? "✓" : "○"} Must not contain your name or email
              </span>
            </div>
          </div>

          <div>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-teal-600 hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? 'Registering...' : 'Register'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
