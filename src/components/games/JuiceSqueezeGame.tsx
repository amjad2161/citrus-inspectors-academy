import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits, getStreakMultiplier } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, playComboSound, initAudio } from '@/utils/sounds';
import { Droplets, Sparkles } from 'lucide-react';
import { ProduceImage } from '@/components/ProduceImage';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { motion, AnimatePresence } from 'framer-motion';

interface JuiceDrop {
  id: number;
  x: number;
  delay: number;
  color: string;
}

const translations = {
  squeezeFruit: { he: 'סחטו את הפרי!', ar: 'اعصر الفاكهة!', en: 'Squeeze the fruit!' },
  holdToSqueeze: { he: 'לחצו והחזיקו לסחוט', ar: 'اضغط مع الاستمرار للعصر', en: 'Press and hold to squeeze' },
  keepSqueezing: { he: 'המשיכו לסחוט...', ar: 'استمر في العصر...', en: 'Keep squeezing...' },
  questionRevealed: { he: 'השאלה נחשפה!', ar: 'تم الكشف عن السؤال!', en: 'Question revealed!' },
  juiceCollected: { he: 'מיץ נאסף', ar: 'تم جمع العصير', en: 'Juice collected' },
};

export function JuiceSqueezeGame() {
  const { 
    addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion,
    questionsPerRound, shuffleArray, soundEnabled, discoverProduce, streak, maxStreak,
  } = useGame();
  const { t, language } = useLanguage();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);

  const [currentFruit, setCurrentFruit] = useState<Fruit | null>(null);
  const [options, setOptions] = useState<Fruit[]>([]);
  const [squeezeProgress, setSqueezeProgress] = useState(0);
  const [isSqueezing, setIsSqueezing] = useState(false);
  const [questionRevealed, setQuestionRevealed] = useState(false);
  const [juiceDrops, setJuiceDrops] = useState<JuiceDrop[]>([]);
  const [juiceLevel, setJuiceLevel] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [fruitScale, setFruitScale] = useState(1);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [fruitRotation, setFruitRotation] = useState(0);

  const generateQuestion = useCallback(() => {
    const correctFruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrongOptions = shuffleArray(fruits.filter(f => f.id !== correctFruit.id)).slice(0, 3);
    const allOptions = shuffleArray([correctFruit, ...wrongOptions]);
    setCurrentFruit(correctFruit); setOptions(allOptions);
    setSqueezeProgress(0); setQuestionRevealed(false); setJuiceLevel(0); setJuiceDrops([]);
    setSelectedOption(null); setIsAnswered(false); setFruitScale(1); setFruitRotation(0);
  }, [shuffleArray]);

  useEffect(() => { generateQuestion(); initAudio(); }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isSqueezing && !questionRevealed) {
      interval = setInterval(() => {
        setSqueezeProgress(prev => {
          const newProgress = Math.min(prev + 2, 100);
          setFruitScale(1 - (newProgress / 500));
          setFruitRotation((newProgress / 100) * 10 * (Math.random() > 0.5 ? 1 : -1));
          if (newProgress % 10 === 0 && currentFruit) {
            const newDrop: JuiceDrop = { id: Date.now() + Math.random(), x: 30 + Math.random() * 40, delay: Math.random() * 0.3, color: currentFruit.color };
            setJuiceDrops(prev => [...prev.slice(-15), newDrop]);
            setJuiceLevel(prev => Math.min(prev + 5, 100));
          }
          if (newProgress >= 100) { setQuestionRevealed(true); if (soundEnabled) playSound('correct'); }
          return newProgress;
        });
      }, 50);
    }
    return () => clearInterval(interval);
  }, [isSqueezing, questionRevealed, currentFruit, soundEnabled]);

  const handleSelect = (fruitId: string) => {
    if (isAnswered || !questionRevealed) return;
    setSelectedOption(fruitId); setIsAnswered(true);
    const correct = fruitId === currentFruit?.id;
    setIsCorrect(correct); setShowFeedback(true);

    if (correct) {
      if (soundEnabled) { playSound('correct'); setTimeout(() => playSound('xpGain'), 250); }
      const basePts = 10 + Math.floor(juiceLevel / 10);
      const mult = getStreakMultiplier(streak);
      addScore(basePts); incrementStreak(); addPopup(basePts * mult, mult > 1 ? `×${mult} 🧃` : '🧃');
      const ns = streak + 1;
      if (ns >= 3 && soundEnabled) { playComboSound(ns); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
      if (currentFruit) discoverProduce(currentFruit.id);
      setShowSuccess(true); setTimeout(() => setShowSuccess(false), 1500);
      if (currentQuestion >= questionsPerRound) setShowConfetti(true);
    } else {
      if (soundEnabled) playSound('incorrect');
      resetStreak(); setShowWrong(true); setTimeout(() => setShowWrong(false), 500);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    // Always advance so the final question can complete the round; only
    // regenerate a fresh question when one is still coming.
    nextQuestion();
    if (currentQuestion < questionsPerRound) setTimeout(() => generateQuestion(), 300);
  };

  const getOptionVariant = (fruitId: string) => {
    if (!isAnswered) return 'idle';
    if (fruitId === currentFruit?.id) return 'correct';
    if (fruitId === selectedOption && fruitId !== currentFruit?.id) return 'incorrect';
    return 'dimmed';
  };

  return (
    <div className="flex flex-col items-center gap-5 p-4 md:p-8">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      <motion.div 
        className="text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center justify-center gap-2 mb-1">
          <Droplets className="w-7 h-7 text-primary" />
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">{t('juiceSqueeze')}</h2>
        </div>
        <p className="text-muted-foreground text-sm">
          {!questionRevealed ? (isSqueezing ? translations.keepSqueezing[language] : translations.holdToSqueeze[language]) : translations.questionRevealed[language]}
        </p>
      </motion.div>

      {/* Squeeze area */}
      <div className="relative w-full max-w-md">
        {/* Glass */}
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-32 h-40 z-0">
          <div className="absolute bottom-0 w-full h-36 rounded-b-3xl border-4 overflow-hidden"
            style={{ borderColor: 'hsl(var(--border) / 0.5)', background: 'hsl(var(--card) / 0.3)', backdropFilter: 'blur(10px)' }}>
            <motion.div 
              className="absolute bottom-0 w-full rounded-b-2xl"
              animate={{ height: `${juiceLevel}%` }}
              transition={{ type: 'spring', stiffness: 100 }}
              style={{ 
                background: currentFruit ? `linear-gradient(180deg, ${currentFruit.color}CC 0%, ${currentFruit.color} 100%)` : 'linear-gradient(180deg, hsl(var(--primary) / 0.8) 0%, hsl(var(--primary)) 100%)',
                boxShadow: `inset 0 10px 20px rgba(255,255,255,0.3)`,
              }}
            >
              {juiceLevel > 10 && (
                <>
                  <motion.div className="absolute top-2 left-3 w-2 h-2 rounded-full bg-white/40" animate={{ opacity: [0.3, 0.7, 0.3] }} transition={{ duration: 1.5, repeat: Infinity }} />
                  <motion.div className="absolute top-4 right-4 w-3 h-3 rounded-full bg-white/30" animate={{ opacity: [0.2, 0.5, 0.2] }} transition={{ duration: 2, repeat: Infinity, delay: 0.5 }} />
                </>
              )}
            </motion.div>
          </div>
        </div>

        {/* Juice drops */}
        {juiceDrops.map(drop => (
          <div key={drop.id} className="absolute w-3 h-4 rounded-full animate-juice-drop"
            style={{ left: `${drop.x}%`, top: '45%', background: `linear-gradient(180deg, ${drop.color} 0%, ${drop.color}80 100%)`, animationDelay: `${drop.delay}s` }} />
        ))}

        {/* Fruit to squeeze */}
        <div 
          className={`relative z-10 flex justify-center pt-4 pb-32 ${!questionRevealed ? 'cursor-pointer' : ''}`}
          onMouseDown={() => !questionRevealed && setIsSqueezing(true)} 
          onMouseUp={() => setIsSqueezing(false)} 
          onMouseLeave={() => setIsSqueezing(false)}
          onTouchStart={() => !questionRevealed && setIsSqueezing(true)} 
          onTouchEnd={() => setIsSqueezing(false)}
        >
          <motion.div 
            className={`relative w-40 h-40 md:w-48 md:h-48 rounded-full flex items-center justify-center select-none ${questionRevealed ? 'pointer-events-none' : ''}`}
            animate={{ 
              scale: questionRevealed ? 0.3 : fruitScale, 
              rotate: fruitRotation, 
              opacity: questionRevealed ? 0.2 : 1 
            }}
            transition={{ duration: 0.1 }}
            style={{
              background: currentFruit ? `radial-gradient(circle at 30% 30%, ${currentFruit.color}80 0%, ${currentFruit.color} 70%)` : undefined,
              boxShadow: currentFruit ? `0 20px 60px -20px ${currentFruit.color}, inset -10px -10px 20px rgba(0,0,0,0.1), inset 10px 10px 20px rgba(255,255,255,0.3)` : 'none',
            }}
          >
            {currentFruit && <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="2xl" className="drop-shadow-lg" />}
            {isSqueezing && (
              <motion.div 
                className="absolute inset-0 rounded-full border-4 border-white/30"
                animate={{ scale: [1, 1.15, 1] }}
                transition={{ duration: 0.5, repeat: Infinity }}
              />
            )}
          </motion.div>
          {/* Progress ring */}
          {!questionRevealed && (
            <svg className="absolute top-4 left-1/2 -translate-x-1/2 w-44 h-44 md:w-52 md:h-52 -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="46" fill="none" stroke="hsl(var(--muted) / 0.3)" strokeWidth="3" />
              <circle cx="50" cy="50" r="46" fill="none" stroke={currentFruit?.color || 'hsl(var(--primary))'} strokeWidth="3" strokeLinecap="round"
                strokeDasharray={`${squeezeProgress * 2.89} 289`} className="transition-all duration-100"
                style={{ filter: `drop-shadow(0 0 8px ${currentFruit?.color || 'hsl(var(--primary))'})` }} />
            </svg>
          )}
        </div>
        <div className="flex items-center justify-center gap-2 mt-2">
          <Droplets className="w-4 h-4 text-primary" />
          <span className="font-medium text-foreground text-sm">{translations.juiceCollected[language]}: {juiceLevel}%</span>
        </div>
      </div>

      {/* Question after squeeze */}
      <AnimatePresence>
        {questionRevealed && (
          <motion.div 
            className="w-full max-w-lg"
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 200 }}
          >
            <div className="text-center mb-4">
              <div className="flex items-center justify-center gap-2 mb-2">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                <h3 className="text-xl md:text-2xl font-display font-bold text-foreground">{t('whatFruitIsThis')}</h3>
                <Sparkles className="w-5 h-5 text-yellow-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {options.map((option, index) => {
                const variant = getOptionVariant(option.id);
                return (
                  <motion.button 
                    key={option.id} 
                    onClick={() => handleSelect(option.id)} 
                    disabled={isAnswered}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.08, type: 'spring', stiffness: 200 }}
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
          </motion.div>
        )}
      </AnimatePresence>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} pieceCount={80} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
