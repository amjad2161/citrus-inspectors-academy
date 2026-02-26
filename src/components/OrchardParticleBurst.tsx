import React, { useState, useCallback, useRef } from 'react';

/**
 * High-performance particle burst using CSS animations (no per-frame JS).
 * Fires radial particles + expanding ring + central flash on trigger.
 * Adapted from winter project with citrus/orchard colors.
 */

const COLORS = [
  'hsl(var(--primary))',
  'hsl(var(--accent))',
  'hsl(var(--gold))',
  'hsl(var(--secondary))',
  'hsl(var(--success))',
  'hsl(var(--grapefruit))',
];

const SHAPES = ['🍊', '🍋', '✨', '⭐', '💫', '🌿', '✦'];

interface Burst {
  id: number;
  x: number;
  y: number;
  particles: { angle: number; dist: number; size: number; color: string; shape: string; delay: number; rot: number }[];
}

interface OrchardParticleBurstProps {
  children: (trigger: (x: number, y: number) => void) => React.ReactNode;
}

const OrchardParticleBurst: React.FC<OrchardParticleBurstProps> = ({ children }) => {
  const [bursts, setBursts] = useState<Burst[]>([]);
  const idRef = useRef(0);

  const trigger = useCallback((x: number, y: number) => {
    const id = ++idRef.current;
    const count = 22;
    const particles = Array.from({ length: count }, (_, i) => ({
      angle: (i / count) * 360 + (Math.random() - 0.5) * 25,
      dist: 45 + Math.random() * 90,
      size: 8 + Math.random() * 14,
      color: COLORS[Math.floor(Math.random() * COLORS.length)],
      shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
      delay: Math.random() * 0.08,
      rot: Math.random() * 540 - 270,
    }));
    setBursts(prev => [...prev, { id, x, y, particles }]);
    setTimeout(() => setBursts(prev => prev.filter(b => b.id !== id)), 1100);
  }, []);

  return (
    <>
      {children(trigger)}

      <style>{`
        @keyframes opb-fly {
          0%   { transform: translate(0, 0) scale(0) rotate(0deg); opacity: 1; }
          20%  { opacity: 1; transform: translate(var(--opb-tx), var(--opb-ty)) scale(1.4) rotate(calc(var(--opb-rot) * 0.3)); }
          100% { transform: translate(var(--opb-tx), var(--opb-ty)) scale(0.3) rotate(var(--opb-rot)); opacity: 0; }
        }
        @keyframes opb-flash {
          0%   { transform: translate(-50%, -50%) scale(0); opacity: 0.9; }
          50%  { transform: translate(-50%, -50%) scale(2.5); opacity: 0.3; }
          100% { transform: translate(-50%, -50%) scale(3.5); opacity: 0; }
        }
        @keyframes opb-ring {
          0%   { transform: translate(-50%, -50%) scale(0); opacity: 0.6; border-width: 3px; }
          100% { transform: translate(-50%, -50%) scale(4); opacity: 0; border-width: 1px; }
        }
      `}</style>

      {bursts.map(burst => (
        <div
          key={burst.id}
          className="fixed pointer-events-none z-[200]"
          style={{ left: burst.x, top: burst.y }}
        >
          {burst.particles.map((p, i) => {
            const rad = (p.angle * Math.PI) / 180;
            return (
              <span
                key={i}
                className="absolute select-none"
                style={{
                  fontSize: p.size,
                  color: p.color,
                  textShadow: `0 0 8px ${p.color}`,
                  '--opb-tx': `${Math.cos(rad) * p.dist}px`,
                  '--opb-ty': `${Math.sin(rad) * p.dist}px`,
                  '--opb-rot': `${p.rot}deg`,
                  animation: `opb-fly 0.75s cubic-bezier(0.22, 0.61, 0.36, 1) ${p.delay}s forwards`,
                  willChange: 'transform, opacity',
                } as React.CSSProperties}
              >
                {p.shape}
              </span>
            );
          })}

          {/* Central flash */}
          <div
            className="absolute w-10 h-10 rounded-full"
            style={{
              background: 'radial-gradient(circle, hsl(var(--gold) / 0.6) 0%, transparent 70%)',
              animation: 'opb-flash 0.5s ease-out forwards',
            }}
          />

          {/* Expanding ring */}
          <div
            className="absolute w-10 h-10 rounded-full border-primary/50"
            style={{
              borderStyle: 'solid',
              animation: 'opb-ring 0.6s ease-out forwards',
            }}
          />
        </div>
      ))}
    </>
  );
};

export default OrchardParticleBurst;
