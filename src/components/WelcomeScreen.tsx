import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { Sparkles, TreePine, Leaf } from 'lucide-react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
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
  const containerRef = useRef<HTMLDivElement>(null);

  // Parallax scroll tracking
  const { scrollY } = useScroll({ container: containerRef });
  const bgY = useTransform(scrollY, [0, 400], [0, 80]);
  const farmerY = useTransform(scrollY, [0, 400], [0, -30]);
  const charLeftY = useTransform(scrollY, [0, 400], [0, -50]);
  const charRightY = useTransform(scrollY, [0, 400], [0, -40]);
  const titleY = useTransform(scrollY, [0, 400], [0, 40]);
  const particlesY = useTransform(scrollY, [0, 400], [0, -60]);
  
  // Smooth spring for parallax
  const smoothBgY = useSpring(bgY, { stiffness: 80, damping: 20 });
  const smoothFarmerY = useSpring(farmerY, { stiffness: 100, damping: 25 });
  const smoothCharLeftY = useSpring(charLeftY, { stiffness: 90, damping: 22 });
  const smoothCharRightY = useSpring(charRightY, { stiffness: 95, damping: 23 });
  const smoothTitleY = useSpring(titleY, { stiffness: 70, damping: 20 });
  const smoothParticlesY = useSpring(particlesY, { stiffness: 60, damping: 18 });

  // Mouse-based parallax for non-scrollable scenarios
  const [mouseOffset, setMouseOffset] = useState({ x: 0, y: 0 });
  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = (e.clientX - rect.left) / rect.width - 0.5;
    const cy = (e.clientY - rect.top) / rect.height - 0.5;
    setMouseOffset({ x: cx * 20, y: cy * 15 });
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('farmer'), 2000);
    const t2 = setTimeout(() => setPhase('ready'), 4500);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, []);

  return (
    <div ref={containerRef} className="relative z-10 min-h-screen overflow-hidden" onMouseMove={handleMouseMove}>
      {/* Full-screen orchard background with parallax */}
      <motion.div 
        className="absolute inset-0"
        style={{ y: smoothBgY }}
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

      {/* Floating light particles with parallax */}
      <motion.div className="absolute inset-0 pointer-events-none" style={{ y: smoothParticlesY }}>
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
      </motion.div>

      {/* Content layer */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 md:p-6">
        
        {/* Title with cinematic reveal */}
        <motion.div
          className="text-center mb-6"
          style={{ y: smoothTitleY, x: mouseOffset.x * -0.3 }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.3 }}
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

        {/* Farmer + Characters composition - standing on the orchard path */}
        <motion.div 
          className="relative flex items-end justify-center mb-6"
          style={{ height: '280px', width: '100%', maxWidth: '600px' }}
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.6, type: 'spring', stiffness: 50 }}
        >
          {/* Ground/path shadow beneath characters */}
          <div 
            className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[90%] h-8 rounded-[50%]"
            style={{
              background: 'radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%)',
              filter: 'blur(4px)',
            }}
          />

          {/* Warm golden light behind the group */}
          <div 
            className="absolute bottom-4 left-1/2 -translate-x-1/2 z-0"
            style={{
              width: '320px',
              height: '200px',
              background: 'radial-gradient(ellipse at center 70%, rgba(255,200,50,0.3) 0%, rgba(255,140,0,0.1) 40%, transparent 70%)',
              filter: 'blur(10px)',
            }}
          />

          {/* Characters - positioned as if standing on ground, flanking farmer */}
          {[
            { src: charOrange, x: -140, size: 72, mdSize: 90, delay: 1.5, bobDelay: 0 },
            { src: charLemon, x: -75, size: 60, mdSize: 76, delay: 1.7, bobDelay: 0.6 },
            { src: charGrape, x: 75, size: 60, mdSize: 76, delay: 1.9, bobDelay: 1.2 },
            { src: charWatermelon, x: 140, size: 72, mdSize: 90, delay: 2.1, bobDelay: 1.8 },
          ].map((char, i) => (
            <motion.div
              key={i}
              className="absolute z-20"
              style={{
                left: `calc(50% + ${char.x}px)`,
                bottom: 8,
                transform: 'translateX(-50%)',
                x: mouseOffset.x * (i < 2 ? -1.5 : 1.5) * (0.8 + i * 0.3),
                y: mouseOffset.y * (0.5 + i * 0.2),
              }}
              initial={{ scale: 0, opacity: 0, y: 40 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              transition={{
                scale: { delay: char.delay, type: 'spring', stiffness: 250, damping: 12 },
                opacity: { delay: char.delay, duration: 0.3 },
                y: { delay: char.delay, type: 'spring', stiffness: 250, damping: 12 },
              }}
            >
              {/* Character shadow on ground */}
              <div 
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-[50%]"
                style={{
                  width: char.size * 0.7,
                  height: char.size * 0.18,
                  background: 'radial-gradient(ellipse, rgba(0,0,0,0.3) 0%, transparent 70%)',
                }}
              />
              <motion.img
                src={char.src}
                alt=""
                className="object-contain"
                style={{
                  width: char.size,
                  height: char.size,
                  filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.35))',
                  mixBlendMode: 'multiply',
                  maskImage: 'radial-gradient(ellipse at center, black 65%, transparent 90%)',
                  WebkitMaskImage: 'radial-gradient(ellipse at center, black 65%, transparent 90%)',
                }}
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: char.bobDelay }}
              />
            </motion.div>
          ))}

          {/* Farmer - center, larger, grounded */}
          <motion.div className="relative z-10" style={{ marginBottom: 4, x: mouseOffset.x * -0.5, y: mouseOffset.y * -0.3 }}>
            {/* Farmer shadow on ground */}
            <div 
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 rounded-[50%]"
              style={{
                width: 100,
                height: 20,
                background: 'radial-gradient(ellipse, rgba(0,0,0,0.35) 0%, transparent 70%)',
              }}
            />
            <motion.img
              src={farmerGuide}
              alt="Farmer guide"
              className="w-40 h-40 md:w-52 md:h-52 object-contain"
              style={{ 
                filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.4))',
                mixBlendMode: 'multiply',
                maskImage: 'radial-gradient(ellipse at center, black 65%, transparent 88%)',
                WebkitMaskImage: 'radial-gradient(ellipse at center, black 65%, transparent 88%)',
              }}
              animate={{ y: [0, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </motion.div>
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
