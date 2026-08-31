import React from 'react';
import { Wifi, Battery, Signal } from 'lucide-react';
interface StatusBarProps {
  theme?: 'light' | 'dark';
}
export function StatusBar({ theme = 'light' }: StatusBarProps) {
  const colorClass = theme === 'light' ? 'text-slate-800' : 'text-white';
  return (
    <div
      className={`flex justify-between items-center px-6 py-3 text-[13px] font-medium z-50 relative ${colorClass}`}>
      
      <div>9:41</div>
      <div className="flex items-center space-x-2">
        <Signal size={14} strokeWidth={2.5} />
        <Wifi size={14} strokeWidth={2.5} />
        <Battery size={16} strokeWidth={2.5} />
      </div>
    </div>);

}