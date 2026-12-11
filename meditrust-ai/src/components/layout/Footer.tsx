import { Activity } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white">
                <Activity size={20} />
              </div>
              <span className="font-bold text-xl text-white tracking-tight">MindTrack AI</span>
            </Link>
            <p className="text-sm">
              Cross-platform AI mental wellness monitoring and explainable predictive healthcare. Understand your mood, stress, and clinical risks in real time.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Platform</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="/prediction" className="hover:text-teal-400">AI Health Check</Link></li>
              <li><Link to="/dashboard" className="hover:text-teal-400">User Dashboard</Link></li>
              <li><Link to="/reports" className="hover:text-teal-400">Health Reports</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="#" className="hover:text-teal-400">About Us</Link></li>
              <li><Link to="#" className="hover:text-teal-400">Careers</Link></li>
              <li><Link to="#" className="hover:text-teal-400">Contact</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-2 text-sm">
              <li><Link to="#" className="hover:text-teal-400">Privacy Policy</Link></li>
              <li><Link to="#" className="hover:text-teal-400">Terms of Service</Link></li>
              <li><Link to="#" className="hover:text-teal-400">Cookie Policy</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 pt-8 border-t border-slate-800 text-sm text-center">
          <p>&copy; {new Date().getFullYear()} MindTrack AI. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
