import React, { useState, useCallback, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { produceItems, ProduceItem } from '@/data/produceData';
import { ProduceImage } from '@/components/ProduceImage';
import { playSound } from '@/utils/sounds';
import { Palette, Sparkles, ChefHat, Star, ArrowRight } from 'lucide-react';

// Creative sandbox: build a "recipe" or "meal plate" by choosing produce
interface PlateSlot {
  id: number;
  produceId: string | null;
  category: string;
}

const recipeTemplates = [
  { he: 'סלט בריאות', ar: 'سلطة صحية', en: 'Health Salad', slots: ['vegetables', 'greens', 'citrus'] },
  { he: 'קוקטייל טרופי', ar: 'كوكتيل استوائي', en: 'Tropical Cocktail', slots: ['tropical', 'citrus', 'tropical'] },
  { he: 'צלחת ויטמינים', ar: 'طبق فيتامينات', en: 'Vitamin Plate', slots: ['citrus', 'vegetables', 'greens', 'tropical'] },
  { he: 'מיץ פרדס', ar: 'عصير البستان', en: 'Orchard Juice', slots: ['citrus', 'citrus', 'tropical'] },
  { he: 'סלסלת פירות', ar: 'سلة فواكه', en: 'Fruit Basket', slots: ['citrus', 'tropical', 'citrus', 'tropical'] },
];

export function CreativeGame() {
  const { addScore, incrementStreak, nextQuestion, currentQuestion, questionsPerRound, soundEnabled, shuffleArray, discoverProduce } = useGame();
  const { language, t } = useLanguage();
  const [recipe, setRecipe] = useState(recipeTemplates[0]);
  const [plate, setPlate] = useState<PlateSlot[]>([]);
  const [availableItems, setAvailableItems] = useState<ProduceItem[]>([]);
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const [nutritionScore, setNutritionScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  // Generate recipe challenge
  useEffect(() => {
    const recipeIdx = (currentQuestion - 1) % recipeTemplates.length;
    const currentRecipe = recipeTemplates[recipeIdx];
    setRecipe(currentRecipe);

    const slots: PlateSlot[] = currentRecipe.slots.map((cat, i) => ({
      id: i, produceId: null, category: cat,
    }));
    setPlate(slots);

    // Get items from relevant categories plus some distractors
    const relevantCategories = [...new Set(currentRecipe.slots)];
    const relevant = produceItems.filter(p => relevantCategories.includes(p.category));
    const others = produceItems.filter(p => !relevantCategories.includes(p.category));
    const items = shuffleArray([...relevant, ...shuffleArray(others).slice(0, 3)]);
    setAvailableItems(items);
    setSelectedSlot(null);
    setCompleted(false);
    setShowResult(false);
    setNutritionScore(0);
  }, [currentQuestion, shuffleArray]);

  const handleSlotClick = useCallback((slotId: number) => {
    if (completed) return;
    setSelectedSlot(slotId);
    if (soundEnabled) playSound('click');
  }, [completed, soundEnabled]);

  const handleItemSelect = useCallback((item: ProduceItem) => {
    if (selectedSlot === null || completed) return;
    const slot = plate[selectedSlot];
    if (!slot || slot.produceId) return;

    const isCorrectCategory = item.category === slot.category;

    setPlate(prev => prev.map(s => s.id === selectedSlot ? { ...s, produceId: item.id } : s));
    setSelectedSlot(null);
    discoverProduce(item.id);

    if (isCorrectCategory) {
      if (soundEnabled) playSound('correct');
      incrementStreak();
      addScore(10);
    } else {
      if (soundEnabled) playSound('pickup');
      addScore(3); // Partial credit for any choice
    }

    // Check completion
    const newPlate = plate.map(s => s.id === selectedSlot ? { ...s, produceId: item.id } : s);
    const allFilled = newPlate.every(s => s.produceId !== null);
    if (allFilled) {
      // Calculate nutrition score
      const correctCount = newPlate.filter(s => {
        const p = produceItems.find(pi => pi.id === s.produceId);
        return p && p.category === s.category;
      }).length;
      const score = Math.round((correctCount / newPlate.length) * 100);
      setNutritionScore(score);
      setCompleted(true);

      if (score >= 80) {
        addScore(50);
        if (soundEnabled) playSound('complete');
      }

      setShowResult(true);
      setTimeout(() => nextQuestion(), 3000);
    }
  }, [selectedSlot, plate, completed, soundEnabled, addScore, incrementStreak, nextQuestion, discoverProduce]);

  const categoryEmoji: Record<string, string> = { citrus: '🍊', tropical: '🥭', vegetables: '🥕', greens: '🥬' };
  const categoryLabel: Record<string, Record<string, string>> = {
    citrus: { he: 'הדרים', ar: 'حمضيات', en: 'Citrus' },
    tropical: { he: 'טרופיים', ar: 'استوائية', en: 'Tropical' },
    vegetables: { he: 'ירקות', ar: 'خضروات', en: 'Veggies' },
    greens: { he: 'ירוקים', ar: 'ورقيات', en: 'Greens' },
  };

  return (
    <div className="max-w-lg mx-auto p-4">
      {/* Title */}
      <motion.div className="flex items-center justify-center gap-2 mb-4"
        initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <ChefHat className="w-6 h-6 text-primary" />
        <h2 className="text-xl font-display font-bold text-foreground">
          {recipe[language as 'he' | 'ar' | 'en'] || recipe.en}
        </h2>
      </motion.div>

      <motion.p className="text-center text-sm text-muted-foreground mb-6"
        initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}>
        {language === 'he' ? 'בחרו מוצרים לכל חריץ כדי לבנות את המתכון!' :
         language === 'ar' ? 'اختاروا منتجات لكل خانة لبناء الوصفة!' :
         'Choose produce for each slot to build the recipe!'}
      </motion.p>

      {/* Plate slots */}
      <div className="flex justify-center gap-4 mb-8 flex-wrap">
        {plate.map((slot) => {
          const isSelected = selectedSlot === slot.id;
          const isFilled = !!slot.produceId;
          return (
            <motion.button
              key={slot.id}
              onClick={() => handleSlotClick(slot.id)}
              className="relative w-20 h-20 rounded-2xl flex flex-col items-center justify-center gap-1"
              style={{
                background: isFilled ? 'hsl(var(--success) / 0.1)' : isSelected ? 'hsl(var(--primary) / 0.15)' : 'hsl(var(--card))',
                border: `2.5px ${isFilled ? 'solid' : 'dashed'} ${isSelected ? 'hsl(var(--primary))' : isFilled ? 'hsl(var(--success))' : 'hsl(var(--border))'}`,
                boxShadow: isSelected ? '0 0 20px hsl(var(--primary) / 0.3)' : '0 2px 8px rgba(0,0,0,0.08)',
              }}
              animate={{ scale: isSelected ? 1.08 : 1, y: isSelected ? -3 : 0 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              layout
            >
              <AnimatePresence mode="wait">
                {isFilled ? (
                  <motion.div key="filled"
                    initial={{ scale: 0, rotate: -90 }} animate={{ scale: 1, rotate: 0 }}
                    className="w-12 h-12">
                    <ProduceImage id={slot.produceId!} className="w-full h-full object-contain" />
                  </motion.div>
                ) : (
                  <motion.div key="empty" className="flex flex-col items-center gap-0.5">
                    <span className="text-xl">{categoryEmoji[slot.category]}</span>
                    <span className="text-[9px] font-bold text-muted-foreground">
                      {categoryLabel[slot.category]?.[language] || slot.category}
                    </span>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.button>
          );
        })}
      </div>

      {/* Arrow indicator */}
      {selectedSlot !== null && (
        <motion.div className="flex justify-center mb-4"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="flex items-center gap-2 text-xs text-primary font-display font-bold">
            <ArrowRight className="w-4 h-4 animate-pulse" />
            {language === 'he' ? 'בחרו מוצר מלמטה' : language === 'ar' ? 'اختاروا منتجاً من الأسفل' : 'Choose an item below'}
          </div>
        </motion.div>
      )}

      {/* Available items */}
      <motion.div className="grid grid-cols-4 gap-2" layout>
        {availableItems.map((item, i) => {
          const isUsed = plate.some(s => s.produceId === item.id);
          return (
            <motion.button
              key={item.id}
              onClick={() => handleItemSelect(item)}
              disabled={isUsed || selectedSlot === null}
              className="relative p-2 rounded-xl flex flex-col items-center gap-1 disabled:opacity-30"
              style={{
                background: 'hsl(var(--card))',
                border: '1.5px solid hsl(var(--border))',
              }}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: isUsed ? 0.3 : 1, y: 0 }}
              transition={{ delay: i * 0.03 }}
              whileHover={!isUsed && selectedSlot !== null ? { scale: 1.08, y: -3 } : {}}
              whileTap={{ scale: 0.95 }}
            >
              <div className="w-10 h-10">
                <ProduceImage id={item.id} className="w-full h-full object-contain" />
              </div>
              <span className="text-[9px] font-bold text-foreground leading-tight text-center">{t(item.nameKey)}</span>
              <span className="text-[8px] text-muted-foreground">{categoryEmoji[item.category]}</span>
            </motion.button>
          );
        })}
      </motion.div>

      {/* Result overlay */}
      <AnimatePresence>
        {showResult && (
          <motion.div
            className="fixed inset-0 flex items-center justify-center z-50 pointer-events-none"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          >
            <motion.div
              className="text-center p-8 rounded-3xl"
              style={{ background: 'hsl(var(--card) / 0.95)', backdropFilter: 'blur(20px)' }}
              initial={{ scale: 0, rotate: -15 }} animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 15 }}
            >
              <motion.div className="text-5xl mb-3"
                animate={{ rotate: [0, 10, -10, 0], scale: [1, 1.2, 1] }}
                transition={{ duration: 0.8 }}>
                {nutritionScore >= 80 ? '⭐' : nutritionScore >= 50 ? '👍' : '💪'}
              </motion.div>
              <div className="text-xl font-display font-bold text-foreground mb-1">
                {language === 'he' ? 'ציון תזונתי' : language === 'ar' ? 'نتيجة التغذية' : 'Nutrition Score'}
              </div>
              <motion.div
                className="text-4xl font-display font-bold"
                style={{ color: nutritionScore >= 80 ? 'hsl(var(--success))' : nutritionScore >= 50 ? 'hsl(var(--primary))' : 'hsl(var(--accent))' }}
                initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3, type: 'spring' }}
              >
                {nutritionScore}%
              </motion.div>
              <div className="flex justify-center gap-1 mt-2">
                {Array.from({ length: 5 }).map((_, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}>
                    <Star className={`w-5 h-5 ${i < Math.ceil(nutritionScore / 20) ? 'text-yellow-400 fill-yellow-400' : 'text-muted-foreground/20'}`} />
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
