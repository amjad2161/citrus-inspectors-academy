import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage, Language, translations } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';

interface MatchItem {
  id: string;
  type: 'word' | 'image';
  fruit: Fruit;
  matched: boolean;
}

export function MatchingGame() {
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

  const [items, setItems] = useState<MatchItem[]>([]);
  const [selectedItem, setSelectedItem] = useState<MatchItem | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [matchedCount, setMatchedCount] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);

  const generateQuestion = useCallback(() => {
    // Select 4 random fruits for this round
    const selectedFruits = shuffleArray([...fruits]).slice(0, 4);
    
    // Create word items and image items
    const wordItems: MatchItem[] = selectedFruits.map(fruit => ({
      id: `word-${fruit.id}`,
      type: 'word',
      fruit,
      matched: false,
    }));
    
    const imageItems: MatchItem[] = selectedFruits.map(fruit => ({
      id: `image-${fruit.id}`,
      type: 'image',
      fruit,
      matched: false,
    }));
    
    // Shuffle both arrays separately to ensure random positions
    setItems([...shuffleArray(wordItems), ...shuffleArray(imageItems)]);
    setSelectedItem(null);
    setMatchedCount(0);
  }, [shuffleArray]);

  useEffect(() => {
    generateQuestion();
    initAudio();
  }, [currentQuestion]);

  const handleItemClick = (item: MatchItem) => {
    if (item.matched) return;
    if (soundEnabled) playSound('click');

    if (!selectedItem) {
      // First selection
      setSelectedItem(item);
    } else if (selectedItem.id === item.id) {
      // Clicked same item, deselect
      setSelectedItem(null);
    } else if (selectedItem.type === item.type) {
      // Same type, switch selection
      setSelectedItem(item);
    } else {
      // Different types, check for match
      const isMatch = selectedItem.fruit.id === item.fruit.id;
      
      setIsCorrect(isMatch);
      setShowFeedback(true);

      if (isMatch) {
        if (soundEnabled) playSound('correct');
        // Mark both as matched
        setItems(prev => prev.map(i => 
          (i.id === selectedItem.id || i.id === item.id) 
            ? { ...i, matched: true } 
            : i
        ));
        addScore(15);
        incrementStreak();
        discoverProduce(selectedItem.fruit.id);
        setMatchedCount(prev => prev + 1);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 1500);
        
        if (matchedCount + 1 >= 4) {
          if (soundEnabled) playSound('complete');
          setShowConfetti(true);
          setTimeout(() => setShowConfetti(false), 2000);
        }
      } else {
        if (soundEnabled) playSound('incorrect');
        resetStreak();
        setShowWrong(true);
        setTimeout(() => setShowWrong(false), 500);
      }
      
      setSelectedItem(null);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (matchedCount >= 4 && currentQuestion < questionsPerRound) {
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const getItemClass = (item: MatchItem) => {
    if (item.matched) return 'opacity-50 scale-95 pointer-events-none';
    if (selectedItem?.id === item.id) return 'ring-4 ring-primary scale-105';
    return '';
  };

  const wordItems = items.filter(i => i.type === 'word');
  const imageItems = items.filter(i => i.type === 'image');

  return (
    <div className="flex flex-col items-center gap-8 p-4 md:p-8 animate-slide-up">
      {/* Question */}
      <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground">
        {t('matchTheWord')}
      </h2>

      {/* Progress indicator */}
      <div className="flex gap-2">
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            className={`w-4 h-4 rounded-full transition-all duration-300 ${
              i < matchedCount ? 'bg-correct scale-110' : 'bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Matching Grid */}
      <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl">
        {/* Words Column */}
        <div className="flex-1 flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-muted-foreground text-center mb-2">
            {language === 'he' ? 'מילים' : language === 'ar' ? 'كلمات' : 'Words'}
          </h3>
          {wordItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`
                fruit-card text-xl md:text-2xl font-semibold py-4 px-6 text-center
                transition-all duration-300
                ${getItemClass(item)}
                ${item.matched ? 'bg-correct/20' : 'hover:shadow-card'}
              `}
            >
              {t(item.fruit.nameKey)}
            </button>
          ))}
        </div>

        {/* Images Column */}
        <div className="flex-1 flex flex-col gap-3">
          <h3 className="text-lg font-semibold text-muted-foreground text-center mb-2">
            {language === 'he' ? 'תמונות' : language === 'ar' ? 'صور' : 'Images'}
          </h3>
          {imageItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleItemClick(item)}
              className={`
                fruit-card text-5xl py-4 px-6 flex items-center justify-center
                transition-all duration-300
                ${getItemClass(item)}
                ${item.matched ? 'bg-correct/20' : 'hover:shadow-card'}
              `}
              style={{
                background: item.matched 
                  ? undefined 
                  : `linear-gradient(135deg, ${item.fruit.color}15 0%, ${item.fruit.color}05 100%)`,
              }}
            >
              <ProduceImage id={item.fruit.id} emoji={item.fruit.emoji} size="lg" />
            </button>
          ))}
        </div>
      </div>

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
