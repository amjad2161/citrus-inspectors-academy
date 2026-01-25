import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { Button } from '@/components/ui/button';
import { Layers, Languages } from 'lucide-react';

type MemoryMode = 'pairs' | 'triplets';

interface MemoryCard {
  id: string;
  fruit: Fruit;
  type: 'image' | 'he' | 'ar' | 'en';
  content: string;
  isFlipped: boolean;
  isMatched: boolean;
}

const modeTranslations = {
  pairs: { he: 'זוגות', ar: 'أزواج', en: 'Pairs' },
  triplets: { he: 'שלישיות', ar: 'ثلاثيات', en: 'Triplets' },
  chooseMode: { he: 'בחרו מצב', ar: 'اختر الوضع', en: 'Choose Mode' },
  findPairs: { he: 'מצאו זוגות תואמים', ar: 'ابحث عن الأزواج', en: 'Find matching pairs' },
  findTriplets: { he: 'מצאו שלישיות: תמונה + עברית + ערבית', ar: 'ابحث عن الثلاثيات: صورة + عبرية + عربية', en: 'Find triplets: Image + Hebrew + Arabic' },
  moves: { he: 'מהלכים', ar: 'حركات', en: 'Moves' },
};

export function MemoryGame() {
  const { 
    addScore, 
    incrementStreak, 
    resetStreak, 
    nextQuestion, 
    currentQuestion, 
    questionsPerRound,
    shuffleArray,
    soundEnabled,
  } = useGame();
  const { t, language } = useLanguage();

  const [mode, setMode] = useState<MemoryMode | null>(null);
  const [cards, setCards] = useState<MemoryCard[]>([]);
  const [flippedCards, setFlippedCards] = useState<string[]>([]);
  const [matchedPairs, setMatchedPairs] = useState(0);
  const [moves, setMoves] = useState(0);
  const [isChecking, setIsChecking] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);

  const totalPairs = mode === 'pairs' ? 6 : 4; // 6 pairs or 4 triplets

  const generateCards = useCallback((gameMode: MemoryMode) => {
    initAudio();
    const selectedFruits = shuffleArray([...fruits]).slice(0, gameMode === 'pairs' ? 6 : 4);
    
    let newCards: MemoryCard[] = [];

    if (gameMode === 'pairs') {
      // Create pairs: image + word in current language
      selectedFruits.forEach((fruit, index) => {
        // Image card
        newCards.push({
          id: `${fruit.id}-img-${index}`,
          fruit,
          type: 'image',
          content: fruit.emoji,
          isFlipped: false,
          isMatched: false,
        });
        // Word card in current language
        newCards.push({
          id: `${fruit.id}-word-${index}`,
          fruit,
          type: language as 'he' | 'ar' | 'en',
          content: t(fruit.nameKey),
          isFlipped: false,
          isMatched: false,
        });
      });
    } else {
      // Create triplets: image + Hebrew + Arabic
      selectedFruits.forEach((fruit, index) => {
        newCards.push({
          id: `${fruit.id}-img-${index}`,
          fruit,
          type: 'image',
          content: fruit.emoji,
          isFlipped: false,
          isMatched: false,
        });
        newCards.push({
          id: `${fruit.id}-he-${index}`,
          fruit,
          type: 'he',
          content: getFruitName(fruit.nameKey, 'he'),
          isFlipped: false,
          isMatched: false,
        });
        newCards.push({
          id: `${fruit.id}-ar-${index}`,
          fruit,
          type: 'ar',
          content: getFruitName(fruit.nameKey, 'ar'),
          isFlipped: false,
          isMatched: false,
        });
      });
    }

    setCards(shuffleArray(newCards));
    setFlippedCards([]);
    setMatchedPairs(0);
    setMoves(0);
  }, [shuffleArray, language, t]);

  // Helper to get fruit name in specific language
  const getFruitName = (nameKey: string, lang: 'he' | 'ar' | 'en'): string => {
    const names: Record<string, Record<string, string>> = {
      orange: { he: 'תפוז', ar: 'برتقال', en: 'Orange' },
      lemon: { he: 'לימון', ar: 'ليمون', en: 'Lemon' },
      lime: { he: 'ליים', ar: 'ليم أخضر', en: 'Lime' },
      grapefruit: { he: 'אשכולית', ar: 'جريب فروت', en: 'Grapefruit' },
      clementine: { he: 'קלמנטינה', ar: 'كلمنتينا', en: 'Clementine' },
      pomelo: { he: 'פומלה', ar: 'بوملي', en: 'Pomelo' },
      tangerine: { he: 'מנדרינה', ar: 'يوسفي', en: 'Tangerine' },
    };
    return names[nameKey]?.[lang] || nameKey;
  };

  useEffect(() => {
    if (mode) {
      generateCards(mode);
    }
  }, [mode, currentQuestion]);

  const handleCardClick = (cardId: string) => {
    if (isChecking) return;
    
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;

    if (soundEnabled) playSound('click');

    // Flip the card
    setCards(prev => prev.map(c => 
      c.id === cardId ? { ...c, isFlipped: true } : c
    ));

    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);

    const requiredCards = mode === 'pairs' ? 2 : 3;

    if (newFlipped.length === requiredCards) {
      setIsChecking(true);
      setMoves(prev => prev + 1);

      // Check for match
      const flippedCardObjects = newFlipped.map(id => cards.find(c => c.id === id)!);
      const allSameFruit = flippedCardObjects.every(c => c.fruit.id === flippedCardObjects[0].fruit.id);

      setTimeout(() => {
        if (allSameFruit) {
          // Match found!
          if (soundEnabled) playSound('correct');
          setIsCorrect(true);
          setShowFeedback(true);
          setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 1500);
          
          setCards(prev => prev.map(c => 
            newFlipped.includes(c.id) ? { ...c, isMatched: true } : c
          ));
          
          addScore(mode === 'pairs' ? 15 : 25);
          incrementStreak();
          
          const newMatchedPairs = matchedPairs + 1;
          setMatchedPairs(newMatchedPairs);

          if (newMatchedPairs >= totalPairs) {
            if (soundEnabled) playSound('complete');
            setShowConfetti(true);
            setTimeout(() => setShowConfetti(false), 2500);
          }
        } else {
          // No match - flip back
          if (soundEnabled) playSound('incorrect');
          setIsCorrect(false);
          setShowFeedback(true);
          resetStreak();
          setShowWrong(true);
          setTimeout(() => setShowWrong(false), 500);

          setCards(prev => prev.map(c => 
            newFlipped.includes(c.id) ? { ...c, isFlipped: false } : c
          ));
        }

        setFlippedCards([]);
        setIsChecking(false);
      }, 1000);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (matchedPairs >= totalPairs && currentQuestion < questionsPerRound) {
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const getCardStyle = (card: MemoryCard) => {
    if (card.type === 'image') {
      return {
        background: `linear-gradient(135deg, ${card.fruit.color}30 0%, ${card.fruit.color}10 100%)`,
      };
    }
    if (card.type === 'he') {
      return { background: 'linear-gradient(135deg, #3B82F620 0%, #3B82F610 100%)' };
    }
    if (card.type === 'ar') {
      return { background: 'linear-gradient(135deg, #10B98120 0%, #10B98110 100%)' };
    }
    return { background: 'linear-gradient(135deg, #8B5CF620 0%, #8B5CF610 100%)' };
  };

  const getTypeLabel = (type: string) => {
    if (type === 'image') return '🖼️';
    if (type === 'he') return '🇮🇱';
    if (type === 'ar') return '🇸🇦';
    if (type === 'en') return '🇬🇧';
    return '';
  };

  // Mode selection screen
  if (!mode) {
    return (
      <div className="flex flex-col items-center gap-8 p-4 md:p-8 animate-slide-up">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground">
          {modeTranslations.chooseMode[language]}
        </h2>

        <div className="flex flex-col sm:flex-row gap-6">
          {/* Pairs Mode */}
          <button
            onClick={() => setMode('pairs')}
            className="game-card flex flex-col items-center gap-4 p-8 min-w-[200px]"
          >
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #FF8C0030 0%, #FFE13530 100%)' }}
            >
              <Layers className="w-10 h-10 text-primary" />
            </div>
            <h3 className="text-xl font-bold">{modeTranslations.pairs[language]}</h3>
            <p className="text-sm text-muted-foreground text-center">
              {language === 'he' ? 'תמונה + מילה' : 
               language === 'ar' ? 'صورة + كلمة' : 'Image + Word'}
            </p>
            <div className="flex gap-2 text-2xl">
              <span>🍊</span>
              <span>↔</span>
              <span className="text-lg font-bold">תפוז</span>
            </div>
          </button>

          {/* Triplets Mode */}
          <button
            onClick={() => setMode('triplets')}
            className="game-card flex flex-col items-center gap-4 p-8 min-w-[200px]"
          >
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #32CD3230 0%, #10B98130 100%)' }}
            >
              <Languages className="w-10 h-10 text-accent" />
            </div>
            <h3 className="text-xl font-bold">{modeTranslations.triplets[language]}</h3>
            <p className="text-sm text-muted-foreground text-center">
              {language === 'he' ? 'תמונה + עברית + ערבית' : 
               language === 'ar' ? 'صورة + عبرية + عربية' : 'Image + Hebrew + Arabic'}
            </p>
            <div className="flex gap-2 items-center">
              <span className="text-2xl">🍋</span>
              <span>+</span>
              <span className="text-sm font-bold">לימון</span>
              <span>+</span>
              <span className="text-sm font-bold" dir="rtl">ليمون</span>
            </div>
          </button>
        </div>
      </div>
    );
  }

  const gridCols = mode === 'pairs' ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-4';

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8 animate-slide-up">
      {/* Header */}
      <div className="flex flex-col items-center gap-2">
        <h2 className="text-2xl md:text-3xl font-bold text-center text-foreground">
          {t('memory')} - {modeTranslations[mode][language]}
        </h2>
        <p className="text-muted-foreground text-center">
          {mode === 'pairs' ? modeTranslations.findPairs[language] : modeTranslations.findTriplets[language]}
        </p>
      </div>

      {/* Stats */}
      <div className="flex gap-6">
        <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-soft">
          <span className="text-2xl">🎯</span>
          <span className="font-bold">{matchedPairs}/{totalPairs}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-card rounded-full shadow-soft">
          <span className="text-sm text-muted-foreground">{modeTranslations.moves[language]}:</span>
          <span className="font-bold">{moves}</span>
        </div>
      </div>

      {/* Card Grid */}
      <div className={`grid ${gridCols} gap-3 max-w-2xl w-full perspective-1000`}>
        {cards.map((card) => (
          <div
            key={card.id}
            onClick={() => handleCardClick(card.id)}
            className={`
              relative aspect-square cursor-pointer preserve-3d transition-transform duration-500
              ${card.isFlipped || card.isMatched ? 'rotate-y-180' : ''}
            `}
            style={{
              transformStyle: 'preserve-3d',
              transform: card.isFlipped || card.isMatched ? 'rotateY(180deg)' : 'rotateY(0deg)',
            }}
          >
            {/* Card Back */}
            <div 
              className={`
                absolute inset-0 rounded-2xl flex items-center justify-center backface-hidden
                transition-all duration-300
                ${!card.isFlipped && !card.isMatched ? 'hover:scale-105 hover:shadow-card' : ''}
              `}
              style={{
                background: 'var(--gradient-citrus)',
                boxShadow: 'var(--shadow-soft)',
                backfaceVisibility: 'hidden',
              }}
            >
              <span className="text-4xl md:text-5xl">🍊</span>
            </div>

            {/* Card Front */}
            <div 
              className={`
                absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-2
                ${card.isMatched ? 'ring-4 ring-correct' : ''}
              `}
              style={{
                ...getCardStyle(card),
                boxShadow: card.isMatched ? '0 0 20px hsl(140 70% 45% / 0.3)' : 'var(--shadow-soft)',
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              {/* Type indicator */}
              <span className="absolute top-1 right-1 text-xs">{getTypeLabel(card.type)}</span>
              
              {card.type === 'image' ? (
                <span className="text-4xl md:text-5xl">{card.content}</span>
              ) : (
                <span 
                  className="text-lg md:text-xl font-bold text-center"
                  dir={card.type === 'ar' || card.type === 'he' ? 'rtl' : 'ltr'}
                >
                  {card.content}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Change mode button */}
      <Button
        onClick={() => setMode(null)}
        variant="outline"
        className="rounded-xl"
      >
        {language === 'he' ? 'שנה מצב' : language === 'ar' ? 'تغيير الوضع' : 'Change Mode'}
      </Button>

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
