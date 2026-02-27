import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { AgeGroup } from '@/contexts/GameContext';
import StylizedHeader from './StylizedHeader';
import { playSound } from '@/utils/sounds';
import charOrange from '@/assets/char-orange.png';
import farmerGuide from '@/assets/farmer-guide.png';
import charLemon from '@/assets/char-lemon.png';
import charGrape from '@/assets/char-grape.png';

interface AgeGroupSelectorProps {
  onSelect: (group: AgeGroup) => void;
  onBack?: () => void;
}

const ageGroups: {
  id: AgeGroup;
  range: string;
  labels: Record<string, string>;
  desc: Record<string, string>;
  gradient: string;
  emoji: string;
  charImg: string;
  charName: Record<string, string>;
  hue: number;
}[] = [
  {
    id: 'toddler', range: '0–4',
    labels: { he: 'פעוטות', ar: 'أطفال صغار', en: 'Toddlers' },
    desc: { he: 'צבעים, צורות וזיהוי בסיסי', ar: 'ألوان وأشكال وتعرّف أساسي', en: 'Colors, shapes & basic recognition' },
    gradient: 'from-pink-400 to-rose-300', emoji: '🍊',
    charImg: charOrange, charName: { he: 'טוזי התפוז', ar: 'توزي البرتقالة', en: 'Touzi the Orange' },
    hue: 340,
  },
  {
    id: 'young', range: '5–7',
    labels: { he: 'צעירים', ar: 'صغار', en: 'Young Learners' },
    desc: { he: 'אותיות, שמות ומיון פשוט', ar: 'حروف وأسماء وتصنيف بسيط', en: 'Letters, names & simple sorting' },
    gradient: 'from-amber-400 to-orange-300', emoji: '🌱',
    charImg: farmerGuide, charName: { he: 'עמוס האיכר', ar: 'عاموس المزارع', en: 'Amos the Farmer' },
    hue: 35,
  },
  {
    id: 'middle', range: '8–10',
    labels: { he: 'ביניים', ar: 'متوسطون', en: 'Middle Explorers' },
    desc: { he: 'עובדות תזונה, חידונים וזיכרון', ar: 'حقائق غذائية ومسابقات وذاكرة', en: 'Nutrition facts, quizzes & memory' },
    gradient: 'from-emerald-400 to-green-300', emoji: '🌿',
    charImg: charLemon, charName: { he: 'פרופסור לימון', ar: 'بروفيسور ليمون', en: 'Professor Lemon' },
    hue: 150,
  },
  {
    id: 'advanced', range: '11–14',
    labels: { he: 'מתקדמים', ar: 'متقدمون', en: 'Advanced' },
    desc: { he: 'מדע, אתגרים מורכבים ובוסים', ar: 'علوم وتحديات معقدة وزعماء', en: 'Science, complex challenges & bosses' },
    gradient: 'from-violet-400 to-purple-300', emoji: '🧬',
    charImg: charGrape, charName: { he: 'קפטן הדרים', ar: 'كابتن الحمضيات', en: 'Captain Citrus' },
    hue: 270,
  },
];

const AgeGroupSelector: React.FC<AgeGroupSelectorProps> = ({ onSelect, onBack }) => {
  const { language } = useLanguage();
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const titleText = language === 'he' ? 'בחרו קבוצת גיל' : language === 'ar' ? 'اختاروا الفئة العمرية' : 'Choose Your Age Group';
  const subtitleText = language === 'he' ? 'התוכן מותאם לרמה שלכם' : language === 'ar' ? 'المحتوى مخصص لمستواكم' : 'Content adapts to your level';

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-[70vh] px-4 py-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <StylizedHeader
        customText={titleText}
        subtitle={subtitleText}
        size="lg"
        variant="golden"
        className="mb-10"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 md:gap-6 max-w-3xl w-full">
        {ageGroups.map((group, i) => (
          <motion.button
            key={group.id}
            onClick={() => { playSound('cardSelect'); onSelect(group.id); }}
            onMouseEnter={() => { setHoveredIdx(i); playSound('cardHover'); }}
            onMouseLeave={() => setHoveredIdx(null)}
            className="group relative rounded-3xl overflow-hidden text-start"
            style={{
              background: 'hsl(var(--card) / 0.5)',
              backdropFilter: 'blur(20px)',
              WebkitBackdropFilter: 'blur(20px)',
              border: hoveredIdx === i
                ? `1px solid hsl(${group.hue} 60% 55% / 0.4)`
                : '1px solid hsl(var(--border) / 0.2)',
              boxShadow: hoveredIdx === i
                ? `0 16px 40px -8px hsl(${group.hue} 50% 40% / 0.25), inset 0 1px 0 hsl(${group.hue} 50% 80% / 0.1)`
                : '0 4px 16px -4px hsl(var(--foreground) / 0.08)',
              transition: 'border-color 0.3s, box-shadow 0.3s',
            }}
            initial={{ opacity: 0, y: 35, scale: 0.88, rotateY: -8 }}
            animate={{ opacity: 1, y: 0, scale: 1, rotateY: 0 }}
            transition={{ delay: 0.15 + i * 0.1, type: 'spring', stiffness: 200, damping: 18 }}
            whileHover={{ scale: 1.04, y: -6 }}
            whileTap={{ scale: 0.96 }}
          >
            {/* Gradient accent top — animated width on hover */}
            <motion.div
              className={`h-1.5 bg-gradient-to-r ${group.gradient}`}
              animate={{ scaleX: hoveredIdx === i ? 1 : 0.4, originX: language === 'he' ? 1 : 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            />

            {/* Ambient glow behind character */}
            <div
              className="absolute top-4 end-4 w-28 h-28 rounded-full pointer-events-none"
              style={{
                background: `radial-gradient(circle, hsl(${group.hue} 60% 55% / ${hoveredIdx === i ? 0.2 : 0.08}) 0%, transparent 70%)`,
                filter: 'blur(12px)',
                transition: 'background 0.4s',
              }}
            />

            <div className="p-5 flex items-center gap-4 relative">
              {/* Character image — with fluid animation */}
              <motion.div
                className="relative flex-shrink-0"
                animate={hoveredIdx === i ? {
                  y: [0, -8, 0],
                  rotate: [0, -6, 6, -3, 0],
                  scale: [1, 1.15, 1.05, 1.1, 1],
                } : { 
                  y: [0, -3, 0],
                  scale: [1, 1.02, 1],
                }}
                transition={hoveredIdx === i 
                  ? { duration: 0.7, ease: 'easeOut' }
                  : { duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: i * 0.4 }
                }
              >
                <motion.div
                  className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-14 h-3 rounded-[50%]"
                  style={{ background: 'radial-gradient(ellipse, rgba(0,0,0,0.25) 0%, transparent 70%)' }}
                  animate={hoveredIdx === i 
                    ? { scaleX: [1, 0.8, 1], opacity: [0.6, 0.3, 0.6] }
                    : { scaleX: [1, 1.05, 1], opacity: [0.5, 0.4, 0.5] }
                  }
                  transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.img
                  src={group.charImg}
                  alt={group.charName[language] || group.charName.en}
                  className="w-16 h-16 md:w-20 md:h-20 object-contain"
                  style={{
                    filter: 'drop-shadow(0 6px 16px rgba(0,0,0,0.35))',
                    mixBlendMode: 'multiply',
                    clipPath: 'ellipse(42% 46% at 50% 48%)',
                    WebkitClipPath: 'ellipse(42% 46% at 50% 48%)',
                  }}
                  whileHover={{ scale: 1.1 }}
                />
              </motion.div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <h3 className="font-display font-bold text-foreground text-base md:text-lg">
                    {group.labels[language] || group.labels.en}
                  </h3>
                  <span
                    className="font-display text-xs font-bold px-2.5 py-0.5 rounded-full text-white"
                    style={{ background: `linear-gradient(135deg, hsl(${group.hue} 55% 50%), hsl(${group.hue} 60% 40%))` }}
                  >
                    {group.range}
                  </span>
                </div>
                <p className="font-display text-xs md:text-sm text-muted-foreground leading-relaxed mb-1.5">
                  {group.desc[language] || group.desc.en}
                </p>
                {/* Character name */}
                <AnimatePresence>
                  {hoveredIdx === i && (
                    <motion.p
                      className="font-display text-xs font-semibold"
                      style={{ color: `hsl(${group.hue} 50% 55%)` }}
                      initial={{ opacity: 0, y: 4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 4 }}
                      transition={{ duration: 0.2 }}
                    >
                      {group.emoji} {group.charName[language] || group.charName.en}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Shimmer sweep on hover */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-3xl">
              <motion.div
                style={{
                  position: 'absolute', inset: 0,
                  background: 'linear-gradient(105deg, transparent 35%, hsl(var(--primary-foreground) / 0.06) 48%, hsl(var(--primary-foreground) / 0.1) 50%, hsl(var(--primary-foreground) / 0.06) 52%, transparent 65%)',
                }}
                animate={hoveredIdx === i ? { x: ['-150%', '150%'] } : { x: '-150%' }}
                transition={{ duration: 0.8, ease: 'easeInOut' }}
              />
            </div>
          </motion.button>
        ))}
      </div>

      {onBack && (
        <motion.button
          onClick={onBack}
          className="mt-8 px-6 py-2 rounded-full font-display font-medium text-sm text-muted-foreground hover:text-foreground transition-colors"
          style={{ background: 'hsl(var(--muted) / 0.5)' }}
          initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {language === 'he' ? '← חזרה' : language === 'ar' ? '← رجوع' : '← Back'}
        </motion.button>
      )}
    </motion.div>
  );
};

export default AgeGroupSelector;
