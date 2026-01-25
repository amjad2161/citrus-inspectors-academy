import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Star, Zap, Trophy } from 'lucide-react';

export function ScoreDisplay() {
  const { score, streak, currentQuestion, questionsPerRound } = useGame();
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-4 flex-wrap justify-center">
      {/* Score */}
      <div className="score-display">
        <Star className="w-6 h-6" />
        <span>{score}</span>
      </div>

      {/* Streak indicator */}
      {streak >= 2 && (
        <div 
          className="flex items-center gap-2 px-4 py-2 rounded-full font-bold text-lg animate-bounce-in"
          style={{ 
            background: 'var(--gradient-lime)',
            color: 'hsl(var(--accent-foreground))',
          }}
        >
          <Zap className="w-5 h-5" />
          <span>x{streak}</span>
        </div>
      )}

      {/* Progress */}
      <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-soft">
        <Trophy className="w-5 h-5 text-primary" />
        <span className="font-medium">
          {currentQuestion}/{questionsPerRound}
        </span>
      </div>
    </div>
  );
}
