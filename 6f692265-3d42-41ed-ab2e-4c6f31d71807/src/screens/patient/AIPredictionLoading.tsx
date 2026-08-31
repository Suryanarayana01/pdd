import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Database, Activity, ShieldCheck } from 'lucide-react';

export function AIPredictionLoading() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/prediction');
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="w-full h-full bg-gradient-to-b from-brand-dark to-slate-900 flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAyIiBoZWlnaHQ9IjIwMiIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48Y2lyY2xlIGN4PSIxIiBjeT0iMSIgcj0iMSIgZmlsbD0icmdiYSgyNTUsMjU1LDI1NSwwLjA1KSIvPjwvc3ZnPg==')] opacity-30"></div>

      {/* Central Animation */}
      <div className="relative w-64 h-64 flex items-center justify-center mb-12">
        {/* Outer Rings */}
        <motion.div
          className="absolute inset-0 border border-brand-teal/20 rounded-full"
          animate={{
            rotate: 360,
            scale: [1, 1.05, 1]
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: 'linear'
          }} 
        />
        
        <motion.div
          className="absolute inset-4 border border-brand-blue/30 rounded-full border-dashed"
          animate={{
            rotate: -360
          }}
          transition={{
            duration: 12,
            repeat: Infinity,
            ease: 'linear'
          }} 
        />

        {/* Glowing Core */}
        <motion.div
          className="absolute w-32 h-32 bg-brand-teal/20 rounded-full blur-xl"
          animate={{
            scale: [1, 1.5, 1],
            opacity: [0.5, 0.8, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut'
          }} 
        />

        <div className="relative z-10 w-24 h-24 bg-slate-800/80 backdrop-blur-md rounded-full border border-slate-600 flex items-center justify-center shadow-[0_0_30px_rgba(20,184,166,0.3)]">
          <Brain size={40} className="text-brand-tealLight" strokeWidth={1.5} />
        </div>

        {/* Orbiting Nodes */}
        <motion.div
          className="absolute w-full h-full"
          animate={{
            rotate: 360
          }}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'linear'
          }}
        >
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-6 h-6 bg-brand-blue rounded-full flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)]">
            <Database size={10} className="text-white" />
          </div>
        </motion.div>
      </div>

      {/* Status Text */}
      <div className="text-center z-10 px-8 w-full">
        <motion.h2
          className="text-xl font-bold text-white mb-2"
          animate={{
            opacity: [0.5, 1, 0.5]
          }}
          transition={{
            duration: 2,
            repeat: Infinity
          }}
        >
          Analyzing Symptoms...
        </motion.h2>

        {/* Progress Steps */}
        <div className="mt-8 space-y-4 text-left">
          <div className="flex items-center text-brand-tealLight">
            <ShieldCheck size={18} className="mr-3 shrink-0" />
            <span className="text-xs font-bold font-semibold uppercase">
              Verifying medical history
            </span>
          </div>
          <div className="flex items-center text-brand-blueLight">
            <motion.div
              className="w-4 h-4 border-2 border-brand-blueLight border-t-transparent rounded-full mr-3.5 shrink-0"
              animate={{
                rotate: 360
              }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: 'linear'
              }} 
            />
            <span className="text-xs font-bold font-semibold uppercase">
              Cross-referencing datasets
            </span>
          </div>
          <div className="flex items-center text-slate-500">
            <Activity size={18} className="mr-3 shrink-0" />
            <span className="text-xs font-bold font-semibold uppercase">
              Generating report structures
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}