import React from 'react';

interface LemonCharacterProps {
  className?: string;
  size?: number;
  mood?: 'idle' | 'happy' | 'excited' | 'sad';
}

/**
 * SVG-based Lemon character — Pixar-like 3D cartoon style.
 * Integrated React component; scales responsively via `size` prop.
 */
const LemonCharacter: React.FC<LemonCharacterProps> = ({
  className = '',
  size = 80,
  mood = 'idle',
}) => {
  const eyeY = mood === 'happy' || mood === 'excited' ? 40 : 38;
  const mouthD =
    mood === 'sad'
      ? 'M 32 54 Q 40 50 48 54'
      : mood === 'excited'
      ? 'M 30 52 Q 40 62 50 52'
      : 'M 32 52 Q 40 59 48 52';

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
      <ellipse cx="40" cy="92" rx="20" ry="4" fill="rgba(0,0,0,0.16)" />

      {/* Leaf */}
      <path d="M 40 8 C 35 1 43 0 40 8" fill="#558B2F" />

      {/* Body — oval/lemon shape */}
      <defs>
        <radialGradient id="lemonGrad" cx="35%" cy="28%" r="68%">
          <stop offset="0%" stopColor="#FFF176" />
          <stop offset="45%" stopColor="#FFEE58" />
          <stop offset="100%" stopColor="#F9A825" />
        </radialGradient>
        <radialGradient id="lemonHighlight" cx="30%" cy="22%" r="30%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.6)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      {/* Oval body */}
      <ellipse cx="40" cy="50" rx="28" ry="34" fill="url(#lemonGrad)" />
      {/* Pointy tip bottom */}
      <path d="M 36 82 Q 40 90 44 82" fill="#F9A825" />
      {/* Highlight */}
      <ellipse cx="30" cy="33" rx="10" ry="7" fill="url(#lemonHighlight)" />

      {/* Eyes */}
      <circle cx="34" cy={eyeY} r="4" fill="white" />
      <circle cx="46" cy={eyeY} r="4" fill="white" />
      <circle cx="35" cy={eyeY + 1} r="2.2" fill="#1A237E" />
      <circle cx="47" cy={eyeY + 1} r="2.2" fill="#1A237E" />
      <circle cx="36" cy={eyeY - 0.5} r="0.9" fill="white" />
      <circle cx="48" cy={eyeY - 0.5} r="0.9" fill="white" />

      {/* Eyebrows */}
      <path
        d={mood === 'sad' ? 'M 30 33 Q 34 36 38 34' : 'M 30 35 Q 34 32 38 34'}
        stroke="#795548"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={mood === 'sad' ? 'M 42 34 Q 46 36 50 33' : 'M 42 34 Q 46 32 50 35'}
        stroke="#795548"
        strokeWidth="1.8"
        strokeLinecap="round"
        fill="none"
      />

      {/* Mouth */}
      <path d={mouthD} stroke="#795548" strokeWidth="2.2" strokeLinecap="round" fill="none" />

      {/* Cheek blush */}
      <ellipse cx="27" cy="50" rx="4.5" ry="3" fill="#FFC107" fillOpacity="0.35" />
      <ellipse cx="53" cy="50" rx="4.5" ry="3" fill="#FFC107" fillOpacity="0.35" />

      {/* Arms */}
      <path d="M 13 52 Q 18 46 24 50" stroke="#FFEE58" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      <path d="M 67 52 Q 62 46 56 50" stroke="#FFEE58" strokeWidth="3.5" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export default LemonCharacter;
