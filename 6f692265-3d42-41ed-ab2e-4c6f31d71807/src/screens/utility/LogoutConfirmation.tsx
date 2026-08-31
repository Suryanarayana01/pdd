import React from 'react';
import { LogOut } from 'lucide-react';
import { Button } from '../../components/ds/Button';
export function LogoutConfirmation() {
  return (
    <div className="w-full h-full bg-slate-900/40 backdrop-blur-sm flex flex-col items-center justify-center p-6">
      <div className="w-full bg-white rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        {/* Decorative Top */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-rose-500"></div>

        <div className="flex flex-col items-center text-center pt-4">
          <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center text-rose-500 mb-4">
            <LogOut size={28} />
          </div>

          <h2 className="text-xl font-bold text-brand-dark mb-2">Log Out</h2>
          <p className="text-sm text-slate-500 mb-8 px-2">
            Are you sure you want to log out? You will need to enter your
            credentials again to access your health data.
          </p>

          <div className="w-full space-y-3">
            <Button
              fullWidth
              size="lg"
              className="bg-rose-500 hover:bg-rose-600 shadow-rose-500/20">
              
              Yes, Log Out
            </Button>
            <Button
              fullWidth
              size="lg"
              variant="outline"
              className="border-slate-200 text-slate-600 hover:bg-slate-50">
              
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </div>);

}