import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGame, Fruit, fruits, getStreakMultiplier } from '@/contexts/GameContext';
import { useLanguage, Language } from '@/contexts/LanguageContext';
import { translations as langTranslations } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, playComboSound, initAudio } from '@/utils/sounds';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { ProduceImage } from '@/components/ProduceImage';
import { Button } from '@/components/ui/button';
import { Layers, Languages, Brain } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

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
  const { addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion, questionsPerRound, shuffleArray, soundEnabled, discoverProduce, streak, maxStreak } = useGame();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);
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
  // Ref to track matched pairs without stale-closure issues in handleFeedbackHide.
  const matchedPairsRef = useRef(0);

  const totalPairs = mode === 'pairs' ? 6 : 4;

  const getFruitName = (nameKey: string, lang: 'he' | 'ar' | 'en'): string => {
    const entry = langTranslations[nameKey];
    if (entry) return entry[lang];
    return nameKey;
  };

  const generateCards = useCallback((gameMode: MemoryMode) => {
    initAudio();
    const selectedFruits = shuffleArray([...fruits]).slice(0, gameMode === 'pairs' ? 6 : 4);
    let newCards: MemoryCard[] = [];

    if (gameMode === 'pairs') {
      selectedFruits.forEach((fruit, index) => {
        newCards.push({ id: `${fruit.id}-img-${index}`, fruit, type: 'image', content: fruit.emoji, isFlipped: false, isMatched: false });
        newCards.push({ id: `${fruit.id}-word-${index}`, fruit, type: language as 'he' | 'ar' | 'en', content: t(fruit.nameKey), isFlipped: false, isMatched: false });
      });
    } else {
      selectedFruits.forEach((fruit, index) => {
        newCards.push({ id: `${fruit.id}-img-${index}`, fruit, type: 'image', content: fruit.emoji, isFlipped: false, isMatched: false });
        newCards.push({ id: `${fruit.id}-he-${index}`, fruit, type: 'he', content: getFruitName(fruit.nameKey, 'he'), isFlipped: false, isMatched: false });
        newCards.push({ id: `${fruit.id}-ar-${index}`, fruit, type: 'ar', content: getFruitName(fruit.nameKey, 'ar'), isFlipped: false, isMatched: false });
      });
    }
    setCards(shuffleArray(newCards));
    setFlippedCards([]);
    setMatchedPairs(0);
    matchedPairsRef.current = 0;
    setMoves(0);
  }, [shuffleArray, language, t]);

  useEffect(() => { if (mode) generateCards(mode); }, [mode, currentQuestion]);

  const handleCardClick = (cardId: string) => {
    if (isChecking) return;
    const card = cards.find(c => c.id === cardId);
    if (!card || card.isFlipped || card.isMatched) return;
    if (soundEnabled) playSound('cardFlip');

    setCards(prev => prev.map(c => c.id === cardId ? { ...c, isFlipped: true } : c));
    const newFlipped = [...flippedCards, cardId];
    setFlippedCards(newFlipped);
    const requiredCards = mode === 'pairs' ? 2 : 3;

    if (newFlipped.length === requiredCards) {
      setIsChecking(true);
      setMoves(prev => prev + 1);
      const flippedCardObjects = newFlipped.map(id => cards.find(c => c.id === id)!);
      const allSameFruit = flippedCardObjects.every(c => c.fruit.id === flippedCardObjects[0].fruit.id);

      setTimeout(() => {
        if (allSameFruit) {
          if (soundEnabled) { playSound('matchFound'); setTimeout(() => playSound('xpGain'), 250); }
          const basePts = mode === 'pairs' ? 15 : 25;
          const mult = getStreakMultiplier(streak);
          addPopup(basePts * mult, mult > 1 ? `×${mult} 🧠` : '🧠');
          const ns = streak + 1; if (ns >= 3 && soundEnabled) { playComboSound(ns); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
          setIsCorrect(true); setShowFeedback(true); setShowSuccess(true);
          setTimeout(() => setShowSuccess(false), 1500);
          setCards(prev => prev.map(c => newFlipped.includes(c.id) ? { ...c, isMatched: true } : c));
          addScore(basePts);
          incrementStreak();
          const matchedCard = cards.find(c => c.id === newFlipped[0]);
          if (matchedCard) discoverProduce(matchedCard.fruit.id);
          const newMatchedPairs = matchedPairsRef.current + 1;
          matchedPairsRef.current = newMatchedPairs;
          setMatchedPairs(newMatchedPairs);
          if (newMatchedPairs >= totalPairs) { if (soundEnabled) playSound('complete'); setShowConfetti(true); setTimeout(() => setShowConfetti(false), 2500); }
        } else {
          if (soundEnabled) playSound('incorrect');
          setIsCorrect(false); setShowFeedback(true); resetStreak();
          setShowWrong(true); setTimeout(() => setShowWrong(false), 500);
          setCards(prev => prev.map(c => newFlipped.includes(c.id) ? { ...c, isFlipped: false } : c));
        }
        setFlippedCards([]); setIsChecking(false);
      }, 1000);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (matchedPairsRef.current >= totalPairs && currentQuestion < questionsPerRound) {
      matchedPairsRef.current = 0;
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const getCardStyle = (card: MemoryCard) => {
    if (card.type === 'image') return { background: `linear-gradient(135deg, ${card.fruit.color}30 0%, ${card.fruit.color}10 100%)` };
    if (card.type === 'he') return { background: 'linear-gradient(135deg, hsl(var(--primary) / 0.12) 0%, hsl(var(--primary) / 0.04) 100%)' };
    if (card.type === 'ar') return { background: 'linear-gradient(135deg, hsl(var(--correct) / 0.12) 0%, hsl(var(--correct) / 0.04) 100%)' };
    return { background: 'linear-gradient(135deg, hsl(var(--accent) / 0.12) 0%, hsl(var(--accent) / 0.04) 100%)' };
  };

  const getTypeLabel = (type: string) => {
    if (type === 'image') return '🖼️';
    if (type === 'he') return '🇮🇱';
    if (type === 'ar') return '🇸🇦';
    if (type === 'en') return '🇬🇧';
    return '';
  };

  if (!mode) {
    return (
      <div className="flex flex-col items-center gap-8 p-4 md:p-8">
        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Brain className="w-8 h-8 text-primary" />
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">{modeTranslations.chooseMode[language]}</h2>
        </motion.div>
        <div className="flex flex-col sm:flex-row gap-6">
          {(['pairs', 'triplets'] as const).map((m, i) => (
            <motion.button 
              key={m}
              onClick={() => setMode(m)}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.15, type: 'spring', stiffness: 200 }}
              whileHover={{ scale: 1.05, y: -5 }}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center gap-4 p-8 min-w-[200px] rounded-3xl bg-card/80 backdrop-blur-sm border border-border/50"
              style={{ boxShadow: '0 8px 30px -10px hsl(var(--primary) / 0.15)' }}
            >
              <motion.div 
                className="w-20 h-20 rounded-2xl flex items-center justify-center bg-primary/10"
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity }}
              >
                {m === 'pairs' ? <Layers className="w-10 h-10 text-primary" /> : <Languages className="w-10 h-10 text-primary" />}
              </motion.div>
              <h3 className="text-xl font-bold text-foreground">{modeTranslations[m][language]}</h3>
              <p className="text-sm text-muted-foreground text-center">
                {m === 'pairs' 
                  ? (language === 'he' ? 'תמונה + מילה' : language === 'ar' ? 'صورة + كلمة' : 'Image + Word')
                  : (language === 'he' ? 'תמונה + עברית + ערבית' : language === 'ar' ? 'صورة + عبرية + عربية' : 'Image + Hebrew + Arabic')
                }
              </p>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  const gridCols = mode === 'pairs' ? 'grid-cols-3 sm:grid-cols-4' : 'grid-cols-3 sm:grid-cols-4';

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      <motion.div 
        className="flex flex-col items-center gap-2"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-2">
          <Brain className="w-6 h-6 text-primary" />
          <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">{t('memory')} - {modeTranslations[mode][language]}</h2>
        </div>
        <p className="text-muted-foreground text-center text-sm">
          {mode === 'pairs' ? modeTranslations.findPairs[language] : modeTranslations.findTriplets[language]}
        </p>
      </motion.div>

      <motion.div 
        className="flex gap-6"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ delay: 0.2 }}
      >
        <div className="flex items-center gap-2 px-4 py-2 bg-card/80 backdrop-blur-sm rounded-full border border-border/50">
          <span className="text-2xl">🎯</span>
          <span className="font-bold text-foreground">{matchedPairs}/{totalPairs}</span>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-card/80 backdrop-blur-sm rounded-full border border-border/50">
          <span className="text-sm text-muted-foreground">{modeTranslations.moves[language]}:</span>
          <span className="font-bold text-foreground">{moves}</span>
        </div>
      </motion.div>

      <div className={`grid ${gridCols} gap-3 max-w-2xl w-full`}>
        {cards.map((card, i) => (
          <motion.div 
            key={card.id} 
            onClick={() => handleCardClick(card.id)}
            initial={{ opacity: 0, scale: 0, rotateY: 180 }}
            animate={{ opacity: 1, scale: 1, rotateY: 0 }}
            transition={{ delay: 0.05 * i, type: 'spring', stiffness: 200 }}
            whileHover={!card.isFlipped && !card.isMatched ? { scale: 1.06, y: -3 } : {}}
            whileTap={!card.isFlipped && !card.isMatched ? { scale: 0.95 } : {}}
            className="relative aspect-square cursor-pointer"
            style={{ perspective: '800px' }}
          >
            <motion.div
              className="absolute inset-0"
              style={{ transformStyle: 'preserve-3d' }}
              animate={{ rotateY: card.isFlipped || card.isMatched ? 180 : 0 }}
              transition={{ duration: 0.5, type: 'spring', stiffness: 200, damping: 20 }}
            >
              {/* Card back */}
              <div 
                className="absolute inset-0 rounded-2xl flex items-center justify-center"
                style={{ 
                  backfaceVisibility: 'hidden',
                  background: 'linear-gradient(135deg, hsl(var(--primary) / 0.2) 0%, hsl(var(--primary) / 0.1) 100%)',
                  border: '2px solid hsl(var(--primary) / 0.15)',
                  boxShadow: '0 4px 15px -5px hsl(var(--primary) / 0.2)',
                }}
              >
                <span className="text-4xl md:text-5xl">🍊</span>
              </div>
              {/* Card front */}
              <div 
                className={`absolute inset-0 rounded-2xl flex flex-col items-center justify-center p-2 ${card.isMatched ? 'ring-3 ring-correct' : ''}`}
                style={{ 
                  ...getCardStyle(card), 
                  backfaceVisibility: 'hidden', 
                  transform: 'rotateY(180deg)',
                  boxShadow: card.isMatched ? '0 0 20px hsl(var(--correct) / 0.3)' : '0 4px 15px -5px rgba(0,0,0,0.1)',
                  border: '2px solid ' + (card.isMatched ? 'hsl(var(--correct) / 0.4)' : 'transparent'),
                }}
              >
                <span className="absolute top-1 right-1 text-xs">{getTypeLabel(card.type)}</span>
                {card.type === 'image' ? (
                  <ProduceImage id={card.fruit.id} emoji={card.fruit.emoji} size="lg" />
                ) : (
                  <span className="text-lg md:text-xl font-bold text-center text-foreground" dir={card.type === 'ar' || card.type === 'he' ? 'rtl' : 'ltr'}>
                    {card.content}
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        ))}
      </div>

      <Button onClick={() => setMode(null)} variant="outline" className="rounded-xl">
        {language === 'he' ? 'שנה מצב' : language === 'ar' ? 'تغيير الوضع' : 'Change Mode'}
      </Button>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
