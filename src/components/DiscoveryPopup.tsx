import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProduceItem, categoryInfo } from '@/data/produceData';
import { ProduceImage } from '@/components/ProduceImage';
import { useLanguage } from '@/contexts/LanguageContext';
import { Sparkles, BookOpen } from 'lucide-react';
import { playDiscoverySound } from '@/utils/sounds';

interface DiscoveryPopupProps {
  item: ProduceItem | null;
  onClose: () => void;
}

// Golden confetti with varied shapes
function GoldenConfetti() {
  const particles = React.useMemo(() =>
    Array.from({ length: 40 }, (_, i) => ({
      id: i,
      x: 50 + (Math.random() - 0.5) * 80,
      delay: Math.random() * 0.4,
      size: 4 + Math.random() * 8,
      color: ['#FFD700', '#FFA500', '#FF8C00', '#FFEAA7', '#F9CA24', '#E67E22', '#32CD32', '#FF69B4', '#4ECDC4'][i % 9],
      angle: (Math.random() - 0.5) * 300,
      drift: (Math.random() - 0.5) * 150,
      shape: i % 3, // 0=rect, 1=circle, 2=star
      rotation: Math.random() * 720 - 360,
    })),
  []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-10">
      {particles.map(p => (
        <motion.div
          key={p.id}
          className={p.shape === 1 ? 'absolute rounded-full' : 'absolute rounded-sm'}
          style={{
            left: `${p.x}%`,
            top: '45%',
            width: p.size,
            height: p.shape === 0 ? p.size * 0.5 : p.size,
            background: p.color,
          }}
          initial={{ opacity: 0, y: 0, x: 0, rotate: 0, scale: 0 }}
          animate={{
            opacity: [0, 1, 1, 0.8, 0],
            y: [0, -150 - Math.random() * 100, 300],
            x: [0, p.drift * 0.5, p.angle],
            rotate: [0, p.rotation],
            scale: [0, 1.2, 0.6],
          }}
          transition={{ duration: 2.2, delay: 0.3 + p.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

// Light rays emanating from center
function LightRays({ color }: { color: string }) {
  const rays = React.useMemo(() =>
    Array.from({ length: 12 }, (_, i) => ({
      id: i,
      angle: (i / 12) * 360,
      width: 2 + Math.random() * 3,
      length: 120 + Math.random() * 80,
      delay: i * 0.04,
    })),
  []);

  return (
    <div className="absolute inset-0 pointer-events-none z-5 flex items-center justify-center">
      {rays.map(ray => (
        <motion.div
          key={ray.id}
          className="absolute origin-bottom"
          style={{
            width: ray.width,
            height: ray.length,
            background: `linear-gradient(to top, ${color}60 0%, ${color}00 100%)`,
            transform: `rotate(${ray.angle}deg)`,
            bottom: '50%',
            left: '50%',
            marginLeft: -ray.width / 2,
          }}
          initial={{ scaleY: 0, opacity: 0 }}
          animate={{ scaleY: [0, 1, 0.7], opacity: [0, 0.8, 0] }}
          transition={{ duration: 1.5, delay: 0.2 + ray.delay, ease: 'easeOut' }}
        />
      ))}
    </div>
  );
}

// Orbiting sparkle particles
function OrbitingSparkles({ color }: { color: string }) {
  return (
    <>
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1.5 h-1.5 rounded-full z-20"
          style={{
            background: i % 2 === 0 ? '#FFD700' : color,
            boxShadow: `0 0 6px ${i % 2 === 0 ? '#FFD700' : color}`,
            top: '50%',
            left: '50%',
          }}
          animate={{
            x: [0, Math.cos((i / 6) * Math.PI * 2) * 100, Math.cos((i / 6) * Math.PI * 2 + Math.PI) * 80, 0],
            y: [0, Math.sin((i / 6) * Math.PI * 2) * 100, Math.sin((i / 6) * Math.PI * 2 + Math.PI) * 80, 0],
            opacity: [0, 1, 1, 0],
            scale: [0, 1.5, 0.5, 0],
          }}
          transition={{ duration: 2, delay: 0.5 + i * 0.1, ease: 'easeInOut' }}
        />
      ))}
    </>
  );
}

export default function DiscoveryPopup({ item, onClose }: DiscoveryPopupProps) {
  const { language, t } = useLanguage();
  const [phase, setPhase] = useState(0); // 0=entering, 1=revealed, 2=details

  useEffect(() => {
    if (item) {
      setPhase(0);
      playDiscoverySound();
      const t1 = setTimeout(() => setPhase(1), 600);
      const t2 = setTimeout(() => setPhase(2), 1200);
      const t3 = setTimeout(onClose, 4500);
      return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
    }
  }, [item, onClose]);

  const newLabel = language === 'he' ? '✨ גילוי חדש!' : language === 'ar' ? '✨ اكتشاف جديد!' : '✨ New Discovery!';
  const addedLabel = language === 'he' ? 'נוסף לספר הידע שלך' : language === 'ar' ? 'أُضيف إلى كتاب معرفتك' : 'Added to your Knowledge Book';

  return (
    <AnimatePresence>
      {item && (
        <motion.div
          className="fixed inset-0 z-[60] flex items-center justify-center pointer-events-none"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
        >
          {/* Dark backdrop with radial gold glow */}
          <motion.div
            className="absolute inset-0 pointer-events-auto"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            style={{ background: 'radial-gradient(circle at 50% 45%, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.7) 100%)' }}
          />

          {/* Golden radial pulse */}
          <motion.div
            className="absolute pointer-events-none"
            style={{
              width: 400,
              height: 400,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${item.color}30 0%, ${item.color}10 40%, transparent 70%)`,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 2.5, 2], opacity: [0, 0.8, 0.3] }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />

          {/* Second pulse wave */}
          <motion.div
            className="absolute pointer-events-none"
            style={{
              width: 300,
              height: 300,
              borderRadius: '50%',
              border: `2px solid ${item.color}40`,
            }}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: [0, 3], opacity: [0.8, 0] }}
            transition={{ duration: 1.5, delay: 0.3, ease: 'easeOut' }}
          />

          <LightRays color={item.color} />
          <GoldenConfetti />
          <OrbitingSparkles color={item.color} />

          {/* Main card with 3D flip */}
          <motion.div
            className="relative z-20 pointer-events-auto cursor-pointer"
            onClick={onClose}
            style={{ perspective: 1200 }}
            initial={{ scale: 0, rotateY: -180, rotateZ: -10, opacity: 0 }}
            animate={{
              scale: [0, 1.2, 1.05, 1],
              rotateY: [-180, 10, -5, 0],
              rotateZ: [-10, 3, -1, 0],
              opacity: 1,
            }}
            exit={{ scale: 0, rotateY: 90, opacity: 0, y: 40 }}
            transition={{
              duration: 0.8,
              times: [0, 0.5, 0.75, 1],
              type: 'spring',
              stiffness: 180,
              damping: 14,
            }}
          >
            <div
              className="relative w-64 sm:w-72 rounded-3xl overflow-hidden"
              style={{
                background: `linear-gradient(160deg, hsl(var(--card)) 0%, ${item.color}12 50%, hsl(var(--card)) 100%)`,
                boxShadow: `
                  0 0 60px ${item.color}40,
                  0 0 120px hsl(var(--gold) / 0.2),
                  0 25px 70px -15px rgba(0,0,0,0.4),
                  inset 0 1px 0 rgba(255,255,255,0.1)
                `,
                border: `2px solid ${item.color}30`,
              }}
            >
              {/* Animated shine sweep */}
              <motion.div
                className="absolute inset-0 z-30 pointer-events-none"
                style={{
                  background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.15) 45%, rgba(255,255,255,0.25) 50%, rgba(255,255,255,0.15) 55%, transparent 70%)',
                }}
                initial={{ x: '-100%' }}
                animate={{ x: '200%' }}
                transition={{ duration: 1, delay: 0.6, ease: 'easeInOut' }}
              />

              {/* Top golden ribbon */}
              <motion.div
                className="relative z-10 py-2 px-4 text-center"
                style={{ background: `linear-gradient(135deg, hsl(var(--gold)), ${item.color})` }}
                initial={{ y: -40, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5, type: 'spring', stiffness: 300 }}
              >
                <motion.span
                  className="text-white font-bold text-sm flex items-center justify-center gap-1.5"
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 1.5, repeat: Infinity }}
                >
                  <Sparkles className="w-4 h-4" />
                  {newLabel}
                  <Sparkles className="w-4 h-4" />
                </motion.span>
              </motion.div>

              <div className="p-5 text-center">
                {/* Produce image with glow */}
                <motion.div
                  className="relative mb-4 flex justify-center"
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ delay: 0.4, type: 'spring', stiffness: 250, damping: 12 }}
                >
                  <div className="relative">
                    {/* Pulsing glow ring */}
                    <motion.div
                      className="absolute inset-[-16px] rounded-full"
                      style={{
                        background: `radial-gradient(circle, ${item.color}50 0%, ${item.color}20 50%, transparent 70%)`,
                      }}
                      animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.5, 0.9, 0.5],
                      }}
                      transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    {/* Rotating dashed orbit */}
                    <motion.div
                      className="absolute inset-[-12px] rounded-full"
                      style={{
                        border: `2px dashed ${item.color}40`,
                      }}
                      animate={{ rotate: 360 }}
                      transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                    />
                    <ProduceImage id={item.id} emoji={item.emoji} size="xl" />
                  </div>
                </motion.div>

                {/* Name with scale pop */}
                <motion.h3
                  className="font-display text-2xl font-bold text-foreground mb-2"
                  initial={{ opacity: 0, y: 15, scale: 0.5 }}
                  animate={{ opacity: 1, y: 0, scale: [0.5, 1.1, 1] }}
                  transition={{ delay: 0.6, duration: 0.5 }}
                >
                  {t(item.nameKey)}
                </motion.h3>

                {/* Category badge */}
                <motion.span
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-bold text-white mb-4"
                  style={{ background: categoryInfo[item.category].color }}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: [0, 1.15, 1] }}
                  transition={{ delay: 0.8, type: 'spring' }}
                >
                  {categoryInfo[item.category].emoji} {t(categoryInfo[item.category].nameKey)}
                </motion.span>

                {/* Vitamins preview */}
                <motion.div
                  className="flex justify-center gap-1.5 flex-wrap mb-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                >
                  {item.vitamins.slice(0, 3).map((v, i) => (
                    <motion.span
                      key={v}
                      className="px-2 py-0.5 rounded-md text-[10px] font-bold"
                      style={{
                        background: `${item.color}15`,
                        color: item.color,
                        border: `1px solid ${item.color}25`,
                      }}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1 + i * 0.1 }}
                    >
                      {v}
                    </motion.span>
                  ))}
                </motion.div>

                {/* Added to dex label */}
                <motion.div
                  className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                >
                  <BookOpen className="w-3.5 h-3.5 text-gold" />
                  <span>{addedLabel}</span>
                </motion.div>
              </div>

              {/* Bottom shimmer bar */}
              <motion.div
                className="h-1"
                style={{ background: `linear-gradient(90deg, transparent, ${item.color}, hsl(var(--gold)), ${item.color}, transparent)` }}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
