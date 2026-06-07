import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage, Language, translations } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import { motion, AnimatePresence } from 'framer-motion';
import { Link2, CheckCircle2 } from 'lucide-react';

interface MatchItem {
  id: string;
  type: 'word' | 'image';
  fruit: Fruit;
  matched: boolean;
}

export function MatchingGame() {
  const { 
    addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion, 
    questionsPerRound, shuffleArray, soundEnabled, discoverProduce,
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
  const [matchFlash, setMatchFlash] = useState<string | null>(null);
  const [questionKey, setQuestionKey] = useState(0);
  // Ref so handleFeedbackHide always reads the authoritative count without
  // being affected by stale closure over matchedCount state.
  const matchedCountRef = useRef(0);

  const generateQuestion = useCallback(() => {
    const selectedFruits = shuffleArray([...fruits]).slice(0, 4);
    const wordItems: MatchItem[] = selectedFruits.map(fruit => ({
      id: `word-${fruit.id}`, type: 'word', fruit, matched: false,
    }));
    const imageItems: MatchItem[] = selectedFruits.map(fruit => ({
      id: `image-${fruit.id}`, type: 'image', fruit, matched: false,
    }));
    setItems([...shuffleArray(wordItems), ...shuffleArray(imageItems)]);
    setSelectedItem(null);
    setMatchedCount(0);
    matchedCountRef.current = 0;
    setQuestionKey(prev => prev + 1);
  }, [shuffleArray]);

  useEffect(() => { generateQuestion(); initAudio(); }, [currentQuestion]);

  const handleItemClick = (item: MatchItem) => {
    if (item.matched) return;
    if (soundEnabled) playSound('click');

    if (!selectedItem) {
      setSelectedItem(item);
    } else if (selectedItem.id === item.id) {
      setSelectedItem(null);
    } else if (selectedItem.type === item.type) {
      setSelectedItem(item);
    } else {
      const isMatch = selectedItem.fruit.id === item.fruit.id;
      setIsCorrect(isMatch);
      setShowFeedback(true);

      if (isMatch) {
        if (soundEnabled) playSound('correct');
        setMatchFlash(item.fruit.id);
        setTimeout(() => setMatchFlash(null), 800);
        setItems(prev => prev.map(i => 
          (i.id === selectedItem.id || i.id === item.id) ? { ...i, matched: true } : i
        ));
        addScore(15); incrementStreak();
        discoverProduce(selectedItem.fruit.id);
        const newMatchedCount = matchedCountRef.current + 1;
        matchedCountRef.current = newMatchedCount;
        setMatchedCount(newMatchedCount);
        setShowSuccess(true);
        setTimeout(() => setShowSuccess(false), 1500);
        if (newMatchedCount >= 4) {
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
    if (matchedCountRef.current >= 4 && currentQuestion < questionsPerRound) {
      matchedCountRef.current = 0;
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const wordItems = items.filter(i => i.type === 'word');
  const imageItems = items.filter(i => i.type === 'image');

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8">
      {/* Header */}
      <motion.div
        className="flex items-center gap-3"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 200 }}
      >
        <Link2 className="w-7 h-7 text-primary" />
        <h2 className="text-2xl md:text-3xl font-display font-bold text-foreground">
          {t('matchTheWord')}
        </h2>
      </motion.div>

      {/* Progress dots */}
      <motion.div className="flex gap-3" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {[...Array(4)].map((_, i) => (
          <motion.div
            key={i}
            className="w-4 h-4 rounded-full"
            style={{ background: i < matchedCount ? 'hsl(var(--correct))' : 'hsl(var(--muted))' }}
            animate={i < matchedCount ? { scale: [1, 1.4, 1] } : {}}
            transition={{ type: 'spring', stiffness: 300 }}
          />
        ))}
      </motion.div>

      {/* Matching Grid */}
      <div className="flex flex-col md:flex-row gap-6 w-full max-w-4xl">
        {/* Words Column */}
        <div className="flex-1 flex flex-col gap-3">
          <motion.h3 
            className="text-base font-semibold text-muted-foreground text-center mb-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {language === 'he' ? '📝 מילים' : language === 'ar' ? '📝 كلمات' : '📝 Words'}
          </motion.h3>
          {wordItems.map((item, i) => (
            <motion.button
              key={item.id}
              onClick={() => handleItemClick(item)}
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08, type: 'spring', stiffness: 200 }}
              whileHover={!item.matched ? { scale: 1.03, x: 4 } : {}}
              whileTap={!item.matched ? { scale: 0.97 } : {}}
              className={`
                relative py-4 px-6 rounded-2xl text-xl md:text-2xl font-semibold text-center
                transition-all duration-300 overflow-hidden
                ${item.matched ? 'opacity-40 scale-95 pointer-events-none' : 'bg-card/80 backdrop-blur-sm border border-border/50'}
                ${selectedItem?.id === item.id ? 'ring-3 ring-primary scale-105 border-primary/50' : ''}
                ${item.matched ? 'bg-correct/15' : ''}
              `}
            >
              <span className="relative z-10">{t(item.fruit.nameKey)}</span>
              {item.matched && (
                <motion.div
                  className="absolute top-2 right-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <CheckCircle2 className="w-5 h-5 text-correct" />
                </motion.div>
              )}
              {matchFlash === item.fruit.id && (
                <motion.div
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: `radial-gradient(circle, ${item.fruit.color}40 0%, transparent 70%)` }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 1.5] }}
                  transition={{ duration: 0.8 }}
                />
              )}
            </motion.button>
          ))}
        </div>

        {/* Connection line visual */}
        <div className="hidden md:flex items-center justify-center">
          <motion.div
            className="w-px h-full"
            style={{ background: 'linear-gradient(180deg, transparent, hsl(var(--primary) / 0.3), transparent)' }}
            initial={{ scaleY: 0 }}
            animate={{ scaleY: 1 }}
            transition={{ delay: 0.4, duration: 0.6 }}
          />
        </div>

        {/* Images Column */}
        <div className="flex-1 flex flex-col gap-3">
          <motion.h3 
            className="text-base font-semibold text-muted-foreground text-center mb-1"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
          >
            {language === 'he' ? '🖼️ תמונות' : language === 'ar' ? '🖼️ صور' : '🖼️ Images'}
          </motion.h3>
          {imageItems.map((item, i) => (
            <motion.button
              key={item.id}
              onClick={() => handleItemClick(item)}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + i * 0.08, type: 'spring', stiffness: 200 }}
              whileHover={!item.matched ? { scale: 1.03, x: -4 } : {}}
              whileTap={!item.matched ? { scale: 0.97 } : {}}
              className={`
                relative py-4 px-6 rounded-2xl flex items-center justify-center
                transition-all duration-300 overflow-hidden
                ${item.matched ? 'opacity-40 scale-95 pointer-events-none' : 'border border-border/50'}
                ${selectedItem?.id === item.id ? 'ring-3 ring-primary scale-105 border-primary/50' : ''}
                ${item.matched ? 'bg-correct/15' : ''}
              `}
              style={{
                background: item.matched 
                  ? undefined 
                  : `linear-gradient(135deg, ${item.fruit.color}12 0%, ${item.fruit.color}04 100%)`,
              }}
            >
              <motion.div
                animate={selectedItem?.id === item.id ? { rotate: [0, -5, 5, 0] } : {}}
                transition={{ duration: 0.5 }}
              >
                <ProduceImage id={item.fruit.id} emoji={item.fruit.emoji} size="lg" />
              </motion.div>
              {item.matched && (
                <motion.div
                  className="absolute top-2 right-2"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', stiffness: 400 }}
                >
                  <CheckCircle2 className="w-5 h-5 text-correct" />
                </motion.div>
              )}
              {matchFlash === item.fruit.id && (
                <motion.div
                  className="absolute inset-0 rounded-2xl"
                  style={{ background: `radial-gradient(circle, ${item.fruit.color}40 0%, transparent 70%)` }}
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 1.5] }}
                  transition={{ duration: 0.8 }}
                />
              )}
            </motion.button>
          ))}
        </div>
      </div>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
