import { Link } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { KeyRound, ArrowLeft, Mail } from 'lucide-react';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { resetPassword } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const emailTrimmed = email.trim();
    if (!emailTrimmed) {
      setError('Please enter your email address.');
      return;
    }

    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrimmed);
    if (!isEmail) {
      setError('Please enter a valid email address.');
      return;
    }

    setIsSubmitting(true);
    try {
      await resetPassword(emailTrimmed);
      setSuccessMessage('Password reset email sent! Please check your inbox for instructions.');
      setEmail('');
    } catch (err: unknown) {
      console.error("Password reset error:", err);
      let userFriendlyMessage = 'An error occurred while requesting password reset.';
      const authErr = err as { code?: string; message?: string };
      if (authErr && authErr.code) {
        switch (authErr.code) {
          case 'auth/invalid-email':
            userFriendlyMessage = 'The email address is badly formatted.';
            break;
          case 'auth/user-not-found':
            userFriendlyMessage = 'No account found with this email address. Please register first.';
            break;
          case 'auth/too-many-requests':
            userFriendlyMessage = 'Too many requests. Please wait a few moments before trying again.';
            break;
          case 'auth/network-request-failed':
            userFriendlyMessage = 'Network error. Please check your internet connection.';
            break;
          default:
            userFriendlyMessage = authErr.message || userFriendlyMessage;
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
        <div className="text-center">
          <div className="mx-auto h-12 w-12 rounded-full bg-teal-50 flex items-center justify-center text-teal-600 mb-4 border border-teal-100">
            <KeyRound size={24} />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">
            Forgot Password
          </h2>
          <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Enter your registered email address below, and we will send you a secure link to reset your account password.
          </p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="bg-red-50 text-red-650 p-3 rounded-lg text-sm font-medium border border-red-100 leading-normal">
              {error}
            </div>
          )}

          {successMessage && (
            <div className="bg-emerald-50 text-emerald-750 p-4 rounded-lg text-sm font-medium border border-emerald-100 leading-relaxed">
              ✓ {successMessage}
            </div>
          )}

          <div className="rounded-md shadow-sm relative">
            <label htmlFor="email-address" className="sr-only">Email Address</label>
            <div className="relative">
              <input 
                id="email-address" 
                name="email" 
                type="email" 
                required 
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="appearance-none rounded-xl relative block w-full pl-10 pr-3 py-3 border border-slate-350 placeholder-slate-405 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm font-semibold" 
                placeholder="Email Address" 
              />
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Mail size={16} />
              </div>
            </div>
          </div>

          <div>
            <button 
              type="submit"
              disabled={isSubmitting}
              className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-teal-600 hover:bg-teal-705 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer shadow-md shadow-teal-600/10 transition-colors"
            >
              {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </div>

          <div className="text-center pt-2">
            <Link to="/login" className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">
              <ArrowLeft size={14} className="mr-1.5" /> Back to Login
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
