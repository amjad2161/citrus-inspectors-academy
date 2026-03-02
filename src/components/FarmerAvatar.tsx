import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import farmerImg from '@/assets/farmer-guide.png';

interface FarmerAvatarProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  interactive?: boolean;
  mood?: 'idle' | 'happy' | 'excited';
  glowHue?: number;
}

const sizeClasses: Record<string, string> = {
  sm: 'h-14 w-14',
  md: 'h-20 w-20',
  lg: 'h-28 w-28',
  xl: 'h-36 w-36',
  '2xl': 'h-44 w-44 md:h-52 md:w-52',
};

const moodAnimations = {
  idle: { y: [0, -4, 0], rotate: [0, 1, -1, 0], scale: [1, 1, 1] },
  happy: { y: [0, -6, 0], rotate: [0, 3, -3, 0], scale: [1, 1.03, 1] },
  excited: { y: [0, -10, 0], rotate: [0, 5, -5, 0], scale: [1, 1.06, 1] },
};

export function FarmerAvatar({
  size = 'lg',
  className = '',
  interactive = true,
  mood = 'idle',
  glowHue = 35,
}: FarmerAvatarProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={`relative inline-flex ${className}`}
      initial={{ y: -60, opacity: 0, scale: 0.3, rotate: -15 }}
      animate={
        shouldReduceMotion
          ? { opacity: 1, scale: 1, y: 0, rotate: 0 }
          : {
              ...moodAnimations[mood],
              y: moodAnimations[mood].y,
              opacity: 1,
              scale: moodAnimations[mood].scale || [1, 1, 1],
              rotate: moodAnimations[mood].rotate,
            }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0.3 }
          : {
              duration: mood === 'excited' ? 1.5 : 2.8,
              repeat: Infinity,
              ease: 'easeInOut',
              opacity: { duration: 0.4, repeat: 0 },
              scale: { type: 'spring', stiffness: 200, damping: 12, repeat: Infinity },
            }
      }
      whileHover={interactive && !shouldReduceMotion ? { scale: 1.08, rotate: 2 } : undefined}
      whileTap={interactive && !shouldReduceMotion ? { scale: 0.95 } : undefined}
    >
      {/* Ground shadow */}
      <motion.div
        className="absolute -bottom-2 left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
        style={{
          width: '70%',
          height: 8,
          background: `radial-gradient(ellipse, hsl(0 0% 0% / 0.3) 0%, transparent 70%)`,
          filter: 'blur(4px)',
        }}
        animate={
          shouldReduceMotion
            ? {}
            : { scaleX: [1, 1.1, 1], opacity: [0.3, 0.2, 0.3] }
        }
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Ambient glow */}
      <motion.div
        className="absolute inset-[-12px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, hsl(${glowHue} 60% 45% / 0.25) 0%, transparent 65%)`,
          filter: 'blur(12px)',
        }}
        animate={
          shouldReduceMotion
            ? {}
            : { opacity: [0.3, 0.5, 0.3], scale: [1, 1.15, 1] }
        }
        transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
      />

      <Avatar className={`${sizeClasses[size]} rounded-full border-0 overflow-visible`} style={{ background: 'transparent' }}>
        <AvatarImage
          src={farmerImg}
          alt="Amos the Farmer"
          className="rounded-full object-contain p-1"
          style={{
            background: `radial-gradient(circle, hsl(${glowHue} 35% 18% / 0.5) 0%, hsl(${glowHue} 25% 10% / 0.2) 70%, transparent 100%)`,
            filter: 'drop-shadow(0 8px 20px rgba(0,0,0,0.4)) saturate(1.05)',
          }}
        />
        <AvatarFallback className="text-3xl bg-transparent">🧑‍🌾</AvatarFallback>
      </Avatar>
    </motion.div>
  );
}
