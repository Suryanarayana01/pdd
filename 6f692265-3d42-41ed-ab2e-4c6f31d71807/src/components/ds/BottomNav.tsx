import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Home, ClipboardList, MessageCircle, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface BottomNavProps {
  activeTab?: 'home' | 'history' | 'consult' | 'profile';
}

export function BottomNav({ activeTab = 'home' }: BottomNavProps) {
  const navigate = useNavigate();
  const { user } = useAuth();

  const tabs = [
    {
      id: 'home',
      icon: Home,
      label: 'Home',
      path: user?.role === 'doctor' ? '/dashboard/doctor' : '/dashboard/patient'
    },
    {
      id: 'history',
      icon: ClipboardList,
      label: 'Reports',
      path: '/reports'
    },
    {
      id: 'consult',
      icon: MessageCircle,
      label: 'Consult',
      path: user?.role === 'doctor' ? '/dashboard/doctor' : '/consultation/doctors'
    },
    {
      id: 'profile',
      icon: User,
      label: 'Settings',
      path: '/settings'
    }
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white/90 backdrop-blur-md border-t border-slate-100 px-6 py-4 pb-6 z-40 rounded-b-[2.5rem]">
      <div className="flex justify-between items-center">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <div
              key={tab.id}
              onClick={() => navigate(tab.path)}
              className="flex flex-col items-center space-y-1 cursor-pointer flex-1"
            >
              <div
                className={`p-2 rounded-xl transition-colors ${isActive ? 'bg-brand-blue/10 text-brand-blue' : 'text-slate-400 hover:text-slate-500'}`}
              >
                <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
              </div>
              <span
                className={`text-[9px] font-bold ${isActive ? 'text-brand-blue' : 'text-slate-400'}`}
              >
                {tab.label}
              </span>
            </div>
          );
        })}
      </div>
      {/* Android Home Indicator */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1/3 h-1 bg-slate-300 rounded-full"></div>
    </div>
  );
}