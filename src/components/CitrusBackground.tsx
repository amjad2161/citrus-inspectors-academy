import React from 'react';

const citrusEmojis = ['🍊', '🍋', '🍈'];

interface FloatingCitrus {
  emoji: string;
  size: number;
  left: string;
  delay: number;
  duration: number;
}

const floatingCitrus: FloatingCitrus[] = [
  { emoji: '🍊', size: 60, left: '5%', delay: 0, duration: 8 },
  { emoji: '🍋', size: 45, left: '15%', delay: 2, duration: 10 },
  { emoji: '🍊', size: 55, left: '25%', delay: 4, duration: 9 },
  { emoji: '🍈', size: 50, left: '35%', delay: 1, duration: 11 },
  { emoji: '🍋', size: 40, left: '50%', delay: 3, duration: 8 },
  { emoji: '🍊', size: 65, left: '65%', delay: 5, duration: 10 },
  { emoji: '🍋', size: 45, left: '75%', delay: 2, duration: 9 },
  { emoji: '🍈', size: 55, left: '85%', delay: 4, duration: 11 },
  { emoji: '🍊', size: 50, left: '95%', delay: 0, duration: 8 },
];

export function CitrusBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden citrus-pattern">
      {/* Gradient sky background */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'var(--gradient-sky)',
        }}
      />
      
      {/* Floating citrus fruits */}
      {floatingCitrus.map((citrus, index) => (
        <div
          key={index}
          className="absolute opacity-20"
          style={{
            left: citrus.left,
            top: `${10 + (index % 3) * 30}%`,
            fontSize: `${citrus.size}px`,
            animation: `float ${citrus.duration}s ease-in-out infinite`,
            animationDelay: `${citrus.delay}s`,
          }}
        >
          {citrus.emoji}
        </div>
      ))}

      {/* Decorative circles */}
      <div 
        className="absolute -top-20 -right-20 w-80 h-80 rounded-full opacity-10"
        style={{ background: 'var(--gradient-citrus)' }}
      />
      <div 
        className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full opacity-10"
        style={{ background: 'var(--gradient-lime)' }}
      />
      <div 
        className="absolute top-1/2 right-10 w-48 h-48 rounded-full opacity-5 animate-spin-slow"
        style={{ background: 'var(--gradient-grapefruit)' }}
      />
    </div>
  );
}
