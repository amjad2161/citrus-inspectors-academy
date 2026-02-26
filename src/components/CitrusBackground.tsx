import React from 'react';

// Background is now handled by the orchard world in each screen
// This component provides a subtle ambient layer for game screens
export function CitrusBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      {/* Ambient gradient orbs */}
      <div 
        className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full opacity-15 animate-float"
        style={{ 
          background: 'radial-gradient(circle, hsl(28 100% 55% / 0.3) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
      <div 
        className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full opacity-10 animate-float"
        style={{ 
          background: 'radial-gradient(circle, hsl(85 70% 45% / 0.3) 0%, transparent 70%)',
          filter: 'blur(60px)',
          animationDelay: '3s',
        }}
      />
      <div 
        className="absolute top-1/3 right-1/4 w-[300px] h-[300px] rounded-full opacity-8"
        style={{ 
          background: 'radial-gradient(circle, hsl(48 100% 60% / 0.2) 0%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />
    </div>
  );
}
