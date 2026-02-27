import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles, Star, TrendingUp } from 'lucide-react';

// XP thresholds for each level
const LEVEL_THRESHOLDS = [0, 50, 120, 220, 350, 520, 730, 1000, 1350, 1800, 2400, 3200, 4200, 5500, 7200, 9500];

export function getLevel(totalXP: number): { level: number; currentXP: number; nextThreshold: number; prevThreshold: number; progress: number } {
  let level = 1;
  for (let i = 1; i < LEVEL_THRESHOLDS.length; i++) {
    if (totalXP >= LEVEL_THRESHOLDS[i]) level = i + 1;
    else break;
  }
  const prevThreshold = LEVEL_THRESHOLDS[Math.min(level - 1, LEVEL_THRESHOLDS.length - 1)] || 0;
  const nextThreshold = LEVEL_THRESHOLDS[Math.min(level, LEVEL_THRESHOLDS.length - 1)] || prevThreshold + 500;
  const currentXP = totalXP - prevThreshold;
  const needed = nextThreshold - prevThreshold;
  const progress = needed > 0 ? Math.min((currentXP / needed) * 100, 100) : 100;
  return { level, currentXP, nextThreshold, prevThreshold, progress };
}

const levelTitles: Record<string, { he: string; ar: string; en: string }> = {
  '1': { he: 'נבט', ar: 'بذرة', en: 'Seedling' },
  '2': { he: 'שתיל', ar: 'شتلة', en: 'Sprout' },
  '3': { he: 'גזע צעיר', ar: 'جذع صغير', en: 'Sapling' },
  '4': { he: 'עץ פורח', ar: 'شجرة مزهرة', en: 'Blooming Tree' },
  '5': { he: 'עץ פרי', ar: 'شجرة فاكهة', en: 'Fruit Tree' },
  '6': { he: 'פרדסן', ar: 'بستاني', en: 'Orchardist' },
  '7': { he: 'מומחה פרדס', ar: 'خبير بستان', en: 'Orchard Expert' },
  '8': { he: 'אלוף הפרדס', ar: 'بطل البستان', en: 'Orchard Champion' },
  '9': { he: 'שומר הפרדס', ar: 'حارس البستان', en: 'Orchard Guardian' },
  '10': { he: 'אגדת הפרדס', ar: 'أسطورة البستان', en: 'Orchard Legend' },
};

export function getLevelTitle(level: number, language: 'he' | 'ar' | 'en'): string {
  const key = String(Math.min(level, 10));
  return levelTitles[key]?.[language] || levelTitles['1'][language];
}

// Floating XP popup that appears on score gain
export function XPPopup({ points, x, y }: { points: number; x: number; y: number }) {
  return (
    <motion.div
      className="fixed pointer-events-none z-50 font-display font-bold text-2xl"
      style={{ left: x, top: y }}
      initial={{ opacity: 1, y: 0, scale: 0.5 }}
      animate={{ opacity: 0, y: -80, scale: 1.3 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1, ease: 'easeOut' }}
    >
      <span className="text-gradient drop-shadow-lg">+{points} XP</span>
    </motion.div>
  );
}

// Level up celebration overlay
export function LevelUpCelebration({ level, language, onClose }: { level: number; language: 'he' | 'ar' | 'en'; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const title = getLevelTitle(level, language);

  return (
    <motion.div
      className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Radial burst background */}
      <motion.div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)' }}
        initial={{ scale: 0 }}
        animate={{ scale: 2.5 }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />

      <motion.div
        className="relative flex flex-col items-center gap-4 p-10 rounded-3xl"
        style={{ background: 'hsl(var(--card) / 0.95)', backdropFilter: 'blur(20px)', boxShadow: 'var(--shadow-glow)' }}
        initial={{ scale: 0, rotateY: -90 }}
        animate={{ scale: 1, rotateY: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
      >
        {/* Sparkle ring */}
        <motion.div
          className="absolute -inset-4 rounded-[2rem] border-2 border-primary/30"
          animate={{ rotate: 360 }}
          transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
        />

        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', delay: 0.4 }}
        >
          <div className="w-20 h-20 rounded-full flex items-center justify-center" style={{ background: 'var(--gradient-premium)' }}>
            <Star className="w-10 h-10 text-white" fill="white" />
          </div>
        </motion.div>

        <motion.h2
          className="text-3xl font-display font-bold text-gradient"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          {language === 'he' ? 'עלית רמה!' : language === 'ar' ? 'ارتقيت مستوى!' : 'Level Up!'}
        </motion.h2>

        <motion.div
          className="text-6xl font-display font-bold text-primary"
          initial={{ opacity: 0, scale: 3 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: 'spring', delay: 0.8 }}
        >
          {level}
        </motion.div>

        <motion.p
          className="text-lg text-muted-foreground font-display"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          {title}
        </motion.p>
      </motion.div>
    </motion.div>
  );
}

// XP Bar component for the header
export function XPBar() {
  const { totalScore } = useGame();
  const { language } = useLanguage();
  const info = getLevel(totalScore);
  const title = getLevelTitle(info.level, language);

  return (
    <div className="flex items-center gap-3 w-full max-w-xs">
      {/* Level badge */}
      <div
        className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold shrink-0"
        style={{ background: 'var(--gradient-premium)', color: 'white', boxShadow: 'var(--shadow-soft)' }}
      >
        {info.level}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-0.5">
          <span className="text-xs font-display font-bold text-foreground truncate">{title}</span>
          <span className="text-[10px] text-muted-foreground font-bold">{totalScore} XP</span>
        </div>
        <div className="h-2 rounded-full overflow-hidden" style={{ background: 'hsl(var(--muted))' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'var(--gradient-premium)' }}
            initial={{ width: 0 }}
            animate={{ width: `${info.progress}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </div>
    </div>
  );
}
