import React from 'react';
import heroBanner from '@/assets/hero-banner.jpg';

export function CitrusBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Cinematic background image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: `url(${heroBanner})` }}
      />
      
      {/* Soft overlay for readability */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(255,252,240,0.88) 0%, rgba(255,248,230,0.82) 50%, rgba(255,252,240,0.92) 100%)',
        }}
      />

      {/* Animated gradient orbs */}
      <div 
        className="absolute top-0 left-0 w-96 h-96 rounded-full opacity-20 animate-float"
        style={{ 
          background: 'radial-gradient(circle, hsl(28 100% 55% / 0.4) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />
      <div 
        className="absolute bottom-0 right-0 w-80 h-80 rounded-full opacity-15 animate-float"
        style={{ 
          background: 'radial-gradient(circle, hsl(48 100% 60% / 0.4) 0%, transparent 70%)',
          filter: 'blur(50px)',
          animationDelay: '3s',
        }}
      />
      <div 
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full opacity-10"
        style={{ 
          background: 'radial-gradient(circle, hsl(85 70% 45% / 0.3) 0%, transparent 70%)',
          filter: 'blur(80px)',
        }}
      />
    </div>
  );
}
