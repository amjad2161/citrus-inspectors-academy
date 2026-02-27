import React from 'react';
import { getProduceImage } from '@/data/produceImages';
import { seamlessProduceCutoutStyle } from '@/lib/imageCutouts';

interface ProduceImageProps {
  id: string;
  emoji?: string; // fallback
  className?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';
}

const sizeMap = {
  xs: 'w-6 h-6',
  sm: 'w-8 h-8',
  md: 'w-12 h-12',
  lg: 'w-16 h-16',
  xl: 'w-24 h-24',
  '2xl': 'w-32 h-32 md:w-40 md:h-40',
};

export function ProduceImage({ id, emoji, className = '', size = 'md' }: ProduceImageProps) {
  const src = getProduceImage(id);
  
  if (!src) {
    return <span className={className}>{emoji || '❓'}</span>;
  }

  return (
    <img
      src={src}
      alt={id}
      className={`${sizeMap[size]} object-contain drop-shadow-md ${className}`}
      style={seamlessProduceCutoutStyle}
      loading="lazy"
      draggable={false}
    />
  );
}

