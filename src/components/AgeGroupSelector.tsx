import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { AgeGroup } from '@/contexts/GameContext';
import { Baby, Smile, GraduationCap, Brain } from 'lucide-react';
import StylizedHeader from './StylizedHeader';

interface AgeGroupSelectorProps {
  onSelect: (group: AgeGroup) => void;
  onBack?: () => void;
}

const ageGroups: { id: AgeGroup; icon: React.ReactNode; range: string; labels: Record<string, string>; desc: Record<string, string>; gradient: string; emoji: string }[] = [
  {
    id: 'toddler',
    icon: <Baby className="w-7 h-7" />,
    range: '0–4',
    labels: { he: 'פעוטות', ar: 'أطفال صغار', en: 'Toddlers' },
    desc: { he: 'צבעים, צורות וזיהוי בסיסי', ar: 'ألوان وأشكال وتعرّف أساسي', en: 'Colors, shapes & basic recognition' },
    gradient: 'from-pink-400 to-rose-300',
    emoji: '🍼',
  },
  {
    id: 'young',
    icon: <Smile className="w-7 h-7" />,
    range: '5–7',
    labels: { he: 'צעירים', ar: 'صغار', en: 'Young Learners' },
    desc: { he: 'אותיות, שמות ומיון פשוט', ar: 'حروف وأسماء وتصنيف بسيط', en: 'Letters, names & simple sorting' },
    gradient: 'from-amber-400 to-orange-300',
    emoji: '🌱',
  },
  {
    id: 'middle',
    icon: <GraduationCap className="w-7 h-7" />,
    range: '8–10',
    labels: { he: 'ביניים', ar: 'متوسطون', en: 'Middle Explorers' },
    desc: { he: 'עובדות תזונה, חידונים וזיכרון', ar: 'حقائق غذائية ومسابقات وذاكرة', en: 'Nutrition facts, quizzes & memory' },
    gradient: 'from-emerald-400 to-green-300',
    emoji: '🌿',
  },
  {
    id: 'advanced',
    icon: <Brain className="w-7 h-7" />,
    range: '11–14',
    labels: { he: 'מתקדמים', ar: 'متقدمون', en: 'Advanced' },
    desc: { he: 'מדע, אתגרים מורכבים ובוסים', ar: 'علوم وتحديات معقدة وزعماء', en: 'Science, complex challenges & bosses' },
    gradient: 'from-violet-400 to-purple-300',
    emoji: '🧬',
  },
];

const AgeGroupSelector: React.FC<AgeGroupSelectorProps> = ({ onSelect, onBack }) => {
  const { language } = useLanguage();

  const titleText = language === 'he' ? 'בחרו קבוצת גיל' : language === 'ar' ? 'اختاروا الفئة العمرية' : 'Choose Your Age Group';
  const subtitleText = language === 'he' ? 'התוכן מותאם לרמה שלכם' : language === 'ar' ? 'المحتوى مخصص لمستواكم' : 'Content adapts to your level';

  return (
    <motion.div
      className="flex flex-col items-center justify-center min-h-[60vh] px-4 py-8"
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

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-5 max-w-2xl w-full">
        {ageGroups.map((group, i) => (
          <motion.button
            key={group.id}
            onClick={() => onSelect(group.id)}
            className="group relative rounded-3xl overflow-hidden text-start border border-border/30"
            style={{
              background: 'hsl(var(--card) / 0.6)',
              backdropFilter: 'blur(16px)',
            }}
            initial={{ opacity: 0, y: 30, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ delay: i * 0.1, type: 'spring', stiffness: 200, damping: 18 }}
            whileHover={{ scale: 1.03, y: -4 }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Gradient accent top */}
            <div className={`h-1.5 bg-gradient-to-r ${group.gradient}`} />

            <div className="p-5 flex items-start gap-4">
              {/* Icon circle */}
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${group.gradient} flex items-center justify-center text-white shadow-lg flex-shrink-0`}>
                <span className="text-2xl">{group.emoji}</span>
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-display font-bold text-foreground text-lg">
                    {group.labels[language] || group.labels.en}
                  </h3>
                  <span className="font-display text-xs font-semibold px-2 py-0.5 rounded-full bg-muted text-muted-foreground">
                    {group.range}
                  </span>
                </div>
                <p className="font-display text-sm text-muted-foreground leading-relaxed">
                  {group.desc[language] || group.desc.en}
                </p>
              </div>
            </div>

            {/* Hover glow */}
            <motion.div
              className="absolute inset-0 pointer-events-none rounded-3xl"
              style={{
                background: `radial-gradient(circle at center, hsl(var(--primary) / 0.08) 0%, transparent 60%)`,
                opacity: 0,
              }}
              whileHover={{ opacity: 1 }}
            />
          </motion.button>
        ))}
      </div>

      {onBack && (
        <motion.button
          onClick={onBack}
          className="mt-8 px-6 py-2 rounded-full font-display font-medium text-sm text-muted-foreground hover:text-foreground transition-colors"
          style={{ background: 'hsl(var(--muted) / 0.5)' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {language === 'he' ? '← חזרה' : language === 'ar' ? '← رجوع' : '← Back'}
        </motion.button>
      )}
    </motion.div>
  );
};

export default AgeGroupSelector;
