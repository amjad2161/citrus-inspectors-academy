import React, { useEffect, useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const CONFETTI_COLORS = [
  '#FF8C00', '#FFE135', '#32CD32', '#FF6B6B',
  '#FF7F50', '#ADFF2F', '#9B59B6', '#3498DB',
  '#E74C3C', '#F39C12', '#1ABC9C', '#E91E63',
];

const FIREWORK_COLORS = [
  '#FFD700', '#FF6347', '#00BFFF', '#FF69B4',
  '#7CFC00', '#FFA500', '#DA70D6', '#00FA9A',
];

interface Particle {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rotation: number;
  shape: 'circle' | 'rect' | 'star' | 'ribbon';
  vx: number;
  vy: number;
  delay: number;
}

interface Firework {
  id: number;
  x: number;
  y: number;
  color: string;
  sparks: { angle: number; distance: number; size: number; color: string }[];
}

interface ConfettiProps {
  isActive: boolean;
  pieceCount?: number;
  showFireworks?: boolean;
  duration?: number;
}

export function Confetti({ isActive, pieceCount = 80, showFireworks = false, duration = 5000 }: ConfettiProps) {
  const [pieces, setPieces] = useState<Particle[]>([]);
  const [fireworks, setFireworks] = useState<Firework[]>([]);

  // Generate confetti
  useEffect(() => {
    if (!isActive) { setPieces([]); setFireworks([]); return; }

    const newPieces: Particle[] = Array.from({ length: pieceCount }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: -10 - Math.random() * 20,
      color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)],
      size: 6 + Math.random() * 14,
      rotation: Math.random() * 360,
      shape: (['circle', 'rect', 'star', 'ribbon'] as const)[Math.floor(Math.random() * 4)],
      vx: (Math.random() - 0.5) * 4,
      vy: 2 + Math.random() * 4,
      delay: Math.random() * 1.5,
    }));
    setPieces(newPieces);

    const timer = setTimeout(() => setPieces([]), duration);
    return () => clearTimeout(timer);
  }, [isActive, pieceCount, duration]);

  // Generate fireworks
  useEffect(() => {
    if (!isActive || !showFireworks) return;

    const launchFirework = () => {
      const id = Date.now() + Math.random();
      const sparkCount = 12 + Math.floor(Math.random() * 8);
      const baseColor = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      
      const fw: Firework = {
        id,
        x: 15 + Math.random() * 70,
        y: 15 + Math.random() * 40,
        color: baseColor,
        sparks: Array.from({ length: sparkCount }, (_, i) => ({
          angle: (i / sparkCount) * 360 + (Math.random() - 0.5) * 20,
          distance: 40 + Math.random() * 60,
          size: 3 + Math.random() * 5,
          color: Math.random() > 0.3 ? baseColor : FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)],
        })),
      };

      setFireworks(prev => [...prev, fw]);
      setTimeout(() => setFireworks(prev => prev.filter(f => f.id !== id)), 1500);
    };

    // Launch a series of fireworks
    const timers = [
      setTimeout(launchFirework, 200),
      setTimeout(launchFirework, 700),
      setTimeout(launchFirework, 1200),
      setTimeout(launchFirework, 1900),
      setTimeout(launchFirework, 2500),
      setTimeout(launchFirework, 3200),
    ];

    return () => timers.forEach(clearTimeout);
  }, [isActive, showFireworks]);

  if (!isActive && pieces.length === 0 && fireworks.length === 0) return null;

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {/* Confetti particles */}
      {pieces.map((p) => (
        <motion.div
          key={p.id}
          className="absolute"
          style={{ left: `${p.x}%`, top: `${p.y}%` }}
          initial={{ opacity: 1, y: 0, x: 0, rotate: 0, scale: 1 }}
          animate={{
            y: [0, window.innerHeight * 1.2],
            x: [0, p.vx * 80, p.vx * 120],
            rotate: [0, p.rotation + 720],
            opacity: [0, 1, 1, 0.8, 0],
            scale: [0, 1, 1, 0.8, 0.3],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            delay: p.delay,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        >
          {p.shape === 'circle' && (
            <div style={{ width: p.size, height: p.size, background: p.color, borderRadius: '50%' }} />
          )}
          {p.shape === 'rect' && (
            <div style={{ width: p.size, height: p.size * 0.6, background: p.color, borderRadius: 2 }} />
          )}
          {p.shape === 'star' && (
            <div style={{ color: p.color, fontSize: p.size, lineHeight: 1 }}>✦</div>
          )}
          {p.shape === 'ribbon' && (
            <div style={{
              width: p.size * 0.35,
              height: p.size * 1.8,
              background: `linear-gradient(180deg, ${p.color}, ${p.color}88)`,
              borderRadius: 2,
            }} />
          )}
        </motion.div>
      ))}

      {/* Fireworks */}
      <AnimatePresence>
        {fireworks.map((fw) => (
          <div key={fw.id} className="absolute" style={{ left: `${fw.x}%`, top: `${fw.y}%` }}>
            {/* Central flash */}
            <motion.div
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ background: fw.color }}
              initial={{ width: 4, height: 4, opacity: 1 }}
              animate={{ width: 30, height: 30, opacity: 0 }}
              transition={{ duration: 0.4 }}
            />
            {/* Sparks */}
            {fw.sparks.map((spark, si) => {
              const rad = (spark.angle * Math.PI) / 180;
              const tx = Math.cos(rad) * spark.distance;
              const ty = Math.sin(rad) * spark.distance;
              return (
                <motion.div
                  key={si}
                  className="absolute rounded-full -translate-x-1/2 -translate-y-1/2"
                  style={{
                    width: spark.size,
                    height: spark.size,
                    background: spark.color,
                    boxShadow: `0 0 ${spark.size * 2}px ${spark.color}`,
                  }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{
                    x: tx,
                    y: [ty * 0.2, ty, ty + 30],
                    opacity: [1, 1, 0],
                    scale: [1, 0.8, 0],
                  }}
                  transition={{ duration: 0.8 + Math.random() * 0.4, ease: 'easeOut' }}
                />
              );
            })}
            {/* Glitter trail */}
            {fw.sparks.filter((_, i) => i % 3 === 0).map((spark, gi) => {
              const rad = (spark.angle * Math.PI) / 180;
              return (
                <motion.div
                  key={`g-${gi}`}
                  className="absolute rounded-full -translate-x-1/2 -translate-y-1/2"
                  style={{
                    width: 2,
                    height: 2,
                    background: '#FFD700',
                    boxShadow: '0 0 4px #FFD700',
                  }}
                  initial={{ x: 0, y: 0, opacity: 0 }}
                  animate={{
                    x: Math.cos(rad) * spark.distance * 0.6,
                    y: Math.sin(rad) * spark.distance * 0.6 + 15,
                    opacity: [0, 1, 0],
                    scale: [0, 1.5, 0],
                  }}
                  transition={{ duration: 0.6, delay: 0.3, ease: 'easeOut' }}
                />
              );
            })}
          </div>
        ))}
      </AnimatePresence>
    </div>
  );
}
