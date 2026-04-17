import React from 'react';
import { motion } from 'framer-motion';

export type Zone = 'citrus' | 'tropical' | 'vegetables' | 'greens';

interface ZoneParticlesProps {
  zone: Zone;
  active: boolean;
}

// Citrus: bright juice drops + orange slice wedges spiraling out
function CitrusParticles() {
  const drops = React.useMemo(() =>
    Array.from({ length: 22 }, (_, i) => ({
      id: i,
      x: 50 + (Math.random() - 0.5) * 80,
      y: 50 + (Math.random() - 0.5) * 60,
      size: 6 + Math.random() * 14,
      delay: Math.random() * 0.8,
      angle: Math.random() * 360,
      color: ['#FF8C00', '#FFA500', '#FFD700', '#FFEAA7', '#FF6B00'][i % 5],
    })),
  []);

  return (
    <>
      {drops.map(d => (
        <motion.div
          key={d.id}
          className="absolute rounded-full"
          style={{
            left: `${d.x}%`, top: `${d.y}%`,
            width: d.size, height: d.size,
            background: `radial-gradient(circle at 30% 30%, ${d.color} 0%, ${d.color}80 60%, transparent 100%)`,
            boxShadow: `0 0 ${d.size}px ${d.color}60`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 1.5, 0.8, 0],
            opacity: [0, 0.9, 0.7, 0],
            x: [0, Math.cos(d.angle) * 120],
            y: [0, Math.sin(d.angle) * 100 - 40],
            rotate: [0, d.angle * 2],
          }}
          transition={{ duration: 1.8, delay: d.delay, ease: 'easeOut' }}
        />
      ))}
      {/* Orange slice wedges */}
      {Array.from({ length: 6 }, (_, i) => (
        <motion.div
          key={`wedge-${i}`}
          className="absolute"
          style={{
            left: '50%', top: '50%',
            width: 0, height: 0,
            borderLeft: '12px solid transparent',
            borderRight: '12px solid transparent',
            borderBottom: `30px solid hsl(28 100% ${55 + i * 5}% / 0.5)`,
            transformOrigin: 'center bottom',
          }}
          initial={{ scale: 0, opacity: 0, rotate: i * 60 }}
          animate={{
            scale: [0, 1.2, 0],
            opacity: [0, 0.8, 0],
            rotate: [i * 60, i * 60 + 30],
            y: [0, -80 - i * 20],
          }}
          transition={{ duration: 1.5, delay: 0.3 + i * 0.08, ease: 'easeOut' }}
        />
      ))}
    </>
  );
}

// Tropical: palm leaf sway + exotic flower blooms + warm rain
function TropicalParticles() {
  const flowers = React.useMemo(() =>
    Array.from({ length: 14 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 16 + Math.random() * 24,
      delay: Math.random() * 1.2,
      petalCount: 5 + (i % 3),
      color: ['#FF69B4', '#FF1493', '#DA70D6', '#FFB6C1', '#FF6347', '#FFDAB9'][i % 6],
      rotation: Math.random() * 360,
    })),
  []);

  return (
    <>
      {/* Warm tropical rain */}
      {Array.from({ length: 20 }, (_, i) => (
        <motion.div
          key={`rain-${i}`}
          className="absolute"
          style={{
            left: `${5 + Math.random() * 90}%`,
            top: '-5%',
            width: 2,
            height: 18 + Math.random() * 12,
            background: 'linear-gradient(180deg, transparent 0%, hsl(45 100% 70% / 0.4) 100%)',
            borderRadius: 2,
          }}
          initial={{ opacity: 0, y: 0 }}
          animate={{
            opacity: [0, 0.6, 0],
            y: [0, window.innerHeight * 1.2],
          }}
          transition={{ duration: 0.8 + Math.random() * 0.4, delay: Math.random() * 2, ease: 'easeIn' }}
        />
      ))}
      {/* Exotic flower blooms */}
      {flowers.map(f => (
        <motion.div
          key={f.id}
          className="absolute"
          style={{
            left: `${f.x}%`, top: `${f.y}%`,
            width: f.size, height: f.size,
          }}
          initial={{ scale: 0, opacity: 0, rotate: f.rotation }}
          animate={{
            scale: [0, 1.3, 1, 0.5, 0],
            opacity: [0, 0.8, 0.6, 0.3, 0],
            rotate: [f.rotation, f.rotation + 90],
          }}
          transition={{ duration: 2.2, delay: f.delay, ease: 'easeOut' }}
        >
          {Array.from({ length: f.petalCount }, (_, p) => (
            <div
              key={p}
              className="absolute"
              style={{
                width: f.size * 0.4,
                height: f.size * 0.7,
                background: f.color,
                borderRadius: '50% 50% 50% 0',
                opacity: 0.7,
                left: '50%', top: '50%',
                transform: `translate(-50%, -100%) rotate(${(p / f.petalCount) * 360}deg)`,
                transformOrigin: 'bottom center',
                filter: 'blur(0.5px)',
              }}
            />
          ))}
          <div
            className="absolute rounded-full"
            style={{
              width: f.size * 0.25, height: f.size * 0.25,
              background: '#FFD700',
              left: '50%', top: '50%',
              transform: 'translate(-50%, -50%)',
            }}
          />
        </motion.div>
      ))}
    </>
  );
}

// Vegetables: earthy clumps rising + root tendrils growing + soil particles
function VegetablesParticles() {
  const clumps = React.useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      size: 8 + Math.random() * 16,
      delay: Math.random() * 1,
      color: ['#8B4513', '#A0522D', '#D2691E', '#CD853F', '#DEB887', '#6B3A2A'][i % 6],
    })),
  []);

  return (
    <>
      {/* Soil particles rising from bottom */}
      {clumps.map(c => (
        <motion.div
          key={c.id}
          className="absolute"
          style={{
            left: `${c.x}%`, bottom: '0%',
            width: c.size, height: c.size * 0.7,
            background: c.color,
            borderRadius: '40% 60% 50% 40%',
            filter: 'blur(0.5px)',
          }}
          initial={{ y: 0, opacity: 0, scale: 0 }}
          animate={{
            y: [0, -200 - Math.random() * 300],
            opacity: [0, 0.7, 0.4, 0],
            scale: [0, 1, 0.6],
            rotate: [0, Math.random() * 180 - 90],
            x: [0, (Math.random() - 0.5) * 80],
          }}
          transition={{ duration: 2, delay: c.delay, ease: 'easeOut' }}
        />
      ))}
      {/* Root tendrils growing from center */}
      {Array.from({ length: 8 }, (_, i) => {
        const angle = (i / 8) * 360;
        return (
          <motion.div
            key={`root-${i}`}
            className="absolute"
            style={{
              left: '50%', top: '55%',
              width: 3,
              height: 80 + Math.random() * 60,
              background: `linear-gradient(180deg, hsl(25 60% 35% / 0.6) 0%, hsl(25 50% 25% / 0) 100%)`,
              transformOrigin: 'top center',
              transform: `rotate(${angle}deg)`,
              borderRadius: 4,
            }}
            initial={{ scaleY: 0, opacity: 0 }}
            animate={{
              scaleY: [0, 1, 0.8],
              opacity: [0, 0.6, 0],
            }}
            transition={{ duration: 1.8, delay: 0.2 + i * 0.1, ease: 'easeOut' }}
          />
        );
      })}
    </>
  );
}

// Greens: leaf flutter + wind swirl + dew sparkle
function GreensParticles() {
  const leaves = React.useMemo(() =>
    Array.from({ length: 16 }, (_, i) => ({
      id: i,
      startX: Math.random() * 120 - 10,
      size: 14 + Math.random() * 20,
      delay: Math.random() * 1.5,
      color: ['#228B22', '#32CD32', '#00AA00', '#7CFC00', '#006400', '#3CB371', '#2E8B57'][i % 7],
      swayDir: Math.random() > 0.5 ? 1 : -1,
    })),
  []);

  return (
    <>
      {/* Fluttering leaves */}
      {leaves.map(l => (
        <motion.div
          key={l.id}
          className="absolute"
          style={{
            left: `${l.startX}%`, top: '-5%',
            width: l.size, height: l.size * 0.6,
            background: l.color,
            borderRadius: '50% 0 50% 0',
            opacity: 0.7,
            filter: 'blur(0.3px)',
          }}
          initial={{ y: 0, opacity: 0, rotate: 0 }}
          animate={{
            y: [0, window.innerHeight * 1.1],
            opacity: [0, 0.7, 0.5, 0],
            rotate: [0, l.swayDir * 180, l.swayDir * 360],
            x: [0, l.swayDir * 60, l.swayDir * -40, l.swayDir * 80],
          }}
          transition={{ duration: 2.5 + Math.random(), delay: l.delay, ease: 'easeInOut' }}
        />
      ))}
      {/* Dew sparkles */}
      {Array.from({ length: 12 }, (_, i) => (
        <motion.div
          key={`dew-${i}`}
          className="absolute rounded-full"
          style={{
            left: `${10 + Math.random() * 80}%`,
            top: `${10 + Math.random() * 80}%`,
            width: 3 + Math.random() * 4,
            height: 3 + Math.random() * 4,
            background: 'white',
            boxShadow: '0 0 8px rgba(255,255,255,0.8), 0 0 16px rgba(100,255,100,0.4)',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{
            scale: [0, 1.5, 0],
            opacity: [0, 1, 0],
          }}
          transition={{ duration: 1.2, delay: 0.5 + i * 0.15, ease: 'easeOut' }}
        />
      ))}
      {/* Wind swirl lines */}
      {Array.from({ length: 5 }, (_, i) => (
        <motion.div
          key={`wind-${i}`}
          className="absolute"
          style={{
            left: '-10%',
            top: `${20 + i * 15}%`,
            width: 120 + Math.random() * 80,
            height: 2,
            background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',
            borderRadius: 4,
          }}
          initial={{ x: 0, opacity: 0 }}
          animate={{
            x: [0, window.innerWidth * 1.3],
            opacity: [0, 0.5, 0],
          }}
          transition={{ duration: 1.5, delay: 0.3 + i * 0.2, ease: 'easeIn' }}
        />
      ))}
    </>
  );
}

const zoneComponentMap: Record<Zone, React.FC> = {
  citrus: CitrusParticles,
  tropical: TropicalParticles,
  vegetables: VegetablesParticles,
  greens: GreensParticles,
};

export default function ZoneEntryEffects({ zone, active }: ZoneParticlesProps) {
  if (!active) return null;
  const Particles = zoneComponentMap[zone];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-20">
      <Particles />
    </div>
  );
}
