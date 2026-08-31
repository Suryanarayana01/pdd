import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
export function Splash() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate('/welcome');
    }, 3000);
    return () => clearTimeout(timer);
  }, [navigate]);
  return (
    <div className="w-full h-full bg-gradient-to-b from-brand-blue to-brand-dark flex flex-col items-center justify-center relative overflow-hidden">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAiIGhlaWdodD0iMjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGNpcmNsZSBjeD0iMSIgY3k9IjEiIHI9IjEiIGZpbGw9InJnYmEoMjU1LDI1NSwyNTUsMC4wNSkiLz48L3N2Zz4=')] opacity-50"></div>

      {/* Glowing Orb */}
      <motion.div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-brand-teal/30 rounded-full blur-3xl"
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: 'easeInOut'
        }} />
      

      <div className="relative z-10 flex flex-col items-center">
        <div className="relative mb-6">
          <motion.div
            className="w-24 h-24 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 flex items-center justify-center shadow-2xl"
            initial={{
              scale: 0.8,
              opacity: 0
            }}
            animate={{
              scale: 1,
              opacity: 1
            }}
            transition={{
              duration: 0.5
            }}>
            
            <Shield size={48} className="text-white" strokeWidth={1.5} />
          </motion.div>
          <motion.div
            className="absolute -top-2 -right-2 bg-brand-teal text-white p-1.5 rounded-full shadow-lg"
            initial={{
              scale: 0
            }}
            animate={{
              scale: 1
            }}
            transition={{
              delay: 0.3,
              type: 'spring'
            }}>
            
            <Sparkles size={16} />
          </motion.div>
        </div>

        <motion.h1
          className="text-3xl font-bold text-white mb-2 tracking-tight"
          initial={{
            y: 20,
            opacity: 0
          }}
          animate={{
            y: 0,
            opacity: 1
          }}
          transition={{
            delay: 0.2
          }}>
          
          MediTrust <span className="text-brand-tealLight">AI</span>
        </motion.h1>

        <motion.p
          className="text-brand-blueLight text-sm font-medium tracking-wide uppercase"
          initial={{
            y: 20,
            opacity: 0
          }}
          animate={{
            y: 0,
            opacity: 1
          }}
          transition={{
            delay: 0.3
          }}>
          
          Ethical AI for Healthcare
        </motion.p>
      </div>

      <motion.div
        className="absolute bottom-16 flex space-x-2"
        initial={{
          opacity: 0
        }}
        animate={{
          opacity: 1
        }}
        transition={{
          delay: 0.8
        }}>
        
        {[0, 1, 2].map((i) =>
        <motion.div
          key={i}
          className="w-2 h-2 bg-white rounded-full"
          animate={{
            y: [0, -8, 0]
          }}
          transition={{
            duration: 0.6,
            repeat: Infinity,
            delay: i * 0.15
          }} />

        )}
      </motion.div>
    </div>);

}