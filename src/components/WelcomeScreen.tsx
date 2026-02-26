import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { Sparkles, TreePine, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import farmerGuide from '@/assets/farmer-guide.png';
import orchardWorld from '@/assets/orchard-world.jpg';
import charOrange from '@/assets/char-orange.png';
import charLemon from '@/assets/char-lemon.png';
import charWatermelon from '@/assets/char-watermelon.png';
import charGrape from '@/assets/char-grape.png';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t, language } = useLanguage();
  const [phase, setPhase] = useState<'intro' | 'farmer' | 'ready'>('intro');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('farmer'), 2000);
    const t2 = setTimeout(() => setPhase('ready'), 4500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div className="relative z-10 min-h-screen overflow-hidden">
      {/* Full-screen orchard background */}
      <motion.div 
        className="absolute inset-0"
        initial={{ scale: 1.15 }}
        animate={{ scale: 1 }}
        transition={{ duration: 4, ease: 'easeOut' }}
      >
        <img src={orchardWorld} alt="" className="w-full h-full object-cover" />
        {/* Cinematic vignette */}
        <div className="absolute inset-0" style={{
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.4) 100%)',
        }} />
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(180deg, rgba(0,0,0,0.15) 0%, transparent 30%, transparent 60%, rgba(0,0,0,0.5) 100%)',
        }} />
      </motion.div>

      {/* Floating light particles */}
      {Array.from({ length: 30 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            width: 2 + Math.random() * 4,
            height: 2 + Math.random() * 4,
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
            background: `hsl(${40 + Math.random() * 30}, 100%, ${70 + Math.random() * 20}%)`,
          }}
          animate={{
            opacity: [0, 0.8, 0],
            y: [0, -40 - Math.random() * 40],
            x: [0, (Math.random() - 0.5) * 20],
          }}
          transition={{
            duration: 3 + Math.random() * 4,
            repeat: Infinity,
            delay: Math.random() * 6,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Content layer */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 md:p-6">
        
        {/* Title with cinematic reveal */}
        <motion.div
          className="text-center mb-6"
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3, type: 'spring', stiffness: 50 }}
        >
          <motion.div className="flex items-center justify-center gap-3 mb-2">
            <Leaf className="w-8 h-8 text-green-300" />
            <h1 
              className="text-4xl md:text-6xl lg:text-7xl font-bold"
              style={{
                background: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 40%, #FF6B00 70%, #FFD700 100%)',
                backgroundSize: '200% 200%',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: 'drop-shadow(0 3px 15px rgba(255,140,0,0.6))',
              }}
            >
              {t('orchardTitle')}
            </h1>
            <TreePine className="w-8 h-8 text-green-300" />
          </motion.div>
          <motion.p 
            className="text-white/90 text-lg md:text-xl font-medium"
            style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
          >
            {t('orchardSubtitle')}
          </motion.p>
        </motion.div>

        {/* Farmer + Characters composition */}
        <motion.div 
          className="relative flex items-end justify-center mb-6"
          style={{ height: '200px' }}
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6, type: 'spring', stiffness: 50 }}
        >
          {/* Warm glow behind farmer */}
          <div 
            className="absolute inset-0 z-0"
            style={{
              background: 'radial-gradient(ellipse at center 60%, rgba(255,200,50,0.25) 0%, transparent 60%)',
            }}
          />

          {/* Characters flanking farmer */}
          {[
            { src: charOrange, x: -120, y: 20, size: 'w-16 h-16 md:w-20 md:h-20', delay: 1.5 },
            { src: charLemon, x: -70, y: 5, size: 'w-14 h-14 md:w-18 md:h-18', delay: 1.7 },
            { src: charGrape, x: 70, y: 5, size: 'w-14 h-14 md:w-18 md:h-18', delay: 1.9 },
            { src: charWatermelon, x: 120, y: 20, size: 'w-16 h-16 md:w-20 md:h-20', delay: 2.1 },
          ].map((char, i) => (
            <motion.img
              key={i}
              src={char.src}
              alt=""
              className={`absolute ${char.size} object-contain`}
              style={{
                left: `calc(50% + ${char.x}px)`,
                bottom: char.y,
                transform: 'translateX(-50%)',
                filter: 'drop-shadow(0 6px 15px rgba(0,0,0,0.4))',
                mixBlendMode: 'multiply',
                WebkitMaskImage: 'radial-gradient(ellipse at center, black 50%, transparent 80%)',
                maskImage: 'radial-gradient(ellipse at center, black 50%, transparent 80%)',
              }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1, y: [0, -6, 0] }}
              transition={{
                scale: { delay: char.delay, type: 'spring', stiffness: 200 },
                opacity: { delay: char.delay },
                y: { duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 },
              }}
            />
          ))}

          {/* Farmer */}
          <motion.img
            src={farmerGuide}
            alt="Farmer guide"
            className="w-36 h-36 md:w-48 md:h-48 object-contain relative z-10"
            style={{ 
              filter: 'drop-shadow(0 10px 25px rgba(0,0,0,0.4))',
              mixBlendMode: 'multiply',
              WebkitMaskImage: 'radial-gradient(ellipse at center, black 60%, transparent 85%)',
              maskImage: 'radial-gradient(ellipse at center, black 60%, transparent 85%)',
            }}
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>

        {/* Farmer speech bubble */}
        <AnimatePresence>
          {(phase === 'farmer' || phase === 'ready') && (
            <motion.div
              className="max-w-md mx-auto mb-6 px-6 py-4 rounded-2xl backdrop-blur-md border border-white/20 relative"
              style={{ background: 'rgba(255,255,255,0.2)' }}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <p className="text-white font-medium text-center text-base md:text-lg" style={{ textShadow: '0 1px 4px rgba(0,0,0,0.4)' }}>
                {t('farmerWelcome')}
              </p>
              {/* Speech bubble tail */}
              <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 rotate-45 backdrop-blur-md border-l border-t border-white/20" style={{ background: 'rgba(255,255,255,0.2)' }} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Language selector */}
        <motion.div
          className="mb-5 p-3 rounded-xl backdrop-blur-md border border-white/15"
          style={{ background: 'rgba(255,255,255,0.1)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
        >
          <LanguageSelector size="lg" />
        </motion.div>

        {/* Enter orchard button */}
        <AnimatePresence>
          {phase === 'ready' && (
            <motion.button
              onClick={onStart}
              className="group relative px-10 py-4 md:px-14 md:py-5 rounded-2xl text-lg md:text-xl font-bold text-white overflow-hidden"
              style={{
                background: 'linear-gradient(135deg, #2D8B2D 0%, #3CB043 50%, #5DBB63 100%)',
                boxShadow: '0 8px 30px -5px rgba(45,139,45,0.6), inset 0 1px 0 rgba(255,255,255,0.2)',
              }}
              initial={{ scale: 0, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 200 }}
              whileHover={{ scale: 1.05, boxShadow: '0 12px 40px -5px rgba(45,139,45,0.8)' }}
              whileTap={{ scale: 0.95 }}
            >
              {/* Shine */}
              <motion.div
                className="absolute inset-0"
                style={{ background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.2) 50%, transparent 60%)' }}
                animate={{ x: ['-100%', '200%'] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 2 }}
              />
              <span className="relative flex items-center gap-3">
                <Sparkles className="w-6 h-6" />
                {t('enterOrchard')}
                <Sparkles className="w-6 h-6" />
              </span>
            </motion.button>
          )}
        </AnimatePresence>

        {/* Zone previews at bottom */}
        <motion.div
          className="flex gap-3 mt-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 2.5 }}
        >
          {['🍊', '🌴', '🥕', '🥬'].map((emoji, i) => (
            <motion.div
              key={i}
              className="w-12 h-12 md:w-14 md:h-14 rounded-full backdrop-blur-md border border-white/20 flex items-center justify-center text-2xl"
              style={{ background: 'rgba(255,255,255,0.15)' }}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
              whileHover={{ scale: 1.2, background: 'rgba(255,255,255,0.3)' }}
            >
              {emoji}
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
