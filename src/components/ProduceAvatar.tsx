import React from 'react';
import { motion, type TargetAndTransition } from 'framer-motion';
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

// Unique entry animations per produce type
const entryVariants: Record<string, object> = {
  // Citrus fruits - spin in like rolling
  orange: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  lemon: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  lime: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  grapefruit: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  clementine: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  tangerine: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  pomelo: { initial: { rotate: -360, scale: 0, opacity: 0 }, animate: { rotate: 0, scale: 1, opacity: 1 } },
  // Tropical - drop from above with bounce
  mango: { initial: { y: -80, opacity: 0, scale: 0.5 }, animate: { y: 0, opacity: 1, scale: 1 } },
  pineapple: { initial: { y: -80, opacity: 0, scale: 0.5 }, animate: { y: 0, opacity: 1, scale: 1 } },
  banana: { initial: { y: -80, opacity: 0, scale: 0.5 }, animate: { y: 0, opacity: 1, scale: 1 } },
  passionfruit: { initial: { y: -80, opacity: 0, scale: 0.5 }, animate: { y: 0, opacity: 1, scale: 1 } },
  watermelon: { initial: { y: -80, opacity: 0, scale: 0.5 }, animate: { y: 0, opacity: 1, scale: 1 } },
  // Vegetables - grow from the ground
  carrot: { initial: { y: 60, scaleY: 0, opacity: 0 }, animate: { y: 0, scaleY: 1, opacity: 1 } },
  broccoli: { initial: { y: 60, scaleY: 0, opacity: 0 }, animate: { y: 0, scaleY: 1, opacity: 1 } },
  pepper: { initial: { y: 60, scaleY: 0, opacity: 0 }, animate: { y: 0, scaleY: 1, opacity: 1 } },
  cucumber: { initial: { y: 60, scaleY: 0, opacity: 0 }, animate: { y: 0, scaleY: 1, opacity: 1 } },
  tomato: { initial: { y: 60, scaleY: 0, opacity: 0 }, animate: { y: 0, scaleY: 1, opacity: 1 } },
  // Greens - fade in with leaf flutter
  spinach: { initial: { x: -40, rotate: -20, opacity: 0 }, animate: { x: 0, rotate: 0, opacity: 1 } },
  avocado: { initial: { x: -40, rotate: -20, opacity: 0 }, animate: { x: 0, rotate: 0, opacity: 1 } },
};

const defaultEntry = {
  initial: { scale: 0, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
};

const getEntryTransition = (id: string) => {
  const isCitrus = ['orange', 'lemon', 'lime', 'grapefruit', 'clementine', 'tangerine', 'pomelo'].includes(id);
  const isTropical = ['mango', 'pineapple', 'banana', 'passionfruit', 'watermelon'].includes(id);
  if (isCitrus) return { type: 'spring' as const, stiffness: 200, damping: 14 };
  if (isTropical) return { type: 'spring' as const, stiffness: 300, damping: 18, bounce: 0.5 };
  return { type: 'spring' as const, stiffness: 250, damping: 20 };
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
  const entry = entryVariants[id] || defaultEntry;
  const entryTransition = getEntryTransition(id);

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

  return (
    <motion.div
      className="relative inline-flex"
      initial={(entry as { initial?: TargetAndTransition; animate?: TargetAndTransition }).initial}
      animate={{
        ...(entry as { initial?: TargetAndTransition; animate?: TargetAndTransition }).animate,
        ...(animate ? { y: [0, -3, 0] } : {}),
      }}
      whileHover={interactive ? { scale: 1.12, rotate: [0, -3, 3, 0] } : undefined}
      whileTap={interactive ? { scale: 0.92 } : undefined}
      transition={{
        ...entryTransition,
        y: animate ? { duration: 2.5 + Math.random() * 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 } : undefined,
      }}
    >
      {/* Ambient glow - fades in after entry */}
      <motion.div
        className="absolute inset-[-6px] rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, hsl(${hue} 60% 50% / 0.2) 0%, transparent 70%)`,
          filter: 'blur(8px)',
        }}
        initial={{ opacity: 0, scale: 0.5 }}
        animate={{
          opacity: [0.3, 0.6, 0.3],
          scale: [1, 1.1, 1],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
      />
      {avatarContent}
    </motion.div>
  );
}
