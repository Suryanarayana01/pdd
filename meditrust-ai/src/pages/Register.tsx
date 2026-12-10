import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { Eye, EyeOff, User } from 'lucide-react';
import GoogleSignInButton from '../components/GoogleSignInButton';

export default function Register() {
  // Common Fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Patient Fields
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('Male');
  const [bloodGroup, setBloodGroup] = useState('O+');

  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { registerPatient, isAuthenticated, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, loading, navigate]);

  // Strong Password validation rules
  const hasMinLength = password.length >= 8;
  const hasUppercase = /[A-Z]/.test(password);
  const hasLowercase = /[a-z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password);

  const nameTrimmed = name.trim();
  const emailTrimmed = email.trim();
  const containsName = nameTrimmed ? password.toLowerCase().includes(nameTrimmed.toLowerCase()) : false;
  const containsEmail = emailTrimmed ? password.toLowerCase().includes(emailTrimmed.toLowerCase()) : false;
  const satisfiesNameEmail = !containsName && !containsEmail;

  const isPasswordStrong = hasMinLength && hasUppercase && hasLowercase && hasNumber && hasSpecialChar && satisfiesNameEmail;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const emailVal = email.trim().toLowerCase();
    const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal);

    if (!name.trim() || !emailVal || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    if (!isEmailValid) {
      setError('Please enter a valid email address.');
      return;
    }

    if (!isPasswordStrong) {
      setError('Password is too weak. Please meet all 6 password requirements below.');
      return;
    }

    setIsSubmitting(true);
    try {
      const success = await registerPatient({
        name: name.trim(),
        email: emailVal,
        password,
        phone: phone.trim(),
        age: age ? Number(age) : '',
        gender,
        bloodGroup
      });
      if (success) {
        navigate('/dashboard');
      }
    } catch (err: unknown) {
      console.error(err);
      let userFriendlyMessage = 'An error occurred during registration.';
      const authErr = err as { code?: string; message?: string };
      const rawMsg = (authErr?.message || '').toLowerCase();
      if (authErr?.code === 'auth/email-confirmation-required') {
        userFriendlyMessage = authErr.message || 'Account created! Please check your email to confirm your account before signing in.';
      } else if (authErr?.code === 'auth/email-already-in-use' || rawMsg.includes('already registered')) {
        userFriendlyMessage = 'A user with this email address already exists. Please sign in.';
      } else if (authErr?.code === 'auth/invalid-email' || rawMsg.includes('invalid email')) {
        userFriendlyMessage = 'The email address format is invalid.';
      } else if (authErr?.code === 'auth/weak-password' || rawMsg.includes('password')) {
        userFriendlyMessage = authErr.message || 'The password is too weak. Please choose a stronger password.';
      } else if (authErr?.message) {
        userFriendlyMessage = authErr.message;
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
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-xl w-full space-y-8 glass-card p-8 rounded-3xl border border-slate-200/80 shadow-xl bg-white/90 backdrop-blur-md">
        <div>
          <div className="flex justify-center mb-3">
            <div className="w-14 h-14 rounded-2xl bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-600 shadow-sm">
              <User className="w-7 h-7" />
            </div>
          </div>
          <h2 className="text-center text-3xl font-extrabold text-slate-900 tracking-tight">
            Create an Account
          </h2>
          <p className="mt-2 text-center text-sm text-slate-600 mb-6">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-teal-600 hover:text-teal-700 underline">
              Sign in
            </Link>
          </p>
        </div>

        <form className="mt-6 space-y-4" onSubmit={handleSubmit} noValidate>
          {error && (
            <div className="bg-red-50 text-red-700 p-3.5 rounded-xl text-sm font-medium border border-red-200 flex items-center gap-2">
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Full Name *
              </label>
              <input 
                type="text" 
                required 
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm" 
                placeholder="Jane Doe" 
              />
            </div>

            {/* Email & Phone */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
                <input 
                  type="email" 
                  required 
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm" 
                  placeholder="name@example.com" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                <input 
                  type="tel" 
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm" 
                  placeholder="+91 9876543210" 
                />
              </div>
            </div>

            {/* Patient Demographics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                <input 
                  type="number" 
                  min="1" 
                  max="120" 
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm" 
                  placeholder="35" 
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                <select 
                  value={gender} 
                  onChange={e => setGender(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                >
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Blood Group</label>
                <select 
                  value={bloodGroup} 
                  onChange={e => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm"
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>
            </div>

            {/* Password */}
            <div className="relative">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
              <input 
                type={showPassword ? 'text' : 'password'} 
                autoComplete="new-password" 
                required 
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3.5 pr-10 py-2.5 bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500 text-sm" 
                placeholder="Secure password (8+ characters)" 
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-8 text-slate-400 hover:text-slate-600 focus:outline-none bg-transparent border-none cursor-pointer"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Password Criteria Checklist */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-2xl text-xs space-y-1">
            <p className="font-bold text-slate-700 mb-1.5">Password must satisfy all 6 rules:</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1">
              <div className={hasMinLength ? "text-emerald-600 font-semibold flex items-center gap-1.5" : "text-slate-400 flex items-center gap-1.5"}>
                <span>{hasMinLength ? "✓" : "○"}</span> 8+ characters
              </div>
              <div className={hasUppercase ? "text-emerald-600 font-semibold flex items-center gap-1.5" : "text-slate-400 flex items-center gap-1.5"}>
                <span>{hasUppercase ? "✓" : "○"}</span> One uppercase letter
              </div>
              <div className={hasLowercase ? "text-emerald-600 font-semibold flex items-center gap-1.5" : "text-slate-400 flex items-center gap-1.5"}>
                <span>{hasLowercase ? "✓" : "○"}</span> One lowercase letter
              </div>
              <div className={hasNumber ? "text-emerald-600 font-semibold flex items-center gap-1.5" : "text-slate-400 flex items-center gap-1.5"}>
                <span>{hasNumber ? "✓" : "○"}</span> One number (0-9)
              </div>
              <div className={hasSpecialChar ? "text-emerald-600 font-semibold flex items-center gap-1.5" : "text-slate-400 flex items-center gap-1.5"}>
                <span>{hasSpecialChar ? "✓" : "○"}</span> One symbol (!@#$%)
              </div>
              <div className={satisfiesNameEmail ? "text-emerald-600 font-semibold flex items-center gap-1.5" : "text-slate-400 flex items-center gap-1.5"}>
                <span>{satisfiesNameEmail ? "✓" : "○"}</span> No name or email
              </div>
            </div>
          </div>

          <div className="pt-2">
            <button 
              type="submit"
              disabled={isSubmitting}
              className="w-full py-3 px-4 rounded-xl text-white font-semibold bg-teal-600 hover:bg-teal-700 shadow-md hover:shadow-lg transition-all focus:outline-none focus:ring-2 focus:ring-teal-500 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Creating Account...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </div>
        </form>

        <GoogleSignInButton
          disabled={isSubmitting}
          onError={(msg) => setError(msg || null)}
        />
      </div>
    </div>
  );
}
