import React from 'react';
interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  icon?: React.ReactNode;
  error?: string;
}
export function Input({
  label,
  icon,
  error,
  className = '',
  ...props
}: InputProps) {
  return (
    <div className={`w-full ${className}`}>
      {label &&
      <label className="block text-sm font-medium text-brand-dark mb-1.5">
          {label}
        </label>
      }
      <div className="relative">
        {icon &&
        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">
            {icon}
          </div>
        }
        <input
          className={`w-full bg-brand-surfaceDark border border-slate-200 rounded-xl px-4 py-3 text-brand-dark placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue/20 focus:border-brand-blue transition-all ${icon ? 'pl-11' : ''} ${error ? 'border-rose-300 focus:border-rose-400 focus:ring-rose-200' : ''}`}
          {...props} />
        
      </div>
      {error && <p className="mt-1.5 text-sm text-rose-500">{error}</p>}
    </div>);

}