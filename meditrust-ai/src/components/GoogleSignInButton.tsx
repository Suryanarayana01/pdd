import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface GoogleSignInButtonProps {
  onError: (message: string) => void;
  disabled?: boolean;
}

export default function GoogleSignInButton({ onError, disabled = false }: GoogleSignInButtonProps) {
  const [isGoogleSubmitting, setIsGoogleSubmitting] = useState(false);
  const { loginWithGoogle } = useAuth();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    onError('');
    setIsGoogleSubmitting(true);
    try {
      const result = await loginWithGoogle();
      if (result.success) {
        navigate('/dashboard');
      } else {
        onError('Google sign in failed.');
      }
    } catch (err: unknown) {
      console.error(err);
      let userFriendlyMessage = 'An error occurred during Google sign in.';
      const authErr = err as { code?: string; message?: string };
      if (authErr && authErr.code) {
        if (authErr.code.includes('api-key-not-valid') || authErr.code.includes('invalid-api-key')) {
          userFriendlyMessage = 'Firebase Web API key is not configured for this GitHub Pages deployment. Check VITE_FIREBASE_API_KEY in GitHub Repo Settings -> Secrets and variables -> Actions, then re-run the workflow.';
        } else {
          switch (authErr.code) {
            case 'auth/popup-closed-by-user':
              userFriendlyMessage = 'Google sign in popup was closed. Please try again.';
              break;
            case 'auth/popup-blocked':
              userFriendlyMessage = 'Google sign in popup was blocked by your browser. Please allow popups.';
              break;
            case 'auth/unauthorized-domain':
              userFriendlyMessage = 'This domain is not authorized in Firebase Authentication. Add suryanarayana01.github.io under Firebase Console -> Authentication -> Settings -> Authorized domains.';
              break;
            case 'auth/network-request-failed':
              userFriendlyMessage = 'Network connection issue occurred. Please check your internet connection.';
              break;
            case 'auth/account-exists-with-different-credential':
              userFriendlyMessage = 'An account already exists with the same email using a different sign-in method.';
              break;
            default:
              userFriendlyMessage = authErr.message || userFriendlyMessage;
          }
        }
      } else if (authErr?.message) {
        if (authErr.message.includes('Illegal url') || authErr.message.includes('copy%20')) {
          userFriendlyMessage = 'Invalid Firebase configuration in GitHub Actions Variables. Update VITE_FIREBASE_* in GitHub Settings -> Variables -> Actions and re-run the workflow.';
        } else {
          userFriendlyMessage = authErr.message;
        }
      }
      onError(userFriendlyMessage);
    } finally {
      setIsGoogleSubmitting(false);
    }
  };

  return (
    <div>
      <div className="relative my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-slate-200"></div>
        </div>
        <div className="relative flex justify-center text-xs uppercase">
          <span className="px-3 bg-white text-slate-500 font-bold tracking-wider">OR</span>
        </div>
      </div>

      <button
        type="button"
        disabled={disabled || isGoogleSubmitting}
        onClick={handleGoogleLogin}
        className="w-full flex items-center justify-center gap-3 py-2.5 px-4 border border-slate-300 text-sm font-bold rounded-xl text-slate-700 bg-white hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer transition-all shadow-sm"
      >
        {isGoogleSubmitting ? (
          <span className="flex items-center gap-2">
            <span className="w-4 h-4 border-2 border-teal-600 border-t-transparent rounded-full animate-spin"></span>
            <span>Signing in with Google...</span>
          </span>
        ) : (
          <>
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335" />
            </svg>
            <span>Continue with Google</span>
          </>
        )}
      </button>
    </div>
  );
}
