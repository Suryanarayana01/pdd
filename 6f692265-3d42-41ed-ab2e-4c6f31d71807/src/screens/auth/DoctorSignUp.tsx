import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, User, FileText, Stethoscope } from 'lucide-react';
import { Button } from '../../components/ds/Button';
import { Input } from '../../components/ds/Input';
import { useAuth } from '../../context/AuthContext';

export function DoctorSignUp() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [license, setLicense] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSignUp = async () => {
    setError('');
    if (!name || !license || !email || !password) {
      setError('All fields are required');
      return;
    }

    setIsLoading(true);
    try {
      const res = await register(name, email, license, password, 'doctor');
      if (res.success) {
        navigate('/dashboard/doctor');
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
      <div className="px-6 pt-14 pb-2 flex items-center justify-between">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate('/login/doctor')}
        >
          <ArrowLeft size={20} />
        </button>
        <div className="bg-brand-teal/10 text-brand-teal px-3 py-1 rounded-full text-xs font-bold flex items-center">
          <Stethoscope size={12} className="mr-1" /> Doctor Portal
        </div>
      </div>

      <div className="px-8 flex-1 flex flex-col overflow-y-auto hide-scrollbar pb-12">
        <div className="mb-8 mt-4">
          <h1 className="text-3xl font-bold text-brand-dark mb-3">
            Apply as Doctor
          </h1>
          <p className="text-slate-500">
            Join our network of certified medical professionals.
          </p>
        </div>

        <div className="space-y-5 mb-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-xl text-xs font-semibold">
              ⚠️ {error}
            </div>
          )}

          <Input
            label="Full Name (with Title)"
            placeholder="e.g. Dr. Anika Verma"
            value={name}
            onChange={(e: any) => setName(e.target.value)}
            icon={<User size={20} />} />
          
          <Input
            label="Medical License Number"
            placeholder="Enter registration number"
            value={license}
            onChange={(e: any) => setLicense(e.target.value)}
            icon={<FileText size={20} />} />
          
          <Input
            label="Email Address"
            placeholder="Professional email"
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
          
        </div>

        <div className="bg-amber-50 border border-amber-100 rounded-xl p-4 mb-8 flex items-start">
          <div className="w-1.5 h-1.5 bg-amber-500 rounded-full mt-1.5 mr-2 flex-shrink-0"></div>
          <p className="text-xs text-amber-700 leading-relaxed">
            Your application will be reviewed by our compliance team.
            Verification typically takes 24-48 hours.
          </p>
        </div>

        <Button
          fullWidth
          size="lg"
          className="mb-6 bg-gradient-to-r from-brand-teal to-brand-tealLight shadow-brand-teal/20"
          onClick={handleSignUp}
          loading={isLoading}
        >
          Submit Application
        </Button>

        <div className="text-center mt-4">
          <p className="text-slate-500 text-sm">
            Already registered?{' '}
            <button 
              className="font-bold text-brand-teal hover:underline"
              onClick={() => navigate('/login/doctor')}
            >
              Log In
            </button>
          </p>
        </div>
      </div>
    </div>
  );
}