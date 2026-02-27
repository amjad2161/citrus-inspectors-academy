import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, playComboSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import { Heart, Zap, Shield, Crown, Sparkles, Star, Swords } from 'lucide-react';
import { Button } from '@/components/ui/button';
import citrusBoss from '@/assets/citrus-boss.png';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { motion, AnimatePresence } from 'framer-motion';

interface BossState {
  maxHealth: number;
  currentHealth: number;
  isHit: boolean;
  isDefeated: boolean;
  phase: 1 | 2 | 3;
}

const translations = {
  bossTitle: { he: 'מלך ההדרים הרשע!', ar: 'ملك الحمضيات الشرير!', en: 'The Evil Citrus King!' },
  classVsBoss: { he: 'הכיתה נגד הבוס', ar: 'الفصل ضد البوس', en: 'Class vs. Boss' },
  bossHealth: { he: 'בריאות הבוס', ar: 'صحة البوس', en: 'Boss Health' },
  answerToAttack: { he: 'ענו נכון כדי לתקוף!', ar: 'أجب بشكل صحيح للهجوم!', en: 'Answer correctly to attack!' },
  bossDefeated: { he: 'ניצחתם את הבוס!', ar: 'هزمتم البوس!', en: 'You defeated the Boss!' },
  playAgain: { he: 'שחקו שוב', ar: 'العب مرة أخرى', en: 'Play Again' },
  phase: { he: 'שלב', ar: 'مرحلة', en: 'Phase' },
  criticalHit: { he: 'מכה קריטית!', ar: 'ضربة حاسمة!', en: 'Critical Hit!' },
};

export function BossModeGame() {
  const { 
    addScore, incrementStreak, resetStreak, streak, maxStreak,
    shuffleArray, soundEnabled, defeatBoss, discoverProduce,
  } = useGame();
  const { t, language } = useLanguage();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);

  const [boss, setBoss] = useState<BossState>({
    maxHealth: 100, currentHealth: 100, isHit: false, isDefeated: false, phase: 1,
  });

  const [currentFruit, setCurrentFruit] = useState<Fruit | null>(null);
  const [options, setOptions] = useState<Fruit[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [damageText, setDamageText] = useState<{ value: number; critical: boolean } | null>(null);
  const [shakeScreen, setShakeScreen] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);

  const generateQuestion = useCallback(() => {
    const correctFruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrongOptions = shuffleArray(fruits.filter(f => f.id !== correctFruit.id)).slice(0, 3);
    const allOptions = shuffleArray([correctFruit, ...wrongOptions]);
    setCurrentFruit(correctFruit); setOptions(allOptions); setSelectedOption(null); setIsAnswered(false);
  }, [shuffleArray]);

  useEffect(() => { generateQuestion(); initAudio(); }, []);

  const handleSelect = (fruitId: string) => {
    if (isAnswered || boss.isDefeated) return;
    setSelectedOption(fruitId); setIsAnswered(true);
    const correct = fruitId === currentFruit?.id;
    setIsCorrect(correct); setShowFeedback(true);

    if (correct) {
      if (soundEnabled) playSound('correct');
      setShowSuccess(true); setTimeout(() => setShowSuccess(false), 1500);
      const baseDamage = 10;
      const critical = streak >= 3 && Math.random() > 0.5;
      const streakBonus = Math.floor(streak * 2);
      const damage = critical ? (baseDamage + streakBonus) * 2 : baseDamage + streakBonus;
      setDamageText({ value: damage, critical }); setTimeout(() => setDamageText(null), 1500);
      setShakeScreen(true); setTimeout(() => setShakeScreen(false), 300);
      addPopup(damage, critical ? '💥' : '⚔️');
      
      const ns = streak + 1;
      if (ns >= 3 && soundEnabled) { playComboSound(ns); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }

      setBoss(prev => {
        const newHealth = Math.max(0, prev.currentHealth - damage);
        const newPhase = newHealth <= 33 ? 3 : newHealth <= 66 ? 2 : 1;
        return { ...prev, currentHealth: newHealth, isHit: true, isDefeated: newHealth <= 0, phase: newPhase };
      });
      setTimeout(() => setBoss(prev => ({ ...prev, isHit: false })), 300);
      addScore(damage); incrementStreak();
      if (currentFruit) discoverProduce(currentFruit.id);
      if (boss.currentHealth - damage <= 0) {
        if (soundEnabled) playSound('victoryFanfare');
        setShowConfetti(true); defeatBoss();
      }
    } else {
      if (soundEnabled) playSound('incorrect');
      resetStreak(); setShowWrong(true); setTimeout(() => setShowWrong(false), 500);
    }
  };

  const handleFeedbackHide = () => { setShowFeedback(false); if (!boss.isDefeated) setTimeout(() => generateQuestion(), 300); };
  const handlePlayAgain = () => {
    setBoss({ maxHealth: 100, currentHealth: 100, isHit: false, isDefeated: false, phase: 1 });
    setShowConfetti(false); generateQuestion();
  };

  const getOptionVariant = (fruitId: string) => {
    if (!isAnswered) return 'idle';
    if (fruitId === currentFruit?.id) return 'correct';
    if (fruitId === selectedOption && fruitId !== currentFruit?.id) return 'incorrect';
    return 'dimmed';
  };

  const healthPercentage = (boss.currentHealth / boss.maxHealth) * 100;
  const healthColor = healthPercentage > 66 ? 'hsl(var(--correct))' : healthPercentage > 33 ? '#FFE135' : 'hsl(var(--incorrect))';

  return (
    <motion.div 
      className="flex flex-col items-center gap-5 p-4 md:p-8"
      animate={shakeScreen ? { x: [0, -8, 8, -5, 5, 0] } : {}}
      transition={{ duration: 0.3 }}
    >
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      {/* Cinematic header */}
      <motion.div 
        className="text-center"
        initial={{ opacity: 0, y: -30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <motion.div animate={{ rotate: [0, -15, 15, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <Crown className="w-7 h-7 text-yellow-500" />
          </motion.div>
          <h2 className="text-xl md:text-2xl font-display font-bold text-foreground">{translations.bossTitle[language]}</h2>
          <motion.div animate={{ rotate: [0, 15, -15, 0] }} transition={{ duration: 3, repeat: Infinity }}>
            <Crown className="w-7 h-7 text-yellow-500" />
          </motion.div>
        </div>
        <p className="text-muted-foreground text-sm flex items-center justify-center gap-2">
          <Swords className="w-4 h-4" />{translations.classVsBoss[language]}
        </p>
      </motion.div>

      {/* Boss Area */}
      <div className="relative w-full max-w-md">
        {/* Health bar */}
        <motion.div className="mb-4" initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }} transition={{ delay: 0.3 }}>
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-sm font-medium flex items-center gap-1 text-foreground">
              <Heart className="w-4 h-4" style={{ color: healthColor }} fill="currentColor" />
              {translations.bossHealth[language]}
            </span>
            <motion.span 
              className="text-sm font-bold"
              style={{ color: healthColor }}
              key={boss.currentHealth}
              initial={{ scale: 1.5 }}
              animate={{ scale: 1 }}
            >
              {boss.currentHealth}/{boss.maxHealth}
            </motion.span>
          </div>
          <div className="h-5 bg-muted/50 rounded-full overflow-hidden relative border border-border/30">
            <motion.div 
              className="h-full rounded-full relative overflow-hidden"
              style={{ background: `linear-gradient(90deg, ${healthColor} 0%, ${healthColor}CC 100%)` }}
              animate={{ width: `${healthPercentage}%` }}
              transition={{ type: 'spring', stiffness: 100, damping: 15 }}
            >
              <div className="absolute inset-0 bg-gradient-to-b from-white/30 to-transparent" />
            </motion.div>
          </div>
          <div className="flex justify-between mt-1 text-xs text-muted-foreground">
            <span>{translations.phase[language]} 3</span>
            <span>{translations.phase[language]} 2</span>
            <span>{translations.phase[language]} 1</span>
          </div>
        </motion.div>

        {/* Boss character */}
        <motion.div 
          className="relative flex justify-center"
          initial={{ scale: 0, rotateY: -180 }}
          animate={{ scale: 1, rotateY: 0 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
        >
          <motion.div
            className="relative w-44 h-44 md:w-56 md:h-56 flex items-center justify-center"
            animate={
              boss.isHit 
                ? { scale: [1, 0.85, 1.05, 1], filter: ['brightness(1)', 'brightness(2)', 'brightness(1.5)', 'brightness(1)'] }
                : boss.phase === 3 && !boss.isDefeated 
                ? { y: [0, -5, 0] }
                : {}
            }
            transition={boss.isHit ? { duration: 0.3 } : { duration: 1.5, repeat: Infinity }}
          >
            <img 
              src={citrusBoss} 
              alt="Citrus Boss" 
              className={`w-full h-full object-contain ${boss.isDefeated ? 'grayscale opacity-40' : ''}`}
              style={{ 
                filter: boss.phase === 3 ? 'hue-rotate(-20deg) saturate(1.3) drop-shadow(0 0 20px rgba(255,0,0,0.3))' 
                  : boss.phase === 2 ? 'saturate(1.1) drop-shadow(0 0 15px rgba(255,165,0,0.3))' 
                  : 'drop-shadow(0 10px 30px rgba(0,0,0,0.3))',
              }} 
            />
            {/* Hit flash */}
            <AnimatePresence>
              {boss.isHit && (
                <motion.div
                  className="absolute inset-0 rounded-full"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: [0, 0.8, 0], scale: [0.8, 1.3, 1.5] }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.5 }}
                  style={{ background: 'radial-gradient(circle, rgba(255,255,255,0.8) 0%, transparent 70%)' }}
                />
              )}
            </AnimatePresence>
            {/* Damage number */}
            <AnimatePresence>
              {damageText && (
                <motion.div
                  className={`absolute -top-4 left-1/2 text-3xl font-black ${damageText.critical ? 'text-incorrect scale-125' : 'text-yellow-500'}`}
                  initial={{ opacity: 0, y: 0, x: '-50%', scale: 0.5 }}
                  animate={{ opacity: 1, y: -40, scale: 1.2 }}
                  exit={{ opacity: 0, y: -60 }}
                  style={{ textShadow: '2px 2px 4px rgba(0,0,0,0.4)' }}
                >
                  -{damageText.value}
                  {damageText.critical && <span className="block text-sm text-center">{translations.criticalHit[language]}</span>}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      </div>

      {boss.isDefeated ? (
        <motion.div 
          className="text-center"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
        >
          <div className="flex items-center justify-center gap-2 mb-4">
            <Sparkles className="w-10 h-10 text-yellow-500" />
            <h3 className="text-3xl font-display font-bold text-correct">{translations.bossDefeated[language]}</h3>
            <Sparkles className="w-10 h-10 text-yellow-500" />
          </div>
          <motion.div 
            className="flex gap-3 text-5xl mb-6 justify-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            {['🎉', '🍊', '👑', '🍋', '🎉'].map((e, i) => (
              <motion.span 
                key={i}
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.4 + i * 0.1, type: 'spring' }}
              >
                {e}
              </motion.span>
            ))}
          </motion.div>
          <Button onClick={handlePlayAgain} className="btn-citrus text-xl px-8 py-4">{translations.playAgain[language]} 🔄</Button>
        </motion.div>
      ) : (
        <>
          <motion.div 
            className="text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            <p className="text-muted-foreground mb-2 flex items-center justify-center gap-2 text-sm">
              <Zap className="w-4 h-4 text-yellow-500" />{translations.answerToAttack[language]}<Zap className="w-4 h-4 text-yellow-500" />
            </p>
            <h3 className="text-lg md:text-xl font-bold text-foreground">{t('whatFruitIsThis')}</h3>
          </motion.div>
          {currentFruit && (
            <motion.div 
              className="w-24 h-24 md:w-32 md:h-32 rounded-full flex items-center justify-center"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${currentFruit.color}50 0%, ${currentFruit.color}20 100%)`,
                boxShadow: `0 10px 40px -10px ${currentFruit.color}60`,
              }}
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
              key={currentFruit.id}
            >
              <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="xl" />
            </motion.div>
          )}
          <div className="grid grid-cols-2 gap-3 w-full max-w-lg">
            {options.map((option, index) => {
              const variant = getOptionVariant(option.id);
              return (
                <motion.button 
                  key={option.id} 
                  onClick={() => handleSelect(option.id)} 
                  disabled={isAnswered}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 + index * 0.08, type: 'spring', stiffness: 200 }}
                  whileHover={!isAnswered ? { scale: 1.04, y: -3 } : {}}
                  whileTap={!isAnswered ? { scale: 0.96 } : {}}
                  className={`
                    relative p-4 rounded-2xl font-semibold text-base transition-all duration-200
                    bg-card/80 backdrop-blur-sm border border-border/50
                    flex items-center gap-2
                    ${variant === 'correct' ? 'ring-3 ring-correct bg-correct/15 border-correct/30' : ''}
                    ${variant === 'incorrect' ? 'ring-3 ring-incorrect bg-incorrect/15 border-incorrect/30' : ''}
                    ${variant === 'dimmed' ? 'opacity-40' : ''}
                  `}
                >
                  <ProduceImage id={option.id} emoji={option.emoji} size="sm" />
                  <span className="text-foreground">{t(option.nameKey)}</span>
                </motion.button>
              );
            })}
          </div>
        </>
      )}

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} pieceCount={100} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </motion.div>
  );
}
