import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { ProduceImage } from '@/components/ProduceImage';
import { playSound, playComboSound } from '@/utils/sounds';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, Star, Zap, Crown, Swords } from 'lucide-react';
import { Confetti } from '@/components/Confetti';

interface PlayerState {
  score: number;
  streak: number;
  correct: number;
  wrong: number;
  currentFruit: Fruit | null;
  options: Fruit[];
  answered: boolean;
  selectedId: string | null;
  isCorrect: boolean;
}

const ROUNDS = 8;
const ROUND_TIME = 60; // seconds total

const initPlayer = (shuffleArray: <T>(a: T[]) => T[], getRandomFruits: (n: number, ex?: string) => Fruit[]): PlayerState => {
  const fruit = fruits[Math.floor(Math.random() * fruits.length)];
  const wrong = getRandomFruits(3, fruit.id);
  return {
    score: 0, streak: 0, correct: 0, wrong: 0,
    currentFruit: fruit,
    options: shuffleArray([fruit, ...wrong]),
    answered: false, selectedId: null, isCorrect: false,
  };
};

interface MultiplayerGameProps {
  onEnd: () => void;
}

export default function MultiplayerGame({ onEnd }: MultiplayerGameProps) {
  const { shuffleArray, getRandomFruits, soundEnabled, addScore, discoverProduce } = useGame();
  const { t, language } = useLanguage();
  const isRTL = language === 'he' || language === 'ar';

  const [phase, setPhase] = useState<'countdown' | 'playing' | 'result'>('countdown');
  const [countdown, setCountdown] = useState(3);
  const [timeLeft, setTimeLeft] = useState(ROUND_TIME);
  const [p1, setP1] = useState<PlayerState>(() => initPlayer(shuffleArray, getRandomFruits));
  const [p2, setP2] = useState<PlayerState>(() => initPlayer(shuffleArray, getRandomFruits));
  const [round, setRound] = useState(1);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const labels = {
    player1: language === 'he' ? 'שחקן 1' : language === 'ar' ? 'لاعب 1' : 'Player 1',
    player2: language === 'he' ? 'שחקן 2' : language === 'ar' ? 'لاعب 2' : 'Player 2',
    vs: 'VS',
    ready: language === 'he' ? '!מוכנים' : language === 'ar' ? '!جاهزون' : 'Ready!',
    go: language === 'he' ? '!קדימה' : language === 'ar' ? '!انطلق' : 'GO!',
    wins: language === 'he' ? 'ניצח!' : language === 'ar' ? '!فاز' : 'Wins!',
    draw: language === 'he' ? '!תיקו' : language === 'ar' ? '!تعادل' : 'Draw!',
    playAgain: language === 'he' ? 'שחק שוב' : language === 'ar' ? 'العب مجدداً' : 'Play Again',
    back: language === 'he' ? 'חזרה' : language === 'ar' ? 'رجوع' : 'Back',
    round: language === 'he' ? 'סיבוב' : language === 'ar' ? 'جولة' : 'Round',
  };

  // Countdown phase
  useEffect(() => {
    if (phase !== 'countdown') return;
    if (countdown <= 0) {
      setPhase('playing');
      if (soundEnabled) playSound('gateOpen');
      return;
    }
    const t = setTimeout(() => {
      if (soundEnabled) playSound('countdownBeep');
      setCountdown(c => c - 1);
    }, 800);
    return () => clearTimeout(t);
  }, [phase, countdown, soundEnabled]);

  // Game timer
  useEffect(() => {
    if (phase !== 'playing') return;
    timerRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          setPhase('result');
          if (soundEnabled) playSound('victoryFanfare');
          return 0;
        }
        if (prev <= 6 && soundEnabled) playSound('timerTick');
        return prev - 1;
      });
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [phase, soundEnabled]);

  const nextQuestion = useCallback((playerNum: 1 | 2) => {
    const fruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrong = getRandomFruits(3, fruit.id);
    const newState: Partial<PlayerState> = {
      currentFruit: fruit,
      options: shuffleArray([fruit, ...wrong]),
      answered: false,
      selectedId: null,
      isCorrect: false,
    };
    if (playerNum === 1) setP1(prev => ({ ...prev, ...newState } as PlayerState));
    else setP2(prev => ({ ...prev, ...newState } as PlayerState));
  }, [shuffleArray, getRandomFruits]);

  const handleAnswer = useCallback((playerNum: 1 | 2, fruitId: string) => {
    if (phase !== 'playing') return;
    const setter = playerNum === 1 ? setP1 : setP2;
    setter(prev => {
      if (prev.answered || !prev.currentFruit) return prev;
      const correct = fruitId === prev.currentFruit.id;
      if (correct) {
        if (soundEnabled) { playSound('correct'); setTimeout(() => playSound('xpGain'), 200); }
        const newStreak = prev.streak + 1;
        if (newStreak >= 3 && soundEnabled) playComboSound(newStreak);
        const bonus = newStreak >= 5 ? 25 : newStreak >= 3 ? 15 : 10;
        discoverProduce(prev.currentFruit.id);
        return { ...prev, answered: true, selectedId: fruitId, isCorrect: true, score: prev.score + bonus, streak: newStreak, correct: prev.correct + 1 };
      } else {
        if (soundEnabled) playSound('incorrect');
        return { ...prev, answered: true, selectedId: fruitId, isCorrect: false, streak: 0, wrong: prev.wrong + 1 };
      }
    });
    // Auto advance after delay
    setTimeout(() => nextQuestion(playerNum), 900);
  }, [phase, soundEnabled, nextQuestion, discoverProduce]);

  const winner = p1.score > p2.score ? 1 : p2.score > p1.score ? 2 : 0;

  const handlePlayAgain = () => {
    setP1(initPlayer(shuffleArray, getRandomFruits));
    setP2(initPlayer(shuffleArray, getRandomFruits));
    setTimeLeft(ROUND_TIME);
    setCountdown(3);
    setRound(r => r + 1);
    setPhase('countdown');
  };

  // ─── COUNTDOWN OVERLAY ───
  if (phase === 'countdown') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center" style={{ background: 'hsl(var(--background) / 0.95)' }}>
        <AnimatePresence mode="wait">
          <motion.div
            key={countdown}
            className="flex flex-col items-center gap-4"
            initial={{ scale: 0, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            <Swords className="w-16 h-16 text-primary" />
            <span className="font-display text-8xl font-black text-primary drop-shadow-lg">
              {countdown === 0 ? labels.go : countdown}
            </span>
            <span className="font-display text-xl text-muted-foreground">{labels.ready}</span>
          </motion.div>
        </AnimatePresence>
      </div>
    );
  }

  // ─── RESULT SCREEN ───
  if (phase === 'result') {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'hsl(var(--background) / 0.97)' }}>
        <Confetti isActive={true} />
        <motion.div
          className="max-w-2xl w-full rounded-3xl p-8 text-center"
          style={{ background: 'hsl(var(--card) / 0.8)', backdropFilter: 'blur(20px)', border: '1px solid hsl(var(--border) / 0.3)' }}
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 18 }}
        >
          {/* Trophy */}
          <motion.div
            className="mx-auto mb-6"
            animate={{ y: [0, -10, 0], rotate: [0, -5, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Crown className="w-20 h-20 mx-auto" style={{ color: winner === 0 ? 'hsl(var(--primary))' : 'hsl(45 90% 55%)' }} />
          </motion.div>

          <h2 className="font-display text-3xl font-black mb-2 text-foreground">
            {winner === 0 ? labels.draw : `${winner === 1 ? labels.player1 : labels.player2} ${labels.wins}`}
          </h2>

          {/* Score comparison */}
          <div className="flex items-stretch gap-4 mt-8">
            {[{ p: p1, label: labels.player1, color: 'hsl(210 80% 55%)' }, { p: p2, label: labels.player2, color: 'hsl(340 80% 55%)' }].map(({ p, label, color }, idx) => (
              <motion.div
                key={idx}
                className="flex-1 rounded-2xl p-5 relative overflow-hidden"
                style={{
                  background: `hsl(var(--card) / 0.6)`,
                  border: winner === idx + 1 ? `2px solid ${color}` : '1px solid hsl(var(--border) / 0.2)',
                  boxShadow: winner === idx + 1 ? `0 0 30px ${color}40` : 'none',
                }}
                initial={{ x: idx === 0 ? -50 : 50, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.3 + idx * 0.15, type: 'spring' }}
              >
                {winner === idx + 1 && (
                  <motion.div className="absolute top-2 end-2" animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 1, repeat: Infinity }}>
                    <Trophy className="w-6 h-6" style={{ color }} />
                  </motion.div>
                )}
                <h3 className="font-display font-bold text-lg mb-3" style={{ color }}>{label}</h3>
                <div className="font-display text-5xl font-black mb-3 text-foreground">{p.score}</div>
                <div className="flex justify-center gap-4 text-sm text-muted-foreground font-display">
                  <span>✅ {p.correct}</span>
                  <span>❌ {p.wrong}</span>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3 mt-8 justify-center">
            <motion.button
              onClick={handlePlayAgain}
              className="px-8 py-3 rounded-full font-display font-bold text-base bg-primary text-primary-foreground"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              🔄 {labels.playAgain}
            </motion.button>
            <motion.button
              onClick={onEnd}
              className="px-6 py-3 rounded-full font-display font-medium text-sm text-muted-foreground"
              style={{ background: 'hsl(var(--muted) / 0.5)' }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {labels.back}
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // ─── SPLIT-SCREEN GAMEPLAY ───
  return (
    <div className="flex flex-col h-[calc(100vh-4rem)] overflow-hidden">
      {/* Top bar — timer & round */}
      <div className="flex items-center justify-center gap-4 py-2 px-4 relative z-20">
        <PlayerScoreBadge label={labels.player1} score={p1.score} streak={p1.streak} color="hsl(210 80% 55%)" side="left" />
        
        <div className="flex flex-col items-center gap-0.5">
          <motion.div
            className="font-display text-3xl font-black tabular-nums"
            style={{ color: timeLeft <= 10 ? 'hsl(0 80% 60%)' : 'hsl(var(--foreground))' }}
            animate={timeLeft <= 10 ? { scale: [1, 1.15, 1] } : {}}
            transition={{ duration: 0.5, repeat: Infinity }}
          >
            {timeLeft}s
          </motion.div>
          <span className="font-display text-xs text-muted-foreground">{labels.vs}</span>
        </div>

        <PlayerScoreBadge label={labels.player2} score={p2.score} streak={p2.streak} color="hsl(340 80% 55%)" side="right" />
      </div>

      {/* Split screen */}
      <div className={`flex-1 flex ${isRTL ? 'flex-row-reverse' : 'flex-row'} gap-1 overflow-hidden`}>
        <PlayerPanel
          player={p1}
          playerNum={1}
          color="hsl(210 80% 55%)"
          onAnswer={(id) => handleAnswer(1, id)}
          language={language}
          t={t}
        />
        
        {/* Divider */}
        <div className="w-1 flex-shrink-0 relative">
          <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, hsl(var(--primary) / 0.3), hsl(var(--primary) / 0.1), hsl(var(--primary) / 0.3))' }} />
          <motion.div
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full flex items-center justify-center z-10"
            style={{ background: 'hsl(var(--primary))', boxShadow: '0 0 20px hsl(var(--primary) / 0.5)' }}
            animate={{ scale: [1, 1.1, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <Swords className="w-4 h-4 text-primary-foreground" />
          </motion.div>
        </div>

        <PlayerPanel
          player={p2}
          playerNum={2}
          color="hsl(340 80% 55%)"
          onAnswer={(id) => handleAnswer(2, id)}
          language={language}
          t={t}
        />
      </div>
    </div>
  );
}

// ─── SUB-COMPONENTS ───

function PlayerScoreBadge({ label, score, streak, color, side }: { label: string; score: number; streak: number; color: string; side: 'left' | 'right' }) {
  return (
    <motion.div
      className="flex items-center gap-2 px-4 py-2 rounded-full"
      style={{ background: `${color}15`, border: `1px solid ${color}30` }}
      layout
    >
      <span className="font-display text-xs font-bold" style={{ color }}>{label}</span>
      <span className="font-display text-xl font-black text-foreground tabular-nums">{score}</span>
      {streak >= 3 && (
        <motion.div
          className="flex items-center gap-0.5"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 400 }}
        >
          <Zap className="w-3 h-3" style={{ color }} />
          <span className="font-display text-xs font-bold" style={{ color }}>{streak}x</span>
        </motion.div>
      )}
    </motion.div>
  );
}

function PlayerPanel({ player, playerNum, color, onAnswer, language, t }: {
  player: PlayerState;
  playerNum: 1 | 2;
  color: string;
  onAnswer: (fruitId: string) => void;
  language: string;
  t: (key: string) => string;
}) {
  if (!player.currentFruit) return null;

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-3 md:p-5 overflow-hidden relative">
      {/* Player accent glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: `radial-gradient(ellipse at ${playerNum === 1 ? '20%' : '80%'} 30%, ${color}08 0%, transparent 60%)` }}
      />

      {/* Question */}
      <motion.p
        className="font-display font-bold text-sm md:text-base text-center mb-3 text-foreground"
        key={`q-${player.currentFruit.id}`}
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {t('whatFruitIsThis')}
      </motion.p>

      {/* Fruit display */}
      <AnimatePresence mode="wait">
        <motion.div
          key={player.currentFruit.id}
          className="w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center mb-4 relative"
          style={{
            background: `radial-gradient(circle at 35% 35%, ${player.currentFruit.color}50 0%, ${player.currentFruit.color}20 60%, transparent 100%)`,
            boxShadow: `0 12px 30px -8px ${player.currentFruit.color}60`,
          }}
          initial={{ scale: 0, rotateY: -90 }}
          animate={{ scale: 1, rotateY: 0 }}
          exit={{ scale: 0, rotateY: 90 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        >
          <motion.div animate={{ y: [0, -4, 0] }} transition={{ duration: 2, repeat: Infinity }}>
            <ProduceImage id={player.currentFruit.id} emoji={player.currentFruit.emoji} size="xl" />
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Options — 2x2 grid */}
      <div className="grid grid-cols-2 gap-2 w-full max-w-xs">
        {player.options.map((opt, idx) => {
          const variant = !player.answered ? 'idle'
            : opt.id === player.currentFruit?.id ? 'correct'
            : opt.id === player.selectedId ? 'wrong'
            : 'dim';
          return (
            <motion.button
              key={`${opt.id}-${player.currentFruit?.id}`}
              onClick={() => onAnswer(opt.id)}
              disabled={player.answered}
              className={`
                py-3 px-3 rounded-xl font-display font-semibold text-sm md:text-base
                flex items-center gap-2 justify-center transition-all
                ${variant === 'correct' ? 'ring-2 ring-correct bg-correct/20' : ''}
                ${variant === 'wrong' ? 'ring-2 ring-incorrect bg-incorrect/20' : ''}
                ${variant === 'dim' ? 'opacity-40' : ''}
                ${variant === 'idle' ? 'hover:scale-105 active:scale-95' : ''}
              `}
              style={{
                background: variant === 'idle' ? 'hsl(var(--card) / 0.7)' : undefined,
                border: variant === 'idle' ? '1px solid hsl(var(--border) / 0.3)' : undefined,
                boxShadow: variant === 'correct' ? `0 0 20px hsl(var(--correct) / 0.3)` : undefined,
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
            >
              <ProduceImage id={opt.id} emoji={opt.emoji} size="xs" />
              <span className="text-foreground truncate">{t(opt.nameKey)}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Streak indicator */}
      {player.streak >= 2 && (
        <motion.div
          className="mt-3 flex items-center gap-1 font-display text-xs font-bold"
          style={{ color }}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
        >
          <Zap className="w-3 h-3" /> {player.streak}x {language === 'he' ? 'רצף' : language === 'ar' ? 'تتابع' : 'streak'}!
        </motion.div>
      )}

      {/* Flash feedback */}
      <AnimatePresence>
        {player.answered && (
          <motion.div
            className="absolute inset-0 pointer-events-none rounded-2xl"
            style={{ background: player.isCorrect ? `${color}10` : 'hsl(0 80% 50% / 0.05)' }}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
        )}
      </AnimatePresence>

      {/* Correct/wrong big icon */}
      <AnimatePresence>
        {player.answered && (
          <motion.div
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none z-20"
            initial={{ scale: 0, rotate: -30 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          >
            <span className="text-5xl md:text-6xl drop-shadow-lg">{player.isCorrect ? '✅' : '❌'}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
