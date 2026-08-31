import React from 'react';
interface CardProps {
  children: React.ReactNode;
  variant?: 'solid' | 'glass' | 'outline';
  className?: string;
  onClick?: () => void;
}
export function Card({
  children,
  variant = 'solid',
  className = '',
  onClick
}: CardProps) {
  const baseStyles = 'rounded-2xl p-5 transition-all duration-200';
  const variants = {
    solid: 'bg-white shadow-soft border border-slate-100',
    glass: 'glass-panel shadow-glass',
    outline: 'bg-transparent border border-slate-200'
  };
  const interactiveStyles = onClick ?
  'cursor-pointer hover:shadow-md hover:-translate-y-0.5 active:translate-y-0' :
  '';
  return (
    <div
      className={`${baseStyles} ${variants[variant]} ${interactiveStyles} ${className}`}
      onClick={onClick}>
      
      {children}
    </div>);

}