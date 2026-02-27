import React, { useState, useEffect, useCallback } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, playComboSound, initAudio } from '@/utils/sounds';
import { ProduceImage } from '@/components/ProduceImage';
import { Palette, Droplets, Ruler, Apple, Leaf } from 'lucide-react';
import ComboBurst from '@/components/ComboBurst';
import ScorePopup, { useScorePopups } from '@/components/ScorePopup';
import StreakCounter from '@/components/StreakCounter';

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
  dragFruits: { he: 'גררו את הפירות והירקות לקופסאות', ar: 'اسحب الفواكه والخضروات إلى الصناديق', en: 'Drag fruits and veggies to the boxes' },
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
  }, [currentQuestion, shuffleArray]);

  useEffect(() => { generateQuestion(); initAudio(); }, [currentQuestion]);

  const handleDragStart = (e: React.DragEvent, fruitVisibleId: string) => {
    setDraggedFruit(fruitVisibleId);
    e.dataTransfer.effectAllowed = 'move';
    if (soundEnabled) playSound('pickup');
  };
  const handleDragEnd = () => { setDraggedFruit(null); setHoveredBox(null); };
  const handleDragOver = (e: React.DragEvent, boxId: string) => { e.preventDefault(); e.dataTransfer.dropEffect = 'move'; setHoveredBox(boxId); };
  const handleDragLeave = () => setHoveredBox(null);

  const handleDrop = (e: React.DragEvent, box: SortingBox) => {
    e.preventDefault();
    setHoveredBox(null);
    if (!draggedFruit) return;
    const fruit = draggableFruits.find(f => f.visibleId === draggedFruit);
    if (!fruit || fruit.sorted) return;
    const isCorrectDrop = box.acceptedFruits.includes(fruit.id);

    if (isCorrectDrop) {
      if (soundEnabled) playSound('correct');
      setIsCorrect(true); setShowFeedback(true);
      addScore(10); incrementStreak(); addPopup(10, '📦');
      const ns = streak + 1;
      if (ns >= 3 && soundEnabled) { playComboSound(ns); setShowCombo(true); setTimeout(() => setShowCombo(false), 1500); }
      const sortedItem = draggableFruits.find(f => f.visibleId === draggedFruit);
      if (sortedItem) discoverProduce(sortedItem.id);
      setShowSuccess(true); setTimeout(() => setShowSuccess(false), 1500);
      setDraggableFruits(prev => prev.map(f => f.visibleId === draggedFruit ? { ...f, sorted: true, boxId: box.id } : f));
      const newSortedCount = sortedCount + 1;
      setSortedCount(newSortedCount);
      if (newSortedCount >= draggableFruits.length) {
        if (soundEnabled) playSound('complete');
        setShowConfetti(true); setTimeout(() => setShowConfetti(false), 2500);
      }
    } else {
      if (soundEnabled) playSound('incorrect');
      setIsCorrect(false); setShowFeedback(true);
      resetStreak(); setShowWrong(true); setTimeout(() => setShowWrong(false), 500);
      setShakeBox(box.id); setTimeout(() => setShakeBox(null), 500);
    }
    setDraggedFruit(null);
  };

  const handleTouchStart = (fruitVisibleId: string) => { setDraggedFruit(fruitVisibleId); if (soundEnabled) playSound('pickup'); };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    if (sortedCount >= draggableFruits.length && currentQuestion < questionsPerRound) {
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const unsortedFruits = draggableFruits.filter(f => !f.sorted);
  const getSortedFruitsForBox = (boxId: string) => draggableFruits.filter(f => f.sorted && f.boxId === boxId);

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8 animate-slide-up">
      <ScorePopup popups={popups} />
      <ComboBurst combo={streak} show={showCombo} />
      <div className="flex items-center gap-4 flex-wrap justify-center">
        <StreakCounter streak={streak} bestStreak={maxStreak} />
      </div>

      <div className="flex flex-col items-center gap-3">
        <div className="flex items-center gap-3 px-6 py-3 rounded-2xl"
          style={{ background: `linear-gradient(135deg, ${config.boxes[0].color}30 0%, ${config.boxes[1]?.color || config.boxes[0].color}30 100%)` }}>
          {config.icon}
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {sortingTranslations[config.titleKey]?.[language] || config.titleKey}
          </h2>
        </div>
        <p className="text-muted-foreground">{sortingTranslations.dragFruits[language]}</p>
      </div>

      <div className="flex gap-2">
        {draggableFruits.map((_, i) => (
          <div key={i} className={`w-3 h-3 rounded-full transition-all duration-300 ${i < sortedCount ? 'bg-correct scale-110' : 'bg-muted'}`} />
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-4 w-full max-w-5xl">
        {config.boxes.map((box) => {
          const sortedInBox = getSortedFruitsForBox(box.id);
          const isHovered = hoveredBox === box.id;
          const isShaking = shakeBox === box.id;
          return (
            <div key={box.id}
              onDragOver={(e) => handleDragOver(e, box.id)} onDragLeave={handleDragLeave} onDrop={(e) => handleDrop(e, box)}
              className={`relative flex flex-col items-center p-4 rounded-2xl min-w-[130px] min-h-[150px] border-3 border-dashed transition-all duration-300 ${isHovered ? 'scale-105 border-solid' : ''} ${isShaking ? 'animate-shake' : ''}`}
              style={{
                borderColor: box.color,
                background: isHovered ? `linear-gradient(135deg, ${box.color}40 0%, ${box.color}20 100%)` : `linear-gradient(135deg, ${box.color}15 0%, ${box.color}05 100%)`,
                boxShadow: isHovered ? `0 10px 40px -10px ${box.color}60` : 'var(--shadow-soft)',
              }}>
              <div className="px-4 py-2 rounded-xl font-bold text-base mb-2" style={{ background: box.color, color: 'white', textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
                {box.label[language]}
              </div>
              <div className="flex flex-wrap gap-2 justify-center mt-2">
                {sortedInBox.map((fruit) => <div key={fruit.visibleId} className="animate-bounce-in"><ProduceImage id={fruit.id} emoji={fruit.emoji} size="sm" /></div>)}
              </div>
              {sortedInBox.length === 0 && <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none"><span className="text-5xl">📦</span></div>}
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap justify-center gap-4 mt-4 p-6 bg-card rounded-3xl shadow-card min-h-[120px] w-full max-w-4xl">
        {unsortedFruits.length > 0 ? unsortedFruits.map((fruit, index) => (
          <div key={fruit.visibleId} draggable onDragStart={(e) => handleDragStart(e, fruit.visibleId)} onDragEnd={handleDragEnd}
            onTouchStart={() => handleTouchStart(fruit.visibleId)}
            className={`fruit-card flex flex-col items-center gap-2 p-4 cursor-grab active:cursor-grabbing transition-all duration-200 ${draggedFruit === fruit.visibleId ? 'opacity-50 scale-95' : 'hover:scale-110'}`}
            style={{ animationDelay: `${index * 0.1}s`, background: `linear-gradient(135deg, ${fruit.color}20 0%, ${fruit.color}10 100%)` }}>
            <ProduceImage id={fruit.id} emoji={fruit.emoji} size="lg" />
            <span className="text-sm font-medium text-foreground">{t(fruit.nameKey)}</span>
          </div>
        )) : (
          <div className="flex items-center justify-center text-2xl text-correct font-bold gap-2">
            <span>✅</span>
            {language === 'he' ? 'מעולה! הכל מוין!' : language === 'ar' ? 'ممتاز! تم فرز الجميع!' : 'Excellent! All sorted!'}
          </div>
        )}
      </div>

      <FeedbackMessage isCorrect={isCorrect} isVisible={showFeedback} onHide={handleFeedbackHide} />
      <Confetti isActive={showConfetti} />
      <SuccessEffect show={showSuccess} />
      <WrongAnswerEffect show={showWrong} />
    </div>
  );
}
