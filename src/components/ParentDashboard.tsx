import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { useAdaptiveAI, difficultyLabels, difficultyColors } from '@/hooks/useAdaptiveAI';
import { getLevel, getLevelTitle } from './XPSystem';
import { X, Brain, Target, TrendingUp, Shield, Sparkles, BookOpen, Flame, Trophy, Lightbulb, Star, ArrowRight } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, Cell, RadialBarChart, RadialBar } from 'recharts';

const translations = {
  title: { he: 'פורטל הורים', ar: 'بوابة الوالدين', en: 'Parent Portal' },
  subtitle: { he: 'מעקב התפתחות ותובנות AI', ar: 'متابعة التطور ورؤى الذكاء الاصطناعي', en: 'Development Tracking & AI Insights' },
  mastery: { he: 'שליטה כללית', ar: 'الإتقان العام', en: 'Overall Mastery' },
  gameBreakdown: { he: 'פירוט לפי משחק', ar: 'التفصيل حسب اللعبة', en: 'Game Breakdown' },
  aiInsights: { he: 'תובנות AI', ar: 'رؤى الذكاء الاصطناعي', en: 'AI Insights' },
  suggestedNext: { he: 'משחק מומלץ הבא', ar: 'اللعبة التالية المقترحة', en: 'Suggested Next Game' },
  learningPath: { he: 'מסלול למידה', ar: 'مسار التعلم', en: 'Learning Path' },
  difficulty: { he: 'רמת קושי', ar: 'مستوى الصعوبة', en: 'Difficulty' },
  accuracy: { he: 'דיוק', ar: 'الدقة', en: 'Accuracy' },
  attempts: { he: 'ניסיונות', ar: 'محاولات', en: 'Attempts' },
  strengths: { he: 'נקודות חוזק', ar: 'نقاط القوة', en: 'Strengths' },
  areasToImprove: { he: 'תחומים לשיפור', ar: 'مجالات للتحسين', en: 'Areas to Improve' },
  timeSpent: { he: 'זמן תגובה ממוצע', ar: 'متوسط وقت الاستجابة', en: 'Avg Response Time' },
  noData: { he: 'עדיין אין נתונים. התחילו לשחק!', ar: 'لا توجد بيانات بعد. ابدأوا اللعب!', en: 'No data yet. Start playing!' },
};

const gameNameMap: Record<string, Record<string, string>> = {
  visualId: { he: 'זיהוי', ar: 'تعرّف', en: 'Visual ID' },
  matching: { he: 'התאמה', ar: 'مطابقة', en: 'Matching' },
  letterBox: { he: 'אותיות', ar: 'حروف', en: 'Letters' },
  sorting: { he: 'מיון', ar: 'تصنيف', en: 'Sorting' },
  memory: { he: 'זיכרון', ar: 'ذاكرة', en: 'Memory' },
  bossMode: { he: 'בוס', ar: 'بوس', en: 'Boss' },
  juiceSqueeze: { he: 'מיץ', ar: 'عصير', en: 'Juice' },
  trivia: { he: 'טריוויה', ar: 'معلومات', en: 'Trivia' },
};

interface Props { onClose: () => void; }

export default function ParentDashboard({ onClose }: Props) {
  const { totalScore, gamesPlayed, perfectGames, maxStreak, discoveredProduce, ageGroup } = useGame();
  const { language } = useLanguage();
  const adaptive = useAdaptiveAI(ageGroup);
  const breakdown = adaptive.getMasteryBreakdown();
  const levelInfo = getLevel(totalScore);

  const chartData = useMemo(() => {
    return breakdown.map(item => ({
      name: gameNameMap[item.game]?.[language] || item.game,
      mastery: item.masteryScore,
      accuracy: item.totalAttempts > 0 ? Math.round((item.correctAttempts / item.totalAttempts) * 100) : 0,
      attempts: item.totalAttempts,
      color: difficultyColors[item.difficulty],
    }));
  }, [breakdown, language]);

  const strengths = breakdown.filter(b => b.masteryScore >= 60).sort((a, b) => b.masteryScore - a.masteryScore);
  const weakAreas = breakdown.filter(b => b.masteryScore < 40 && b.totalAttempts > 0).sort((a, b) => a.masteryScore - b.masteryScore);

  const generateInsight = () => {
    if (gamesPlayed === 0) return translations.noData[language];
    const insights = [];
    if (strengths.length > 0) {
      const topGame = gameNameMap[strengths[0].game]?.[language] || strengths[0].game;
      insights.push(language === 'he' ? `${topGame} הוא המשחק החזק ביותר (${strengths[0].masteryScore}% שליטה)` :
        language === 'ar' ? `${topGame} هي اللعبة الأقوى (${strengths[0].masteryScore}% إتقان)` :
        `${topGame} is the strongest game (${strengths[0].masteryScore}% mastery)`);
    }
    if (weakAreas.length > 0) {
      const weakGame = gameNameMap[weakAreas[0].game]?.[language] || weakAreas[0].game;
      insights.push(language === 'he' ? `מומלץ לתרגל עוד ${weakGame}` :
        language === 'ar' ? `ننصح بالتدرب أكثر على ${weakGame}` :
        `More practice recommended in ${weakGame}`);
    }
    if (maxStreak >= 5) {
      insights.push(language === 'he' ? `רצף שיא מרשים של ${maxStreak}! עקביות מצוינת` :
        language === 'ar' ? `سلسلة قياسية مبهرة بـ ${maxStreak}! اتساق ممتاز` :
        `Impressive streak record of ${maxStreak}! Excellent consistency`);
    }
    return insights.join('. ') || (language === 'he' ? 'ממשיכים לשחק לצבור נתונים!' : language === 'ar' ? 'استمروا في اللعب لجمع البيانات!' : 'Keep playing to gather data!');
  };

  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4"
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <motion.div
        className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-border/50 p-6"
        style={{ background: 'hsl(var(--card))', boxShadow: 'var(--shadow-elevated)' }}
        initial={{ scale: 0.8, y: 50 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.8, y: 50 }}
        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      >
        <button onClick={onClose} className="absolute top-4 end-4 p-2 rounded-xl hover:bg-muted transition-colors">
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center" style={{ background: 'var(--gradient-premium)' }}>
            <Shield className="w-6 h-6 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-display font-bold text-foreground">{translations.title[language]}</h2>
            <p className="text-sm text-muted-foreground">{translations.subtitle[language]}</p>
          </div>
        </div>

        {/* Overall mastery ring */}
        <motion.div className="flex items-center gap-6 mb-6 p-4 rounded-2xl" style={{ background: 'hsl(var(--muted) / 0.3)' }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="relative w-24 h-24 flex-shrink-0">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
              <motion.circle cx="50" cy="50" r="42" fill="none" stroke="hsl(var(--primary))" strokeWidth="8" strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 42}`}
                initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - adaptive.overallMastery / 100) }}
                transition={{ duration: 1.5, ease: 'easeOut', delay: 0.5 }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-display font-bold">{adaptive.overallMastery}%</span>
              <span className="text-[9px] text-muted-foreground">{translations.mastery[language]}</span>
            </div>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-2">
            <StatMini icon={<Star className="w-4 h-4" />} label="XP" value={totalScore} />
            <StatMini icon={<Target className="w-4 h-4" />} label={translations.accuracy[language]} value={`Lv${levelInfo.level}`} />
            <StatMini icon={<Flame className="w-4 h-4" />} label={translations.attempts[language]} value={gamesPlayed} />
            <StatMini icon={<BookOpen className="w-4 h-4" />} label={`${discoveredProduce.length}/20`} value={`${Math.round(discoveredProduce.length / 20 * 100)}%`} />
          </div>
        </motion.div>

        {/* Game mastery chart */}
        <motion.div className="mb-6 p-4 rounded-2xl" style={{ background: 'hsl(var(--muted) / 0.3)' }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
          <h3 className="text-sm font-display font-bold mb-3 flex items-center gap-2">
            <Brain className="w-4 h-4 text-primary" /> {translations.gameBreakdown[language]}
          </h3>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} barSize={20}>
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} />
                <YAxis hide domain={[0, 100]} />
                <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '12px', fontSize: 12 }} />
                <Bar dataKey="mastery" radius={[6, 6, 0, 0]}>
                  {chartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Difficulty badges */}
          <div className="flex flex-wrap gap-2 mt-3">
            {breakdown.filter(b => b.totalAttempts > 0).map(b => (
              <div key={b.game} className="flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-bold"
                style={{ background: `${difficultyColors[b.difficulty]}20`, color: difficultyColors[b.difficulty] }}>
                {gameNameMap[b.game]?.[language] || b.game}: {difficultyLabels[b.difficulty][language]}
              </div>
            ))}
          </div>
        </motion.div>

        {/* AI Insights */}
        <motion.div className="mb-6 p-4 rounded-2xl" style={{ background: 'hsl(var(--primary) / 0.08)' }}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
          <h3 className="text-sm font-display font-bold mb-2 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-primary" /> {translations.aiInsights[language]}
          </h3>
          <p className="text-sm text-foreground/80 leading-relaxed">{generateInsight()}</p>
        </motion.div>

        {/* Learning Path */}
        {adaptive.learningPath.length > 0 && (
          <motion.div className="p-4 rounded-2xl" style={{ background: 'hsl(var(--muted) / 0.3)' }}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.8 }}>
            <h3 className="text-sm font-display font-bold mb-3 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-primary" /> {translations.learningPath[language]}
            </h3>
            <div className="flex items-center gap-2 flex-wrap">
              {adaptive.learningPath.map((game, i) => (
                <React.Fragment key={game}>
                  <div className="px-3 py-1.5 rounded-xl text-xs font-bold"
                    style={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))' }}>
                    {gameNameMap[game]?.[language] || game}
                  </div>
                  {i < adaptive.learningPath.length - 1 && (
                    <ArrowRight className="w-3 h-3 text-muted-foreground" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
}

function StatMini({ icon, label, value }: { icon: React.ReactNode; label: string; value: string | number }) {
  return (
    <div className="flex items-center gap-2 p-2 rounded-xl" style={{ background: 'hsl(var(--card) / 0.5)' }}>
      <div className="text-primary">{icon}</div>
      <div>
        <div className="text-xs font-bold text-foreground">{value}</div>
        <div className="text-[9px] text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}
