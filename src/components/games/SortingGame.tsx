import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGame, Fruit, fruits, getStreakMultiplier } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, playComboSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import { Palette, Droplets, Ruler, Apple, Leaf, Check } from 'lucide-react';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';
import { motion, AnimatePresence } from 'framer-motion';

type SortingCriteria = 'category' | 'color' | 'taste' | 'season';

interface SortingBox {
  id: string;
  label: { he: string; ar: string; en: string };
  color: string;
  acceptedFruits: string[];
}

interface DraggableFruit extends Fruit {
  visibleId: string;
  sorted: boolean;
  boxId?: string;
}

const sortingConfigs: Record<SortingCriteria, { boxes: SortingBox[]; icon: React.ReactNode; titleKey: string }> = {
  category: {
    icon: <Apple className="w-6 h-6" />,
    titleKey: 'sortByCategory',
    boxes: [
      { id: 'citrus-box', label: { he: 'הדרים', ar: 'حمضيات', en: 'Citrus' }, color: '#FF8C00', acceptedFruits: ['orange', 'lemon', 'lime', 'grapefruit', 'clementine', 'pomelo', 'tangerine'] },
      { id: 'tropical-box', label: { he: 'טרופיים', ar: 'استوائية', en: 'Tropical' }, color: '#FFD700', acceptedFruits: ['mango', 'pineapple', 'banana', 'passionfruit', 'watermelon'] },
      { id: 'vegetables-box', label: { he: 'ירקות', ar: 'خضروات', en: 'Vegetables' }, color: '#FF4444', acceptedFruits: ['tomato', 'carrot', 'pepper', 'cucumber'] },
      { id: 'greens-box', label: { he: 'ירוקים', ar: 'ورقيات', en: 'Greens' }, color: '#228B22', acceptedFruits: ['spinach', 'broccoli', 'avocado'] },
    ],
  },
  color: {
    icon: <Palette className="w-6 h-6" />,
    titleKey: 'sortByColor',
    boxes: [
      { id: 'orange-box', label: { he: 'כתום', ar: 'برتقالي', en: 'Orange' }, color: '#FF8C00', acceptedFruits: ['orange', 'clementine', 'tangerine', 'carrot', 'mango'] },
      { id: 'yellow-box', label: { he: 'צהוב', ar: 'أصفر', en: 'Yellow' }, color: '#FFE135', acceptedFruits: ['lemon', 'pomelo', 'banana', 'pineapple'] },
      { id: 'green-box', label: { he: 'ירוק', ar: 'أخضر', en: 'Green' }, color: '#32CD32', acceptedFruits: ['lime', 'cucumber', 'broccoli', 'avocado', 'spinach'] },
      { id: 'red-box', label: { he: 'אדום/ורוד', ar: 'أحمر/وردي', en: 'Red/Pink' }, color: '#FF6B6B', acceptedFruits: ['grapefruit', 'tomato', 'pepper', 'watermelon', 'passionfruit'] },
    ],
  },
  taste: {
    icon: <Droplets className="w-6 h-6" />,
    titleKey: 'sortByTaste',
    boxes: [
      { id: 'sweet-box', label: { he: 'מתוק', ar: 'حلو', en: 'Sweet' }, color: '#FF7F50', acceptedFruits: ['orange', 'clementine', 'tangerine', 'mango', 'banana', 'watermelon', 'pineapple'] },
      { id: 'sour-box', label: { he: 'חמוץ', ar: 'حامض', en: 'Sour' }, color: '#FFE135', acceptedFruits: ['lemon', 'lime', 'passionfruit'] },
      { id: 'bitter-box', label: { he: 'מר-מתקתק', ar: 'حلو-مر', en: 'Bittersweet' }, color: '#FF6B6B', acceptedFruits: ['grapefruit', 'pomelo'] },
      { id: 'mild-box', label: { he: 'עדין', ar: 'خفيف', en: 'Mild' }, color: '#32CD32', acceptedFruits: ['cucumber', 'spinach', 'broccoli', 'avocado', 'carrot', 'tomato', 'pepper'] },
    ],
  },
  season: {
    icon: <Leaf className="w-6 h-6" />,
    titleKey: 'sortBySeason',
    boxes: [
      { id: 'winter-box', label: { he: 'חורף', ar: 'شتاء', en: 'Winter' }, color: '#3B82F6', acceptedFruits: ['orange', 'clementine', 'pomelo', 'tangerine', 'grapefruit', 'broccoli', 'spinach', 'avocado'] },
      { id: 'summer-box', label: { he: 'קיץ', ar: 'صيف', en: 'Summer' }, color: '#FF8C00', acceptedFruits: ['lime', 'mango', 'watermelon', 'tomato', 'pepper', 'cucumber', 'passionfruit'] },
      { id: 'yearround-box', label: { he: 'כל השנה', ar: 'طوال السنة', en: 'Year-round' }, color: '#32CD32', acceptedFruits: ['lemon', 'banana', 'pineapple', 'carrot'] },
    ],
  },
};

const sortingTranslations: Record<string, { he: string; ar: string; en: string }> = {
  sortByCategory: { he: 'מיינו לפי קטגוריה', ar: 'رتّب حسب الفئة', en: 'Sort by Category' },
  sortByColor: { he: 'מיינו לפי צבע', ar: 'رتّب حسب اللون', en: 'Sort by Color' },
  sortByTaste: { he: 'מיינו לפי טעם', ar: 'رتّب حسب الطعم', en: 'Sort by Taste' },
  sortBySeason: { he: 'מיינו לפי עונה', ar: 'رتّب حسب الموسم', en: 'Sort by Season' },
  dragFruits: { he: 'לחצו על פרי ואז על הקופסה', ar: 'اضغط على فاكهة ثم على الصندوق', en: 'Tap a fruit then tap a box' },
};

export function SortingGame() {
  const { addScore, incrementStreak, resetStreak, nextQuestion, currentQuestion, questionsPerRound, shuffleArray, soundEnabled, discoverProduce, streak, maxStreak } = useGame();
  const { t, language } = useLanguage();
  const { popups, addPopup } = useScorePopups();
  const [showCombo, setShowCombo] = useState(false);

  const [criteria, setCriteria] = useState<SortingCriteria>('category');
  const [draggableFruits, setDraggableFruits] = useState<DraggableFruit[]>([]);
  const [draggedFruit, setDraggedFruit] = useState<string | null>(null);
  const [hoveredBox, setHoveredBox] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [sortedCount, setSortedCount] = useState(0);
  const [shakeBox, setShakeBox] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);
  const [showWrong, setShowWrong] = useState(false);
  const [selectedFruit, setSelectedFruit] = useState<string | null>(null);
  // Ref that tracks the authoritative sorted count at completion time so
  // handleFeedbackHide doesn't rely on a potentially stale closure value.
  const completedSortCountRef = useRef(0);

  const config = sortingConfigs[criteria];

  const generateQuestion = useCallback(() => {
    const criteriaList: SortingCriteria[] = ['category', 'color', 'taste', 'season'];
    const newCriteria = criteriaList[(currentQuestion - 1) % criteriaList.length];
    setCriteria(newCriteria);
    const currentConfig = sortingConfigs[newCriteria];
    const availableFruitIds = currentConfig.boxes.flatMap(b => b.acceptedFruits);
    const uniqueFruits = [...new Set(availableFruitIds)];
    const selectedIds = shuffleArray(uniqueFruits).slice(0, Math.min(8, uniqueFruits.length));
    const selectedFruits: DraggableFruit[] = selectedIds.map((id, index) => {
      const fruit = fruits.find(f => f.id === id)!;
      return { ...fruit, visibleId: `${id}-${index}`, sorted: false };
    });
    setDraggableFruits(shuffleArray(selectedFruits));
    setSortedCount(0);
    setSelectedFruit(null);
    completedSortCountRef.current = 0;
  }, [currentQuestion, shuffleArray]);

  useEffect(() => { generateQuestion(); initAudio(); }, [currentQuestion]);

  // Drag handlers
  const handleDragStart = (e: React.DragEvent, fruitVisibleId: string) => {
    setDraggedFruit(fruitVisibleId);
    e.dataTransfer.effectAllowed = 'move';
    if (soundEnabled) playSound('pickup');
  };
  const handleDragEnd = () => { setDraggedFruit(null); setHoveredBox(null); };
  const handleDragOver = (e: React.DragEvent, boxId: string) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setHoveredBox(boxId); };
  const handleDragLeave = () => setHoveredBox(null);

  const sortFruitToBox = (fruitVisibleId: string, box: SortingBox) => {
    const fruit = draggableFruits.find(f => f.visibleId === fruitVisibleId);
    if (!fruit || fruit.sorted) return;
    const isCorrectDrop = box.acceptedFruits.includes(fruit.id);

    if (isCorrectDrop) {
      if (soundEnabled) playSound('correct');
      setIsCorrect(true); setShowFeedback(true);
      const mult = getStreakMultiplier(streak);
      addScore(10); incrementStreak(); addPopup(10 * mult, mult > 1 ? `×${mult} 📦` : '📦');
      const ns = streak + 1;
      if (ns >= 3 && soundEnabled) { playComboSound(ns); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
      discoverProduce(fruit.id);
      setShowSuccess(true); setTimeout(() => setShowSuccess(false), 1500);
      setDraggableFruits(prev => prev.map(f => f.visibleId === fruitVisibleId ? { ...f, sorted: true, boxId: box.id } : f));
      const newSortedCount = sortedCount + 1;
      setSortedCount(newSortedCount);
      if (newSortedCount >= draggableFruits.length) {
        if (soundEnabled) playSound('complete');
        setShowConfetti(true); setTimeout(() => setShowConfetti(false), 2500);
        // Store completion count so handleFeedbackHide has the right value.
        completedSortCountRef.current = newSortedCount;
      }
    } else {
      if (soundEnabled) playSound('incorrect');
      setIsCorrect(false); setShowFeedback(true);
      resetStreak(); setShowWrong(true); setTimeout(() => setShowWrong(false), 500);
      setShakeBox(box.id); setTimeout(() => setShakeBox(null), 500);
    }
    setSelectedFruit(null);
    setDraggedFruit(null);
  };

  const handleDrop = (e: React.DragEvent, box: SortingBox) => {
    e.preventDefault();
    setHoveredBox(null);
    if (!draggedFruit) return;
    sortFruitToBox(draggedFruit, box);
  };

  // Touch/click based sorting
  const handleFruitTap = (fruitVisibleId: string) => {
    if (selectedFruit === fruitVisibleId) {
      setSelectedFruit(null);
    } else {
      setSelectedFruit(fruitVisibleId);
      if (soundEnabled) playSound('pickup');
    }
  };

  const handleBoxTap = (box: SortingBox) => {
    if (selectedFruit) {
      sortFruitToBox(selectedFruit, box);
    }
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    // Use the ref value which is set synchronously at completion time,
    // avoiding the stale-closure pitfall with sortedCount state.
    if (completedSortCountRef.current >= draggableFruits.length && currentQuestion < questionsPerRound) {
      completedSortCountRef.current = 0;
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const unsortedFruits = draggableFruits.filter(f => !f.sorted);
  const getSortedFruitsForBox = (boxId: string) => draggableFruits.filter(f => f.sorted && f.boxId === boxId);

  return (
    <div className="flex flex-col items-center gap-5 p-4 md:p-8">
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
        <div className="flex items-center gap-3 px-5 py-2.5 rounded-2xl bg-card/80 backdrop-blur-sm border border-border/50">
          {config.icon}
          <h2 className="text-xl md:text-2xl font-display font-bold text-foreground">
            {sortingTranslations[config.titleKey]?.[language] || config.titleKey}
          </h2>
        </div>
        <p className="text-muted-foreground text-sm">{sortingTranslations.dragFruits[language]}</p>
      </motion.div>

      {/* Progress */}
      <motion.div className="flex gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {draggableFruits.map((_, i) => (
          <motion.div
            key={i}
            className="w-3 h-3 rounded-full"
            style={{ background: i < sortedCount ? 'hsl(var(--correct))' : 'hsl(var(--muted))' }}
            animate={i === sortedCount - 1 ? { scale: [1, 1.5, 1] } : {}}
            transition={{ type: 'spring', stiffness: 300 }}
          />
        ))}
      </motion.div>

      {/* Sorting boxes */}
      <div className="flex flex-wrap justify-center gap-3 w-full max-w-5xl">
        {config.boxes.map((box, i) => {
          const sortedInBox = getSortedFruitsForBox(box.id);
          const isHovered = hoveredBox === box.id;
          const isShaking = shakeBox === box.id;
          return (
            <motion.div 
              key={box.id}
              initial={{ opacity: 0, y: 30, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: i * 0.1, type: 'spring', stiffness: 200 }}
              onDragOver={(e) => handleDragOver(e, box.id)} 
              onDragLeave={handleDragLeave} 
              onDrop={(e) => handleDrop(e, box)}
              onClick={() => handleBoxTap(box)}
              className={`relative flex flex-col items-center p-4 rounded-2xl min-w-[130px] min-h-[140px] border-2 border-dashed cursor-pointer
                transition-all duration-300
                ${isHovered || selectedFruit ? 'border-solid' : ''}
                ${isShaking ? 'animate-shake' : ''}
              `}
              style={{
                borderColor: isHovered ? box.color : `${box.color}60`,
                background: isHovered 
                  ? `linear-gradient(135deg, ${box.color}35 0%, ${box.color}15 100%)` 
                  : `linear-gradient(135deg, ${box.color}10 0%, ${box.color}04 100%)`,
                boxShadow: isHovered ? `0 10px 40px -10px ${box.color}50` : 'none',
                transform: isHovered ? 'scale(1.03)' : 'scale(1)',
              }}
            >
              <motion.div 
                className="px-4 py-1.5 rounded-xl font-bold text-sm mb-2 text-white"
                style={{ background: box.color, textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}
                whileHover={{ scale: 1.05 }}
              >
                {box.label[language]}
              </motion.div>
              <div className="flex flex-wrap gap-1.5 justify-center mt-1">
                <AnimatePresence>
                  {sortedInBox.map((fruit) => (
                    <motion.div 
                      key={fruit.visibleId}
                      initial={{ scale: 0, rotate: -30 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 300 }}
                    >
                      <ProduceImage id={fruit.id} emoji={fruit.emoji} size="sm" />
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
              {sortedInBox.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center opacity-20 pointer-events-none">
                  <span className="text-4xl">📦</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>

      {/* Unsorted fruits */}
      <motion.div 
        className="flex flex-wrap justify-center gap-3 mt-2 p-5 bg-card/80 backdrop-blur-sm rounded-3xl border border-border/30 min-h-[100px] w-full max-w-4xl"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <AnimatePresence>
          {unsortedFruits.length > 0 ? unsortedFruits.map((fruit, index) => (
            <motion.div 
              key={fruit.visibleId} 
              draggable 
              onDragStart={(e: any) => handleDragStart(e, fruit.visibleId)} 
              onDragEnd={handleDragEnd}
              onClick={() => handleFruitTap(fruit.visibleId)}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0, y: -30 }}
              transition={{ delay: index * 0.05, type: 'spring', stiffness: 200 }}
              whileHover={{ scale: 1.12, y: -5 }}
              whileTap={{ scale: 0.9 }}
              className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl cursor-grab active:cursor-grabbing
                transition-all duration-200
                ${selectedFruit === fruit.visibleId ? 'ring-3 ring-primary scale-110 bg-primary/10' : ''}
              `}
              style={{ background: `linear-gradient(135deg, ${fruit.color}15 0%, ${fruit.color}06 100%)` }}
            >
              <ProduceImage id={fruit.id} emoji={fruit.emoji} size="md" />
              <span className="text-xs font-medium text-foreground">{t(fruit.nameKey)}</span>
            </motion.div>
          )) : (
            <motion.div 
              className="flex items-center justify-center text-xl text-correct font-bold gap-2"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 200 }}
            >
              <Check className="w-6 h-6" />
              {language === 'he' ? 'מעולה! הכל מוין!' : language === 'ar' ? 'ممتاز! تم فرز الجميع!' : 'Excellent! All sorted!'}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
