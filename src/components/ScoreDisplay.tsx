import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Star, Zap, Trophy, Flame } from 'lucide-react';

export function ScoreDisplay() {
  const { score, streak, currentQuestion, questionsPerRound, projectorMode } = useGame();
  const { t } = useLanguage();

  return (
    <div className={`flex items-center gap-3 flex-wrap justify-center ${projectorMode ? 'gap-4' : ''}`}>
      {/* Score with citrus theme */}
      <div 
        className={`
          flex items-center gap-2 rounded-full font-bold shadow-lg
          ${projectorMode ? 'px-8 py-4 text-2xl' : 'px-5 py-2.5 text-lg'}
        `}
        style={{
          background: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
          color: 'white',
          boxShadow: '0 4px 20px -5px rgba(255, 140, 0, 0.5)',
        }}
      >
        <Star className={projectorMode ? 'w-7 h-7' : 'w-5 h-5'} fill="currentColor" />
        <span>{score}</span>
      </div>

      {/* Streak indicator with fire effect */}
      {streak >= 2 && (
        <div 
          className={`
            flex items-center gap-2 rounded-full font-bold animate-bounce-in
            ${projectorMode ? 'px-6 py-3 text-xl' : 'px-4 py-2 text-base'}
          `}
          style={{ 
            background: streak >= 5 
              ? 'linear-gradient(135deg, #FF4500 0%, #FF6B00 100%)' 
              : 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)',
            color: 'white',
            boxShadow: streak >= 5 
              ? '0 4px 20px -5px rgba(255, 69, 0, 0.5)' 
              : '0 4px 20px -5px rgba(50, 205, 50, 0.5)',
          }}
        >
          {streak >= 5 ? (
            <Flame className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
          ) : (
            <Zap className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
          )}
          <span>x{streak}</span>
        </div>
      )}

      {/* Progress with citrus styling */}
      <div 
        className={`
          flex items-center gap-2 rounded-full shadow-md border-2
          ${projectorMode ? 'px-6 py-3 text-xl' : 'px-4 py-2 text-sm'}
        `}
        style={{
          background: 'rgba(255, 255, 255, 0.9)',
          borderColor: 'rgba(255, 140, 0, 0.3)',
        }}
      >
        <Trophy className={`${projectorMode ? 'w-6 h-6' : 'w-4 h-4'} text-primary`} />
        <span className="font-bold text-foreground">
          {currentQuestion}/{questionsPerRound}
        </span>
        {/* Progress dots */}
        <div className="flex gap-1 ml-2">
          {[...Array(Math.min(questionsPerRound, 10))].map((_, i) => (
            <div
              key={i}
              className={`
                rounded-full transition-all duration-300
                ${projectorMode ? 'w-2.5 h-2.5' : 'w-1.5 h-1.5'}
                ${i < currentQuestion - 1 
                  ? 'bg-primary' 
                  : i === currentQuestion - 1 
                    ? 'bg-secondary animate-pulse' 
                    : 'bg-muted'
                }
              `}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
