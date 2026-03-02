import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import OrangeCharacter from './OrangeCharacter';
import LemonCharacter from './LemonCharacter';
import WatermelonCharacter from './WatermelonCharacter';
import GrapeCharacter from './GrapeCharacter';

export type CharacterType = 'orange' | 'lemon' | 'watermelon' | 'grape';
export type CharacterMood = 'idle' | 'happy' | 'excited' | 'sad';

interface CharacterSpriteProps {
  character: CharacterType;
  mood?: CharacterMood;
  size?: number;
  className?: string;
  /** Bob/breathe idle animation. Disabled automatically when prefers-reduced-motion is set. */
  animate?: boolean;
  /** Extra delay (seconds) for staggered entry animations */
  delay?: number;
}

const CHARACTER_MAP = {
  orange: OrangeCharacter,
  lemon: LemonCharacter,
  watermelon: WatermelonCharacter,
  grape: GrapeCharacter,
};

const BOB_AMPLITUDE: Record<CharacterMood, number> = {
  idle: 6,
  happy: 9,
  excited: 13,
  sad: 2,
};

const BOB_DURATION: Record<CharacterMood, number> = {
  idle: 2.8,
  happy: 2.2,
  excited: 1.6,
  sad: 4,
};

/**
 * `CharacterSprite` — wraps any SVG character with:
 * - Entry animation (scale-in with spring)
 * - Idle bob / breathe animation
 * - `prefers-reduced-motion` support via Framer Motion's `useReducedMotion`
 * - Hover micro-interaction
 */
const CharacterSprite: React.FC<CharacterSpriteProps> = ({
  character,
  mood = 'idle',
  size = 80,
  className = '',
  animate = true,
  delay = 0,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const Char = CHARACTER_MAP[character];

  const bobY = shouldReduceMotion || !animate ? 0 : BOB_AMPLITUDE[mood];
  const bobDuration = BOB_DURATION[mood];

  return (
    <motion.div
      className={`inline-block relative ${className}`}
      initial={shouldReduceMotion ? false : { scale: 0, opacity: 0, y: 30 }}
      animate={
        shouldReduceMotion
          ? { opacity: 1 }
          : { scale: 1, opacity: 1, y: 0 }
      }
      transition={
        shouldReduceMotion
          ? { duration: 0 }
          : { type: 'spring', stiffness: 300, damping: 14, delay }
      }
      whileHover={
        shouldReduceMotion
          ? undefined
          : { scale: 1.12, y: -6, transition: { type: 'spring', stiffness: 400, damping: 10 } }
      }
      whileTap={shouldReduceMotion ? undefined : { scale: 0.94 }}
    >
      {/* Ground shadow */}
      <motion.div
        className="absolute -bottom-1 left-1/2 -translate-x-1/2 rounded-full pointer-events-none"
        style={{
          width: size * 0.6,
          height: size * 0.1,
          background: 'radial-gradient(ellipse, rgba(0,0,0,0.22) 0%, transparent 70%)',
          filter: 'blur(3px)',
        }}
        animate={
          shouldReduceMotion || !animate
            ? {}
            : { scaleX: [1, 1.12, 1], opacity: [0.6, 0.4, 0.6] }
        }
        transition={{ duration: bobDuration, repeat: Infinity, ease: 'easeInOut', delay }}
      />

      {/* Bob wrapper */}
      <motion.div
        animate={
          shouldReduceMotion || !animate
            ? {}
            : { y: [0, -bobY, 0], rotate: [0, mood === 'excited' ? 5 : 2, 0, mood === 'excited' ? -5 : -1, 0] }
        }
        transition={{ duration: bobDuration, repeat: Infinity, ease: 'easeInOut', delay }}
      >
        <Char size={size} mood={mood} />
      </motion.div>
    </motion.div>
  );
};

export default CharacterSprite;
