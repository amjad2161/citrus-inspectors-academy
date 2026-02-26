import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import { RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';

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
    if (soundEnabled) playSound('click');

    // Find first empty slot
    const emptyIndex = placedLetters.indexOf(null);
    if (emptyIndex === -1) return;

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
    if (soundEnabled) playSound('click');
    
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
      if (soundEnabled) playSound('correct');
      addScore(20);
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
    if (isCorrect && currentQuestion < questionsPerRound) {
      setTimeout(() => nextQuestion(), 300);
    }
  };

  if (!currentFruit) return null;

  return (
    <div className="flex flex-col items-center gap-8 p-4 md:p-8 animate-slide-up">
      {/* Question */}
      <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground">
        {t('buildTheWord')}
      </h2>

      {/* Fruit Display */}
      <div 
        className="w-32 h-32 md:w-40 md:h-40 rounded-full flex items-center justify-center"
        style={{
          background: `linear-gradient(135deg, ${currentFruit.color}40 0%, ${currentFruit.color}20 100%)`,
          boxShadow: `0 15px 40px -15px ${currentFruit.color}80`,
        }}
      >
        <ProduceImage id={currentFruit.id} emoji={currentFruit.emoji} size="2xl" />
      </div>

      {/* Letter Slots */}
      <div className="flex gap-2 md:gap-3 flex-wrap justify-center" dir="ltr">
        {placedLetters.map((letter, index) => (
          <button
            key={index}
            onClick={() => handleSlotClick(index)}
            className={`
              letter-box slot
              ${letter ? 'filled' : ''}
              ${isComplete && isCorrect ? 'bg-correct text-correct-foreground' : ''}
              ${isComplete && !isCorrect && letter ? 'bg-incorrect text-incorrect-foreground' : ''}
            `}
            style={{
              animationDelay: `${index * 0.05}s`,
            }}
          >
            {letter || ''}
          </button>
        ))}
      </div>

      {/* Available Letters */}
      <div className="flex gap-2 md:gap-3 flex-wrap justify-center max-w-lg" dir="ltr">
        {availableLetters.map((letter, index) => (
          <button
            key={`${letter}-${index}`}
            onClick={() => handleLetterClick(letter, index)}
            disabled={isComplete}
            className={`
              letter-box
              ${isComplete ? 'opacity-50' : 'hover:scale-110'}
            `}
          >
            {letter}
          </button>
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
