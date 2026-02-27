import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits, getStreakMultiplier } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { SpeakButton } from '@/components/SpeakButton';
import { playSound, playComboSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

export function VisualIdGame() {
  const { 
    addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion, 
    questionsPerRound, shuffleArray, getRandomFruits, soundEnabled, discoverProduce,
    streak, maxStreak,
  } = useGame();
  const { t, language } = useLanguage();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);

  const [currentFruit, setCurrentFruit] = useState<Fruit | null>(null);
  const [options, setOptions] = useState<Fruit[]>([]);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isAnswered, setIsAnswered] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [questionKey, setQuestionKey] = useState(0);

  const generateQuestion = useCallback(() => {
    const correctFruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrongOptions = getRandomFruits(3, correctFruit.id);
    const allOptions = shuffleArray([correctFruit, ...wrongOptions]);
    
    setCurrentFruit(correctFruit);
    setOptions(allOptions);
    setSelectedOption(null);
    setIsAnswered(false);
    setQuestionKey(prev => prev + 1);
  }, [shuffleArray, getRandomFruits]);

  useEffect(() => {
    generateQuestion();
    initAudio();
  }, [currentQuestion]);

  const handleSelect = (fruitId: string) => {
    if (isAnswered) return;
    
    setSelectedOption(fruitId);
    setIsAnswered(true);
    
    const correct = fruitId === currentFruit?.id;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      if (soundEnabled) { playSound('correct'); setTimeout(() => playSound('xpGain'), 250); }
      const basePoints = 10;
      const mult = getStreakMultiplier(streak);
      addScore(basePoints);
      incrementStreak();
      addPopup(basePoints * mult, mult > 1 ? `×${mult} 🔍` : '🔍');
      const newStreak = streak + 1;
      if (newStreak >= 3 && soundEnabled) { playComboSound(newStreak); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
      if (currentFruit) discoverProduce(currentFruit.id);
      setShowConfetti(true);
      setShowSuccess(true);
      setTimeout(() => { setShowConfetti(false); setShowSuccess(false); }, 2000);
    } else {
      if (soundEnabled) playSound('incorrect');
      resetStreak();
      setShowWrong(true);
      setTimeout(() => setShowWrong(false), 500);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    setTimeout(() => nextQuestion(), 300);
  };

  const getOptionVariant = (fruitId: string) => {
    if (!isAnswered) return 'idle';
    if (fruitId === currentFruit?.id) return 'correct';
    if (fruitId === selectedOption && fruitId !== currentFruit?.id) return 'incorrect';
    return 'dimmed';
  };

  if (!currentFruit) return null;

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      {/* Cinematic question header */}
      <motion.h2 
        key={`q-${questionKey}`}
        className="text-2xl md:text-3xl font-display font-bold text-center text-foreground"
        initial={{ opacity: 0, y: -30, scale: 0.8, filter: 'blur(8px)' }}
        animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      >
        {t('whatFruitIsThis')}
      </motion.h2>

      {/* Cinematic fruit reveal */}
      <AnimatePresence mode="wait">
        <motion.div 
          key={`fruit-${currentFruit.id}-${questionKey}`}
          className="relative"
          initial={{ scale: 0, rotateY: -180, opacity: 0 }}
          animate={{ scale: 1, rotateY: 0, opacity: 1 }}
          exit={{ scale: 0, rotateY: 180, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 150, damping: 15 }}
        >
          {/* Outer glow ring */}
          <motion.div
            className="absolute inset-[-12px] rounded-full"
            style={{ background: `radial-gradient(circle, ${currentFruit.color}40 0%, transparent 70%)` }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Rotating orbit ring */}
          <motion.div
            className="absolute inset-[-8px] rounded-full border-2"
            style={{ borderColor: `${currentFruit.color}30`, borderStyle: 'dashed' }}
            animate={{ rotate: 360 }}
            transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
          />
          <div 
            className="relative w-40 h-40 md:w-56 md:h-56 rounded-full flex items-center justify-center overflow-hidden"
            style={{
              background: `radial-gradient(circle at 35% 35%, ${currentFruit.color}60 0%, ${currentFruit.color}25 60%, transparent 100%)`,
              boxShadow: `0 20px 60px -15px ${currentFruit.color}80, inset 0 -10px 30px ${currentFruit.color}20`,
            }}
          >
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="2xl" />
            </motion.div>
            {/* Shine overlay */}
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.3) 0%, transparent 50%)' }}
              animate={{ opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
          </div>
          {/* Sparkle particles */}
          {[...Array(4)].map((_, i) => (
            <motion.div
              key={i}
              className="absolute w-2 h-2 rounded-full"
              style={{ background: currentFruit.color, top: `${20 + i * 15}%`, left: `${i % 2 === 0 ? -8 : 108}%` }}
              animate={{ y: [0, -20, 0], opacity: [0, 1, 0], scale: [0.5, 1, 0.5] }}
              transition={{ duration: 2 + i * 0.3, repeat: Infinity, delay: i * 0.5 }}
            />
          ))}
        </motion.div>
      </AnimatePresence>

      {/* Answer options with staggered entrance */}
      <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
        {options.map((option, index) => {
          const variant = getOptionVariant(option.id);
          return (
            <motion.button
              key={`${option.id}-${questionKey}`}
              onClick={() => handleSelect(option.id)}
              disabled={isAnswered}
              initial={{ opacity: 0, y: 40, scale: 0.8, rotateX: -15 }}
              animate={{ opacity: 1, y: 0, scale: 1, rotateX: 0 }}
              transition={{ delay: 0.3 + index * 0.1, type: 'spring', stiffness: 200, damping: 18 }}
              whileHover={!isAnswered ? { scale: 1.05, y: -4, boxShadow: `0 12px 30px -8px ${option.color}50` } : {}}
              whileTap={!isAnswered ? { scale: 0.95 } : {}}
              className={`
                relative py-5 px-5 rounded-2xl font-semibold text-lg md:text-xl
                flex items-center justify-between overflow-hidden
                transition-colors duration-300
                ${variant === 'correct' ? 'ring-4 ring-correct bg-correct/20' : ''}
                ${variant === 'incorrect' ? 'ring-4 ring-incorrect bg-incorrect/20' : ''}
                ${variant === 'dimmed' ? 'opacity-40' : ''}
                ${variant === 'idle' ? 'bg-card/80 backdrop-blur-sm border border-border/50 hover:border-primary/30' : ''}
              `}
              style={{
                boxShadow: variant === 'correct' 
                  ? `0 0 30px hsl(var(--correct) / 0.3)` 
                  : variant === 'incorrect'
                  ? `0 0 30px hsl(var(--incorrect) / 0.3)`
                  : `0 4px 15px -5px ${option.color}25`,
              }}
            >
              {/* Background gradient */}
              <motion.div
                className="absolute inset-0"
                style={{ background: `linear-gradient(135deg, ${option.color}08 0%, ${option.color}03 100%)` }}
                animate={variant === 'correct' ? { opacity: [0.3, 0.6, 0.3] } : {}}
                transition={{ duration: 1, repeat: Infinity }}
              />
              <div className="relative flex items-center gap-3">
                <motion.div
                  animate={variant === 'correct' ? { scale: [1, 1.2, 1], rotate: [0, 10, 0] } : {}}
                  transition={{ duration: 0.5 }}
                >
                  <ProduceImage id={option.id} emoji={option.emoji} size="sm" />
                </motion.div>
                <span className="text-foreground">{t(option.nameKey)}</span>
              </div>
              <SpeakButton text={t(option.nameKey)} size="sm" />
              {variant === 'correct' && (
                <motion.div
                  className="absolute top-1 right-1"
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 300, delay: 0.2 }}
                >
                  <Sparkles className="w-5 h-5 text-correct" />
                </motion.div>
              )}
            </motion.button>
          );
        })}
      </div>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
