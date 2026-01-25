import React, { useEffect, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { CheckCircle2, XCircle, Sparkles } from 'lucide-react';

interface FeedbackMessageProps {
  isCorrect: boolean;
  isVisible: boolean;
  onHide: () => void;
}

const correctMessages = ['correct', 'excellent', 'amazing', 'fantastic', 'superStar'];
const incorrectMessages = ['almostThere', 'tryAgain'];

export function FeedbackMessage({ isCorrect, isVisible, onHide }: FeedbackMessageProps) {
  const { t } = useLanguage();
  const [messageKey, setMessageKey] = useState('');

  useEffect(() => {
    if (isVisible) {
      const messages = isCorrect ? correctMessages : incorrectMessages;
      setMessageKey(messages[Math.floor(Math.random() * messages.length)]);
      
      const timer = setTimeout(onHide, 1500);
      return () => clearTimeout(timer);
    }
  }, [isVisible, isCorrect, onHide]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div 
        className={`
          flex flex-col items-center gap-4 p-8 rounded-3xl animate-bounce-in
          ${isCorrect 
            ? 'bg-correct text-correct-foreground' 
            : 'bg-incorrect text-incorrect-foreground'
          }
        `}
        style={{
          boxShadow: isCorrect 
            ? '0 0 60px hsl(140 70% 45% / 0.5)' 
            : '0 0 60px hsl(0 70% 55% / 0.5)',
        }}
      >
        {isCorrect ? (
          <>
            <div className="relative">
              <CheckCircle2 className="w-20 h-20" />
              <Sparkles className="w-8 h-8 absolute -top-2 -right-2 text-secondary animate-pulse" />
            </div>
          </>
        ) : (
          <XCircle className="w-20 h-20" />
        )}
        <span className="text-3xl font-bold text-shadow">{t(messageKey)}</span>
      </div>
    </div>
  );
}
