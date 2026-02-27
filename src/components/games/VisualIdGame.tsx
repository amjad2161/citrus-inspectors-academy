import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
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

  const generateQuestion = useCallback(() => {
    const correctFruit = fruits[Math.floor(Math.random() * fruits.length)];
    const wrongOptions = getRandomFruits(3, correctFruit.id);
    const allOptions = shuffleArray([correctFruit, ...wrongOptions]);
    
    setCurrentFruit(correctFruit);
    setOptions(allOptions);
    setSelectedOption(null);
    setIsAnswered(false);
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
      addScore(10);
      incrementStreak();
      addPopup(10, '🔍');
      const newStreak = streak + 1;
      if (newStreak >= 3 && soundEnabled) { playComboSound(newStreak); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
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

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (currentQuestion < questionsPerRound) {
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const getOptionClass = (fruitId: string) => {
    if (!isAnswered) {
      return selectedOption === fruitId ? 'selected' : '';
    }
    if (fruitId === currentFruit?.id) return 'correct';
    if (fruitId === selectedOption && fruitId !== currentFruit?.id) return 'incorrect';
    return 'opacity-50';
  };

  if (!currentFruit) return null;

  return (
    <div className="flex flex-col items-center gap-8 p-4 md:p-8 animate-slide-up">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground">
        {t('whatFruitIsThis')}
      </h2>

      <div 
        className="relative w-40 h-40 md:w-56 md:h-56 rounded-full flex items-center justify-center animate-glow-pulse"
        style={{
          background: `linear-gradient(135deg, ${currentFruit.color}40 0%, ${currentFruit.color}20 100%)`,
          boxShadow: `0 20px 60px -20px ${currentFruit.color}80`,
        }}
      >
        <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="2xl" />
        <div 
          className="absolute inset-0 rounded-full border-4 animate-spin-slow"
          style={{ borderColor: `${currentFruit.color}30` }}
        />
      </div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-lg">
        {options.map((option, index) => (
          <button
            key={option.id}
            onClick={() => handleSelect(option.id)}
            disabled={isAnswered}
            className={`
              answer-option text-xl md:text-2xl font-semibold py-5 px-6 flex items-center justify-between
              ${getOptionClass(option.id)}
            `}
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="flex items-center gap-2">
              <ProduceImage id={option.id} emoji={option.emoji} size="sm" />
              {t(option.nameKey)}
            </div>
            <SpeakButton text={t(option.nameKey)} size="sm" />
          </button>
        ))}
      </div>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
