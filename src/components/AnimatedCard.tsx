import React, { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface AnimatedCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  onClick?: () => void;
  disabled?: boolean;
  glowColor?: string;
  hoverScale?: number;
}

export function AnimatedCard({ 
  children, 
  className = '', 
  delay = 0, 
  onClick,
  disabled = false,
  glowColor = 'hsl(28, 100%, 55%)',
  hoverScale = 1.03
}: AnimatedCardProps) {
  return (
    <motion.div
      className={`relative ${className}`}
      initial={{ opacity: 0, y: 30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        delay,
      }}
      whileHover={!disabled ? { 
        scale: hoverScale, 
        y: -8,
        transition: { type: "spring", stiffness: 400, damping: 25 }
      } : undefined}
      whileTap={!disabled ? { scale: 0.98 } : undefined}
      onClick={onClick}
      style={{ cursor: onClick && !disabled ? 'pointer' : 'default' }}
    >
      {/* Glow effect on hover */}
      <motion.div
        className="absolute inset-0 rounded-3xl opacity-0 -z-10"
        style={{
          background: `radial-gradient(circle at center, ${glowColor}40 0%, transparent 70%)`,
          filter: 'blur(20px)',
        }}
        whileHover={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      />
      {children}
    </motion.div>
  );
}

interface AnimatedButtonProps {
  children: ReactNode;
  onClick?: () => void;
  className?: string;
  disabled?: boolean;
  variant?: 'citrus' | 'lime' | 'grapefruit';
}

export function AnimatedButton({
  children,
  onClick,
  className = '',
  disabled = false,
  variant = 'citrus'
}: AnimatedButtonProps) {
  const variants = {
    citrus: {
      background: 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 50%, #FFA500 100%)',
      shadow: 'rgba(255, 140, 0, 0.5)',
    },
    lime: {
      background: 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)',
      shadow: 'rgba(50, 205, 50, 0.5)',
    },
    grapefruit: {
      background: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
      shadow: 'rgba(255, 107, 107, 0.5)',
    },
  };

  const style = variants[variant];

  return (
    <motion.button
      className={`relative overflow-hidden rounded-full font-bold text-white transition-colors ${className}`}
      style={{
        background: style.background,
        boxShadow: `0 8px 30px -8px ${style.shadow}`,
      }}
      onClick={onClick}
      disabled={disabled}
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ 
        scale: 1.05,
        boxShadow: `0 12px 40px -8px ${style.shadow}`,
      }}
      whileTap={{ scale: 0.95 }}
      transition={{ type: "spring", stiffness: 400, damping: 25 }}
    >
      {/* Shine effect */}
      <motion.div
        className="absolute inset-0 opacity-0"
        style={{
          background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)',
        }}
        animate={{
          x: ['-100%', '200%'],
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          repeatDelay: 3,
          ease: "easeInOut",
        }}
      />
      <span className="relative z-10">{children}</span>
    </motion.button>
  );
}

interface AnimatedEmojiProps {
  emoji: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animate?: boolean;
  className?: string;
}

export function AnimatedEmoji({ 
  emoji, 
  size = 'md', 
  animate = true,
  className = '' 
}: AnimatedEmojiProps) {
  const sizes = {
    sm: 'text-2xl',
    md: 'text-4xl',
    lg: 'text-6xl',
    xl: 'text-8xl',
  };

  return (
    <motion.span
      className={`inline-block ${sizes[size]} ${className}`}
      animate={animate ? {
        y: [0, -8, 0],
        rotate: [0, 5, -5, 0],
        scale: [1, 1.1, 1],
      } : undefined}
      transition={{
        duration: 2,
        repeat: Infinity,
        ease: "easeInOut",
      }}
    >
      {emoji}
    </motion.span>
  );
}
