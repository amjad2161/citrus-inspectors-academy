import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { getLevel, getLevelTitle } from './XPSystem';
import { X, Star, Flame, Target, Trophy, TrendingUp, BookOpen, Zap } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts';

const translations = {
  myStats: { he: 'הסטטיסטיקות שלי', ar: 'إحصائياتي', en: 'My Stats' },
  totalXP: { he: 'XP כולל', ar: 'XP الكلي', en: 'Total XP' },
  level: { he: 'רמה', ar: 'المستوى', en: 'Level' },
  gamesPlayed: { he: 'משחקים', ar: 'ألعاب', en: 'Games' },
  perfectGames: { he: 'מושלמים', ar: 'مثالية', en: 'Perfect' },
  bestStreak: { he: 'רצף שיא', ar: 'أفضل سلسلة', en: 'Best Streak' },
  discovered: { he: 'גילויים', ar: 'اكتشافات', en: 'Discovered' },
  achievements: { he: 'הישגים', ar: 'إنجازات', en: 'Achievements' },
  weeklyProgress: { he: 'התקדמות שבועית', ar: 'التقدم الأسبوعي', en: 'Weekly Progress' },
  bosses: { he: 'בוסים', ar: 'وحوش', en: 'Bosses' },
};

// Generate mock weekly progress from persisted stats
function generateWeeklyData(totalScore: number) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const today = new Date().getDay();
  return days.map((day, i) => {
    const isToday = i === today;
    const isPast = i < today;
    const score = isPast ? Math.floor((totalScore / 7) * (0.5 + Math.random())) : isToday ? totalScore % 200 : 0;
    return { day, xp: score };
  });
}

interface StatsPanelProps {
  onClose: () => void;
}

export default function StatsPanel({ onClose }: StatsPanelProps) {
  const { totalScore, gamesPlayed, perfectGames, maxStreak, bossesDefeated, unlockedAchievements, discoveredProduce } = useGame();
  const { language } = useLanguage();
  const levelInfo = getLevel(totalScore);
  const title = getLevelTitle(levelInfo.level, language);
  const weeklyData = useMemo(() => generateWeeklyData(totalScore), [totalScore]);

  const stats = [
    { icon: <Star className="w-5 h-5" />, label: translations.totalXP[language], value: totalScore, color: 'hsl(var(--primary))' },
    { icon: <Zap className="w-5 h-5" />, label: translations.level[language], value: `${levelInfo.level} — ${title}`, color: 'hsl(var(--gold))' },
    { icon: <Target className="w-5 h-5" />, label: translations.gamesPlayed[language], value: gamesPlayed, color: 'hsl(var(--accent))' },
    { icon: <Trophy className="w-5 h-5" />, label: translations.perfectGames[language], value: perfectGames, color: 'hsl(var(--secondary))' },
    { icon: <Flame className="w-5 h-5" />, label: translations.bestStreak[language], value: maxStreak, color: 'hsl(var(--destructive))' },
    { icon: <BookOpen className="w-5 h-5" />, label: translations.discovered[language], value: `${discoveredProduce.length}/20`, color: 'hsl(var(--success))' },
  ];

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Backdrop */}
      <motion.div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />

      {/* Panel */}
      <motion.div
        className="relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-3xl border border-border/50 p-6"
        style={{ background: 'hsl(var(--card))', boxShadow: 'var(--shadow-elevated)' }}
        initial={{ scale: 0.8, y: 50, rotateX: -10 }}
        animate={{ scale: 1, y: 0, rotateX: 0 }}
        exit={{ scale: 0.8, y: 50 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        {/* Close button */}
        <button onClick={onClose} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-muted transition-colors">
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'var(--gradient-premium)' }}>
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">{translations.myStats[language]}</h2>
            <p className="text-sm text-muted-foreground">{translations.level[language]} {levelInfo.level} — {title}</p>
          </div>
        </div>

        {/* XP progress ring */}
        <motion.div className="flex justify-center mb-6" initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}>
          <div className="relative w-32 h-32">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="6" />
              <motion.circle
                cx="50" cy="50" r="42" fill="none"
                stroke="url(#xpGradient)" strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - levelInfo.progress / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }}
              />
              <defs>
                <linearGradient id="xpGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="hsl(var(--primary))" />
                  <stop offset="50%" stopColor="hsl(var(--secondary))" />
                  <stop offset="100%" stopColor="hsl(var(--accent))" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-display font-bold text-foreground">{levelInfo.level}</span>
              <span className="text-[10px] text-muted-foreground font-bold">{Math.round(levelInfo.progress)}%</span>
            </div>
          </div>
        </motion.div>

        {/* Stats grid */}
        <div className="grid grid-cols-3 gap-3 mb-6">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              className="flex flex-col items-center gap-1 p-3 rounded-2xl"
              style={{ background: 'hsl(var(--muted) / 0.5)' }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.08 }}
            >
              <div className="p-1.5 rounded-lg" style={{ color: stat.color }}>
                {stat.icon}
              </div>
              <span className="text-lg font-bold text-foreground">{stat.value}</span>
              <span className="text-[10px] text-muted-foreground text-center leading-tight">{stat.label}</span>
            </motion.div>
          ))}
        </div>

        {/* Weekly progress chart */}
        <motion.div
          className="p-4 rounded-2xl"
          style={{ background: 'hsl(var(--muted) / 0.3)' }}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          <h3 className="text-sm font-display font-bold text-foreground mb-3">{translations.weeklyProgress[language]}</h3>
          <div className="h-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyData}>
                <defs>
                  <linearGradient id="xpArea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis hide />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: 12 }}
                  labelStyle={{ fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="xp" stroke="hsl(var(--primary))" fill="url(#xpArea)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Achievements count */}
        <motion.div
          className="mt-4 flex items-center justify-between p-3 rounded-2xl"
          style={{ background: 'hsl(var(--muted) / 0.3)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <div className="flex items-center gap-2">
            <Trophy className="w-4 h-4 text-primary" />
            <span className="text-sm font-bold">{translations.achievements[language]}</span>
          </div>
          <span className="badge-gold">{unlockedAchievements.length}</span>
        </motion.div>
      </motion.div>
    </motion.div>
  );
}
