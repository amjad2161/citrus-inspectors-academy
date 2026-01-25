import React from 'react';
import { useLanguage, Language } from '@/contexts/LanguageContext';

const languages: { code: Language; label: string; flag: string }[] = [
  { code: 'he', label: 'עברית', flag: '🇮🇱' },
  { code: 'ar', label: 'العربية', flag: '🇸🇦' },
  { code: 'en', label: 'English', flag: '🇬🇧' },
];

interface LanguageSelectorProps {
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
}

export function LanguageSelector({ size = 'md', showLabel = true }: LanguageSelectorProps) {
  const { language, setLanguage } = useLanguage();

  const sizeClasses = {
    sm: 'px-3 py-1.5 text-sm gap-1.5',
    md: 'px-4 py-2.5 text-base gap-2',
    lg: 'px-6 py-3.5 text-lg gap-3',
  };

  return (
    <div className="flex gap-2 flex-wrap justify-center">
      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => setLanguage(lang.code)}
          className={`
            lang-btn flex items-center rounded-xl font-medium transition-all duration-300
            ${sizeClasses[size]}
            ${language === lang.code 
              ? 'active shadow-button scale-105' 
              : 'hover:scale-102 hover:shadow-soft'
            }
          `}
        >
          <span className="text-xl">{lang.flag}</span>
          {showLabel && <span>{lang.label}</span>}
        </button>
      ))}
    </div>
  );
}
