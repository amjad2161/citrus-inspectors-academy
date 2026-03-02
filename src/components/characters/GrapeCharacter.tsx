import React from 'react';

interface GrapeCharacterProps {
  className?: string;
  size?: number;
  mood?: 'idle' | 'happy' | 'excited' | 'sad';
}

/**
 * SVG-based Grape character — Pixar-like 3D cartoon style.
 * A cluster of grapes forming a friendly face.
 * Integrated React component; scales responsively via `size` prop.
 */
const GrapeCharacter: React.FC<GrapeCharacterProps> = ({
  className = '',
  size = 80,
  mood = 'idle',
}) => {
  const eyeY = mood === 'happy' || mood === 'excited' ? 42 : 40;
  const mouthD =
    mood === 'sad'
      ? 'M 32 56 Q 40 52 48 56'
      : mood === 'excited'
      ? 'M 30 54 Q 40 64 50 54'
      : 'M 32 54 Q 40 61 48 54';

  // Grape cluster positions
  const grapes = [
    // top row
    { cx: 40, cy: 18, r: 9 },
    // middle row
    { cx: 30, cy: 28, r: 9 },
    { cx: 50, cy: 28, r: 9 },
    // bottom row
    { cx: 22, cy: 42, r: 9 },
    { cx: 40, cy: 42, r: 9 },
    { cx: 58, cy: 42, r: 9 },
    // tip
    { cx: 40, cy: 56, r: 8 },
  ];

  return (
    <svg
      viewBox="0 0 80 96"
      width={size}
      height={(size * 96) / 80}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Drop shadow */}
      <ellipse cx="40" cy="92" rx="22" ry="4" fill="rgba(0,0,0,0.16)" />

      {/* Stem */}
      <path d="M 40 8 Q 42 12 40 18" stroke="#795548" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      {/* Leaf */}
      <path d="M 40 10 C 44 5 52 8 46 14 Q 40 10 40 10 Z" fill="#558B2F" />

      <defs>
        <radialGradient id="grapeGrad" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#CE93D8" />
          <stop offset="50%" stopColor="#9C27B0" />
          <stop offset="100%" stopColor="#4A148C" />
        </radialGradient>
        <radialGradient id="grapeHighlight" cx="28%" cy="22%" r="32%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.65)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>

      {/* Grape cluster — render back grapes first, then front */}
      {grapes.map((g, i) => (
        <g key={i}>
          <circle cx={g.cx} cy={g.cy} r={g.r} fill="url(#grapeGrad)" />
          <ellipse
            cx={g.cx - g.r * 0.25}
            cy={g.cy - g.r * 0.25}
            rx={g.r * 0.35}
            ry={g.r * 0.25}
            fill="url(#grapeHighlight)"
          />
        </g>
      ))}

      {/* Face overlaid on the center grape (index 4 — cx:40, cy:42) */}
      {/* Eyes */}
      <circle cx="34" cy={eyeY} r="3.8" fill="white" />
      <circle cx="46" cy={eyeY} r="3.8" fill="white" />
      <circle cx="35" cy={eyeY + 1} r="2.1" fill="#1A237E" />
      <circle cx="47" cy={eyeY + 1} r="2.1" fill="#1A237E" />
      <circle cx="36" cy={eyeY - 0.5} r="0.9" fill="white" />
      <circle cx="48" cy={eyeY - 0.5} r="0.9" fill="white" />

      {/* Eyebrows */}
      <path
        d={mood === 'sad' ? 'M 30 35 Q 34 38 38 36' : 'M 30 37 Q 34 34 38 36'}
        stroke="#4A148C"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={mood === 'sad' ? 'M 42 36 Q 46 38 50 35' : 'M 42 36 Q 46 34 50 37'}
        stroke="#4A148C"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Mouth */}
      <path d={mouthD} stroke="#4A148C" strokeWidth="2" strokeLinecap="round" fill="none" />

      {/* Cheek blush */}
      <ellipse cx="26" cy="48" rx="4" ry="2.8" fill="#CE93D8" fillOpacity="0.5" />
      <ellipse cx="54" cy="48" rx="4" ry="2.8" fill="#CE93D8" fillOpacity="0.5" />
    </svg>
  );
};

export default GrapeCharacter;
