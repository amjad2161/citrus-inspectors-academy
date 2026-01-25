import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useGame, Fruit, fruits } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { FeedbackMessage } from '@/components/FeedbackMessage';
import { Confetti } from '@/components/Confetti';
import { SuccessEffect, WrongAnswerEffect } from '@/components/ParticleEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { Palette, Droplets, Ruler } from 'lucide-react';

type SortingCriteria = 'color' | 'taste' | 'size';

interface SortingBox {
  id: string;
  label: {
    he: string;
    ar: string;
    en: string;
  };
  color: string;
  acceptedFruits: string[];
}

interface DraggableFruit extends Fruit {
visibleId: string;
  sorted: boolean;
  boxId?: string;
}

const sortingConfigs: Record<SortingCriteria, { boxes: SortingBox[]; icon: React.ReactNode; titleKey: string }> = {
  color: {
    icon: <Palette className="w-6 h-6" />,
    titleKey: 'sortByColor',
    boxes: [
      {
        id: 'orange-box',
        label: { he: 'כתום', ar: 'برتقالي', en: 'Orange' },
        color: '#FF8C00',
        acceptedFruits: ['orange', 'clementine', 'tangerine'],
      },
      {
        id: 'yellow-box',
        label: { he: 'צהוב', ar: 'أصفر', en: 'Yellow' },
        color: '#FFE135',
        acceptedFruits: ['lemon', 'pomelo'],
      },
      {
        id: 'green-box',
        label: { he: 'ירוק', ar: 'أخضر', en: 'Green' },
        color: '#32CD32',
        acceptedFruits: ['lime'],
      },
      {
        id: 'pink-box',
        label: { he: 'ורוד', ar: 'وردي', en: 'Pink' },
        color: '#FF6B6B',
        acceptedFruits: ['grapefruit'],
      },
    ],
  },
  taste: {
    icon: <Droplets className="w-6 h-6" />,
    titleKey: 'sortByTaste',
    boxes: [
      {
        id: 'sweet-box',
        label: { he: 'מתוק', ar: 'حلو', en: 'Sweet' },
        color: '#FF7F50',
        acceptedFruits: ['orange', 'clementine', 'tangerine'],
      },
      {
        id: 'sour-box',
        label: { he: 'חמוץ', ar: 'حامض', en: 'Sour' },
        color: '#FFE135',
        acceptedFruits: ['lemon', 'lime'],
      },
      {
        id: 'bitter-box',
        label: { he: 'מר-מתקתק', ar: 'حلو-مر', en: 'Bittersweet' },
        color: '#FF6B6B',
        acceptedFruits: ['grapefruit', 'pomelo'],
      },
    ],
  },
  size: {
    icon: <Ruler className="w-6 h-6" />,
    titleKey: 'sortBySize',
    boxes: [
      {
        id: 'small-box',
        label: { he: 'קטן', ar: 'صغير', en: 'Small' },
        color: '#32CD32',
        acceptedFruits: ['lime', 'clementine', 'tangerine'],
      },
      {
        id: 'medium-box',
        label: { he: 'בינוני', ar: 'متوسط', en: 'Medium' },
        color: '#FF8C00',
        acceptedFruits: ['orange', 'lemon'],
      },
      {
        id: 'large-box',
        label: { he: 'גדול', ar: 'كبير', en: 'Large' },
        color: '#FF6B6B',
        acceptedFruits: ['grapefruit', 'pomelo'],
      },
    ],
  },
};

// Add translations
const sortingTranslations = {
  sortByColor: { he: 'מיינו לפי צבע', ar: 'رتّب حسب اللون', en: 'Sort by Color' },
  sortByTaste: { he: 'מיינו לפי טעם', ar: 'رتّب حسب الطعم', en: 'Sort by Taste' },
  sortBySize: { he: 'מיינו לפי גודל', ar: 'رتّب حسب الحجم', en: 'Sort by Size' },
  dragFruits: { he: 'גררו את הפירות לקופסאות', ar: 'اسحب الفواكه إلى الصناديق', en: 'Drag fruits to the boxes' },
};

export function SortingGame() {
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

  const [criteria, setCriteria] = useState<SortingCriteria>('color');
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
    // Cycle through criteria each round
    const criteriaList: SortingCriteria[] = ['color', 'taste', 'size'];
    const newCriteria = criteriaList[(currentQuestion - 1) % 3];
    setCriteria(newCriteria);

    // Select fruits that can be sorted into available boxes
    const currentConfig = sortingConfigs[newCriteria];
    const availableFruitIds = currentConfig.boxes.flatMap(b => b.acceptedFruits);
    const uniqueFruits = [...new Set(availableFruitIds)];
    
    // Pick 5-6 random fruits
    const selectedIds = shuffleArray(uniqueFruits).slice(0, Math.min(6, uniqueFruits.length));
    const selectedFruits: DraggableFruit[] = selectedIds.map((id, index) => {
      const fruit = fruits.find(f => f.id === id)!;
      return {
        ...fruit,
        visibleId: `${id}-${index}`,
        sorted: false,
      };
    });

    setDraggableFruits(shuffleArray(selectedFruits));
    setSortedCount(0);
  }, [currentQuestion, shuffleArray]);

  useEffect(() => {
    generateQuestion();
    initAudio();
  }, [currentQuestion]);

  const handleDragStart = (e: React.DragEvent, fruitVisibleId: string) => {
    setDraggedFruit(fruitVisibleId);
    e.dataTransfer.effectAllowed = 'move';
    if (soundEnabled) playSound('pickup');
  };

  const handleDragEnd = () => {
    setDraggedFruit(null);
    setHoveredBox(null);
  };

  const handleDragOver = (e: React.DragEvent, boxId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setHoveredBox(boxId);
  };

  const handleDragLeave = () => {
    setHoveredBox(null);
  };

  const handleDrop = (e: React.DragEvent, box: SortingBox) => {
    e.preventDefault();
    setHoveredBox(null);

    if (!draggedFruit) return;

    const fruit = draggableFruits.find(f => f.visibleId === draggedFruit);
    if (!fruit || fruit.sorted) return;

    const isCorrectDrop = box.acceptedFruits.includes(fruit.id);

    if (isCorrectDrop) {
      // Correct placement
      if (soundEnabled) playSound('correct');
      setIsCorrect(true);
      setShowFeedback(true);
      addScore(10);
      incrementStreak();
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 1500);

      setDraggableFruits(prev => 
        prev.map(f => 
          f.visibleId === draggedFruit 
            ? { ...f, sorted: true, boxId: box.id } 
            : f
        )
      );

      const newSortedCount = sortedCount + 1;
      setSortedCount(newSortedCount);

      // Check if all sorted
      if (newSortedCount >= draggableFruits.length) {
        if (soundEnabled) playSound('complete');
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 2500);
      }
    } else {
      // Incorrect placement
      if (soundEnabled) playSound('incorrect');
      setIsCorrect(false);
      setShowFeedback(true);
      resetStreak();
      setShowWrong(true);
      setTimeout(() => setShowWrong(false), 500);
      
      // Shake the box
      setShakeBox(box.id);
      setTimeout(() => setShakeBox(null), 500);
    }

    setDraggedFruit(null);
  };

  // Touch handling for mobile
  const handleTouchStart = (fruitVisibleId: string) => {
    setDraggedFruit(fruitVisibleId);
    if (soundEnabled) playSound('pickup');
  };

  const handleFeedbackHide = () => {
    setShowFeedback(false);
    
    // Move to next question when all fruits are sorted
    if (sortedCount >= draggableFruits.length && currentQuestion < questionsPerRound) {
      setTimeout(() => nextQuestion(), 300);
    }
  };

  const unsortedFruits = draggableFruits.filter(f => !f.sorted);
  const getSortedFruitsForBox = (boxId: string) => 
    draggableFruits.filter(f => f.sorted && f.boxId === boxId);

  return (
    <div className="flex flex-col items-center gap-6 p-4 md:p-8 animate-slide-up">
      {/* Header with criteria */}
      <div className="flex flex-col items-center gap-3">
        <div 
          className="flex items-center gap-3 px-6 py-3 rounded-2xl"
          style={{ background: `linear-gradient(135deg, ${config.boxes[0].color}30 0%, ${config.boxes[1]?.color || config.boxes[0].color}30 100%)` }}
        >
          {config.icon}
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">
            {sortingTranslations[config.titleKey as keyof typeof sortingTranslations][language]}
          </h2>
        </div>
        <p className="text-muted-foreground">
          {sortingTranslations.dragFruits[language]}
        </p>
      </div>

      {/* Progress */}
      <div className="flex gap-2">
        {draggableFruits.map((_, i) => (
          <div
            key={i}
            className={`w-3 h-3 rounded-full transition-all duration-300 ${
              i < sortedCount ? 'bg-correct scale-110' : 'bg-muted'
            }`}
          />
        ))}
      </div>

      {/* Sorting Boxes */}
      <div className="flex flex-wrap justify-center gap-4 w-full max-w-4xl">
        {config.boxes.map((box) => {
          const sortedInBox = getSortedFruitsForBox(box.id);
          const isHovered = hoveredBox === box.id;
          const isShaking = shakeBox === box.id;
          
          return (
            <div
              key={box.id}
              onDragOver={(e) => handleDragOver(e, box.id)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, box)}
              className={`
                relative flex flex-col items-center p-4 rounded-2xl min-w-[140px] min-h-[160px]
                border-3 border-dashed transition-all duration-300
                ${isHovered ? 'scale-105 border-solid' : ''}
                ${isShaking ? 'animate-shake' : ''}
              `}
              style={{
                borderColor: box.color,
                background: isHovered 
                  ? `linear-gradient(135deg, ${box.color}40 0%, ${box.color}20 100%)`
                  : `linear-gradient(135deg, ${box.color}15 0%, ${box.color}05 100%)`,
                boxShadow: isHovered ? `0 10px 40px -10px ${box.color}60` : 'var(--shadow-soft)',
              }}
            >
              {/* Box Label */}
              <div 
                className="px-4 py-2 rounded-xl font-bold text-lg mb-2"
                style={{ 
                  background: box.color,
                  color: 'white',
                  textShadow: '0 1px 2px rgba(0,0,0,0.2)',
                }}
              >
                {box.label[language]}
              </div>

              {/* Sorted fruits in box */}
              <div className="flex flex-wrap gap-2 justify-center mt-2">
                {sortedInBox.map((fruit) => (
                  <div
                    key={fruit.visibleId}
                    className="text-3xl animate-bounce-in"
                  >
                    {fruit.emoji}
                  </div>
                ))}
              </div>

              {/* Drop hint */}
              {sortedInBox.length === 0 && (
                <div className="absolute inset-0 flex items-center justify-center opacity-30 pointer-events-none">
                  <span className="text-5xl">📦</span>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Draggable Fruits */}
      <div className="flex flex-wrap justify-center gap-4 mt-4 p-6 bg-card rounded-3xl shadow-card min-h-[120px] w-full max-w-3xl">
        {unsortedFruits.length > 0 ? (
          unsortedFruits.map((fruit, index) => (
            <div
              key={fruit.visibleId}
              draggable
              onDragStart={(e) => handleDragStart(e, fruit.visibleId)}
              onDragEnd={handleDragEnd}
              onTouchStart={() => handleTouchStart(fruit.visibleId)}
              className={`
                fruit-card flex flex-col items-center gap-2 p-4 cursor-grab active:cursor-grabbing
                transition-all duration-200
                ${draggedFruit === fruit.visibleId ? 'opacity-50 scale-95' : 'hover:scale-110'}
              `}
              style={{
                animationDelay: `${index * 0.1}s`,
                background: `linear-gradient(135deg, ${fruit.color}20 0%, ${fruit.color}10 100%)`,
              }}
            >
              <span className="text-4xl md:text-5xl">{fruit.emoji}</span>
              <span className="text-sm font-medium text-foreground">
                {t(fruit.nameKey)}
              </span>
            </div>
          ))
        ) : (
          <div className="flex items-center justify-center text-2xl text-correct font-bold gap-2">
            <span>✅</span>
            {language === 'he' ? 'מעולה! כל הפירות מוינו!' : 
             language === 'ar' ? 'ممتاز! تم فرز جميع الفواكه!' : 
             'Excellent! All fruits sorted!'}
          </div>
        )}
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
