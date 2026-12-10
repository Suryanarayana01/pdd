import { useState } from 'react';
import { User, Mail, Phone, Calendar, Droplets, Edit3, Check, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user, updateUserProfile } = useAuth();
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [name, setName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [age, setAge] = useState(String(user?.age ?? ''));
  const [gender, setGender] = useState(user?.gender || '');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || 'O+');

  if (!user) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 text-center">
        <p className="text-slate-600">Please sign in to view your profile.</p>
      </div>
    );
  }

  const startEditing = () => {
    setName(user.name || '');
    setMobile(user.mobile || '');
    setAge(String(user.age ?? ''));
    setGender(user.gender || '');
    setBloodGroup(user.bloodGroup || 'O+');
    setStatusMsg(null);
    setIsEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    const { synced } = await updateUserProfile({
      name: name.trim(),
      mobile: mobile.trim(),
      age: age.trim(),
      gender: gender.trim() || 'Not specified',
      bloodGroup: bloodGroup.trim() || 'O+',
    });
    setSaving(false);
    setIsEditing(false);
    setStatusMsg(
      synced
        ? 'Profile updated and synchronized to Cloud Firestore.'
        : 'Profile saved locally (cloud sync will update once Cloud Firestore database is active).',
    );
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
            Patient Profile
          </h1>
          <p className="text-slate-600 mt-1">Shared patient identity synchronized across Web and Android.</p>
        </div>

        {!isEditing && (
          <button
            type="button"
            onClick={startEditing}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-sm font-semibold transition-colors shadow-sm cursor-pointer"
          >
            <Edit3 size={15} /> Edit Profile
          </button>
        )}
      </div>

      {statusMsg && (
        <div className="mb-6 p-3.5 rounded-xl bg-teal-50 border border-teal-200 text-teal-900 text-xs font-semibold">
          {statusMsg}
        </div>
      )}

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
              Verified Patient Account
            </span>
          </div>

          {isEditing ? (
            <form onSubmit={handleSave} className="grid md:grid-cols-2 gap-4 pt-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Phone Number</label>
                <input
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Age</label>
                <input
                  type="number"
                  min={1}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Gender</label>
                <select
                  value={gender}
                  onChange={(e) => setGender(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  <option value="">Not specified</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">Blood Group</label>
                <select
                  value={bloodGroup}
                  onChange={(e) => setBloodGroup(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-teal-500"
                >
                  {['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'].map((bg) => (
                    <option key={bg} value={bg}>{bg}</option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2 flex justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-semibold cursor-pointer"
                >
                  <X size={15} /> Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white text-sm font-bold cursor-pointer"
                >
                  <Check size={15} /> {saving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          ) : (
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
          )}
        </div>
      </div>
    </div>
  );
}
