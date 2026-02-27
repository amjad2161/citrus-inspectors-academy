import React from 'react';
import { ProduceAvatar } from '@/components/ProduceAvatar';

interface ProduceImageProps {
  id: string;
  emoji?: string;
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  interactive?: boolean;
  glowHue?: number;
  animate?: boolean;
}

/**
 * ProduceImage now wraps ProduceAvatar for seamless avatar-style rendering.
 * All produce items appear as circular avatars embedded into the background.
 */
export function ProduceImage({
  id,
  emoji,
  className = '',
  size = 'md',
  interactive = false,
  glowHue,
  animate = false,
}: ProduceImageProps) {
  return (
    <ProduceAvatar
      id={id}
      emoji={emoji}
      className={className}
      size={size}
      interactive={interactive}
      glowHue={glowHue}
      animate={animate}
    />
  );
}
