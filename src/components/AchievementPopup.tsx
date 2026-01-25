import React, { useEffect } from 'react';
import { Achievement, rarityColors, rarityNames } from '@/data/achievements';
import { useLanguage } from '@/contexts/LanguageContext';
import { X, Sparkles } from 'lucide-react';

interface AchievementPopupProps {
  achievement: Achievement;
  onClose: () => void;
}

export function AchievementPopup({ achievement, onClose }: AchievementPopupProps) {
  const { t, language } = useLanguage();
  const rarityColor = rarityColors[achievement.rarity];
  const rarityName = rarityNames[language][achievement.rarity];

  useEffect(() => {
    const timer = setTimeout(onClose, 5000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed top-4 left-1/2 -translate-x-1/2 z-[100] animate-bounce-in">
      <div 
        className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 rounded-2xl p-1 shadow-2xl"
        style={{
          boxShadow: `0 0 40px ${achievement.color}60, 0 10px 30px rgba(0,0,0,0.2)`,
        }}
      >
        {/* Animated border */}
        <div 
          className="absolute inset-0 rounded-2xl opacity-80"
          style={{
            background: achievement.gradient,
            animation: 'pulse 2s ease-in-out infinite',
          }}
        />
        
        <div className="relative bg-white/95 backdrop-blur-sm rounded-xl p-4 flex items-center gap-4">
          {/* Close button */}
          <button 
            onClick={onClose}
            className="absolute top-2 right-2 text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Achievement icon with glow */}
          <div 
            className="relative w-16 h-16 rounded-full flex items-center justify-center text-3xl shrink-0"
            style={{
              background: achievement.gradient,
              boxShadow: `0 0 20px ${achievement.color}60`,
            }}
          >
            <span className="drop-shadow-lg">{achievement.icon}</span>
            <Sparkles 
              className="absolute -top-1 -right-1 w-5 h-5 text-yellow-400 animate-pulse" 
              fill="currentColor"
            />
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0 pr-4">
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-medium text-muted-foreground">
                {t('achievementUnlocked')} 🎉
              </span>
              <span 
                className="text-[10px] font-bold px-2 py-0.5 rounded-full text-white"
                style={{ 
                  background: typeof rarityColor.bg === 'string' && rarityColor.bg.includes('gradient') 
                    ? rarityColor.bg 
                    : rarityColor.bg,
                  backgroundColor: typeof rarityColor.bg === 'string' && !rarityColor.bg.includes('gradient') 
                    ? rarityColor.bg 
                    : undefined,
                }}
              >
                {rarityName}
              </span>
            </div>
            <h3 className="font-bold text-foreground truncate">
              {t(achievement.nameKey)}
            </h3>
            <p className="text-sm text-muted-foreground truncate">
              {t(achievement.descriptionKey)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
