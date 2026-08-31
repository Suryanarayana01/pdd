import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, User } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Input } from '../../components/ds/Input';
import { useAuth } from '../../context/AuthContext';

export function PatientSignUp() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const handleSignUp = async () => {
    setError('');
    if (!name || !email || !password || !confirmPassword) {
      setError('All fields are required');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    if (!agreed) {
      setError('You must agree to the Terms and Privacy Policy');
      return;
    }

    setIsLoading(true);
    try {
      const res = await register(name, email, '', password, 'patient');
      if (res.success) {
        navigate('/dashboard/patient');
      } else {
        setError(res.message || 'Registration failed');
      }
    } catch (err: any) {
      setError('An error occurred during signup.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-2 flex items-center">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/login/patient')}
        >
          <ArrowLeft size={20} />
        </button>
      </div>

      <div className="px-8 flex-1 flex flex-col overflow-y-auto hide-scrollbar pb-12">
        <div className="mb-8 mt-4">
          <h1 className="text-3xl font-bold text-brand-dark mb-3">
            Create Account
          </h1>
          <p className="text-slate-500">
            Join MediTrust AI to start your proactive health journey.
          </p>
        </div>

        <div className="space-y-5 mb-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          <Input
            label="Full Name"
            placeholder="e.g. Aarav Sharma"
            value={name}
            onChange={(e: any) => setName(e.target.value)}
            icon={<User size={20} />} />
          
          <Input
            label="Email Address"
            placeholder="Enter your email"
            type="email"
            value={email}
            onChange={(e: any) => setEmail(e.target.value)}
            icon={<Mail size={20} />} />
          
          <Input
            label="Password"
            placeholder="Create a password"
            type="password"
            value={password}
            onChange={(e: any) => setPassword(e.target.value)}
            icon={<Lock size={20} />} />
          
          <Input
            label="Confirm Password"
            placeholder="Confirm your password"
            type="password"
            value={confirmPassword}
            onChange={(e: any) => setConfirmPassword(e.target.value)}
            icon={<Lock size={20} />} />
        </div>

        <div className="flex items-start mb-8 cursor-pointer" onClick={() => setAgreed(!agreed)}>
          <div className={`w-5 h-5 rounded border mt-0.5 mr-3 flex-shrink-0 flex items-center justify-center transition-colors ${agreed ? 'bg-brand-blue border-brand-blue text-white' : 'border-slate-300 bg-white'}`}>
            {agreed && <span className="text-[10px] font-bold">✓</span>}
          </div>
          <p className="text-xs text-slate-500 leading-relaxed select-none">
            I agree to the{' '}
            <span className="text-brand-blue font-medium hover:underline">
              Terms of Service
            </span>
            ,{' '}
            <span className="text-brand-blue font-medium hover:underline">Privacy Policy</span>,
            and consent to AI data processing.
          </p>
        </div>

        <Button 
          fullWidth 
          size="lg" 
          className="mb-6"
          onClick={handleSignUp}
          loading={isLoading}
        >
          Sign Up
        </Button>

        <div className="text-center mt-4">
          <p className="text-slate-500 text-sm">
            Already have an account?{' '}
            <button 
              className="font-bold text-brand-blue hover:underline"
              onClick={() => navigate('/login/patient')}
            >
              Log In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}