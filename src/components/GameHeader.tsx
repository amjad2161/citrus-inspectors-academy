import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { ScoreDisplay } from './ScoreDisplay';
import { LanguageSelector } from './LanguageSelector';
import { Home, Settings, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GameHeaderProps {
  onHomeClick: () => void;
  showSettings?: boolean;
}

export function GameHeader({ onHomeClick, showSettings = true }: GameHeaderProps) {
  const { soundEnabled, toggleSound, currentGame } = useGame();
  const { t } = useLanguage();

  return (
    <header className="relative z-10 p-4 md:p-6">
      <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
        {/* Left: Home button and title */}
        <div className="flex items-center gap-4">
          <Button
            onClick={onHomeClick}
            variant="outline"
            size="icon"
            className="rounded-xl bg-card shadow-soft hover:shadow-card transition-all"
          >
            <Home className="w-5 h-5" />
          </Button>
          {currentGame && (
            <h1 className="text-xl md:text-2xl font-bold text-foreground">
              {t(currentGame)}
            </h1>
          )}
        </div>

        {/* Center: Score */}
        {currentGame && <ScoreDisplay />}

        {/* Right: Language and sound */}
        <div className="flex items-center gap-3">
          <LanguageSelector size="sm" showLabel={false} />
          {showSettings && (
            <Button
              onClick={toggleSound}
              variant="outline"
              size="icon"
              className="rounded-xl bg-card shadow-soft hover:shadow-card transition-all"
            >
              {soundEnabled ? (
                <Volume2 className="w-5 h-5" />
              ) : (
                <VolumeX className="w-5 h-5" />
              )}
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
