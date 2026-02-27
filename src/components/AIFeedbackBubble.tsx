import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bot, Sparkles, X } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

interface AIFeedbackBubbleProps {
  message: string | null;
  isLoading?: boolean;
  onDismiss?: () => void;
  variant?: 'celebration' | 'tip' | 'greeting' | 'discovery';
  autoHideMs?: number;
}

const variantStyles: Record<string, { gradient: string; icon: string; shadow: string }> = {
  celebration: {
    gradient: 'from-amber-400 via-orange-400 to-yellow-300',
    icon: '🎉',
    shadow: '0 8px 32px -8px rgba(251, 191, 36, 0.5)',
  },
  tip: {
    gradient: 'from-sky-400 via-blue-400 to-indigo-400',
    icon: '💡',
    shadow: '0 8px 32px -8px rgba(56, 189, 248, 0.5)',
  },
  greeting: {
    gradient: 'from-emerald-400 via-green-400 to-teal-400',
    icon: '👋',
    shadow: '0 8px 32px -8px rgba(52, 211, 153, 0.5)',
  },
  discovery: {
    gradient: 'from-violet-400 via-purple-400 to-fuchsia-400',
    icon: '🔬',
    shadow: '0 8px 32px -8px rgba(167, 139, 250, 0.5)',
  },
};

export function AIFeedbackBubble({ message, isLoading, onDismiss, variant = 'celebration', autoHideMs = 8000 }: AIFeedbackBubbleProps) {
  const { language } = useLanguage();
  const isRtl = language === 'he' || language === 'ar';
  const [visible, setVisible] = useState(false);
  const style = variantStyles[variant];

  useEffect(() => {
    if (message || isLoading) {
      setVisible(true);
      if (message && autoHideMs > 0) {
        const timer = setTimeout(() => {
          setVisible(false);
          setTimeout(() => onDismiss?.(), 400);
        }, autoHideMs);
        return () => clearTimeout(timer);
      }
    }
  }, [message, isLoading, autoHideMs, onDismiss]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', stiffness: 300, damping: 25 }}
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 max-w-md w-[90vw]"
          dir={isRtl ? 'rtl' : 'ltr'}
        >
          <div
            className={`relative rounded-2xl bg-gradient-to-r ${style.gradient} p-[2px]`}
            style={{ boxShadow: style.shadow }}
          >
            <div className="bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl rounded-2xl p-4">
              <div className="flex items-start gap-3">
                {/* Avatar */}
                <div className={`flex-shrink-0 w-10 h-10 rounded-full bg-gradient-to-br ${style.gradient} flex items-center justify-center text-lg`}>
                  {isLoading ? (
                    <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}>
                      <Sparkles className="w-5 h-5 text-white" />
                    </motion.div>
                  ) : (
                    style.icon
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Bot className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">AI Coach</span>
                  </div>
                  {isLoading ? (
                    <div className="flex gap-1 py-1">
                      {[0, 1, 2].map(i => (
                        <motion.div
                          key={i}
                          className={`w-2 h-2 rounded-full bg-gradient-to-r ${style.gradient}`}
                          animate={{ y: [0, -6, 0] }}
                          transition={{ repeat: Infinity, duration: 0.6, delay: i * 0.15 }}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm leading-relaxed text-foreground">{message}</p>
                  )}
                </div>

                {/* Close */}
                {!isLoading && (
                  <button
                    onClick={() => { setVisible(false); setTimeout(() => onDismiss?.(), 400); }}
                    className="flex-shrink-0 p-1 rounded-full hover:bg-muted/50 transition-colors"
                  >
                    <X className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
