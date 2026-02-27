import React from 'react';
import { motion } from 'framer-motion';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { getProduceImage } from '@/data/produceImages';

interface ProduceAvatarProps {
  id: string;
  emoji?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  interactive?: boolean;
  glowHue?: number;
  animate?: boolean;
}

const sizeClasses: Record<string, string> = {
  xs: 'h-8 w-8',
  sm: 'h-10 w-10',
  md: 'h-14 w-14',
  lg: 'h-20 w-20',
  xl: 'h-28 w-28',
  '2xl': 'h-36 w-36 md:h-44 md:w-44',
};

const imgPadding: Record<string, string> = {
  xs: 'p-1',
  sm: 'p-1',
  md: 'p-1.5',
  lg: 'p-2',
  xl: 'p-2.5',
  '2xl': 'p-3',
};

const fallbackSize: Record<string, string> = {
  xs: 'text-sm',
  sm: 'text-base',
  md: 'text-xl',
  lg: 'text-3xl',
  xl: 'text-4xl',
  '2xl': 'text-5xl',
};

export function ProduceAvatar({
  id,
  emoji,
  className = '',
  size = 'md',
  interactive = true,
  glowHue,
  animate = true,
}: ProduceAvatarProps) {
  const src = getProduceImage(id);
  const hue = glowHue ?? 28;

  const avatarContent = (
    <Avatar
      className={`${sizeClasses[size]} rounded-full border-0 overflow-visible ${className}`}
      style={{
        background: 'transparent',
      }}
    >
      {src ? (
        <AvatarImage
          src={src}
          alt={id}
          className={`rounded-full object-contain ${imgPadding[size]}`}
          style={{
            background: `radial-gradient(circle, hsl(${hue} 40% 20% / 0.6) 0%, hsl(${hue} 30% 10% / 0.3) 70%, transparent 100%)`,
            filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.3)) saturate(1.1)',
          }}
        />
      ) : (
        <AvatarFallback
          className={`${fallbackSize[size]} bg-transparent`}
        >
          {emoji || '❓'}
        </AvatarFallback>
      )}
    </Avatar>
  );

  if (!interactive && !animate) return avatarContent;

  return (
    <motion.div
      className="relative inline-flex"
      whileHover={interactive ? { scale: 1.12, rotate: [0, -3, 3, 0] } : undefined}
      whileTap={interactive ? { scale: 0.92 } : undefined}
      animate={animate ? {
        y: [0, -3, 0],
      } : undefined}
      transition={animate ? {
        y: { duration: 2.5 + Math.random() * 1.5, repeat: Infinity, ease: 'easeInOut' },
      } : undefined}
    >
      {/* Ambient glow behind avatar */}
      <motion.div
        className="absolute inset-[-6px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, hsl(${hue} 60% 50% / 0.2) 0%, transparent 70%)`,
          filter: 'blur(8px)',
        }}
        animate={interactive ? {
          opacity: [0.3, 0.6, 0.3],
          scale: [1, 1.1, 1],
        } : undefined}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />
      {avatarContent}
    </motion.div>
  );
}
