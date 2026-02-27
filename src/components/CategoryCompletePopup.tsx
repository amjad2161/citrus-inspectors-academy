import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProduceCategory, categoryInfo, getProduceByCategory } from '@/data/produceData';
import { ProduceImage } from '@/components/ProduceImage';
import { useLanguage } from '@/contexts/LanguageContext';
import { Crown, Star, Trophy } from 'lucide-react';
import { playCategoryZoneSound } from '@/utils/sounds';

interface CategoryCompletePopupProps {
  category: ProduceCategory | null;
  onClose: () => void;
}

const categoryNames: Record<ProduceCategory, Record<string, string>> = {
  citrus: { he: 'ההדרים', ar: 'الحمضيات', en: 'Citrus' },
  tropical: { he: 'הטרופי', ar: 'الاستوائية', en: 'Tropical' },
  vegetables: { he: 'הירקות', ar: 'الخضروات', en: 'Vegetables' },
  greens: { he: 'הירוקים', ar: 'الخضراوات', en: 'Greens' },
};

// Radial explosion of category-colored particles
function CategoryExplosion({ color }: { color: string }) {
  const particles = React.useMemo(() =>
    Array.from({ length: 60 }, (_, i) => {
      const angle = (i / 60) * Math.PI * 2;
      const distance = 120 + Math.random() * 180;
      return {
        id: i,
        x: Math.cos(angle) * distance,
        y: Math.sin(angle) * distance,
        size: 3 + Math.random() * 8,
        delay: Math.random() * 0.5,
        color: i % 3 === 0 ? '#FFD700' : i % 3 === 1 ? color : '#FFFFFF',
        shape: i % 4,
        rotation: Math.random() * 720,
      };
    }),
  [color]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10 flex items-center justify-center">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className={p.shape === 1 ? 'absolute rounded-full' : 'absolute'}
          style={{
            width: p.size,
            height: p.size,
            background: p.color,
            borderRadius: p.shape === 0 ? '2px' : p.shape === 2 ? '50%' : '1px',
          }}
          initial={{ x: 0, y: 0, opacity: 0, scale: 0, rotate: 0 }}
          animate={{
            x: [0, p.x * 0.6, p.x],
            y: [0, p.y * 0.4, p.y + 100],
            opacity: [0, 1, 1, 0],
            scale: [0, 1.5, 1, 0.3],
            rotate: [0, p.rotation],
          }}
          transition={{ duration: 2.5, delay: 0.2 + p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

// Orbiting trophy stars
function OrbitingStars({ color }: { color: string }) {
  return (
    <>
      {[...Array(8)].map((_, i) => {
        const angle = (i / 8) * Math.PI * 2;
        const radius = 90;
        return (
          <motion.div
            key={i}
            className="absolute z-20"
            style={{
              top: '50%',
              left: '50%',
              color: i % 2 === 0 ? '#FFD700' : color,
            }}
            animate={{
              x: [
                Math.cos(angle) * radius * 0.3,
                Math.cos(angle + Math.PI * 0.5) * radius,
                Math.cos(angle + Math.PI) * radius * 1.2,
                Math.cos(angle + Math.PI * 1.5) * radius * 0.5,
                0,
              ],
              y: [
                Math.sin(angle) * radius * 0.3,
                Math.sin(angle + Math.PI * 0.5) * radius,
                Math.sin(angle + Math.PI) * radius * 1.2,
                Math.sin(angle + Math.PI * 1.5) * radius * 0.5,
                0,
              ],
              opacity: [0, 1, 1, 0.5, 0],
              scale: [0, 1.2, 0.8, 1, 0],
              rotate: [0, 180, 360],
            }}
            transition={{ duration: 3, delay: 0.3 + i * 0.08, ease: 'easeInOut' }}
          >
            <Star className="w-3 h-3 fill-current" />
          </motion.div>
        );
      })}
    </>
  );
}

// Expanding rings
function ExpansionRings({ color }: { color: string }) {
  return (
    <>
      {[0, 1, 2].map(i => (
        <motion.div
          key={i}
          className="absolute pointer-events-none rounded-full"
          style={{
            width: 200,
            height: 200,
            border: `2px solid ${color}`,
            top: '50%',
            left: '50%',
            marginTop: -100,
            marginLeft: -100,
          }}
          initial={{ scale: 0, opacity: 0.8 }}
          animate={{ scale: [0, 3 + i], opacity: [0.8, 0] }}
          transition={{ duration: 1.5, delay: 0.4 + i * 0.25, ease: 'easeOut' }}
        />
      ))}
    </>
  );
}

export default function CategoryCompletePopup({ category, onClose }: CategoryCompletePopupProps) {
  const { language, t } = useLanguage();
  const [showItems, setShowItems] = useState(false);

  useEffect(() => {
    if (category) {
      setShowItems(false);
      playCategoryZoneSound(category);
      const t1 = setTimeout(() => setShowItems(true), 1200);
      const t2 = setTimeout(onClose, 6000);
      return () => { clearTimeout(t1); clearTimeout(t2); };
    }
  }, [category, onClose]);

  if (!category) return null;

  const info = categoryInfo[category];
  const items = getProduceByCategory(category);
  const name = categoryNames[category][language] || categoryNames[category].en;
  const titleText = language === 'he'
    ? `🏆 אזור ${name} הושלם!`
    : language === 'ar'
      ? `🏆 اكتملت منطقة ${name}!`
      : `🏆 ${name} Zone Complete!`;
  const subtitleText = language === 'he'
    ? `גילית את כל ${items.length} הפריטים!`
    : language === 'ar'
      ? `اكتشفت جميع العناصر الـ ${items.length}!`
      : `You discovered all ${items.length} items!`;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-[70] flex items-center justify-center pointer-events-none"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 pointer-events-auto"
          onClick={onClose}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          style={{ background: `radial-gradient(circle at 50% 45%, ${info.color}20 0%, rgba(0,0,0,0.75) 100%)` }}
        />

        {/* Central glow */}
        <motion.div
          className="absolute pointer-events-none"
          style={{
            width: 500,
            height: 500,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${info.color}40 0%, ${info.color}10 40%, transparent 70%)`,
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 3, 2.5], opacity: [0, 0.9, 0.4] }}
          transition={{ duration: 1.5, ease: 'easeOut' }}
        />

        <CategoryExplosion color={info.color} />
        <ExpansionRings color={info.color} />
        <OrbitingStars color={info.color} />

        {/* Main card */}
        <motion.div
          className="relative z-20 pointer-events-auto cursor-pointer max-w-sm w-full mx-4"
          onClick={onClose}
          style={{ perspective: 1200 }}
          initial={{ scale: 0, rotateY: -180, opacity: 0 }}
          animate={{
            scale: [0, 1.15, 1],
            rotateY: [-180, 10, 0],
            opacity: 1,
          }}
          exit={{ scale: 0, rotateY: 90, opacity: 0 }}
          transition={{
            duration: 1,
            times: [0, 0.6, 1],
            type: 'spring',
            stiffness: 150,
            damping: 15,
          }}
        >
          <div
            className="rounded-3xl overflow-hidden"
            style={{
              background: `linear-gradient(160deg, hsl(var(--card)) 0%, ${info.color}18 50%, hsl(var(--card)) 100%)`,
              boxShadow: `
                0 0 80px ${info.color}50,
                0 0 160px ${info.color}20,
                0 30px 80px -15px rgba(0,0,0,0.5),
                inset 0 1px 0 rgba(255,255,255,0.15)
              `,
              border: `2px solid ${info.color}40`,
            }}
          >
            {/* Shine sweep */}
            <motion.div
              className="absolute inset-0 z-30 pointer-events-none"
              style={{
                background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.2) 45%, rgba(255,255,255,0.35) 50%, rgba(255,255,255,0.2) 55%, transparent 70%)',
              }}
              initial={{ x: '-100%' }}
              animate={{ x: ['- 100%', '200%'] }}
              transition={{ duration: 1.2, delay: 0.8, ease: 'easeInOut' }}
            />

            {/* Top banner */}
            <motion.div
              className="relative py-3 px-4 text-center"
              style={{ background: `linear-gradient(135deg, ${info.color}, hsl(var(--gold)))` }}
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, type: 'spring', stiffness: 300 }}
            >
              <motion.div
                className="flex items-center justify-center gap-2 text-white font-bold text-base font-display"
                animate={{ scale: [1, 1.05, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <Crown className="w-5 h-5" />
                {titleText}
                <Crown className="w-5 h-5" />
              </motion.div>
            </motion.div>

            <div className="p-6 text-center">
              {/* Big trophy animation */}
              <motion.div
                className="relative mb-4 flex justify-center"
                initial={{ scale: 0, rotate: -20 }}
                animate={{ scale: [0, 1.3, 1], rotate: [-20, 5, 0] }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 200, damping: 10 }}
              >
                <motion.div
                  className="text-7xl"
                  animate={{
                    y: [0, -8, 0],
                    rotate: [0, -3, 3, 0],
                  }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                >
                  <Trophy className="w-20 h-20" style={{ color: info.color, filter: `drop-shadow(0 4px 20px ${info.color}80)` }} />
                </motion.div>
                {/* Pulsing glow */}
                <motion.div
                  className="absolute inset-[-20px] rounded-full pointer-events-none"
                  style={{ background: `radial-gradient(circle, ${info.color}40 0%, transparent 70%)` }}
                  animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.4] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                />
              </motion.div>

              {/* Subtitle */}
              <motion.p
                className="font-display text-sm text-muted-foreground mb-5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.8 }}
              >
                {subtitleText}
              </motion.p>

              {/* Grid of all discovered items in this category */}
              <AnimatePresence>
                {showItems && (
                  <motion.div
                    className="flex flex-wrap justify-center gap-3"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ duration: 0.3 }}
                  >
                    {items.map((item, i) => (
                      <motion.div
                        key={item.id}
                        className="flex flex-col items-center gap-1"
                        initial={{ scale: 0, opacity: 0, y: 20 }}
                        animate={{ scale: [0, 1.2, 1], opacity: 1, y: 0 }}
                        transition={{
                          delay: 1.3 + i * 0.12,
                          type: 'spring',
                          stiffness: 300,
                          damping: 15,
                        }}
                      >
                        <motion.div
                          className="relative"
                          animate={{
                            y: [0, -4, 0],
                          }}
                          transition={{
                            duration: 1.5 + i * 0.2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                            delay: i * 0.15,
                          }}
                        >
                          <motion.div
                            className="absolute inset-[-4px] rounded-full"
                            style={{ background: `radial-gradient(circle, ${info.color}30 0%, transparent 70%)` }}
                            animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
                            transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
                          />
                          <ProduceImage id={item.id} emoji={item.emoji} size="sm" />
                        </motion.div>
                        <span className="text-[10px] font-display font-medium text-muted-foreground">
                          {t(item.nameKey)}
                        </span>
                      </motion.div>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Master badge */}
              <motion.div
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-display font-bold text-white"
                style={{
                  background: `linear-gradient(135deg, ${info.color}, hsl(var(--gold)))`,
                  boxShadow: `0 4px 15px ${info.color}50`,
                }}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: [0, 1.1, 1] }}
                transition={{ delay: 2, type: 'spring' }}
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                {language === 'he' ? `מאסטר ${name}` : language === 'ar' ? `خبير ${name}` : `${name} Master`}
                <Star className="w-3.5 h-3.5 fill-current" />
              </motion.div>
            </div>

            {/* Bottom shimmer */}
            <motion.div
              className="h-1.5"
              style={{ background: `linear-gradient(90deg, transparent, ${info.color}, hsl(var(--gold)), ${info.color}, transparent)` }}
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
            />
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
