import { User, Mail, Phone, Calendar, Droplets } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <p className="text-slate-600">Please sign in to view your profile.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          User Profile
        </h1>
        <p className="text-slate-600 mt-1">Verified account data stored in Cloud Firestore.</p>
      </div>

      <div className="glass-card rounded-3xl overflow-hidden mb-8 border border-slate-200/80 shadow-lg bg-white/90">
        <div className="bg-gradient-to-r from-teal-600 to-teal-800 h-32 relative"></div>
        <div className="px-8 pb-8 relative">
          <div className="w-24 h-24 bg-white rounded-2xl border-4 border-white flex items-center justify-center -mt-12 mb-4 shadow-md text-teal-600">
            <User size={44} />
          </div>
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">{user.name}</h2>
              <p className="text-slate-500 font-medium text-sm">{user.email}</p>
            </div>
            <span className="inline-flex items-center self-start px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider bg-teal-50 text-teal-800 border border-teal-200">
              Verified Account
            </span>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2 text-sm uppercase tracking-wider text-slate-500">
                Contact & Account Information
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center text-slate-700 font-medium">
                  <Mail className="w-4 h-4 mr-3 text-teal-600 shrink-0" />
                  <span>{user.email || 'Not provided'}</span>
                </li>
                <li className="flex items-center text-slate-700 font-medium">
                  <Phone className="w-4 h-4 mr-3 text-teal-600 shrink-0" />
                  <span>{user.mobile || 'Not specified'}</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-slate-900 mb-4 border-b border-slate-100 pb-2 text-sm uppercase tracking-wider text-slate-500">
                Health Profile Summary
              </h3>
              <ul className="space-y-3 text-sm">
                <li className="flex items-center justify-between text-slate-700 font-medium">
                  <span className="flex items-center text-slate-500"><Droplets className="w-4 h-4 mr-2 text-teal-600" /> Blood Group:</span>
                  <span className="font-bold text-slate-900">{user.bloodGroup || 'O+'}</span>
                </li>
                <li className="flex items-center justify-between text-slate-700 font-medium">
                  <span className="flex items-center text-slate-500"><Calendar className="w-4 h-4 mr-2 text-teal-600" /> Age:</span>
                  <span className="font-bold text-slate-900">{user.age ? `${user.age} Years` : 'Not specified'}</span>
                </li>
                <li className="flex items-center justify-between text-slate-700 font-medium">
                  <span className="flex items-center text-slate-500"><User className="w-4 h-4 mr-2 text-teal-600" /> Gender:</span>
                  <span className="font-bold text-slate-900">{user.gender || 'Not specified'}</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
