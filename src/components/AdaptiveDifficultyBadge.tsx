import React from 'react';
import { motion } from 'framer-motion';
import { DifficultyLevel, difficultyLabels, difficultyColors } from '@/hooks/useAdaptiveAI';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles, Zap, Flame, Crown } from 'lucide-react';

interface Props {
  difficulty: DifficultyLevel;
  masteryScore: number;
  compact?: boolean;
}

const icons: Record<DifficultyLevel, React.ReactNode> = {
  easy: <Sparkles className="w-3 h-3" />,
  medium: <Zap className="w-3 h-3" />,
  hard: <Flame className="w-3 h-3" />,
  expert: <Crown className="w-3 h-3" />,
};

export default function AdaptiveDifficultyBadge({ difficulty, masteryScore, compact }: Props) {
  const { language } = useLanguage();
  const color = difficultyColors[difficulty];
  const label = difficultyLabels[difficulty][language] || difficultyLabels[difficulty].en;

  return (
    <motion.div
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-display font-bold"
      style={{
        background: `${color}20`,
        color,
        border: `1.5px solid ${color}40`,
        boxShadow: `0 0 12px ${color}20`,
      }}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 400, damping: 15 }}
    >
      <motion.span
        animate={{ rotate: [0, 10, -10, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        {icons[difficulty]}
      </motion.span>
      {label}
      {!compact && (
        <span className="opacity-60 text-[10px]">{masteryScore}%</span>
      )}
    </motion.div>
  );
}
