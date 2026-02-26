import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { playSound } from '@/utils/sounds';
import { Sparkles, Leaf } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface OrchardGateOpeningProps {
  isOpen: boolean;
  onOpen: () => void;
  children: React.ReactNode;
}

const OrchardGateOpening: React.FC<OrchardGateOpeningProps> = ({ isOpen, onOpen, children }) => {
  const { language } = useLanguage();
  const [flipping, setFlipping] = useState(false);

  const handleOpen = () => {
    if (flipping) return;
    setFlipping(true);
    playSound('gateOpen');
    setTimeout(() => onOpen(), 900);
  };

  if (isOpen) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.88, filter: 'blur(12px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ duration: 0.8, type: 'spring', stiffness: 120, damping: 16 }}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <div className="relative flex flex-col items-center justify-center px-4 py-8 md:py-12">
      {/* Ambient glow */}
      <div
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] rounded-full pointer-events-none"
        style={{
          background: 'radial-gradient(circle, hsl(var(--primary) / 0.1) 0%, hsl(var(--accent) / 0.06) 40%, transparent 70%)',
          filter: 'blur(50px)',
          animation: 'gateAmbient 5s ease-in-out infinite',
        }}
        aria-hidden="true"
      />

      {/* Gate container with 3D perspective */}
      <motion.div
        initial={{ opacity: 0, y: 50, rotateX: 20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1, type: 'spring', stiffness: 80, damping: 14 }}
        className="relative cursor-pointer group"
        onClick={handleOpen}
        style={{ perspective: '1800px', transformStyle: 'preserve-3d' }}
      >
        {/* 3D gate with flip */}
        <motion.div
          animate={flipping
            ? { rotateY: -175, scale: 0.8, opacity: 0, filter: 'blur(6px)' }
            : { rotateY: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }
          }
          transition={flipping
            ? { duration: 0.9, ease: [0.4, 0, 0.15, 1] }
            : { duration: 0.5, ease: 'easeOut' }
          }
          whileHover={!flipping ? { rotateY: -15, rotateX: 5, scale: 1.04 } : {}}
          className="relative w-72 md:w-[22rem] h-[22rem] md:h-[28rem] rounded-3xl overflow-hidden"
          style={{
            transformStyle: 'preserve-3d',
            transformOrigin: 'left center',
            boxShadow: '12px 18px 60px -12px hsl(var(--foreground) / 0.4), -3px 0 15px -5px hsl(var(--foreground) / 0.15), inset 0 0 0 1px hsl(var(--primary) / 0.15)',
          }}
        >
          {/* Cover — rich earthy orchard gradient */}
          <div className="absolute inset-0"
            style={{
              background: 'linear-gradient(160deg, hsl(25 50% 22%) 0%, hsl(85 30% 25%) 35%, hsl(30 40% 18%) 70%, hsl(25 50% 15%) 100%)',
            }}
          />

          {/* Texture */}
          <div className="absolute inset-0 opacity-[0.04]"
            style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}
          />

          {/* Ornate border */}
          <div className="absolute inset-3 md:inset-4 rounded-2xl border-2 border-gold/20" />
          <div className="absolute inset-5 md:inset-6 rounded-xl border border-gold/10" />

          {/* Corner ornaments */}
          {[
            'top-3 start-3 border-t-2 border-s-2 rounded-tl-xl',
            'top-3 end-3 border-t-2 border-e-2 rounded-tr-xl',
            'bottom-3 start-3 border-b-2 border-s-2 rounded-bl-xl',
            'bottom-3 end-3 border-b-2 border-e-2 rounded-br-xl',
          ].map((pos, i) => (
            <div key={i} className={`absolute ${pos} w-10 h-10 md:w-12 md:h-12 border-gold/40`} />
          ))}

          {/* Light sweep */}
          <div
            className="absolute inset-0 rounded-3xl"
            style={{
              background: 'linear-gradient(110deg, transparent 35%, hsl(45 100% 75% / 0.08) 48%, hsl(45 100% 75% / 0.12) 50%, hsl(45 100% 75% / 0.08) 52%, transparent 65%)',
              animation: 'gateSweep 4s ease-in-out infinite',
            }}
          />

          {/* Central content */}
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 md:p-10 relative z-10">
            <motion.div
              className="flex items-center gap-2 mb-3 text-gold/50"
              animate={{ opacity: [0.4, 0.8, 0.4] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <div className="w-8 h-px bg-gold/30" />
              <Sparkles className="w-4 h-4" />
              <div className="w-8 h-px bg-gold/30" />
            </motion.div>

            {/* Leaf icon — large, glowing */}
            <motion.div
              className="relative mb-5"
              animate={{ rotateZ: [0, 360] }}
              transition={{ duration: 35, repeat: Infinity, ease: 'linear' }}
            >
              <Leaf className="w-16 h-16 md:w-20 md:h-20 text-accent/70 drop-shadow-lg" strokeWidth={1.2} />
              <div
                className="absolute inset-0 rounded-full"
                style={{
                  background: 'radial-gradient(circle, hsl(var(--accent) / 0.2) 0%, transparent 70%)',
                  transform: 'scale(2)',
                  animation: 'gateGlow 3s ease-in-out infinite',
                }}
              />
            </motion.div>

            {/* Title */}
            <h2 className="font-display text-2xl md:text-3xl font-extrabold text-center leading-tight mb-2"
              style={{
                background: 'linear-gradient(135deg, hsl(45 100% 65%), hsl(28 100% 55%), hsl(45 100% 70%))',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                filter: 'drop-shadow(0 2px 8px hsl(45 100% 50% / 0.3))',
              }}
            >
              {language === 'he' ? 'הפרדס הקסום' : language === 'ar' ? 'البستان السحري' : 'The Magic Orchard'}
            </h2>

            <p className="font-display text-sm md:text-base text-primary-foreground/50 text-center mb-0.5 tracking-wide">
              {language === 'he' ? 'The Magic Orchard' : language === 'ar' ? 'The Magic Orchard' : 'הפרדס הקסום'}
            </p>
            <p className="font-display text-sm md:text-base text-primary-foreground/50 text-center" dir="rtl">
              {language === 'ar' ? 'הפרדס הקסום' : 'البستان السحري'}
            </p>

            <motion.div
              className="flex items-center gap-2 mt-4 text-gold/40"
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            >
              <div className="w-6 h-px bg-gold/20" />
              <span className="text-xs">🌿</span>
              <div className="w-6 h-px bg-gold/20" />
            </motion.div>
          </div>

          {/* Sparkle particles */}
          <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
            {[...Array(10)].map((_, i) => (
              <span
                key={i}
                className="absolute"
                style={{
                  top: `${10 + (i * 8) % 80}%`,
                  left: `${5 + (i * 11) % 90}%`,
                  fontSize: i % 3 === 0 ? '10px' : '7px',
                  animation: `sparkleFloat ${2.5 + i * 0.2}s ease-in-out ${i * 0.25}s infinite`,
                }}
              >
                {i % 3 === 0 ? '🍊' : i % 3 === 1 ? '✨' : '🌿'}
              </span>
            ))}
          </div>

          {/* Gate spine */}
          <div className="absolute inset-y-0 start-0 w-6"
            style={{
              background: 'linear-gradient(90deg, hsl(25 50% 12%), hsl(25 45% 18%) 50%, transparent)',
            }}
          />

          {/* Page edges */}
          <div className="absolute inset-y-3 end-0 w-[4px]"
            style={{
              background: `repeating-linear-gradient(180deg, 
                hsl(40 25% 88%) 0px, hsl(40 20% 82%) 2px, 
                hsl(40 25% 88%) 4px)`,
            }}
          />
        </motion.div>

        {/* Shadow */}
        <div
          className="absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-full"
          style={{
            width: '80%', height: '12px',
            background: 'hsl(var(--foreground) / 0.15)',
            filter: 'blur(12px)',
            animation: 'gateShadow 3s ease-in-out infinite',
          }}
        />
      </motion.div>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.8, duration: 0.5 }}
        className="mt-8 text-center"
      >
        <motion.button
          onClick={handleOpen}
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl font-display font-semibold text-sm text-primary transition-all"
          style={{
            background: 'hsl(var(--primary) / 0.08)',
            border: '1px solid hsl(var(--primary) / 0.15)',
          }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          disabled={flipping}
        >
          <Sparkles className="w-4 h-4" />
          <span>
            {language === 'he' ? '🌳 פתחו את שער הפרדס 🌳' : language === 'ar' ? '🌳 افتحوا بوابة البستان 🌳' : '🌳 Open the Orchard Gate 🌳'}
          </span>
          <Sparkles className="w-4 h-4" />
        </motion.button>
      </motion.div>

      <style>{`
        @keyframes gateSweep {
          0%   { transform: translateX(-150%); }
          100% { transform: translateX(150%); }
        }
        @keyframes gateGlow {
          0%, 100% { opacity: 0.4; }
          50%      { opacity: 0.8; }
        }
        @keyframes sparkleFloat {
          0%, 100% { opacity: 0; transform: translateY(0) scale(0.4); }
          50%      { opacity: 0.9; transform: translateY(-15px) scale(1.3); }
        }
        @keyframes gateShadow {
          0%, 100% { transform: translateX(-50%) scaleX(1); opacity: 0.5; }
          50%      { transform: translateX(-50%) scaleX(0.9); opacity: 0.3; }
        }
        @keyframes gateAmbient {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 0.5; }
          50%      { transform: translate(-50%, -50%) scale(1.15); opacity: 0.7; }
        }
      `}</style>
    </div>
  );
};

export default OrchardGateOpening;
