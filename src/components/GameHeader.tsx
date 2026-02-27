import React, { useState } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { ScoreDisplay } from './ScoreDisplay';
import { LanguageSelector } from './LanguageSelector';
import { TeacherPanel } from './TeacherPanel';
import { ThemeToggle } from './ThemeToggle';
import { XPBar } from './XPSystem';
import { Home, Settings, Volume2, VolumeX, Trophy, BarChart3 } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface GameHeaderProps {
  onHomeClick: () => void;
  showSettings?: boolean;
  onAchievementsClick?: () => void;
  onStatsClick?: () => void;
}

export function GameHeader({ onHomeClick, showSettings = true, onAchievementsClick, onStatsClick }: GameHeaderProps) {
  const { soundEnabled, toggleSound, currentGame, projectorMode, unlockedAchievements } = useGame();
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
              className="rounded-xl bg-card shadow-soft hover:shadow-card transition-all"
            >
              <Home className={projectorMode ? 'w-6 h-6' : 'w-5 h-5'} />
            </Button>
            {currentGame && (
              <h1 className={`font-bold text-foreground ${projectorMode ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'}`}>
                {t(currentGame)}
              </h1>
            )}
          </div>

          {/* Center: XP Bar + Score */}
          <div className="flex items-center gap-4">
            <XPBar />
            {currentGame && <ScoreDisplay />}
          </div>

          {/* Right: Settings, Language and sound */}
          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <ThemeToggle />

            {/* Stats Button */}
            {onStatsClick && (
              <Button
                onClick={onStatsClick}
                variant="outline"
                size={projectorMode ? 'lg' : 'icon'}
                className="rounded-xl bg-card shadow-soft hover:shadow-card transition-all"
              >
                <BarChart3 className={`${projectorMode ? 'w-6 h-6' : 'w-5 h-5'} text-primary`} />
              </Button>
            )}

            {/* Achievements Button */}
            {onAchievementsClick && (
              <Button
                onClick={onAchievementsClick}
                variant="outline"
                size={projectorMode ? 'lg' : 'icon'}
                className="rounded-xl bg-card shadow-soft hover:shadow-card transition-all relative"
              >
                <Trophy className={`${projectorMode ? 'w-6 h-6' : 'w-5 h-5'} text-primary`} />
                {unlockedAchievements.length > 0 && (
                  <span 
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-[10px] font-bold text-white flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)' }}
                  >
                    {unlockedAchievements.length}
                  </span>
                )}
              </Button>
            )}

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
