import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ChevronDown, ChevronUp } from 'lucide-react';
import { speak as speakFn } from '@/utils/speech';
import { useLanguage } from '@/contexts/LanguageContext';
import farmerImg from '@/assets/farmer-guide.png';

interface GameNarratorProps {
  text: string;
  autoPlay?: boolean;
  delay?: number;
  compact?: boolean;
  narratorKey?: string;
  className?: string;
}

const GameNarrator: React.FC<GameNarratorProps> = ({
  text,
  autoPlay = true,
  delay = 600,
  compact = true,
  narratorKey,
  className = '',
}) => {
  const { language } = useLanguage();
  const [expanded, setExpanded] = useState(!compact);
  const [displayedText, setDisplayedText] = useState('');
  const [typing, setTyping] = useState(false);

  // Typewriter effect
  useEffect(() => {
    setDisplayedText('');
    setTyping(true);
    let i = 0;
    const interval = setInterval(() => {
      if (i < text.length) {
        setDisplayedText(text.slice(0, i + 1));
        i++;
      } else {
        clearInterval(interval);
        setTyping(false);
      }
    }, 25);
    return () => clearInterval(interval);
  }, [text, narratorKey]);

  // Auto-play narration
  useEffect(() => {
    if (autoPlay && text) {
      const timer = setTimeout(() => {
        try { speakFn(text, language); } catch {}
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [text, narratorKey, autoPlay, language, delay]);

  const handleSpeak = useCallback(() => {
    try { speakFn(text, language); } catch {}
  }, [text, language]);

  return (
    <motion.div
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative rounded-2xl overflow-hidden ${className}`}
      style={{ background: 'hsl(var(--card) / 0.35)', backdropFilter: 'blur(12px)' }}
    >
      <div className="flex items-center gap-3 px-3 py-2">
        {/* Mascot avatar */}
        <motion.img
          src={farmerImg}
          alt="Amos narrator"
          className="w-10 h-10 flex-shrink-0 drop-shadow-md object-contain"
          animate={{ y: [0, -3, 0] }}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        />

        <div className="flex-1 min-w-0">
          <AnimatePresence mode="wait">
            <motion.p
              key={narratorKey || text.slice(0, 20)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className={`font-display text-sm text-foreground leading-snug ${compact && !expanded ? 'line-clamp-1' : ''}`}
              dir={language === 'en' ? 'ltr' : 'rtl'}
            >
              {displayedText}
              {typing && <span className="text-primary animate-pulse">|</span>}
            </motion.p>
          </AnimatePresence>
        </div>

        <div className="flex items-center gap-1 flex-shrink-0">
          <motion.button
            whileHover={{ scale: 1.15 }}
            whileTap={{ scale: 0.9 }}
            onClick={handleSpeak}
            className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center hover:bg-primary/20 transition-colors"
            aria-label="Read aloud"
          >
            <Volume2 className="w-3.5 h-3.5 text-primary" />
          </motion.button>

          {compact && text.length > 50 && (
            <motion.button
              whileHover={{ scale: 1.15 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => setExpanded(!expanded)}
              className="w-7 h-7 rounded-full bg-muted/50 flex items-center justify-center hover:bg-muted transition-colors"
              aria-label={expanded ? 'Collapse' : 'Expand'}
            >
              {expanded ? <ChevronUp className="w-3.5 h-3.5 text-muted-foreground" /> : <ChevronDown className="w-3.5 h-3.5 text-muted-foreground" />}
            </motion.button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default GameNarrator;
