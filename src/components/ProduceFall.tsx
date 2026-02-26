import React, { useMemo } from 'react';

/**
 * High-performance produce-fall using pure CSS animations (GPU-composited).
 * Like Snowfall but with fruits, vegetables, leaves, and sparkles.
 */

const CHARS = ['🍊', '🍋', '🥕', '🥦', '🍌', '🍉', '🥬', '🍅', '🍈', '🌿', '🍃', '✦', '·'];

interface Flake {
  id: number;
  char: string;
  left: string;
  size: number;
  opacity: number;
  fallDuration: string;
  swayDuration: string;
  delay: string;
  blur: string;
  startY: string;
}

const ProduceFall: React.FC = () => {
  const flakes = useMemo<Flake[]>(() => {
    return Array.from({ length: 20 }, (_, i) => {
      const layer = i < 6 ? 0 : i < 14 ? 1 : 2;
      return {
        id: i,
        char: CHARS[Math.floor(Math.random() * CHARS.length)],
        left: `${(Math.random() * 100).toFixed(1)}%`,
        size: layer === 0 ? 8 + Math.random() * 5 : layer === 1 ? 12 + Math.random() * 6 : 16 + Math.random() * 8,
        opacity: layer === 0 ? 0.08 + Math.random() * 0.06 : layer === 1 ? 0.12 + Math.random() * 0.08 : 0.18 + Math.random() * 0.1,
        fallDuration: `${layer === 0 ? 25 + Math.random() * 12 : layer === 1 ? 16 + Math.random() * 8 : 10 + Math.random() * 6}s`,
        swayDuration: `${3 + Math.random() * 4}s`,
        delay: `${-(Math.random() * 20).toFixed(1)}s`,
        blur: layer === 0 ? 'blur(2px)' : layer === 1 ? 'blur(0.5px)' : 'none',
        startY: `${-(5 + Math.random() * 10)}%`,
      };
    });
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-10 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes pf-fall {
          0% { transform: translateY(var(--pf-start)); }
          100% { transform: translateY(115vh); }
        }
        @keyframes pf-sway {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          25% { transform: translateX(25px) rotate(15deg); }
          50% { transform: translateX(-10px) rotate(-10deg); }
          75% { transform: translateX(30px) rotate(20deg); }
        }
        .pf-flake {
          position: absolute;
          will-change: transform;
        }
        .pf-fall {
          animation: pf-fall var(--pf-dur) linear var(--pf-delay) infinite;
        }
        .pf-sway {
          animation: pf-sway var(--pf-sway) ease-in-out var(--pf-delay) infinite;
          display: inline-block;
        }
      `}</style>
      {flakes.map((f) => (
        <div
          key={f.id}
          className="pf-flake pf-fall"
          style={{
            left: f.left,
            '--pf-start': f.startY,
            '--pf-dur': f.fallDuration,
            '--pf-delay': f.delay,
            '--pf-sway': f.swayDuration,
            opacity: f.opacity,
            filter: f.blur,
          } as React.CSSProperties}
        >
          <span
            className="pf-sway"
            style={{ fontSize: `${f.size}px` }}
          >
            {f.char}
          </span>
        </div>
      ))}
    </div>
  );
};

export default ProduceFall;
