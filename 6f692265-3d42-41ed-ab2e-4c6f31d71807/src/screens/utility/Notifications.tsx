import React from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, 
  Lock, 
  BrainCircuit, 
  ShieldAlert, 
  CheckCircle2, 
  Clock, 
  Trash2 
} from 'lucide-react';
import { Card } from '../../components/ds/Card';
import { useHealthContext } from '../../context/HealthContext';

export function Notifications() {
  const navigate = useNavigate();
  const { 
    notifications, 
    markNotificationRead, 
    markAllNotificationsRead, 
    clearNotifications 
  } = useHealthContext();

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'password_reset':
        return <Lock size={18} />;
      case 'prediction':
        return <BrainCircuit size={18} />;
      case 'risk_alert':
        return <ShieldAlert size={18} />;
      case 'assessment':
        return <CheckCircle2 size={18} />;
      case 'reminder':
      default:
        return <Clock size={18} />;
    }
  };

  const getSeverityStyle = (severity: string, read: boolean) => {
    if (read) return 'bg-white border-slate-200 text-slate-400';
    switch (severity) {
      case 'error':
      case 'warning':
        return 'bg-rose-50/50 border-rose-150 text-rose-500';
      case 'success':
        return 'bg-emerald-50/50 border-emerald-150 text-emerald-500';
      case 'info':
      default:
        return 'bg-brand-blue/5 border-brand-blue/20 text-brand-blue';
    }
  };

  return (
    <div className="w-full h-full bg-brand-surface flex flex-col">
      {/* Header */}
      <div className="px-6 pt-14 pb-4 flex items-center justify-between bg-white z-10 shadow-sm">
        <button 
          className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-sm border border-slate-100 text-slate-600 hover:bg-slate-50 transition-colors"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-lg font-bold text-brand-dark">Notifications</h1>
        <div className="flex gap-2">
          {notifications.length > 0 && (
            <button 
              className="p-2 text-slate-400 hover:text-slate-600 transition-colors"
              onClick={clearNotifications}
              title="Clear all"
            >
              <Trash2 size={16} />
            </button>
          )}
          <button 
            className="text-xs font-bold text-brand-blue hover:underline"
            onClick={markAllNotificationsRead}
          >
            Mark all read
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto hide-scrollbar px-6 pt-6 pb-24">
        {notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-6">
            <Clock size={40} className="text-slate-350 mb-3 animate-pulse" />
            <p className="text-xs text-slate-500 font-bold">All caught up!</p>
            <p className="text-[10px] text-slate-400 mt-1 max-w-[200px]">No new notifications inside your inbox.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {notifications.map((item) => {
              const theme = getSeverityStyle(item.severity, item.read);
              return (
                <Card 
                  key={item.id} 
                  className={`p-4 border transition-all cursor-pointer ${theme} ${!item.read ? 'shadow-sm font-bold' : 'opacity-85'}`}
                  onClick={() => markNotificationRead(item.id)}
                >
                  <div className="flex items-start">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center mr-3 shrink-0 ${
                      item.read ? 'bg-slate-50 text-slate-400' :
                      item.severity === 'success' ? 'bg-emerald-150/20 text-emerald-600' :
                      item.severity === 'warning' ? 'bg-amber-100/20 text-amber-600' :
                      item.severity === 'error' ? 'bg-rose-100/20 text-rose-600' :
                      'bg-brand-blue/10 text-brand-blue'
                    }`}>
                      {getNotificationIcon(item.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between items-start mb-1 gap-2">
                        <h4 className={`text-xs text-slate-800 ${!item.read ? 'font-bold' : 'font-medium'}`}>
                          {item.title}
                        </h4>
                        <span className="text-[8px] text-slate-400 font-semibold shrink-0">
                          {item.timestamp}
                        </span>
                      </div>
                      <p className={`text-[10px] leading-relaxed text-slate-500 ${!item.read ? 'font-semibold' : 'font-medium'}`}>
                        {item.description}
                      </p>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}