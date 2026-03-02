import React from 'react';

interface OrangeCharacterProps {
  className?: string;
  size?: number;
  mood?: 'idle' | 'happy' | 'excited' | 'sad';
}

/**
 * SVG-based Orange character — Pixar-like 3D cartoon style.
 * Integrated React component; scales responsively via `size` prop.
 */
const OrangeCharacter: React.FC<OrangeCharacterProps> = ({
  className = '',
  size = 80,
  mood = 'idle',
}) => {
  const eyeY = mood === 'happy' || mood === 'excited' ? 38 : 36;
  const mouthD =
    mood === 'sad'
      ? 'M 32 52 Q 40 48 48 52'
      : mood === 'excited'
      ? 'M 30 50 Q 40 60 50 50'
      : 'M 32 50 Q 40 57 48 50';

  return (
    <svg
      viewBox="0 0 80 90"
      width={size}
      height={(size * 90) / 80}
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
      focusable="false"
    >
      {/* Drop shadow */}
      <ellipse cx="40" cy="86" rx="22" ry="4" fill="rgba(0,0,0,0.18)" />

      {/* Leaf on top */}
      <path d="M 40 8 C 36 2 44 0 40 8" fill="#4CAF50" />
      <path d="M 40 8 C 44 2 48 4 40 8" fill="#66BB6A" />

      {/* Main body — radial gradient for 3D sphere look */}
      <defs>
        <radialGradient id="orangeGrad" cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFD54F" />
          <stop offset="40%" stopColor="#FF8C00" />
          <stop offset="100%" stopColor="#E65100" />
        </radialGradient>
        <radialGradient id="orangeHighlight" cx="30%" cy="25%" r="35%">
          <stop offset="0%" stopColor="rgba(255,255,255,0.55)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0)" />
        </radialGradient>
      </defs>
      <circle cx="40" cy="46" r="32" fill="url(#orangeGrad)" />
      {/* Surface texture lines */}
      <path d="M 40 14 Q 38 46 40 78" stroke="#E65100" strokeWidth="0.6" strokeOpacity="0.25" fill="none" />
      <path d="M 40 14 Q 28 46 30 78" stroke="#E65100" strokeWidth="0.6" strokeOpacity="0.2" fill="none" />
      <path d="M 40 14 Q 52 46 50 78" stroke="#E65100" strokeWidth="0.6" strokeOpacity="0.2" fill="none" />
      {/* Highlight */}
      <ellipse cx="30" cy="30" rx="12" ry="8" fill="url(#orangeHighlight)" />

      {/* Eyes */}
      <circle cx="33" cy={eyeY} r="4.5" fill="white" />
      <circle cx="47" cy={eyeY} r="4.5" fill="white" />
      <circle cx="34" cy={eyeY + 1} r="2.5" fill="#1A237E" />
      <circle cx="48" cy={eyeY + 1} r="2.5" fill="#1A237E" />
      <circle cx="35" cy={eyeY - 0.5} r="1" fill="white" />
      <circle cx="49" cy={eyeY - 0.5} r="1" fill="white" />

      {/* Eyebrows */}
      <path
        d={mood === 'sad' ? 'M 29 30 Q 33 33 37 31' : 'M 29 32 Q 33 29 37 31'}
        stroke="#5D4037"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />
      <path
        d={mood === 'sad' ? 'M 43 31 Q 47 33 51 30' : 'M 43 31 Q 47 29 51 32'}
        stroke="#5D4037"
        strokeWidth="2"
        strokeLinecap="round"
        fill="none"
      />

      {/* Mouth */}
      <path d={mouthD} stroke="#5D4037" strokeWidth="2.5" strokeLinecap="round" fill="none" />

      {/* Cheek blush */}
      <ellipse cx="26" cy="48" rx="5" ry="3" fill="#FF5722" fillOpacity="0.25" />
      <ellipse cx="54" cy="48" rx="5" ry="3" fill="#FF5722" fillOpacity="0.25" />

      {/* Tiny arms */}
      <path d="M 10 52 Q 14 46 20 50" stroke="#FF8C00" strokeWidth="4" strokeLinecap="round" fill="none" />
      <path d="M 70 52 Q 66 46 60 50" stroke="#FF8C00" strokeWidth="4" strokeLinecap="round" fill="none" />
    </svg>
  );
};

export default OrangeCharacter;
