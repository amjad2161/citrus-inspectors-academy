import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProduceItem, categoryInfo } from '@/data/produceData';
import { ProduceImage } from '@/components/ProduceImage';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles } from 'lucide-react';
import { playDiscoverySound } from '@/utils/sounds';

interface DiscoveryPopupProps {
  item: ProduceItem | null;
  onClose: () => void;
}

// Confetti particle component
function ConfettiParticles() {
  const particles = React.useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.3,
      size: 4 + Math.random() * 6,
      color: ['#FFD700', '#FF6B00', '#32CD32', '#FF69B4', '#4ECDC4', '#FFEAA7', '#DDA0DD'][i % 7],
      angle: (Math.random() - 0.5) * 200,
      drift: (Math.random() - 0.5) * 100,
    })),
  []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className="absolute rounded-sm"
          style={{
            left: `${p.x}%`,
            top: '40%',
            width: p.size,
            height: p.size * 0.6,
            background: p.color,
          }}
          initial={{ opacity: 0, y: 0, x: 0, rotate: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 1, 0],
            y: [0, -120 - Math.random() * 80, 200],
            x: [0, p.drift, p.angle],
            rotate: [0, 360 * (Math.random() > 0.5 ? 1 : -1)],
            scale: [0, 1, 0.5],
          }}
          transition={{ duration: 1.8, delay: p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

export default function DiscoveryPopup({ item, onClose }: DiscoveryPopupProps) {
  const { language, t } = useLanguage();

  useEffect(() => {
    if (item) {
      playDiscoverySound();
      const timer = setTimeout(onClose, 3500);
      return () => clearTimeout(timer);
    }
  }, [item, onClose]);

  const newLabel = language === 'he' ? 'גילוי חדש!' : language === 'ar' ? 'اكتشاف جديد!' : 'New Discovery!';
  const addedLabel = language === 'he' ? 'נוסף לספר הידע שלך' : language === 'ar' ? 'أُضيف إلى كتاب معرفتك' : 'Added to your Knowledge Book';

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop glow */}
          <motion.div
            className="absolute inset-0"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ background: 'radial-gradient(circle at 50% 45%, hsl(var(--gold) / 0.15) 0%, transparent 70%)' }}
          />

          <ConfettiParticles />

          {/* Card */}
          <motion.div
            className="relative z-20 pointer-events-auto cursor-pointer"
            onClick={onClose}
            initial={{ scale: 0, rotateY: 180, opacity: 0 }}
            animate={{
              scale: [0, 1.15, 1],
              rotateY: [180, 0, 0],
              opacity: 1,
            }}
            exit={{ scale: 0, opacity: 0, y: 30 }}
            transition={{ 
              duration: 0.7, 
              times: [0, 0.6, 1],
              type: 'spring', 
              stiffness: 200, 
              damping: 15 
            }}
            style={{ perspective: 1000 }}
          >
            <div
              className="relative w-56 sm:w-64 rounded-2xl border-2 border-gold/40 overflow-hidden p-5 text-center"
              style={{
                background: `linear-gradient(135deg, hsl(var(--card)) 0%, ${item.color}15 100%)`,
                boxShadow: `0 0 40px ${item.color}30, 0 0 80px hsl(var(--gold) / 0.15), 0 20px 60px -15px rgba(0,0,0,0.3)`,
              }}
            >
              {/* Sparkle badge */}
              <motion.div
                className="absolute -top-1 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1"
                style={{ background: 'linear-gradient(135deg, hsl(var(--gold)), #FF8C00)', color: '#fff' }}
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
              >
                <Sparkles className="w-3 h-3" />
                {newLabel}
              </motion.div>

              {/* Produce image */}
              <motion.div
                className="mt-4 mb-3 flex justify-center"
                initial={{ scale: 0, rotate: -30 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ delay: 0.3, type: 'spring', stiffness: 300, damping: 12 }}
              >
                <div className="relative">
                  <ProduceImage id={item.id} emoji={item.emoji} size="xl" />
                  {/* Glow ring */}
                  <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{ boxShadow: `0 0 20px ${item.color}60, 0 0 40px ${item.color}30` }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  />
                </div>
              </motion.div>

              {/* Name */}
              <motion.h3
                className="font-display text-xl font-bold text-foreground mb-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                {t(item.nameKey)}
              </motion.h3>

              {/* Category badge */}
              <motion.span
                className="inline-block px-2.5 py-0.5 rounded-full text-xs font-bold text-white mb-3"
                style={{ background: categoryInfo[item.category].color }}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6 }}
              >
                {categoryInfo[item.category].emoji} {t(categoryInfo[item.category].nameKey)}
              </motion.span>

              {/* Added label */}
              <motion.p
                className="text-xs text-muted-foreground"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.8 }}
              >
                📖 {addedLabel}
              </motion.p>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
