import React from 'react';

interface WatermelonCharacterProps {
  className?: string;
  size?: number;
  mood?: 'idle' | 'happy' | 'excited' | 'sad';
}

/**
 * SVG-based Watermelon character — Pixar-like 3D cartoon style.
 * Integrated React component; scales responsively via `size` prop.
 */
const WatermelonCharacter: React.FC<WatermelonCharacterProps> = ({
  className = '',
  size = 80,
  mood = 'idle',
}) => {
  const eyeY = mood === 'happy' || mood === 'excited' ? 40 : 38;
  const mouthD =
    mood === 'sad'
      ? 'M 30 54 Q 40 50 50 54'
      : mood === 'excited'
      ? 'M 28 52 Q 40 64 52 52'
      : 'M 30 52 Q 40 60 50 52';

  return (
    <svg
      viewBox="0 0 90 90"
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Drop shadow */}
      <ellipse cx="45" cy="86" rx="26" ry="4" fill="rgba(0,0,0,0.17)" />

      {/* Leaf on top */}
      <path d="M 45 8 C 40 2 48 0 45 8" fill="#388E3C" />
      <path d="M 45 8 C 50 1 54 5 45 8" fill="#4CAF50" />

      <defs>
        <radialGradient id="wmGreen" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#A5D6A7" />
          <stop offset="50%" stopColor="#388E3C" />
          <stop offset="100%" stopColor="#1B5E20" />
        </radialGradient>
        <radialGradient id="wmRed" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FF8A80" />
          <stop offset="50%" stopColor="#F44336" />
          <stop offset="100%" stopColor="#B71C1C" />
        </radialGradient>
        <radialGradient id="wmHighlight" cx="28%" cy="22%" r="30%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
        <clipPath id="wmCircle">
          <circle cx="45" cy="48" r="32" />
        </clipPath>
      </defs>

      {/* Outer green rind */}
      <circle cx="45" cy="48" r="32" fill="url(#wmGreen)" />
      {/* White rind ring */}
      <circle cx="45" cy="48" r="27" fill="white" />
      {/* Red flesh */}
      <circle cx="45" cy="48" r="24" fill="url(#wmRed)" />

      {/* Green stripes on outer rind */}
      <path d="M 45 16 Q 43 32 45 80" stroke="#1B5E20" strokeWidth="2.5" strokeOpacity="0.4" fill="none" clipPath="url(#wmCircle)" />
      <path d="M 45 16 Q 32 32 28 78" stroke="#1B5E20" strokeWidth="2" strokeOpacity="0.3" fill="none" clipPath="url(#wmCircle)" />
      <path d="M 45 16 Q 58 32 62 78" stroke="#1B5E20" strokeWidth="2" strokeOpacity="0.3" fill="none" clipPath="url(#wmCircle)" />

      {/* Seeds */}
      <ellipse cx="38" cy="55" rx="2.5" ry="4" fill="#263238" transform="rotate(-15 38 55)" />
      <ellipse cx="45" cy="58" rx="2.5" ry="4" fill="#263238" />
      <ellipse cx="52" cy="55" rx="2.5" ry="4" fill="#263238" transform="rotate(15 52 55)" />

      {/* Highlight */}
      <ellipse cx="33" cy="33" rx="12" ry="8" fill="url(#wmHighlight)" />

      {/* Eyes */}
      <circle cx="37" cy={eyeY} r="4.5" fill="white" />
      <circle cx="53" cy={eyeY} r="4.5" fill="white" />
      <circle cx="38" cy={eyeY + 1} r="2.5" fill="#1A237E" />
      <circle cx="54" cy={eyeY + 1} r="2.5" fill="#1A237E" />
      <circle cx="39" cy={eyeY - 0.5} r="1" fill="white" />
      <circle cx="55" cy={eyeY - 0.5} r="1" fill="white" />

      {/* Eyebrows */}
      <path
        d={mood === 'sad' ? 'M 33 33 Q 37 36 41 34' : 'M 33 35 Q 37 32 41 34'}
        stroke="#1B5E20"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={mood === 'sad' ? 'M 49 34 Q 53 36 57 33' : 'M 49 34 Q 53 32 57 35'}
        stroke="#1B5E20"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Mouth */}
      <path d={mouthD} stroke="#4E342E" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* Cheeks */}
      <ellipse cx="28" cy="50" rx="5" ry="3.5" fill="#EF5350" fillOpacity="0.3" />
      <ellipse cx="62" cy="50" rx="5" ry="3.5" fill="#EF5350" fillOpacity="0.3" />

      {/* Arms */}
      <path d="M 14 55 Q 20 48 27 52" stroke="#388E3C" strokeWidth="4.5" strokeLinecap="round" fill="none" />
      <path d="M 76 55 Q 70 48 63 52" stroke="#388E3C" strokeWidth="4.5" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export default WatermelonCharacter;
