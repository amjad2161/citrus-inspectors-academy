import React from 'react';
import { achievements, Achievement, rarityColors, rarityNames } from '@/data/achievements';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';
import { X, Lock, Trophy, Star, Flame, Target, Gamepad2, Swords } from 'lucide-react';

interface AchievementsPanelProps {
  onClose: () => void;
}

export function AchievementsPanel({ onClose }: AchievementsPanelProps) {
  const { t, language } = useLanguage();
  const { unlockedAchievements, totalScore, maxStreak, perfectGames, gamesPlayed, bossesDefeated } = useGame();

  const isUnlocked = (id: string) => unlockedAchievements.includes(id);

  const getProgress = (achievement: Achievement): number => {
    switch (achievement.requirement.type) {
      case 'score':
        return Math.min(100, (totalScore / achievement.requirement.value) * 100);
      case 'streak':
        return Math.min(100, (maxStreak / achievement.requirement.value) * 100);
      case 'perfect':
        return Math.min(100, (perfectGames / achievement.requirement.value) * 100);
      case 'games':
        return Math.min(100, (gamesPlayed / achievement.requirement.value) * 100);
      case 'boss':
        return Math.min(100, (bossesDefeated / achievement.requirement.value) * 100);
      default:
        return 0;
    }
  };

  const getCategoryIcon = (type: string) => {
    switch (type) {
      case 'score': return <Star className="w-5 h-5" />;
      case 'streak': return <Flame className="w-5 h-5" />;
      case 'perfect': return <Target className="w-5 h-5" />;
      case 'games': return <Gamepad2 className="w-5 h-5" />;
      case 'boss': return <Swords className="w-5 h-5" />;
      default: return <Trophy className="w-5 h-5" />;
    }
  };

  const unlockedCount = unlockedAchievements.length;
  const totalCount = achievements.length;
  const completionPercent = Math.round((unlockedCount / totalCount) * 100);

  // Group achievements by rarity
  const groupedAchievements = {
    legendary: achievements.filter(a => a.rarity === 'legendary'),
    epic: achievements.filter(a => a.rarity === 'epic'),
    rare: achievements.filter(a => a.rarity === 'rare'),
    common: achievements.filter(a => a.rarity === 'common'),
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 rounded-3xl max-w-2xl w-full max-h-[85vh] overflow-hidden shadow-2xl animate-scale-in">
        {/* Header */}
        <div 
          className="sticky top-0 z-10 p-6 pb-4"
          style={{
            background: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
          }}
        >
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-white" />
            </div>
            <div className="text-white">
              <h2 className="text-2xl font-bold">{t('achievements')}</h2>
              <p className="text-white/80">
                {unlockedCount} / {totalCount} ({completionPercent}%)
              </p>
            </div>
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-3 bg-white/20 rounded-full overflow-hidden">
            <div 
              className="h-full bg-white rounded-full transition-all duration-500"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-4 gap-2 p-4 bg-white/50">
          <div className="text-center p-2 rounded-xl bg-white/80">
            <div className="text-lg font-bold text-primary">{totalScore}</div>
            <div className="text-xs text-muted-foreground">{t('totalScore')}</div>
          </div>
          <div className="text-center p-2 rounded-xl bg-white/80">
            <div className="text-lg font-bold text-orange-500">{maxStreak}</div>
            <div className="text-xs text-muted-foreground">{t('maxStreak')}</div>
          </div>
          <div className="text-center p-2 rounded-xl bg-white/80">
            <div className="text-lg font-bold text-green-500">{perfectGames}</div>
            <div className="text-xs text-muted-foreground">{t('perfectGames')}</div>
          </div>
          <div className="text-center p-2 rounded-xl bg-white/80">
            <div className="text-lg font-bold text-purple-500">{bossesDefeated}</div>
            <div className="text-xs text-muted-foreground">{t('bossesDefeated')}</div>
          </div>
        </div>

        {/* Achievements list */}
        <div className="p-4 overflow-y-auto max-h-[calc(85vh-280px)]">
          {Object.entries(groupedAchievements).map(([rarity, items]) => (
            <div key={rarity} className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span 
                  className="text-sm font-bold px-3 py-1 rounded-full text-white"
                  style={{ 
                    background: typeof rarityColors[rarity as keyof typeof rarityColors].bg === 'string' 
                      && rarityColors[rarity as keyof typeof rarityColors].bg.includes('gradient')
                      ? rarityColors[rarity as keyof typeof rarityColors].bg
                      : undefined,
                    backgroundColor: typeof rarityColors[rarity as keyof typeof rarityColors].bg === 'string' 
                      && !rarityColors[rarity as keyof typeof rarityColors].bg.includes('gradient')
                      ? rarityColors[rarity as keyof typeof rarityColors].bg
                      : undefined,
                  }}
                >
                  {rarityNames[language][rarity as keyof typeof rarityNames['en']]}
                </span>
                <span className="text-sm text-muted-foreground">
                  ({items.filter(a => isUnlocked(a.id)).length}/{items.length})
                </span>
              </div>

              <div className="grid gap-3">
                {items.map((achievement) => {
                  const unlocked = isUnlocked(achievement.id);
                  const progress = getProgress(achievement);

                  return (
                    <div
                      key={achievement.id}
                      className={`
                        relative rounded-2xl p-4 transition-all duration-300
                        ${unlocked 
                          ? 'bg-white shadow-lg' 
                          : 'bg-white/50 opacity-70'
                        }
                      `}
                      style={{
                        borderLeft: unlocked ? `4px solid ${achievement.color}` : '4px solid #CBD5E1',
                      }}
                    >
                      <div className="flex items-center gap-4">
                        {/* Icon */}
                        <div 
                          className={`
                            w-14 h-14 rounded-xl flex items-center justify-center text-2xl shrink-0
                            ${unlocked ? '' : 'grayscale'}
                          `}
                          style={{
                            background: unlocked ? achievement.gradient : '#E2E8F0',
                            boxShadow: unlocked ? `0 4px 15px ${achievement.color}40` : 'none',
                          }}
                        >
                          {unlocked ? (
                            <span>{achievement.icon}</span>
                          ) : (
                            <Lock className="w-6 h-6 text-gray-400" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-muted-foreground">
                              {getCategoryIcon(achievement.requirement.type)}
                            </span>
                            <h4 className={`font-bold ${unlocked ? 'text-foreground' : 'text-muted-foreground'}`}>
                              {t(achievement.nameKey)}
                            </h4>
                          </div>
                          <p className="text-sm text-muted-foreground mb-2">
                            {t(achievement.descriptionKey)}
                          </p>
                          
                          {/* Progress bar */}
                          {!unlocked && (
                            <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                              <div 
                                className="h-full rounded-full transition-all duration-500"
                                style={{ 
                                  width: `${progress}%`,
                                  background: achievement.gradient,
                                }}
                              />
                            </div>
                          )}
                        </div>

                        {/* Unlocked checkmark */}
                        {unlocked && (
                          <div 
                            className="w-8 h-8 rounded-full flex items-center justify-center text-white shrink-0"
                            style={{ background: achievement.gradient }}
                          >
                            ✓
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
