import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { confirmPasswordReset } from 'firebase/auth';
import { auth } from '../firebase';
import { ShieldAlert, ArrowLeft, KeyRound, Eye, EyeOff } from 'lucide-react';

export default function ResetPassword() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const oobCode = searchParams.get('oobCode');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);

    if (!oobCode) {
      setError('Invalid or expired password reset link. Please request a new password reset link.');
      return;
    }

    if (!password || !confirmPassword) {
      setError('Please fill in all fields.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setIsSubmitting(true);
    try {
      await confirmPasswordReset(auth, oobCode, password);
      setSuccessMessage('Your password has been successfully updated! You can now log in with your new password.');
      setPassword('');
      setConfirmPassword('');
      setTimeout(() => {
        navigate('/login');
      }, 5000);
    } catch (err: unknown) {
      console.error("Password reset confirmation error:", err);
      let userFriendlyMessage = 'An error occurred while resetting your password.';
      const authErr = err as { code?: string; message?: string };
      if (authErr && authErr.code) {
        switch (authErr.code) {
          case 'auth/expired-action-code':
            userFriendlyMessage = 'The password reset link has expired. Please request a new link.';
            break;
          case 'auth/invalid-action-code':
            userFriendlyMessage = 'The password reset link is invalid. Please request a new link.';
            break;
          case 'auth/weak-password':
            userFriendlyMessage = 'The password is too weak. Please choose a stronger password.';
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
            Set New Password
          </h2>
          <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto leading-relaxed">
            Please enter and confirm your new secure account password below.
          </p>
        </div>

        {!oobCode ? (
          <div className="bg-red-50 text-red-650 p-4 rounded-xl text-sm font-semibold border border-red-100 flex items-start space-x-2 leading-relaxed">
            <ShieldAlert size={20} className="shrink-0 text-red-550 mt-0.5" />
            <div>
              <p>Invalid Reset Link</p>
              <p className="text-xs text-slate-500 font-medium mt-1">This link does not contain a valid security action code. Please request a new reset link from the login page.</p>
              <div className="mt-4">
                <Link to="/login" className="text-xs font-bold text-teal-600 hover:text-teal-700 flex items-center">
                  <ArrowLeft size={12} className="mr-1" /> Back to Login
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <form className="mt-8 space-y-6" onSubmit={handleSubmit} noValidate>
            {error && (
              <div className="bg-red-50 text-red-650 p-3 rounded-lg text-sm font-medium border border-red-100 leading-normal">
                {error}
              </div>
            )}

            {successMessage && (
              <div className="bg-emerald-50 text-emerald-750 p-4 rounded-lg text-sm font-medium border border-emerald-100 leading-relaxed">
                ✓ {successMessage}
                <div className="mt-2 text-xs font-semibold text-slate-500">
                  Redirecting to login in 5 seconds...
                </div>
              </div>
            )}

            <div className="space-y-4 rounded-md shadow-sm">
              <div className="relative">
                <label className="sr-only">New Password</label>
                <input 
                  type={showPassword ? 'text' : 'password'} 
                  required 
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="appearance-none rounded-xl relative block w-full px-3 py-3 border border-slate-350 placeholder-slate-405 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm font-semibold" 
                  placeholder="New Password" 
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer z-10"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>

              <div>
                <label className="sr-only">Confirm Password</label>
                <input 
                  type="password" 
                  required 
                  value={confirmPassword}
                  onChange={e => setConfirmPassword(e.target.value)}
                  className="appearance-none rounded-xl relative block w-full px-3 py-3 border border-slate-350 placeholder-slate-405 text-slate-900 focus:outline-none focus:ring-teal-500 focus:border-teal-500 sm:text-sm font-semibold" 
                  placeholder="Confirm New Password" 
                />
              </div>
            </div>

            <div>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="group relative w-full flex justify-center py-3 px-4 border border-transparent text-sm font-bold rounded-xl text-white bg-teal-600 hover:bg-teal-705 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer shadow-md shadow-teal-600/10 transition-colors"
              >
                {isSubmitting ? 'Updating Password...' : 'Reset Password'}
              </button>
            </div>

            <div className="text-center pt-2">
              <Link to="/login" className="inline-flex items-center text-xs font-bold text-slate-500 hover:text-slate-700 transition-colors">
                <ArrowLeft size={14} className="mr-1.5" /> Back to Login
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
