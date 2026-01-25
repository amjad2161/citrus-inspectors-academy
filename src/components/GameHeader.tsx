import React, { useState } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { ScoreDisplay } from './ScoreDisplay';
import { LanguageSelector } from './LanguageSelector';
import { TeacherPanel } from './TeacherPanel';
import { Home, Settings, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GameHeaderProps {
  onHomeClick: () => void;
  showSettings?: boolean;
}

export function GameHeader({ onHomeClick, showSettings = true }: GameHeaderProps) {
  const { soundEnabled, toggleSound, currentGame, projectorMode } = useGame();
  const { t } = useLanguage();
  const [showTeacherPanel, setShowTeacherPanel] = useState(false);

  return (
    <>
      <header className={`relative z-10 ${projectorMode ? 'p-6 md:p-8' : 'p-4 md:p-6'}`}>
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          {/* Left: Home button and title */}
          <div className="flex items-center gap-4">
            <Button
              onClick={onHomeClick}
              variant="outline"
              size={projectorMode ? 'lg' : 'icon'}
              className={`rounded-xl bg-card shadow-soft hover:shadow-card transition-all ${projectorMode ? 'px-6' : ''}`}
            >
              <Home className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
            </Button>
            {currentGame && (
              <h1 className={`font-bold text-foreground ${projectorMode ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'}`}>
                {t(currentGame)}
              </h1>
            )}
          </div>

          {/* Center: Score */}
          {currentGame && <ScoreDisplay />}

          {/* Right: Settings, Language and sound */}
          <div className="flex items-center gap-3">
            <LanguageSelector size={projectorMode ? 'md' : 'sm'} showLabel={false} />
            
            {showSettings && (
              <>
                {/* Teacher Panel Button */}
                <Button
                  onClick={() => setShowTeacherPanel(true)}
                  variant="outline"
                  size={projectorMode ? 'lg' : 'icon'}
                  className={`rounded-xl bg-card shadow-soft hover:shadow-card transition-all ${projectorMode ? 'px-6 gap-2' : ''}`}
                >
                  <Settings className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
                  {projectorMode && (
                    <span className="hidden sm:inline">
                      {t('language') === 'he' ? 'הגדרות' : t('language') === 'ar' ? 'إعدادات' : 'Settings'}
                    </span>
                  )}
                </Button>

                {/* Sound Toggle */}
                <Button
                  onClick={toggleSound}
                  variant="outline"
                  size={projectorMode ? 'lg' : 'icon'}
                  className={`rounded-xl bg-card shadow-soft hover:shadow-card transition-all ${projectorMode ? 'px-6' : ''}`}
                >
                  {soundEnabled ? (
                    <Volume2 className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
                  ) : (
                    <VolumeX className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
                  )}
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <TeacherPanel 
        isOpen={showTeacherPanel} 
        onClose={() => setShowTeacherPanel(false)} 
      />
    </>
  );
}
