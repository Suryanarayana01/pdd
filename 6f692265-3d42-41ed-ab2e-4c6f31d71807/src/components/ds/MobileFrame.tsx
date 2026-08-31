import React from 'react';
import { StatusBar } from './StatusBar';
import { BottomNav } from './BottomNav';
interface MobileFrameProps {
  children: React.ReactNode;
  showBottomNav?: boolean;
  activeTab?: 'home' | 'history' | 'consult' | 'profile';
  statusTheme?: 'light' | 'dark';
  className?: string;
}
export function MobileFrame({
  children,
  showBottomNav = false,
  activeTab = 'home',
  statusTheme = 'light',
  className = ''
}: MobileFrameProps) {
  return (
    <div className="relative w-[375px] h-[812px] bg-white rounded-[2.5rem] shadow-[0_0_0_12px_#0F172A,0_20px_40px_rgba(0,0,0,0.2)] overflow-hidden flex flex-col shrink-0">
      <StatusBar theme={statusTheme} />
      <div
        className={`flex-1 overflow-y-auto hide-scrollbar relative ${className}`}>
        
        {children}
      </div>
      {showBottomNav && <BottomNav activeTab={activeTab} />}
      {!showBottomNav &&
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 w-1/3 h-1 bg-slate-300 rounded-full z-50"></div>
      }
    </div>);

}