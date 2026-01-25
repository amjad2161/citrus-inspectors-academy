import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { LanguageSelector } from './LanguageSelector';
import { Sparkles, Star, Citrus } from 'lucide-react';
import citrusCharacters from '@/assets/citrus-characters.png';

interface WelcomeScreenProps {
  onStart: () => void;
}

export function WelcomeScreen({ onStart }: WelcomeScreenProps) {
  const { t, language } = useLanguage();

  return (
    <div className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 text-center">
      {/* Decorative top badge */}
      <div className="absolute top-6 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full shadow-lg border border-primary/20">
        <Citrus className="w-5 h-5 text-primary" />
        <span className="text-sm font-medium text-foreground">
          {language === 'he' ? 'משחק חינוכי לילדים' : 
           language === 'ar' ? 'لعبة تعليمية للأطفال' : 
           'Educational Game for Kids'}
        </span>
        <Citrus className="w-5 h-5 text-accent" />
      </div>

      {/* Main citrus characters image */}
      <div className="relative mb-6">
        <img 
          src={citrusCharacters} 
          alt="Citrus Characters" 
          className="w-72 md:w-96 h-auto drop-shadow-2xl animate-bounce-in"
        />
        {/* Sparkle decorations */}
        <Star className="absolute -top-4 -left-4 w-8 h-8 text-yellow-400 animate-pulse" fill="currentColor" />
        <Star className="absolute -top-2 -right-6 w-6 h-6 text-orange-400 animate-pulse" style={{ animationDelay: '0.5s' }} fill="currentColor" />
        <Star className="absolute -bottom-2 left-10 w-5 h-5 text-lime-400 animate-pulse" style={{ animationDelay: '1s' }} fill="currentColor" />
      </div>

      {/* Title with beautiful styling */}
      <div className="relative mb-4">
        <h1 className="text-5xl md:text-7xl lg:text-8xl font-bold text-shadow-lg">
          <span 
            className="bg-clip-text text-transparent"
            style={{ 
              backgroundImage: 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 25%, #FFA500 50%, #FFB347 75%, #FF6B00 100%)',
              backgroundSize: '200% 200%',
              animation: 'gradient-shift 3s ease infinite',
            }}
          >
            {t('appTitle')}
          </span>
        </h1>
        {/* Decorative underline */}
        <div 
          className="h-2 rounded-full mt-2 mx-auto"
          style={{ 
            width: '60%',
            background: 'linear-gradient(90deg, transparent, #FF8C00, #FFE135, #32CD32, #FF8C00, transparent)',
          }}
        />
      </div>

      {/* Subtitle in all 3 languages with icons */}
      <div className="flex flex-col md:flex-row items-center gap-3 md:gap-6 mb-8 text-lg md:text-xl">
        <div className="flex items-center gap-2 px-4 py-2 bg-orange-100 rounded-full">
          <span>🇮🇱</span>
          <span className="font-medium text-orange-800">מפקחי ההדרים</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-green-100 rounded-full">
          <span>🇸🇦</span>
          <span className="font-medium text-green-800" dir="rtl">مُفَتِّش الحمضيات</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-yellow-100 rounded-full">
          <span>🇬🇧</span>
          <span className="font-medium text-yellow-800">Citrus Inspectors</span>
        </div>
      </div>

      {/* Welcome message with citrus decoration */}
      <div className="relative mb-8">
        <p className="text-2xl md:text-3xl font-medium text-foreground">
          {t('welcome')} 
          <span className="inline-block ml-2 animate-bounce">🍊</span>
        </p>
      </div>

      {/* Language selector with better styling */}
      <div className="mb-8 p-6 bg-white/60 backdrop-blur-sm rounded-3xl shadow-xl border border-white/50">
        <p className="text-muted-foreground mb-4 font-medium">{t('chooseLanguage')}</p>
        <LanguageSelector size="lg" />
      </div>

      {/* Start button with enhanced design */}
      <button
        onClick={onStart}
        className="group relative overflow-hidden text-xl md:text-2xl px-12 py-5 rounded-full font-bold text-white shadow-2xl transition-all duration-300 hover:scale-105 hover:shadow-3xl"
        style={{
          background: 'linear-gradient(135deg, #FF6B00 0%, #FF8C00 50%, #FFA500 100%)',
          boxShadow: '0 10px 40px -10px rgba(255, 140, 0, 0.5), 0 0 0 4px rgba(255, 255, 255, 0.3)',
        }}
      >
        {/* Shine effect */}
        <div 
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)',
            transform: 'translateX(-100%)',
            animation: 'shine 2s infinite',
          }}
        />
        <span className="relative flex items-center gap-3">
          <Sparkles className="w-7 h-7 transition-transform group-hover:rotate-12" />
          {t('startGame')}
          <Sparkles className="w-7 h-7 transition-transform group-hover:-rotate-12" />
        </span>
      </button>

      {/* Fun fact with citrus theme */}
      <div className="mt-12 flex items-center gap-3 px-6 py-3 bg-gradient-to-r from-yellow-100 via-orange-100 to-green-100 rounded-2xl shadow-lg">
        <span className="text-2xl">💡</span>
        <p className="text-sm md:text-base text-foreground/80 font-medium">
          {t('vitaminCFact')}
        </p>
        <span className="text-2xl">🍋</span>
      </div>

      {/* Add CSS for animations */}
      <style>{`
        @keyframes gradient-shift {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        @keyframes shine {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(100%); }
        }
      `}</style>
    </div>
  );
}
