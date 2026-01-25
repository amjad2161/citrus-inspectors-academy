import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { Sparkles } from 'lucide-react';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t, language } = useLanguage();

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 text-center">
      {/* Animated citrus icons */}
      <div className="flex gap-4 mb-8">
        <span className="text-6xl md:text-8xl animate-float">🍊</span>
        <span className="text-6xl md:text-8xl animate-float" style={{ animationDelay: '0.5s' }}>🍋</span>
        <span className="text-6xl md:text-8xl animate-float" style={{ animationDelay: '1s' }}>🍈</span>
      </div>

      {/* Title with gradient */}
      <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-4 text-shadow-lg">
        <span 
          className="bg-clip-text text-transparent"
          style={{ backgroundImage: 'var(--gradient-citrus)' }}
        >
          {t('appTitle')}
        </span>
      </h1>

      {/* Subtitle in all 3 languages */}
      <div className="flex flex-col md:flex-row gap-2 md:gap-6 mb-8 text-lg md:text-xl text-muted-foreground">
        <span>מפקחי ההדרים</span>
        <span className="hidden md:inline">•</span>
        <span>مُفَتِّش الحمضيات</span>
        <span className="hidden md:inline">•</span>
        <span>Citrus Inspectors</span>
      </div>

      {/* Welcome message */}
      <p className="text-xl md:text-2xl mb-8 text-foreground max-w-md">
        {t('welcome')}
      </p>

      {/* Language selector */}
      <div className="mb-8">
        <p className="text-muted-foreground mb-4">{t('chooseLanguage')}</p>
        <LanguageSelector size="lg" />
      </div>

      {/* Start button */}
      <button
        onClick={onStart}
        className="btn-citrus group text-xl md:text-2xl px-10 py-5 animate-glow-pulse"
      >
        <span className="flex items-center gap-3">
          <Sparkles className="w-6 h-6 transition-transform group-hover:rotate-12" />
          {t('startGame')}
          <Sparkles className="w-6 h-6 transition-transform group-hover:-rotate-12" />
        </span>
      </button>

      {/* Vitamin C fact */}
      <p className="mt-12 text-sm text-muted-foreground max-w-sm">
        💡 {t('vitaminCFact')}
      </p>
    </div>
  );
}
