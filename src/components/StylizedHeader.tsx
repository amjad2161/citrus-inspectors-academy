import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';

interface StylizedHeaderProps {
  titleKey?: string;
  customText?: string;
  subtitle?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'hero';
  variant?: 'citrus' | 'forest' | 'golden' | 'frost' | 'adventure';
  animated?: boolean;
  className?: string;
  align?: 'center' | 'start' | 'end';
}

const sizeClasses = {
  sm: 'text-xl md:text-2xl',
  md: 'text-2xl md:text-3xl',
  lg: 'text-3xl md:text-4xl lg:text-5xl',
  xl: 'text-4xl md:text-5xl lg:text-6xl',
  hero: 'text-5xl md:text-7xl lg:text-8xl',
};

const variantStyles = {
  citrus: {
    gradient: 'linear-gradient(135deg, hsl(42 100% 62%) 0%, hsl(28 100% 55%) 40%, hsl(15 90% 50%) 70%, hsl(42 100% 62%) 100%)',
    glow: 'hsl(28 100% 55% / 0.5)',
    shadow: '0 4px 20px -4px hsl(28 100% 55% / 0.4)',
    textShadow: '0 2px 30px hsl(28 100% 55% / 0.5)',
  },
  forest: {
    gradient: 'linear-gradient(135deg, hsl(85 70% 50%) 0%, hsl(120 60% 40%) 40%, hsl(95 50% 35%) 70%, hsl(85 70% 50%) 100%)',
    glow: 'hsl(85 70% 45% / 0.5)',
    shadow: '0 4px 20px -4px hsl(85 70% 45% / 0.4)',
    textShadow: '0 2px 30px hsl(85 70% 45% / 0.5)',
  },
  golden: {
    gradient: 'linear-gradient(135deg, hsl(38 100% 60%) 0%, hsl(42 100% 52%) 30%, hsl(30 100% 45%) 60%, hsl(48 100% 65%) 100%)',
    glow: 'hsl(42 100% 52% / 0.6)',
    shadow: '0 4px 20px -4px hsl(42 100% 52% / 0.5)',
    textShadow: '0 2px 30px hsl(42 100% 52% / 0.6)',
  },
  frost: {
    gradient: 'linear-gradient(135deg, hsl(200 80% 70%) 0%, hsl(210 70% 60%) 40%, hsl(220 60% 50%) 70%, hsl(200 80% 70%) 100%)',
    glow: 'hsl(200 80% 60% / 0.5)',
    shadow: '0 4px 20px -4px hsl(200 80% 60% / 0.4)',
    textShadow: '0 2px 30px hsl(200 80% 60% / 0.5)',
  },
  adventure: {
    gradient: 'linear-gradient(135deg, hsl(28 100% 60%) 0%, hsl(350 70% 55%) 30%, hsl(280 50% 55%) 60%, hsl(28 100% 60%) 100%)',
    glow: 'hsl(350 70% 55% / 0.5)',
    shadow: '0 4px 20px -4px hsl(350 70% 55% / 0.4)',
    textShadow: '0 2px 30px hsl(350 70% 55% / 0.5)',
  },
};

const StylizedHeader: React.FC<StylizedHeaderProps> = ({
  titleKey,
  customText,
  subtitle,
  size = 'lg',
  variant = 'citrus',
  animated = true,
  className = '',
  align = 'center',
}) => {
  const { t, language } = useLanguage();
  const text = customText || (titleKey ? t(titleKey) : '');
  const style = variantStyles[variant];
  const isRtl = language !== 'en';

  const letterVariants = {
    hidden: { opacity: 0, y: 30, rotateX: -90, scale: 0.5 },
    visible: (i: number) => ({
      opacity: 1,
      y: 0,
      rotateX: 0,
      scale: 1,
      transition: {
        delay: i * 0.04,
        type: 'spring' as const,
        stiffness: 300,
        damping: 15,
      },
    }),
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.04, delayChildren: 0.1 },
    },
  };

  return (
    <div className={`relative ${align === 'center' ? 'text-center' : align === 'start' ? 'text-start' : 'text-end'} ${className}`}>
      {/* Ambient glow behind title */}
      <motion.div
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          background: `radial-gradient(ellipse at center, ${style.glow} 0%, transparent 60%)`,
          filter: 'blur(40px)',
        }}
        animate={animated ? { opacity: [0.4, 0.7, 0.4] } : undefined}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Main title */}
      <motion.h2
        className={`font-display font-bold ${sizeClasses[size]} relative inline-block`}
        style={{
          background: style.gradient,
          backgroundSize: animated ? '200% 200%' : '100% 100%',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          filter: `drop-shadow(${style.shadow})`,
          lineHeight: 1.2,
        }}
        variants={animated ? containerVariants : undefined}
        initial={animated ? 'hidden' : undefined}
        animate={animated ? 'visible' : undefined}
        dir={isRtl ? 'rtl' : 'ltr'}
      >
        {animated ? (
          text.split('').map((char, i) => (
            <motion.span
              key={i}
              variants={letterVariants}
              custom={i}
              className="inline-block"
              style={{ perspective: '800px' }}
            >
              {char === ' ' ? '\u00A0' : char}
            </motion.span>
          ))
        ) : (
          text
        )}

        {/* Shimmer sweep overlay */}
        {animated && (
          <motion.span
            className="absolute inset-0 pointer-events-none"
            style={{
              background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.25) 50%, transparent 70%)',
              backgroundSize: '200% 100%',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
            animate={{ backgroundPosition: ['200% 0', '-200% 0'] }}
            transition={{ duration: 4, repeat: Infinity, repeatDelay: 3, ease: 'easeInOut' }}
          />
        )}
      </motion.h2>

      {/* Decorative underline */}
      <motion.div
        className="mx-auto mt-2"
        style={{
          height: size === 'hero' ? 4 : size === 'xl' ? 3 : 2,
          maxWidth: size === 'hero' ? 200 : size === 'xl' ? 160 : 120,
          background: style.gradient,
          borderRadius: '99px',
          ...(align === 'start' && { marginInlineStart: 0, marginInlineEnd: 'auto' }),
          ...(align === 'end' && { marginInlineStart: 'auto', marginInlineEnd: 0 }),
        }}
        initial={animated ? { scaleX: 0 } : undefined}
        animate={animated ? { scaleX: 1 } : undefined}
        transition={{ delay: 0.6, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      />

      {/* Subtitle */}
      {subtitle && (
        <motion.p
          className="font-display text-muted-foreground mt-2"
          style={{
            fontSize: size === 'hero' ? '1.25rem' : size === 'xl' ? '1.1rem' : '0.9rem',
            textShadow: '0 1px 4px hsl(var(--foreground) / 0.1)',
          }}
          initial={animated ? { opacity: 0, y: 10 } : undefined}
          animate={animated ? { opacity: 1, y: 0 } : undefined}
          transition={{ delay: 0.8, duration: 0.5 }}
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
};

export default StylizedHeader;
