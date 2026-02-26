import React from 'react';

/**
 * GPU-composited CSS-only aurora adapted for orchard theme.
 * Warm golden-orange-green waves instead of blue-purple winter.
 */
const OrchardAurora: React.FC = () => {
  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden" aria-hidden="true">
      <style>{`
        @keyframes orchard1 {
          0%   { transform: translate(-10%, -5%) scale(1) rotate(0deg); }
          33%  { transform: translate(10%, 5%) scale(1.1) rotate(2deg); }
          66%  { transform: translate(-5%, -3%) scale(0.95) rotate(-1deg); }
          100% { transform: translate(-10%, -5%) scale(1) rotate(0deg); }
        }
        @keyframes orchard2 {
          0%   { transform: translate(5%, 3%) scale(1.05) rotate(0deg); }
          33%  { transform: translate(-10%, -4%) scale(0.9) rotate(-2deg); }
          66%  { transform: translate(8%, 2%) scale(1.1) rotate(1deg); }
          100% { transform: translate(5%, 3%) scale(1.05) rotate(0deg); }
        }
        @keyframes orchard3 {
          0%   { transform: translate(0%, 0%) scale(1); opacity: 0.4; }
          50%  { transform: translate(-8%, 6%) scale(1.15); opacity: 0.7; }
          100% { transform: translate(0%, 0%) scale(1); opacity: 0.4; }
        }
        @keyframes orchard-particle {
          0%, 100% { transform: translateY(0) translateX(0); opacity: 0.2; }
          50%      { transform: translateY(-15px) translateX(8px); opacity: 0.6; }
        }
        .orchard-wave {
          position: absolute;
          border-radius: 50%;
          will-change: transform;
        }
      `}</style>

      {/* Wave 1 — warm orange */}
      <div
        className="orchard-wave"
        style={{
          top: '-40%', left: '-20%', width: '140%', height: '80%',
          background: 'radial-gradient(ellipse at center, hsl(var(--primary) / 0.08) 0%, hsl(var(--secondary) / 0.04) 40%, transparent 70%)',
          filter: 'blur(60px)',
          animation: 'orchard1 18s ease-in-out infinite',
        }}
      />

      {/* Wave 2 — green accent */}
      <div
        className="orchard-wave"
        style={{
          top: '20%', right: '-25%', width: '130%', height: '65%',
          background: 'radial-gradient(ellipse at center, hsl(var(--accent) / 0.06) 0%, hsl(var(--primary) / 0.03) 50%, transparent 70%)',
          filter: 'blur(80px)',
          animation: 'orchard2 24s ease-in-out infinite',
        }}
      />

      {/* Wave 3 — golden glow */}
      <div
        className="orchard-wave"
        style={{
          bottom: '-20%', left: '10%', width: '80%', height: '50%',
          background: 'radial-gradient(ellipse at center, hsl(var(--gold) / 0.06) 0%, hsl(var(--warm-orange) / 0.03) 50%, transparent 70%)',
          filter: 'blur(70px)',
          animation: 'orchard3 22s ease-in-out infinite',
        }}
      />

      {/* Floating light dots — CSS only */}
      {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
        <div
          key={i}
          style={{
            position: 'absolute',
            width: 3 + (i % 3) * 2,
            height: 3 + (i % 3) * 2,
            borderRadius: '50%',
            left: `${12 + i * 11}%`,
            top: `${15 + (i % 4) * 20}%`,
            background: `hsl(var(--${i % 2 === 0 ? 'gold' : 'primary'}) / 0.2)`,
            filter: 'blur(1px)',
            animation: `orchard-particle ${3.5 + i * 0.6}s ease-in-out ${i * 0.4}s infinite`,
            willChange: 'transform, opacity',
          }}
        />
      ))}
    </div>
  );
};

export default OrchardAurora;
