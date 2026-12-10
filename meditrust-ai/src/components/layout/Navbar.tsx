import { Link, useNavigate } from 'react-router-dom';
import { Activity, Menu, X, Bell } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useHealthContext } from '../../context/HealthContext';

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [showNotif, setShowNotif] = useState(false);
  const { isAuthenticated, user, logout, loading } = useAuth();
  const { notifications, markAllNotificationsRead, markNotificationRead } = useHealthContext();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const markAllRead = () => {
    markAllNotificationsRead();
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200 fixed w-full z-50 top-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center">
            <Link to={isAuthenticated ? '/dashboard' : '/'} className="flex items-center gap-2">
              <div className="w-8 h-8 bg-teal-500 rounded-lg flex items-center justify-center text-white">
                <Activity size={20} />
              </div>
              <span className="font-bold text-xl text-slate-900 tracking-tight">MediTrust AI</span>
            </Link>
          </div>
          
          <div className="hidden md:flex items-center space-x-6">
            {loading ? null : isAuthenticated ? (
              <>
                <Link to="/dashboard" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">Dashboard</Link>
                <Link to="/assessment" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">New Assessment</Link>
                <Link to="/prediction" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">AI Prediction</Link>
                <Link to="/explain-ai" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">Explainable AI</Link>
                <Link to="/reports" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">Reports</Link>
                <Link to="/ai-assistant" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">AI Bot</Link>
                <Link to="/settings" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">Settings</Link>
              </>
            ) : (
              <>
                <Link to="/" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">Home</Link>
              </>
            )}
          </div>

          <div className="hidden md:flex items-center space-x-4">
            {loading ? (
              <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
            ) : isAuthenticated ? (
              <>
                {/* Notification Bell */}
                <div className="relative">
                  <button 
                    onClick={() => setShowNotif(!showNotif)}
                    className="p-2 text-slate-500 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors relative cursor-pointer"
                  >
                    <Bell size={20} />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-500 rounded-full ring-2 ring-white animate-pulse"></span>
                    )}
                  </button>

                  {showNotif && (
                    <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50">
                      <div className="flex items-center justify-between px-4 py-2 border-b border-slate-100">
                        <span className="font-bold text-slate-800 text-sm">Notifications</span>
                        {unreadCount > 0 && (
                          <button 
                            onClick={markAllRead}
                            className="text-xs font-bold text-teal-600 hover:underline bg-transparent border-none cursor-pointer"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>
                      <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="text-center text-xs text-slate-400 py-6">No notifications</p>
                        ) : (
                          notifications.map(n => (
                            <div 
                              key={n.id} 
                              onClick={() => markNotificationRead(n.id)}
                              className={`px-4 py-3 hover:bg-slate-50 transition-colors border-b border-slate-50 last:border-none cursor-pointer ${!n.read ? 'bg-teal-50/30' : ''}`}
                            >
                              <p className="text-xs font-bold text-slate-800 leading-tight mb-0.5">{n.title}</p>
                              <p className="text-xs text-slate-600 leading-relaxed font-semibold">{n.description}</p>
                              <span className="text-[9px] text-slate-400 mt-1 block font-medium">{n.timestamp}</span>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <Link to="/profile" className="text-slate-700 hover:text-teal-600 font-semibold transition-colors">{user?.name || user?.email}</Link>
                <button 
                  onClick={handleLogout} 
                  className="text-slate-600 hover:text-teal-600 font-medium transition-colors cursor-pointer bg-transparent border-none"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-slate-600 hover:text-teal-600 font-medium transition-colors">Sign In</Link>
                <Link to="/register" className="bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg font-medium transition-colors shadow-md shadow-teal-500/20">
                  Get Started
                </Link>
              </>
            )}
          </div>

          <div className="md:hidden flex items-center">
            <button onClick={() => setIsOpen(!isOpen)} className="text-slate-600 hover:text-slate-900 focus:outline-none cursor-pointer">
              {isOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-b border-slate-200">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {loading ? (
              <div className="py-4 flex justify-center">
                <div className="w-5 h-5 border-2 border-teal-500 border-t-transparent rounded-full animate-spin"></div>
              </div>
            ) : isAuthenticated ? (
              <>
                <Link to="/dashboard" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">Dashboard</Link>
                <Link to="/assessment" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">New Assessment</Link>
                <Link to="/prediction" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">AI Prediction</Link>
                <Link to="/explain-ai" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">Explainable AI</Link>
                <Link to="/reports" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">Reports</Link>
                <Link to="/ai-assistant" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">AI Bot</Link>
                <Link to="/settings" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">Settings</Link>
              </>
            ) : (
              <>
                <Link to="/" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">Home</Link>
              </>
            )}
            <div className="mt-4 pt-4 border-t border-slate-200">
              {loading ? null : isAuthenticated ? (
                <>
                  <Link to="/profile" onClick={() => setIsOpen(false)} className="block px-3 py-2 text-base font-medium text-slate-900 hover:text-teal-600 border-b border-slate-100">
                    {user?.name || user?.email}
                  </Link>
                  <button 
                    onClick={() => {
                      setIsOpen(false);
                      handleLogout();
                    }}
                    className="block w-full text-left px-3 py-2 mt-2 rounded-md text-base font-medium text-red-600 hover:bg-red-50 cursor-pointer bg-transparent border-none"
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setIsOpen(false)} className="block px-3 py-2 rounded-md text-base font-medium text-slate-700 hover:text-teal-600 hover:bg-slate-50">Sign In</Link>
                  <Link to="/register" onClick={() => setIsOpen(false)} className="block w-full text-center mt-2 bg-teal-500 hover:bg-teal-600 text-white px-4 py-2 rounded-lg font-medium transition-colors">Get Started</Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}
