import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Sparkles, GripHorizontal } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { speak as speakFn } from '@/utils/speech';
import farmerImg from '@/assets/farmer-guide.png';
import { seamlessFarmerCutoutStyle } from '@/lib/imageCutouts';
type MascotMood = 'idle' | 'happy' | 'sad' | 'thinking' | 'excited' | 'talking' | 'waving';

const MOOD_ANIMATIONS: Record<MascotMood, { y?: number[]; rotate?: number[] }> = {
  idle: { y: [0, -3, 0] },
  happy: { y: [0, -5, 0], rotate: [0, 3, -3, 0] },
  sad: { y: [0, -1, 0] },
  thinking: { rotate: [0, -5, 0] },
  excited: { y: [0, -8, 0], rotate: [0, 5, -5, 0] },
  talking: { y: [0, -2, 0] },
  waving: { rotate: [0, 3, -3, 0], y: [0, -3, 0] },
};

interface FarmerMascotProps {
  mood?: MascotMood;
  visible?: boolean;
  position?: 'bottom-start' | 'bottom-end';
  size?: 'sm' | 'md';
}

const FarmerMascot: React.FC<FarmerMascotProps> = ({
  mood: moodProp,
  visible = true,
  position = 'bottom-end',
  size = 'md',
}) => {
  const { t, language } = useLanguage();
  const [mood, setMood] = useState<MascotMood>(moodProp || 'idle');
  const [speechBubble, setSpeechBubble] = useState<string | null>(null);
  const [bubbleVisible, setBubbleVisible] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const [hasGreeted, setHasGreeted] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const hideTimerRef = useRef<number | null>(null);
  const constraintsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (moodProp) setMood(moodProp);
  }, [moodProp]);

  useEffect(() => {
    if (visible && !hasGreeted) {
      const timer = setTimeout(() => {
        const greetings: Record<string, string> = {
          he: 'שלום! אני עמוס האיכר 🌾 לחצו עליי לטיפים!',
          ar: 'مرحباً! أنا عاموس المزارع 🌾 اضغطوا علي للنصائح!',
          en: 'Hello! I\'m Amos the Farmer 🌾 Click me for tips!',
        };
        showBubble(greetings[language] || greetings.en, 'waving');
        setHasGreeted(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [visible, hasGreeted, language]);

  const showBubble = useCallback((text: string, newMood: MascotMood = 'talking') => {
    if (hideTimerRef.current) clearTimeout(hideTimerRef.current);
    setSpeechBubble(text);
    setBubbleVisible(true);
    setMood(newMood);
    try { speakFn(text, language); } catch {}

    hideTimerRef.current = window.setTimeout(() => {
      setBubbleVisible(false);
      setMood('idle');
    }, 5000);
  }, [language]);

  const clickPhrases = useMemo(() => {
    const phrases: { text: string; mood: MascotMood }[] = [
      { text: language === 'he' ? 'פירות וירקות נותנים לנו כוח! 💪' : language === 'ar' ? 'الفواكه والخضروات تمنحنا القوة! 💪' : 'Fruits and veggies give us power! 💪', mood: 'excited' },
      { text: language === 'he' ? 'ידעת שגזר היה סגול פעם? 🥕' : language === 'ar' ? 'هل تعلم أن الجزر كان بنفسجياً؟ 🥕' : 'Did you know carrots were once purple? 🥕', mood: 'thinking' },
      { text: language === 'he' ? 'כל הכבוד! ממשיכים ללמוד! 🌟' : language === 'ar' ? 'أحسنت! نستمر في التعلم! 🌟' : 'Great job! Keep learning! 🌟', mood: 'happy' },
      { text: language === 'he' ? 'תפוז מכיל 100% ויטמין C ליום! 🍊' : language === 'ar' ? 'برتقالة واحدة تحتوي على 100% فيتامين سي! 🍊' : 'One orange has 100% daily vitamin C! 🍊', mood: 'excited' },
      { text: language === 'he' ? 'בוא נגלה עוד פירות בפרדס! 🌳' : language === 'ar' ? 'هيا نكتشف المزيد من الفواكه! 🌳' : 'Let\'s discover more fruits in the orchard! 🌳', mood: 'happy' },
      { text: language === 'he' ? 'ברוקולי הוא פרח שלא נפתח! 🥦' : language === 'ar' ? 'البروكلي زهرة لم تتفتح! 🥦' : 'Broccoli is an unopened flower! 🥦', mood: 'thinking' },
    ];
    return phrases;
  }, [language]);

  const handleClick = useCallback(() => {
    if (isDragging) return;
    const idx = clickCount % clickPhrases.length;
    const phrase = clickPhrases[idx];
    showBubble(phrase.text, phrase.mood);
    setClickCount(prev => prev + 1);
  }, [clickCount, clickPhrases, showBubble, isDragging]);

  if (!visible) return null;

  const imgSize = size === 'sm' ? 56 : 72;

  return (
    <>
      <div ref={constraintsRef} className="fixed inset-0 z-30 pointer-events-none" />
      
      <motion.div
        drag
        dragConstraints={constraintsRef}
        dragElastic={0.1}
        dragMomentum={false}
        onDragStart={() => setIsDragging(true)}
        onDragEnd={() => setTimeout(() => setIsDragging(false), 100)}
        initial={{ y: 120, opacity: 0, scale: 0.3, rotate: -20 }}
        animate={{ y: 0, opacity: 1, scale: 1, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 260, damping: 12, delay: 0.6 }}
        className={`fixed ${position === 'bottom-start' ? 'bottom-4 start-4' : 'bottom-4 end-4'} z-40 flex flex-col items-end gap-2 touch-none`}
        style={{ maxWidth: '280px' }}
      >
        {/* Speech Bubble */}
        <AnimatePresence>
          {bubbleVisible && speechBubble && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.8 }}
              transition={{ type: 'spring', damping: 15 }}
              className="relative rounded-2xl border border-primary/20 px-3 py-2 max-w-[260px]"
              style={{ 
                background: 'hsl(var(--card) / 0.92)', 
                backdropFilter: 'blur(12px)',
                boxShadow: 'var(--shadow-elevated)',
              }}
            >
              <button
                onClick={(e) => { e.stopPropagation(); setBubbleVisible(false); setMood('idle'); }}
                className="absolute -top-2 -end-2 w-5 h-5 rounded-full bg-muted flex items-center justify-center hover:bg-muted-foreground/20 transition-colors"
                aria-label="Close"
              >
                <X className="w-3 h-3 text-muted-foreground" />
              </button>
              <p className="font-display text-sm text-foreground leading-relaxed" dir={language === 'en' ? 'ltr' : 'rtl'}>
                {speechBubble}
              </p>
              <div
                className="absolute -bottom-2 end-6 w-4 h-4 rotate-45 border-b border-e border-primary/20"
                style={{ background: 'hsl(var(--card) / 0.92)' }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Mascot Character */}
        <motion.div
          className="relative cursor-grab active:cursor-grabbing select-none group"
          onClick={handleClick}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.95 }}
          animate={MOOD_ANIMATIONS[mood]}
          transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
          role="button"
          aria-label="Click Amos for a tip, drag to move"
        >
          <motion.div className="absolute -top-1 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-60 transition-opacity">
            <GripHorizontal className="w-4 h-4 text-muted-foreground" />
          </motion.div>

          <div
            className="absolute inset-0 rounded-full"
            style={{ boxShadow: '0 0 0 6px hsl(var(--primary) / 0.06)' }}
          />

          <img
            src={farmerImg}
            alt="Amos the Farmer"
            className="drop-shadow-lg"
            style={{
              ...seamlessFarmerCutoutStyle,
              width: imgSize, height: imgSize, objectFit: 'contain' as const,
              filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.4)) saturate(1.05)',
              mixBlendMode: 'multiply' as const,
            }}
          />

          {/* Sparkles when excited */}
          <AnimatePresence>
            {(mood === 'excited' || mood === 'happy') && (
              <>
                {[0, 1, 2].map(i => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1, 0.5], y: [-5, -20 - i * 8], x: [-10 + i * 15, -5 + i * 12] }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 1.2, delay: i * 0.2, repeat: Infinity }}
                    className="absolute top-0 pointer-events-none"
                  >
                    <Sparkles className="w-3 h-3 text-gold" />
                  </motion.div>
                ))}
              </>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>
    </>
  );
};

export default FarmerMascot;
