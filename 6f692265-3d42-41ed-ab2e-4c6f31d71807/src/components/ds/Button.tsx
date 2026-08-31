import React from 'react';
import { motion } from 'framer-motion';
interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  icon?: React.ReactNode;
}
export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  icon,
  className = '',
  ...props
}: ButtonProps) {
  const baseStyles =
  'inline-flex items-center justify-center font-medium rounded-xl transition-all duration-200 active:scale-[0.98]';
  const variants = {
    primary:
    'bg-gradient-to-r from-brand-blue to-brand-teal text-white shadow-lg shadow-brand-blue/20 hover:shadow-brand-blue/30',
    secondary: 'bg-brand-surfaceDark text-brand-dark hover:bg-slate-200',
    outline:
    'border-2 border-slate-200 text-brand-dark hover:border-brand-blue hover:text-brand-blue',
    ghost: 'text-brand-slate hover:bg-slate-100 hover:text-brand-dark'
  };
  const sizes = {
    sm: 'px-4 py-2 text-sm',
    md: 'px-6 py-3 text-base',
    lg: 'px-8 py-4 text-lg'
  };
  const widthClass = fullWidth ? 'w-full' : '';
  return (
    <motion.button
      whileTap={{
        scale: 0.98
      }}
      className={`${baseStyles} ${variants[variant]} ${sizes[size]} ${widthClass} ${className}`}
      {...props}>
      
      {icon && <span className="mr-2">{icon}</span>}
      {children}
    </motion.button>);

}