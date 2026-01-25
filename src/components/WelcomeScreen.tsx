import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { Sparkles, Star, Citrus } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import citrusCharacters from '@/assets/citrus-characters.png';
import { AnimatedButton, AnimatedEmoji } from './AnimatedCard';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t, language } = useLanguage();

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  const floatingAnimation = {
    y: [0, -15, 0],
    rotate: [0, 5, -5, 0],
  };

  return (
    <motion.div 
      className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 text-center"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Decorative top badge */}
      <motion.div 
        variants={itemVariants}
        className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg border border-primary/20"
      >
        <motion.div animate={{ rotate: [0, 360] }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}>
          <Citrus className="w-5 h-5 text-primary" />
        </motion.div>
        <span className="text-sm font-medium text-foreground">
          {language === 'he' ? 'משחק חינוכי לילדים' : 
           language === 'ar' ? 'لعبة تعليمية للأطفال' : 
           'Educational Game for Kids'}
        </span>
        <motion.div animate={{ rotate: [360, 0] }} transition={{ duration: 8, repeat: Infinity, ease: "linear" }}>
          <Citrus className="w-5 h-5 text-accent" />
        </motion.div>
      </motion.div>

      {/* Main citrus characters image */}
      <motion.div 
        className="relative mb-6"
        variants={itemVariants}
      >
        <motion.img 
          src={citrusCharacters} 
          alt="Citrus Characters" 
          className="w-72 md:w-96 h-auto drop-shadow-2xl"
          animate={floatingAnimation}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
        {/* Animated sparkle decorations */}
        {[
          { top: -16, left: -16, size: 32, delay: 0, color: 'text-yellow-400' },
          { top: -8, right: -24, size: 24, delay: 0.5, color: 'text-orange-400' },
          { bottom: -8, left: 40, size: 20, delay: 1, color: 'text-lime-400' },
          { bottom: 20, right: 20, size: 16, delay: 1.5, color: 'text-pink-400' },
        ].map((star, i) => (
          <motion.div
            key={i}
            className="absolute"
            style={{ 
              top: star.top, 
              left: star.left, 
              right: star.right, 
              bottom: star.bottom 
            }}
            animate={{
              scale: [1, 1.3, 1],
              opacity: [0.7, 1, 0.7],
              rotate: [0, 180, 360],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              delay: star.delay,
              ease: "easeInOut",
            }}
          >
            <Star 
              className={`${star.color}`} 
              style={{ width: star.size, height: star.size }}
              fill="currentColor" 
            />
          </motion.div>
        ))}
      </motion.div>

      {/* Title with beautiful styling */}
      <motion.div className="relative mb-4" variants={itemVariants}>
        <motion.h1 
          className="text-5xl md:text-7xl lg:text-8xl font-bold"
          animate={{
            backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
          }}
          transition={{
            duration: 5,
            repeat: Infinity,
            ease: "linear",
          }}
          style={{ 
            backgroundImage: 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 25%, #FFA500 50%, #FFB347 75%, #FF6B00 100%)',
            backgroundSize: '200% 200%',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          {t('appTitle')}
        </motion.h1>
        {/* Decorative underline */}
        <motion.div 
          className="h-2 rounded-full mt-2 mx-auto"
          style={{ 
            width: '60%',
            background: 'linear-gradient(90deg, transparent, #FF8C00, #FFE135, #32CD32, #FF8C00, transparent)',
          }}
          animate={{
            scaleX: [0.8, 1, 0.8],
            opacity: [0.5, 1, 0.5],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </motion.div>

      {/* Subtitle in all 3 languages with icons */}
      <motion.div 
        className="flex flex-col md:flex-row items-center gap-3 md:gap-6 mb-8 text-lg md:text-xl"
        variants={itemVariants}
      >
        {[
          { flag: '🇮🇱', text: 'מפקחי ההדרים', bg: 'bg-orange-100', textColor: 'text-orange-800' },
          { flag: '🇸🇦', text: 'مُفَتِّش الحمضيات', bg: 'bg-green-100', textColor: 'text-green-800', dir: 'rtl' as const },
          { flag: '🇬🇧', text: 'Citrus Inspectors', bg: 'bg-yellow-100', textColor: 'text-yellow-800' },
        ].map((lang, i) => (
          <motion.div 
            key={i}
            className={`flex items-center gap-2 px-4 py-2 ${lang.bg} rounded-full`}
            whileHover={{ scale: 1.05, y: -2 }}
            transition={{ type: "spring", stiffness: 400 }}
          >
            <span>{lang.flag}</span>
            <span className={`font-medium ${lang.textColor}`} dir={lang.dir}>{lang.text}</span>
          </motion.div>
        ))}
      </motion.div>

      {/* Welcome message with citrus decoration */}
      <motion.div className="relative mb-8" variants={itemVariants}>
        <p className="text-2xl md:text-3xl font-medium text-foreground">
          {t('welcome')} 
          <AnimatedEmoji emoji="🍊" size="sm" className="ml-2" />
        </p>
      </motion.div>

      {/* Language selector with better styling */}
      <motion.div 
        className="mb-8 p-6 bg-white/60 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50"
        variants={itemVariants}
        whileHover={{ scale: 1.02, boxShadow: '0 20px 50px -15px rgba(255, 140, 0, 0.3)' }}
      >
        <p className="text-muted-foreground mb-4 font-medium">{t('chooseLanguage')}</p>
        <LanguageSelector size="lg" />
      </motion.div>

      {/* Start button with enhanced design */}
      <motion.div variants={itemVariants}>
        <AnimatedButton
          onClick={onStart}
          variant="citrus"
          className="text-xl md:text-2xl px-12 py-5"
        >
          <span className="flex items-center gap-3">
            <Sparkles className="w-7 h-7" />
            {t('startGame')}
            <Sparkles className="w-7 h-7" />
          </span>
        </AnimatedButton>
      </motion.div>

      {/* Fun fact with citrus theme */}
      <motion.div 
        className="mt-12 flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-yellow-100 via-orange-100 to-green-100 rounded-2xl shadow-lg"
        variants={itemVariants}
        whileHover={{ scale: 1.02 }}
      >
        <AnimatedEmoji emoji="💡" size="sm" />
        <p className="text-sm md:text-base text-foreground/80 font-medium">
          {t('vitaminCFact')}
        </p>
        <AnimatedEmoji emoji="🍋" size="sm" />
      </motion.div>
    </motion.div>
  );
}
