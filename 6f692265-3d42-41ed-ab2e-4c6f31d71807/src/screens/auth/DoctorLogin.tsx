import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, Stethoscope } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Input } from '../../components/ds/Input';
import { useAuth } from '../../context/AuthContext';

export function DoctorLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async () => {
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    setIsLoading(true);
    try {
      const res = await login(email, password, 'doctor');
      if (res.success) {
        navigate('/dashboard/doctor');
      } else {
        setError(res.message || 'Login failed');
      }
    } catch (err: any) {
      setError('An unexpected error occurred.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full h-full bg-white flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-6 flex items-center justify-between">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors" 
          onClick={() => navigate('/role-selection')}
        >
          <ArrowLeft size={20} />
        </button>
        <div className="bg-brand-teal/10 text-brand-teal px-3 py-1 rounded-full text-xs font-bold flex items-center">
          <Stethoscope size={12} className="mr-1" /> Doctor Portal
        </div>
      </div>

      <div className="px-8 flex-1 flex flex-col justify-between pb-12">
        <div>
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-brand-dark mb-3">
              Doctor Login
            </h1>
            <p className="text-slate-500">
              Access patient reports and manage your consultations.
            </p>
          </div>

          <div className="space-y-5 mb-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold">
                ⚠️ {error}
              </div>
            )}

            <div className="bg-teal-50 border border-teal-150 p-3 rounded-xl text-xs text-teal-800 font-medium">
              💡 <strong>Demo Seeding:</strong> Use <code>doctor.sandbox@meditrust.ai</code> with password <code>sandbox123</code> to login.
            </div>
            
            <Input
              label="Medical Email"
              placeholder="doctor.sandbox@meditrust.ai"
              value={email}
              onChange={(e: any) => setEmail(e.target.value)}
              icon={<Mail size={20} />} />
            
            <Input
              label="Password"
              placeholder="Enter your password"
              type="password"
              value={password}
              onChange={(e: any) => setPassword(e.target.value)}
              icon={<Lock size={20} />} />
          </div>

          <div className="flex justify-end mb-8">
            <button 
              className="text-sm font-medium text-brand-teal hover:underline"
              onClick={() => navigate('/forgot-password')}
            >
              Forgot Password?
            </button>
          </div>

          <Button
            fullWidth
            size="lg"
            className="mb-6 bg-gradient-to-r from-brand-teal to-brand-tealLight shadow-brand-teal/20"
            onClick={handleLogin}
            loading={isLoading}
          >
            Log In
          </Button>
        </div>

        <div className="text-center">
          <p className="text-slate-500 text-sm">
            Not registered yet?{' '}
            <button 
              className="font-bold text-brand-teal hover:underline"
              onClick={() => navigate('/signup/doctor')}
            >
              Apply Now
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}