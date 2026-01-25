import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';
import { Award, Star, Trophy, Medal, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import citrusCharacters from '@/assets/citrus-characters.png';

interface CertificateProps {
  playerName?: string;
  onClose: () => void;
}

export function Certificate({ playerName = '', onClose }: CertificateProps) {
  const { t, language } = useLanguage();
  const { score, correctAnswers, questionsPerRound } = useGame();

  const getLevel = () => {
    const percentage = (correctAnswers / questionsPerRound) * 100;
    if (percentage >= 90) return 'master';
    if (percentage >= 70) return 'expert';
    if (percentage >= 50) return 'advanced';
    return 'beginner';
  };

  const level = getLevel();
  const levelConfig = {
    beginner: { 
      color: '#32CD32', 
      gradient: 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)',
      icon: <Medal className="w-10 h-10" />,
      stars: 1,
    },
    advanced: { 
      color: '#FF8C00', 
      gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
      icon: <Trophy className="w-10 h-10" />,
      stars: 2,
    },
    expert: { 
      color: '#FF6B6B', 
      gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
      icon: <Award className="w-10 h-10" />,
      stars: 3,
    },
    master: { 
      color: '#9B59B6', 
      gradient: 'linear-gradient(135deg, #9B59B6 0%, #A569BD 100%)',
      icon: <Sparkles className="w-10 h-10" />,
      stars: 4,
    },
  };

  const config = levelConfig[level];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div 
        className="relative bg-gradient-to-br from-amber-50 via-orange-50 to-yellow-50 rounded-3xl p-8 md:p-12 max-w-lg w-full animate-bounce-in shadow-2xl"
      >
        {/* Decorative golden border */}
        <div 
          className="absolute inset-3 rounded-2xl border-4"
          style={{ 
            borderColor: config.color,
            boxShadow: `inset 0 0 20px ${config.color}20`,
          }}
        />

        {/* Corner citrus decorations */}
        <div className="absolute -top-6 -left-6 text-5xl transform -rotate-12">🍊</div>
        <div className="absolute -top-6 -right-6 text-5xl transform rotate-12">🍋</div>
        <div className="absolute -bottom-6 -left-6 text-4xl transform rotate-12">🍈</div>
        <div className="absolute -bottom-6 -right-6 text-4xl transform -rotate-12">🍊</div>

        {/* Content */}
        <div className="relative text-center">
          {/* Citrus characters */}
          <img 
            src={citrusCharacters} 
            alt="Citrus Friends" 
            className="w-40 mx-auto mb-4 drop-shadow-lg"
          />

          {/* Award Icon with glow */}
          <div 
            className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center text-white shadow-2xl"
            style={{
              background: config.gradient,
              boxShadow: `0 10px 40px -10px ${config.color}80`,
            }}
          >
            {config.icon}
          </div>

          {/* Stars */}
          <div className="flex justify-center gap-2 mb-4">
            {[...Array(4)].map((_, i) => (
              <Star 
                key={i}
                className={`w-8 h-8 transition-all duration-500 ${
                  i < config.stars 
                    ? 'text-yellow-400 fill-yellow-400 scale-100' 
                    : 'text-gray-300 scale-75'
                }`}
                style={{ 
                  animationDelay: `${i * 0.2}s`,
                  filter: i < config.stars ? 'drop-shadow(0 2px 4px rgba(251, 191, 36, 0.5))' : 'none',
                }}
              />
            ))}
          </div>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-bold mb-2 text-foreground">
            {t('certificateTitle')}
          </h2>

          {/* Player name */}
          <p className="text-xl text-muted-foreground mb-4">
            {playerName || t('inspector')}
          </p>

          {/* Level Badge */}
          <div 
            className="inline-flex items-center gap-2 px-8 py-3 rounded-full text-xl font-bold text-white mb-6 shadow-lg"
            style={{
              background: config.gradient,
            }}
          >
            {config.icon}
            {t(level)}
          </div>

          {/* Stats with citrus theme */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div 
              className="rounded-2xl p-4 shadow-inner"
              style={{ background: 'linear-gradient(135deg, #FF8C0015 0%, #FFB34715 100%)' }}
            >
              <div className="text-3xl font-bold text-primary">{score}</div>
              <div className="text-sm text-muted-foreground font-medium">{t('score')}</div>
            </div>
            <div 
              className="rounded-2xl p-4 shadow-inner"
              style={{ background: 'linear-gradient(135deg, #32CD3215 0%, #7CFC0015 100%)' }}
            >
              <div className="text-3xl font-bold text-accent">{correctAnswers}/{questionsPerRound}</div>
              <div className="text-sm text-muted-foreground font-medium">{t('correct')}</div>
            </div>
          </div>

          {/* Action Button */}
          <button
            onClick={onClose}
            className="w-full py-4 rounded-2xl font-bold text-lg text-white shadow-lg transition-all hover:scale-[1.02]"
            style={{
              background: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
              boxShadow: '0 8px 30px -8px rgba(255, 140, 0, 0.5)',
            }}
          >
            {t('home')} 🏠
          </button>
        </div>
      </div>
    </div>
  );
}
