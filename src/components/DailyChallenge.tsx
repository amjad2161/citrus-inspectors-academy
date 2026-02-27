import { motion, AnimatePresence } from "framer-motion";
import { useState, useMemo } from "react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useGame, GameType } from "@/contexts/GameContext";
import { playSound } from "@/utils/sounds";
import { Zap, Gift, Clock, Sparkles } from "lucide-react";

interface DailyChallengeData {
  emoji: string;
  gameType: GameType;
  title: Record<string, string>;
  description: Record<string, string>;
  target: number;
  xpReward: number;
}

const challenges: DailyChallengeData[] = [
  { emoji: '🔍', gameType: 'visualId', title: { he: 'מפקח פירות', ar: 'مفتش الفواكه', en: 'Fruit Inspector' }, description: { he: 'זהה 5 פירות נכון', ar: 'تعرّف على 5 فواكه بشكل صحيح', en: 'Identify 5 fruits correctly' }, target: 5, xpReward: 30 },
  { emoji: '🔗', gameType: 'matching', title: { he: 'שליט ההתאמות', ar: 'ملك المطابقة', en: 'Match Master' }, description: { he: 'התאם 4 זוגות בלי טעויות', ar: 'اربط 4 أزواج بدون أخطاء', en: 'Match 4 pairs without mistakes' }, target: 4, xpReward: 35 },
  { emoji: '🔤', gameType: 'letterBox', title: { he: 'בונה מילים', ar: 'بنّاء الكلمات', en: 'Word Builder' }, description: { he: 'בנה 3 מילים נכון', ar: 'ابنِ 3 كلمات بشكل صحيح', en: 'Build 3 words correctly' }, target: 3, xpReward: 40 },
  { emoji: '🧠', gameType: 'memory', title: { he: 'אלוף הזיכרון', ar: 'بطل الذاكرة', en: 'Memory Champ' }, description: { he: 'סיים סיבוב זיכרון', ar: 'أكمل جولة ذاكرة', en: 'Complete a memory round' }, target: 1, xpReward: 25 },
  { emoji: '❓', gameType: 'trivia', title: { he: 'חכם הפרדס', ar: 'حكيم البستان', en: 'Orchard Sage' }, description: { he: 'ענה נכון על 5 שאלות', ar: 'أجب على 5 أسئلة بشكل صحيح', en: 'Answer 5 questions correctly' }, target: 5, xpReward: 35 },
];

const DailyChallenge = ({ onSelectGame }: { onSelectGame: (game: GameType) => void }) => {
  const { language } = useLanguage();
  const { gamesPlayed, correctAnswers } = useGame();
  const [claimed, setClaimed] = useState(() => {
    const saved = localStorage.getItem('orchard-daily-claimed');
    if (!saved) return false;
    return saved === new Date().toISOString().slice(0, 10);
  });

  const challenge = useMemo(() => {
    const today = new Date().toISOString().slice(0, 10);
    let hash = 0;
    for (let i = 0; i < today.length; i++) {
      hash = ((hash << 5) - hash) + today.charCodeAt(i);
      hash |= 0;
    }
    return challenges[Math.abs(hash) % challenges.length];
  }, []);

  const progress = Math.min(gamesPlayed, challenge.target);
  const isComplete = progress >= challenge.target;
  const pct = (progress / challenge.target) * 100;

  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  const hoursLeft = Math.floor((midnight.getTime() - now.getTime()) / 3600000);

  const handleClaim = () => {
    if (!isComplete || claimed) return;
    playSound('complete');
    setClaimed(true);
    localStorage.setItem('orchard-daily-claimed', new Date().toISOString().slice(0, 10));
  };

  const handleGo = () => {
    playSound('cardSelect');
    onSelectGame(challenge.gameType);
  };

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="relative overflow-hidden rounded-2xl border border-border/50 p-4"
      style={{ background: 'hsl(var(--card))', boxShadow: 'var(--shadow-card)' }}
    >
      {/* Shimmer BG */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: isComplete
            ? "linear-gradient(135deg, hsl(var(--success) / 0.08), hsl(var(--gold) / 0.08))"
            : "linear-gradient(135deg, hsl(var(--primary) / 0.05), hsl(var(--gold) / 0.05))",
        }}
      />

      {isComplete && !claimed && (
        <>
          {[...Array(6)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-1.5 h-1.5 rounded-full bg-gold"
              style={{ left: `${15 + i * 15}%`, top: `${20 + (i % 3) * 25}%` }}
              animate={{ y: [0, -10, 0], opacity: [0.3, 1, 0.3], scale: [0.8, 1.3, 0.8] }}
              transition={{ duration: 1.5 + i * 0.3, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </>
      )}

      <div className="relative z-10">
        {/* Header */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <motion.div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-xl shadow-md"
              style={{ background: 'var(--gradient-premium)' }}
              animate={isComplete && !claimed ? { rotate: [0, -10, 10, 0], scale: [1, 1.15, 1] } : { rotate: [0, 3, -3, 0] }}
              transition={{ duration: isComplete ? 1.5 : 4, repeat: Infinity }}
            >
              {challenge.emoji}
            </motion.div>
            <div>
              <h3 className="font-display font-bold text-base leading-tight">{challenge.title[language]}</h3>
              <p className="text-xs text-muted-foreground font-display">
                {language === 'he' ? 'אתגר יומי' : language === 'ar' ? 'تحدي يومي' : 'Daily Challenge'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {!isComplete && (
              <div className="flex items-center gap-1 text-muted-foreground text-xs font-display bg-muted/40 rounded-full px-2.5 py-1">
                <Clock className="w-3 h-3" /><span>{hoursLeft}h</span>
              </div>
            )}
            <motion.div
              className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-display font-bold ${
                claimed ? "bg-success/15 text-success" : isComplete ? "bg-gold/20 text-gold" : "bg-primary/10 text-primary"
              }`}
              animate={isComplete && !claimed ? { scale: [1, 1.08, 1] } : {}}
              transition={{ duration: 1.2, repeat: Infinity }}
            >
              <Zap className="w-3 h-3" /><span>+{challenge.xpReward} XP</span>
            </motion.div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-3">{challenge.description[language]}</p>

        {/* Progress bar */}
        <div className="mb-3">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-xs font-display font-semibold text-muted-foreground">
              {language === 'he' ? 'התקדמות' : language === 'ar' ? 'التقدم' : 'Progress'}
            </span>
            <span className="text-xs font-display font-bold">{progress}/{challenge.target}</span>
          </div>
          <div className="h-4 rounded-full overflow-hidden bg-muted relative">
            <motion.div
              className="h-full rounded-full relative overflow-hidden"
              style={{
                background: isComplete
                  ? "linear-gradient(90deg, hsl(var(--success)), hsl(var(--primary)))"
                  : "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--gold)))",
              }}
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
            >
              <motion.div
                className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent"
                animate={{ x: ["-100%", "200%"] }}
                transition={{ duration: 2, repeat: Infinity, repeatDelay: 1 }}
              />
            </motion.div>
          </div>
        </div>

        {/* Action */}
        <AnimatePresence mode="wait">
          {claimed ? (
            <motion.div key="claimed" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              className="flex items-center justify-center gap-2 py-2.5 rounded-xl bg-success/10 text-success font-display font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              {language === 'he' ? 'הושלם! 🎉' : language === 'ar' ? 'مكتمل! 🎉' : 'Completed! 🎉'}
            </motion.div>
          ) : isComplete ? (
            <motion.button key="claim" whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }} onClick={handleClaim}
              className="w-full py-3 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 text-primary-foreground shadow-lg relative overflow-hidden"
              style={{ background: "linear-gradient(135deg, hsl(var(--success)), hsl(var(--primary)))" }}>
              <Gift className="w-4 h-4" />
              {language === 'he' ? `קבל ${challenge.xpReward} XP! 🎁` : language === 'ar' ? `اجمع ${challenge.xpReward} XP! 🎁` : `Claim ${challenge.xpReward} XP! 🎁`}
            </motion.button>
          ) : (
            <motion.button key="go" whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.97 }} onClick={handleGo}
              className="w-full py-3 rounded-xl font-display font-bold text-sm flex items-center justify-center gap-2 text-primary-foreground shadow-md relative overflow-hidden"
              style={{ background: 'var(--gradient-premium)' }}>
              {language === 'he' ? 'בואו נשחק!' : language === 'ar' ? 'هيا نلعب!' : "Let's Go!"}
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

export default DailyChallenge;