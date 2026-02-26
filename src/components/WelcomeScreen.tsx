import React, { useState, useEffect } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import charOrange from '@/assets/char-orange.png';
import charLemon from '@/assets/char-lemon.png';
import charWatermelon from '@/assets/char-watermelon.png';
import charGrape from '@/assets/char-grape.png';
import heroBanner from '@/assets/hero-banner.jpg';

interface WelcomeScreenProps {
  onStart: () => void;
}

const characters = [
  { src: charOrange, name: 'Orange', delay: 0.5 },
  { src: charLemon, name: 'Lemon', delay: 0.7 },
  { src: charWatermelon, name: 'Watermelon', delay: 0.9 },
  { src: charGrape, name: 'Grape', delay: 1.1 },
];

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t, language } = useLanguage();
  const [showContent, setShowContent] = useState(false);
  const [activeChatBubble, setActiveChatBubble] = useState(-1);

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 600);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!showContent) return;
    const interval = setInterval(() => {
      setActiveChatBubble(prev => (prev + 1) % 4);
    }, 3000);
    return () => clearInterval(interval);
  }, [showContent]);

  const chatMessages = [
    { he: '!בואו נשחק', ar: '!هيا نلعب', en: "Let's play!" },
    { he: '!אני אלמד אתכם', ar: '!سأعلمكم', en: "I'll teach you!" },
    { he: '?מי מוכן', ar: '؟من مستعد', en: 'Who\'s ready?' },
    { he: '!יאללה', ar: '!يلا', en: "Let's go!" },
  ];

  return (
    <div className="relative z-10 flex flex-col items-center min-h-screen overflow-hidden">
      {/* Cinematic hero background */}
      <motion.div 
        className="absolute inset-0 z-0"
        initial={{ scale: 1.1, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 2, ease: 'easeOut' }}
      >
        <img 
          src={heroBanner} 
          alt="" 
          className="w-full h-full object-cover"
        />
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(180deg, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0.3) 40%, rgba(0,0,0,0.7) 100%)',
          }}
        />
      </motion.div>

      {/* Floating sparkle particles */}
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full bg-yellow-300"
          style={{
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            opacity: [0, 1, 0],
            scale: [0, 1.5, 0],
            y: [0, -30],
          }}
          transition={{
            duration: 2 + Math.random() * 3,
            repeat: Infinity,
            delay: Math.random() * 5,
            ease: 'easeInOut',
          }}
        />
      ))}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 text-center">
        
        {/* Logo / Title */}
        <motion.div
          initial={{ y: -60, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.3, type: 'spring', stiffness: 60 }}
          className="mb-4"
        >
          <h1 
            className="text-5xl md:text-7xl lg:text-8xl font-bold drop-shadow-2xl"
            style={{
              background: 'linear-gradient(135deg, #FFD700 0%, #FF8C00 30%, #FF6B00 60%, #FFD700 100%)',
              backgroundSize: '200% 200%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              filter: 'drop-shadow(0 4px 20px rgba(255,140,0,0.5))',
            }}
          >
            {t('appTitle')}
          </h1>
          
          {/* Animated underline */}
          <motion.div
            className="h-1.5 rounded-full mx-auto mt-3"
            style={{
              width: '50%',
              background: 'linear-gradient(90deg, transparent, #FFD700, #FF8C00, #FFD700, transparent)',
            }}
            animate={{ opacity: [0.5, 1, 0.5], scaleX: [0.8, 1, 0.8] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          />
        </motion.div>

        {/* Subtitle badges */}
        <motion.div
          className="flex flex-wrap justify-center gap-3 mb-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {[
            { flag: '🇮🇱', text: 'מפקחי ההדרים' },
            { flag: '🇸🇦', text: 'مُفَتِّش الحمضيات' },
            { flag: '🇬🇧', text: 'Citrus Inspectors' },
          ].map((lang, i) => (
            <motion.div
              key={i}
              className="flex items-center gap-2 px-4 py-2 rounded-full backdrop-blur-md border border-white/20"
              style={{ background: 'rgba(255,255,255,0.15)' }}
              initial={{ x: i === 0 ? -30 : i === 2 ? 30 : 0, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.9 + i * 0.15 }}
              whileHover={{ scale: 1.05, background: 'rgba(255,255,255,0.25)' }}
            >
              <span className="text-lg">{lang.flag}</span>
              <span className="text-white font-medium text-sm">{lang.text}</span>
            </motion.div>
          ))}
        </motion.div>

        {/* 3D Characters row with chat bubbles */}
        <motion.div 
          className="flex items-end justify-center gap-2 md:gap-6 mb-8"
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5, type: 'spring', stiffness: 50 }}
        >
          {characters.map((char, i) => (
            <motion.div
              key={char.name}
              className="relative"
              initial={{ y: 80, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: char.delay, type: 'spring', stiffness: 80 }}
            >
              {/* Chat bubble */}
              <AnimatePresence>
                {activeChatBubble === i && (
                  <motion.div
                    className="absolute -top-14 left-1/2 -translate-x-1/2 whitespace-nowrap px-3 py-1.5 rounded-xl text-sm font-bold z-20"
                    style={{
                      background: 'rgba(255,255,255,0.95)',
                      color: '#333',
                      boxShadow: '0 4px 15px rgba(0,0,0,0.15)',
                    }}
                    initial={{ scale: 0, y: 10 }}
                    animate={{ scale: 1, y: 0 }}
                    exit={{ scale: 0, y: 10 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                  >
                    {chatMessages[i][language]}
                    <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-3 h-3 bg-white rotate-45" />
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.img
                src={char.src}
                alt={char.name}
                className="w-20 h-20 md:w-32 md:h-32 lg:w-40 lg:h-40 object-contain drop-shadow-2xl"
                animate={{
                  y: [0, -8, 0],
                  rotate: [0, i % 2 === 0 ? 3 : -3, 0],
                }}
                transition={{
                  duration: 2.5 + i * 0.3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                  delay: i * 0.4,
                }}
                whileHover={{ 
                  scale: 1.2, 
                  rotate: i % 2 === 0 ? 10 : -10,
                  transition: { type: 'spring', stiffness: 300 },
                }}
              />
            </motion.div>
          ))}
        </motion.div>

        {/* Language selector */}
        <motion.div
          className="mb-6 p-4 rounded-2xl backdrop-blur-md border border-white/20"
          style={{ background: 'rgba(255,255,255,0.12)' }}
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          <p className="text-white/80 mb-3 text-sm font-medium">{t('chooseLanguage')}</p>
          <LanguageSelector size="lg" />
        </motion.div>

        {/* Epic Start button */}
        <motion.button
          onClick={onStart}
          className="relative group px-12 py-5 rounded-2xl text-xl md:text-2xl font-bold text-white overflow-hidden"
          style={{
            background: 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 50%, #FFB347 100%)',
            boxShadow: '0 8px 30px -5px rgba(255,107,0,0.6), inset 0 1px 0 rgba(255,255,255,0.3)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 1.4, type: 'spring', stiffness: 200 }}
          whileHover={{ 
            scale: 1.05, 
            boxShadow: '0 12px 40px -5px rgba(255,107,0,0.8), inset 0 1px 0 rgba(255,255,255,0.3)',
          }}
          whileTap={{ scale: 0.95 }}
        >
          {/* Shine effect */}
          <motion.div
            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity"
            style={{
              background: 'linear-gradient(105deg, transparent 40%, rgba(255,255,255,0.3) 50%, transparent 60%)',
            }}
            animate={{ x: ['-100%', '200%'] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
          />
          
          <span className="relative flex items-center gap-3">
            <Sparkles className="w-7 h-7" />
            {t('startGame')}
            <Sparkles className="w-7 h-7" />
          </span>
        </motion.button>

        {/* Fun fact */}
        <motion.div
          className="mt-10 flex items-center gap-3 px-5 py-3 rounded-xl backdrop-blur-md border border-white/10"
          style={{ background: 'rgba(255,255,255,0.1)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.8 }}
        >
          <span className="text-xl">💡</span>
          <p className="text-white/80 text-sm font-medium">{t('vitaminCFact')}</p>
          <span className="text-xl">🍋</span>
        </motion.div>
      </div>
    </div>
  );
}
