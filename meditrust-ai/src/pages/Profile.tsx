import { User, Mail, Phone, MapPin } from 'lucide-react';

export default function Profile() {
  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">User Profile</h1>
        <p className="text-slate-600 mt-2">Manage your personal and medical information.</p>
      </div>

      <div className="glass-card rounded-2xl overflow-hidden mb-8">
        <div className="bg-teal-600 h-32"></div>
        <div className="px-8 pb-8 relative">
          <div className="w-24 h-24 bg-white rounded-full border-4 border-white flex items-center justify-center -mt-12 mb-4 shadow-lg text-teal-600">
            <User size={48} />
          </div>
          <h2 className="text-2xl font-bold text-slate-900">Sarah Johnson</h2>
          <p className="text-slate-500 mb-6">sarah.j@example.com</p>

          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h3 className="font-semibold text-slate-900 mb-4 border-b pb-2">Personal Details</h3>
              <ul className="space-y-3">
                <li className="flex items-center text-slate-600"><Mail className="w-5 h-5 mr-3 text-slate-400" /> sarah.j@example.com</li>
                <li className="flex items-center text-slate-600"><Phone className="w-5 h-5 mr-3 text-slate-400" /> +1 (555) 123-4567</li>
                <li className="flex items-center text-slate-600"><MapPin className="w-5 h-5 mr-3 text-slate-400" /> San Francisco, CA</li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold text-slate-900 mb-4 border-b pb-2">Medical Profile Summary</h3>
              <ul className="space-y-3">
                <li className="flex justify-between text-slate-600"><span>Blood Type:</span> <span className="font-medium text-slate-900">O+</span></li>
                <li className="flex justify-between text-slate-600"><span>Height:</span> <span className="font-medium text-slate-900">170 cm</span></li>
                <li className="flex justify-between text-slate-600"><span>Weight:</span> <span className="font-medium text-slate-900">65 kg</span></li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
