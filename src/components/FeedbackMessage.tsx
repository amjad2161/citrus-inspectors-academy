import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { CheckCircle2, XCircle, Sparkles, Star } from 'lucide-react';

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
  // Keep a stable ref so the timer always calls the latest onHide without
  // causing the effect to re-run (and reset the timer) on every parent render.
  const onHideRef = useRef(onHide);
  useEffect(() => { onHideRef.current = onHide; });

  useEffect(() => {
    if (isVisible) {
      const messages = isCorrect ? correctMessages : incorrectMessages;
      setMessageKey(messages[Math.floor(Math.random() * messages.length)]);
      
      const timer = setTimeout(() => onHideRef.current(), 1500);
      return () => clearTimeout(timer);
    }
  // Intentionally omit onHide — we track it via ref to keep the timer stable.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isVisible, isCorrect]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none">
      <div 
        className={`
          flex flex-col items-center gap-4 p-10 rounded-3xl animate-bounce-in
        `}
        style={{
          background: isCorrect 
            ? 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)' 
            : 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
          boxShadow: isCorrect 
            ? '0 20px 60px -20px rgba(50, 205, 50, 0.7)' 
            : '0 20px 60px -20px rgba(255, 107, 107, 0.7)',
        }}
      >
        {isCorrect ? (
          <div className="relative">
            <CheckCircle2 className="w-24 h-24 text-white" />
            <Sparkles className="w-10 h-10 absolute -top-2 -right-2 text-yellow-300 animate-pulse" />
            <Star className="w-8 h-8 absolute -bottom-1 -left-2 text-yellow-300 animate-pulse fill-yellow-300" style={{ animationDelay: '0.3s' }} />
          </div>
        ) : (
          <XCircle className="w-24 h-24 text-white" />
        )}
        <span className="text-4xl font-bold text-white text-shadow-lg">{t(messageKey)}</span>
        {isCorrect && (
          <div className="flex gap-2 text-3xl">
            <span className="animate-bounce" style={{ animationDelay: '0s' }}>🍊</span>
            <span className="animate-bounce" style={{ animationDelay: '0.1s' }}>🍋</span>
            <span className="animate-bounce" style={{ animationDelay: '0.2s' }}>🍈</span>
          </div>
        )}
      </div>
    </div>
  );
}
