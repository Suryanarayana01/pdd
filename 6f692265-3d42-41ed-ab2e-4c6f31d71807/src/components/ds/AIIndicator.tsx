import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
interface AIIndicatorProps {
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}
export function AIIndicator({
  size = 'md',
  showLabel = false,
  className = ''
}: AIIndicatorProps) {
  const sizes = {
    sm: {
      icon: 12,
      container: 'w-6 h-6',
      text: 'text-xs'
    },
    md: {
      icon: 16,
      container: 'w-8 h-8',
      text: 'text-sm'
    },
    lg: {
      icon: 20,
      container: 'w-10 h-10',
      text: 'text-base'
    }
  };
  return (
    <div className={`flex items-center space-x-2 ${className}`}>
      <div
        className={`relative flex items-center justify-center rounded-full bg-gradient-to-br from-brand-blue to-brand-teal text-white shadow-lg shadow-brand-blue/20 ${sizes[size].container}`}>
        
        <motion.div
          className="absolute inset-0 rounded-full bg-brand-teal/30"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 0, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }} />
        
        <Sparkles size={sizes[size].icon} className="relative z-10" />
      </div>
      {showLabel &&
      <span
        className={`font-medium bg-clip-text text-transparent bg-gradient-to-r from-brand-blue to-brand-teal ${sizes[size].text}`}>
        
          AI Powered
        </span>
      }
    </div>);

}