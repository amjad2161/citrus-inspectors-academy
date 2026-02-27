import type { CSSProperties } from 'react';

export const seamlessCharacterCutoutStyle: CSSProperties = {
  backgroundColor: 'transparent',
  clipPath: 'ellipse(34% 46% at 50% 50%)',
  WebkitClipPath: 'ellipse(34% 46% at 50% 50%)',
  transform: 'translateZ(0)',
};

export const seamlessFarmerCutoutStyle: CSSProperties = {
  backgroundColor: 'transparent',
  clipPath: 'ellipse(28% 42% at 50% 44%)',
  WebkitClipPath: 'ellipse(28% 42% at 50% 44%)',
  transform: 'translateZ(0)',
};

export const seamlessProduceCutoutStyle: CSSProperties = {
  ...seamlessCharacterCutoutStyle,
  mixBlendMode: 'multiply',
};
