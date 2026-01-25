import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  color: string;
  duration: number;
  delay: number;
}

interface ParticleEffectsProps {
  trigger?: boolean;
  type?: 'sparkle' | 'confetti' | 'juice' | 'celebration';
  originX?: number;
  originY?: number;
  count?: number;
}

export function ParticleEffects({ 
  trigger = false, 
  type = 'sparkle',
  originX = 50,
  originY = 50,
  count = 12
}: ParticleEffectsProps) {
  const [particles, setParticles] = useState<Particle[]>([]);

  const colors = useMemo(() => {
    switch (type) {
      case 'juice':
        return ['#FF8C00', '#FFB347', '#FFA500', '#FFD700'];
      case 'confetti':
        return ['#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8'];
      case 'celebration':
        return ['#FFD700', '#FFA500', '#FF6B00', '#32CD32', '#FF69B4'];
      default:
        return ['#FFD700', '#FFF8DC', '#FFFACD', '#FFEFD5'];
    }
  }, [type]);

  const generateParticles = useCallback(() => {
    const newParticles: Particle[] = Array.from({ length: count }, (_, i) => ({
      id: Date.now() + i,
      x: originX + (Math.random() - 0.5) * 20,
      y: originY,
      size: 4 + Math.random() * 8,
      color: colors[Math.floor(Math.random() * colors.length)],
      duration: 0.8 + Math.random() * 0.6,
      delay: i * 0.02,
    }));
    setParticles(newParticles);
    
    setTimeout(() => setParticles([]), 2000);
  }, [originX, originY, count, colors]);

  useEffect(() => {
    if (trigger) {
      generateParticles();
    }
  }, [trigger, generateParticles]);

  const getAnimation = (particle: Particle) => {
    const angle = Math.random() * Math.PI * 2;
    const distance = 50 + Math.random() * 100;
    
    switch (type) {
      case 'juice':
        return {
          x: [0, (Math.random() - 0.5) * 60],
          y: [0, 100 + Math.random() * 50],
          scale: [1, 0.5],
          opacity: [1, 0],
        };
      case 'confetti':
        return {
          x: [0, Math.cos(angle) * distance],
          y: [0, Math.sin(angle) * distance + 50],
          rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
          scale: [1, 0.3],
          opacity: [1, 0],
        };
      case 'celebration':
        return {
          x: [0, Math.cos(angle) * distance * 1.5],
          y: [0, -distance * 0.5, Math.sin(angle) * distance],
          scale: [0, 1.5, 0.5],
          opacity: [0, 1, 0],
        };
      default:
        return {
          x: [0, Math.cos(angle) * distance * 0.5],
          y: [0, -distance * 0.3],
          scale: [0, 1.2, 0],
          opacity: [0, 1, 0],
        };
    }
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-50 overflow-hidden">
      <AnimatePresence>
        {particles.map((particle) => (
          <motion.div
            key={particle.id}
            className="absolute rounded-full"
            style={{
              left: `${particle.x}%`,
              top: `${particle.y}%`,
              width: particle.size,
              height: particle.size,
              background: type === 'sparkle' 
                ? `radial-gradient(circle, ${particle.color} 0%, transparent 70%)`
                : particle.color,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={getAnimation(particle)}
            transition={{
              duration: particle.duration,
              delay: particle.delay,
              ease: "easeOut",
            }}
            exit={{ opacity: 0, scale: 0 }}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}

interface SuccessEffectProps {
  show: boolean;
  onComplete?: () => void;
}

export function SuccessEffect({ show, onComplete }: SuccessEffectProps) {
  useEffect(() => {
    if (show && onComplete) {
      const timer = setTimeout(onComplete, 1500);
      return () => clearTimeout(timer);
    }
  }, [show, onComplete]);

  if (!show) return null;

  return (
    <>
      <ParticleEffects trigger={show} type="celebration" count={20} originY={40} />
      <motion.div
        className="fixed inset-0 pointer-events-none z-40 flex items-center justify-center"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="text-8xl"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: [0, 1.3, 1], rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 15 }}
        >
          ⭐
        </motion.div>
      </motion.div>
    </>
  );
}

interface WrongAnswerEffectProps {
  show: boolean;
}

export function WrongAnswerEffect({ show }: WrongAnswerEffectProps) {
  if (!show) return null;

  return (
    <motion.div
      className="fixed inset-0 pointer-events-none z-40"
      initial={{ backgroundColor: 'rgba(239, 68, 68, 0)' }}
      animate={{ 
        backgroundColor: ['rgba(239, 68, 68, 0)', 'rgba(239, 68, 68, 0.1)', 'rgba(239, 68, 68, 0)'] 
      }}
      transition={{ duration: 0.5 }}
    />
  );
}
