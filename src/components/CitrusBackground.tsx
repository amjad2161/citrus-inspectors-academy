import React from 'react';
import citrusBackground from '@/assets/citrus-background.jpg';

export function CitrusBackground() {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {/* Background image */}
      <div 
        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
        style={{
          backgroundImage: `url(${citrusBackground})`,
        }}
      />
      
      {/* Overlay gradient for better text readability */}
      <div 
        className="absolute inset-0"
        style={{
          background: 'linear-gradient(180deg, rgba(255,252,240,0.85) 0%, rgba(255,248,230,0.75) 50%, rgba(255,252,240,0.9) 100%)',
        }}
      />

      {/* Decorative citrus slices */}
      <div className="absolute top-10 left-10 w-32 h-32 opacity-20 animate-spin-slow">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="45" fill="#FF8C00" />
          <circle cx="50" cy="50" r="35" fill="#FFB347" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <path
              key={i}
              d="M50 50 L50 15 A35 35 0 0 1 74.7 25.3 Z"
              fill="#FFA500"
              transform={`rotate(${angle} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="8" fill="#FFFACD" />
        </svg>
      </div>

      <div className="absolute bottom-20 right-10 w-40 h-40 opacity-15 animate-float">
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="45" fill="#FFE135" />
          <circle cx="50" cy="50" r="35" fill="#FFF44F" />
          {[0, 60, 120, 180, 240, 300].map((angle, i) => (
            <path
              key={i}
              d="M50 50 L50 18 A32 32 0 0 1 77.7 34 Z"
              fill="#FFFF99"
              transform={`rotate(${angle} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="6" fill="white" />
        </svg>
      </div>

      <div className="absolute top-1/3 right-20 w-24 h-24 opacity-20 animate-float" style={{ animationDelay: '2s' }}>
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="45" fill="#32CD32" />
          <circle cx="50" cy="50" r="35" fill="#7CFC00" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((angle, i) => (
            <path
              key={i}
              d="M50 50 L50 18 A32 32 0 0 1 77.7 34 Z"
              fill="#98FB98"
              transform={`rotate(${angle} 50 50)`}
            />
          ))}
          <circle cx="50" cy="50" r="6" fill="white" />
        </svg>
      </div>

      {/* Floating leaves */}
      <div className="absolute top-1/4 left-1/4 opacity-30 animate-float" style={{ animationDelay: '1s' }}>
        <svg width="40" height="60" viewBox="0 0 40 60">
          <ellipse cx="20" cy="30" rx="15" ry="25" fill="#228B22" />
          <line x1="20" y1="5" x2="20" y2="55" stroke="#006400" strokeWidth="2" />
        </svg>
      </div>

      <div className="absolute bottom-1/3 left-16 opacity-25 animate-float" style={{ animationDelay: '3s' }}>
        <svg width="30" height="45" viewBox="0 0 40 60">
          <ellipse cx="20" cy="30" rx="15" ry="25" fill="#228B22" />
          <line x1="20" y1="5" x2="20" y2="55" stroke="#006400" strokeWidth="2" />
        </svg>
      </div>
    </div>
  );
}
