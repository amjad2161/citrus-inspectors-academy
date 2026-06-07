import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits, getStreakMultiplier } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, playComboSound, playLetterPop, initAudio } from '@/utils/sounds';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { ProduceImage } from '@/components/ProduceImage';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { motion, AnimatePresence } from 'framer-motion';

export function LetterBoxGame() {
  const { 
    addScore, 
    incrementStreak, 
    resetStreak, 
    nextQuestion, 
    currentQuestion, 
    questionsPerRound,
    shuffleArray,
    soundEnabled,
    discoverProduce,
  } = useGame();
  const { t, language } = useLanguage();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);
  const { streak, maxStreak } = useGame();

  const [currentFruit, setCurrentFruit] = useState<Fruit | null>(null);
  const [availableLetters, setAvailableLetters] = useState<string[]>([]);
  const [placedLetters, setPlacedLetters] = useState<(string | null)[]>([]);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);

  const generateQuestion = useCallback(() => {
    // Filter fruits that have reasonable length for the current language
    const suitableFruits = fruits.filter(f => {
      const letters = f.letters[language];
      return letters.length >= 3 && letters.length <= 8;
    });
    
    const fruit = suitableFruits[Math.floor(Math.random() * suitableFruits.length)];
    const correctLetters = fruit.letters[language];
    
    // Add some extra random letters to make it harder
    const extraLetters = getExtraLetters(language, 2);
    const allLetters = shuffleArray([...correctLetters, ...extraLetters]);
    
    setCurrentFruit(fruit);
    setAvailableLetters(allLetters);
    setPlacedLetters(new Array(correctLetters.length).fill(null));
    setIsComplete(false);
  }, [language, shuffleArray]);

  useEffect(() => {
    generateQuestion();
    initAudio();
  }, [currentQuestion, language]);

  const getExtraLetters = (lang: string, count: number): string[] => {
    const extrasByLang: Record<string, string[]> = {
      he: ['א', 'ב', 'ג', 'ד', 'ה', 'ו', 'ז', 'ח', 'ט', 'י', 'כ', 'ל', 'מ', 'נ'],
      ar: ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ر', 'ز', 'س', 'ش', 'ص'],
      en: ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm'],
    };
    
    const extras = extrasByLang[lang] || extrasByLang.en;
    return shuffleArray(extras).slice(0, count);
  };

  const handleLetterClick = (letter: string, fromIndex: number) => {
    if (isComplete) return;

    // Find first empty slot
    const emptyIndex = placedLetters.indexOf(null);
    if (emptyIndex === -1) return;
    if (soundEnabled) playLetterPop(emptyIndex);

    // Place the letter
    const newPlaced = [...placedLetters];
    newPlaced[emptyIndex] = letter;
    setPlacedLetters(newPlaced);

    // Remove from available
    const newAvailable = [...availableLetters];
    newAvailable.splice(fromIndex, 1);
    setAvailableLetters(newAvailable);

    // Check if complete
    if (!newPlaced.includes(null)) {
      checkAnswer(newPlaced);
    }
  };

  const handleSlotClick = (index: number) => {
    if (isComplete) return;
    if (soundEnabled) playSound('letterRemove');
    
    const letter = placedLetters[index];
    if (!letter) return;

    // Return letter to available
    setAvailableLetters([...availableLetters, letter]);

    // Remove from placed
    const newPlaced = [...placedLetters];
    newPlaced[index] = null;
    setPlacedLetters(newPlaced);
  };

  const checkAnswer = (placed: (string | null)[]) => {
    if (!currentFruit) return;
    
    const correctWord = currentFruit.letters[language].join('');
    const playerWord = placed.join('');
    
    const correct = playerWord === correctWord;
    setIsCorrect(correct);
    setIsComplete(true);
    setShowFeedback(true);

    if (correct) {
      if (soundEnabled) { playSound('correct'); setTimeout(() => playSound('xpGain'), 250); }
      const mult = getStreakMultiplier(streak);
      addScore(20); addPopup(20 * mult, mult > 1 ? `×${mult} 🔤` : '🔤');
      const ns = streak + 1; if (ns >= 3 && soundEnabled) { playComboSound(ns); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
      incrementStreak();
      if (currentFruit) discoverProduce(currentFruit.id);
      setShowConfetti(true);
      setShowSuccess(true);
      setTimeout(() => {
        setShowConfetti(false);
        setShowSuccess(false);
      }, 2000);
    } else {
      if (soundEnabled) playSound('incorrect');
      resetStreak();
      setShowWrong(true);
      setTimeout(() => setShowWrong(false), 500);
    }
  };

  const handleReset = () => {
    if (!currentFruit) return;
    
    const correctLetters = currentFruit.letters[language];
    const extraLetters = getExtraLetters(language, 2);
    const allLetters = shuffleArray([...correctLetters, ...extraLetters]);
    
    setAvailableLetters(allLetters);
    setPlacedLetters(new Array(correctLetters.length).fill(null));
    setIsComplete(false);
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (isCorrect) {
      // Correct answer: advance immediately
      if (currentQuestion < questionsPerRound) setTimeout(() => nextQuestion(), 300);
    } else {
      // Wrong answer: reset letters so the child can retry the same word
      handleReset();
    }
  };

  if (!currentFruit) return null;

  return (
    <div className="flex flex-col items-center gap-8 p-4 md:p-8 animate-slide-up">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>
      {/* Question */}
      <motion.h2 
        className="text-2xl md:text-3xl font-bold text-center text-foreground"
        initial={{ opacity: 0, y: -20, rotateX: -20 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        {t('buildTheWord')}
      </motion.h2>

      {/* Fruit Display with 3D entrance */}
      <motion.div 
        className="w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${currentFruit.color}40 0%, ${currentFruit.color}20 100%)`,
          boxShadow: `0 15px 40px -15px ${currentFruit.color}80`,
        }}
        initial={{ scale: 0, rotateY: -180 }}
        animate={{ scale: 1, rotateY: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 15 }}
        whileHover={{ scale: 1.05, rotateY: 10 }}
      >
        <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="2xl" />
      </motion.div>

      {/* Letter Slots with staggered 3D entrance */}
      <div className="flex gap-2 md:gap-3 flex-wrap justify-center" dir="ltr">
        {placedLetters.map((letter, index) => (
          <motion.button
            key={index}
            onClick={() => handleSlotClick(index)}
            initial={{ opacity: 0, y: 30, rotateX: -30 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: index * 0.06, type: 'spring', stiffness: 300 }}
            whileHover={!isComplete ? { scale: 1.1, rotateY: 10 } : {}}
            whileTap={!isComplete ? { scale: 0.9 } : {}}
            className={`
              letter-box slot
              ${letter ? 'filled' : ''}
              ${isComplete && isCorrect ? 'bg-correct text-correct-foreground' : ''}
              ${isComplete && !isCorrect && letter ? 'bg-incorrect text-incorrect-foreground' : ''}
            `}
          >
            <AnimatePresence mode="popLayout">
              {letter && (
                <motion.span
                  key={letter}
                  initial={{ scale: 0, rotateZ: -20 }}
                  animate={{ scale: 1, rotateZ: 0 }}
                  exit={{ scale: 0, rotateZ: 20 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  {letter}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        ))}
      </div>

      {/* Available Letters with 3D hover */}
      <div className="flex gap-2 md:gap-3 flex-wrap justify-center max-w-lg" dir="ltr">
        {availableLetters.map((letter, index) => (
          <motion.button
            key={`${letter}-${index}`}
            onClick={() => handleLetterClick(letter, index)}
            disabled={isComplete}
            initial={{ opacity: 0, scale: 0, rotateZ: Math.random() * 40 - 20 }}
            animate={{ opacity: 1, scale: 1, rotateZ: 0 }}
            transition={{ delay: 0.3 + index * 0.04, type: 'spring', stiffness: 300 }}
            whileHover={!isComplete ? { scale: 1.15, y: -4, rotateY: 15, boxShadow: '0 8px 20px -4px hsl(var(--primary) / 0.3)' } : {}}
            whileTap={!isComplete ? { scale: 0.85 } : {}}
            className={`
              letter-box
              ${isComplete ? 'opacity-50' : ''}
            `}
          >
            {letter}
          </motion.button>
        ))}
      </div>

      {/* Reset Button */}
      <Button
        onClick={handleReset}
        variant="outline"
        size="lg"
        className="gap-2 rounded-xl"
        disabled={placedLetters.every(l => l === null)}
      >
        <RotateCcw className="w-5 h-5" />
        {language === 'he' ? 'נקה' : language === 'ar' ? 'مسح' : 'Reset'}
      </Button>

      {/* Retry on incorrect */}
      {isComplete && !isCorrect && (
        <Button
          onClick={handleReset}
          className="btn-citrus gap-2"
        >
          {t('tryAgain')}
        </Button>
      )}

      <FeedbackMessage 
        isCorrect={isCorrect} 
        isVisible={showFeedback} 
        onHide={handleFeedbackHide}
      />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
