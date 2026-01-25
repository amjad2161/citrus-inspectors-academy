import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame } from '@/contexts/GameContext';
import { Award, Star, Download } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
  const levelColors = {
    beginner: '#32CD32',
    advanced: '#FF8C00',
    expert: '#FF6B6B',
    master: '#9B59B6',
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div 
        className="relative bg-card rounded-3xl p-8 md:p-12 max-w-lg w-full animate-bounce-in shadow-2xl"
        style={{
          background: 'linear-gradient(135deg, hsl(45 100% 99%) 0%, hsl(45 60% 95%) 100%)',
        }}
      >
        {/* Decorative border */}
        <div 
          className="absolute inset-2 rounded-2xl border-4"
          style={{ borderColor: levelColors[level] }}
        />

        {/* Content */}
        <div className="relative text-center">
          {/* Award Icon */}
          <div 
            className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
            style={{
              background: `linear-gradient(135deg, ${levelColors[level]}40 0%, ${levelColors[level]}20 100%)`,
            }}
          >
            <Award className="w-14 h-14" style={{ color: levelColors[level] }} />
          </div>

          {/* Title */}
          <h2 className="text-2xl md:text-3xl font-bold mb-2 text-foreground">
            {t('certificateTitle')}
          </h2>

          {/* Subtitle */}
          <p className="text-lg text-muted-foreground mb-6">
            {playerName || t('inspector')}
          </p>

          {/* Level Badge */}
          <div 
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xl font-bold mb-6"
            style={{
              background: `linear-gradient(135deg, ${levelColors[level]} 0%, ${levelColors[level]}CC 100%)`,
              color: 'white',
            }}
          >
            <Star className="w-6 h-6" />
            {t(level)}
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="text-3xl font-bold text-primary">{score}</div>
              <div className="text-sm text-muted-foreground">{t('score')}</div>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="text-3xl font-bold text-accent">{correctAnswers}/{questionsPerRound}</div>
              <div className="text-sm text-muted-foreground">{t('correct')}</div>
            </div>
          </div>

          {/* Citrus decoration */}
          <div className="text-4xl mb-6">🍊 🍋 🍈</div>

          {/* Actions */}
          <div className="flex gap-4 justify-center">
            <Button
              onClick={onClose}
              className="btn-citrus"
            >
              {t('home')}
            </Button>
          </div>
        </div>

        {/* Corner decorations */}
        <div className="absolute top-4 left-4 text-4xl opacity-20">🍊</div>
        <div className="absolute top-4 right-4 text-4xl opacity-20">🍋</div>
        <div className="absolute bottom-4 left-4 text-4xl opacity-20">🍈</div>
        <div className="absolute bottom-4 right-4 text-4xl opacity-20">🍊</div>
      </div>
    </div>
  );
}
