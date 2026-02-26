import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { GameType, useGame } from '@/contexts/GameContext';
import farmerImg from '@/assets/farmer-guide.png';
import { Sparkles, TreePine, Flower2 } from 'lucide-react';
import { startFootsteps, startOrchardAmbient, initAudio } from '@/utils/sounds';

const GAME_META: Record<GameType, { emoji: string; color: string; zone: string }> = {
  visualId: { emoji: '🔍', color: '#FF8C00', zone: 'citrus' },
  matching: { emoji: '🔗', color: '#10B981', zone: 'greens' },
  letterBox: { emoji: '🔤', color: '#3B82F6', zone: 'tropical' },
  sorting: { emoji: '📦', color: '#8B5CF6', zone: 'vegetables' },
  memory: { emoji: '🧠', color: '#EC4899', zone: 'tropical' },
  bossMode: { emoji: '👾', color: '#EF4444', zone: 'citrus' },
  juiceSqueeze: { emoji: '🧃', color: '#F59E0B', zone: 'citrus' },
  trivia: { emoji: '❓', color: '#14B8A6', zone: 'greens' },
};

const ZONE_TREES = ['🌳', '🌴', '🌿', '🍊', '🥕', '🍋', '🍇', '🥬', '🌺', '🪴', '🌻', '🍎'];

interface OrchardJourneyProps {
  game: GameType;
  onComplete: () => void;
}

const OrchardJourney: React.FC<OrchardJourneyProps> = ({ game, onComplete }) => {
  const { language } = useLanguage();
  const { soundEnabled } = useGame();
  const meta = GAME_META[game];
  const [phase, setPhase] = useState<'walk' | 'arrive'>('walk');
  const footstepsRef = useRef<{ stop: () => void } | null>(null);
  const ambientRef = useRef<{ stop: () => void } | null>(null);

  const gameName: Record<GameType, Record<string, string>> = {
    visualId: { he: 'זיהוי חזותי', ar: 'التعرف البصري', en: 'Visual ID' },
    matching: { he: 'התאמה', ar: 'مطابقة', en: 'Matching' },
    letterBox: { he: 'תיבת אותיות', ar: 'صندوق الحروف', en: 'Letter Box' },
    sorting: { he: 'מיון', ar: 'تصنيف', en: 'Sorting' },
    memory: { he: 'זיכרון', ar: 'ذاكرة', en: 'Memory' },
    bossMode: { he: 'מצב בוס', ar: 'وضع الوحش', en: 'Boss Mode' },
    juiceSqueeze: { he: 'סחיטת מיץ', ar: 'عصر العصير', en: 'Juice Squeeze' },
    trivia: { he: 'חידון', ar: 'مسابقة', en: 'Trivia' },
  };

  // Start audio on mount
  useEffect(() => {
    if (soundEnabled) {
      initAudio();
      footstepsRef.current = startFootsteps();
      ambientRef.current = startOrchardAmbient();
    }
    return () => {
      footstepsRef.current?.stop();
      ambientRef.current?.stop();
    };
  }, [soundEnabled]);

  // Stop footsteps on arrive
  useEffect(() => {
    if (phase === 'arrive') {
      footstepsRef.current?.stop();
    }
  }, [phase]);

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('arrive'), 2200);
    const t2 = setTimeout(() => {
      ambientRef.current?.stop();
      onComplete();
    }, 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [onComplete]);

  const walkText = language === 'he'
    ? `עמוס הולך לאזור ${gameName[game].he}...`
    : language === 'ar'
    ? `عاموس يمشي إلى منطقة ${gameName[game].ar}...`
    : `Amos walks to the ${gameName[game].en} zone...`;

  const arriveText = language === 'he'
    ? `הגענו! 🎉 בואו נשחק!`
    : language === 'ar'
    ? `وصلنا! 🎉 هيا نلعب!`
    : `We're here! 🎉 Let's play!`;

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* Background gradient */}
      <div className="absolute inset-0" style={{
        background: `linear-gradient(135deg, hsl(var(--background)) 0%, ${meta.color}15 50%, hsl(var(--background)) 100%)`,
      }} />

      {/* Scrolling path ground */}
      <motion.div
        className="absolute bottom-0 left-0 right-0 h-32"
        style={{
          background: `linear-gradient(0deg, hsl(120 30% 25% / 0.4) 0%, transparent 100%)`,
        }}
      >
        {/* Path line */}
        <motion.div
          className="absolute top-8 left-0 h-3 rounded-full"
          style={{
            background: `linear-gradient(90deg, hsl(30 60% 50% / 0.3), hsl(30 60% 50% / 0.6), hsl(30 60% 50% / 0.3))`,
            width: '200%',
          }}
          animate={{ x: [0, '-50%'] }}
          transition={{ duration: 2, ease: 'linear', repeat: Infinity }}
        />
      </motion.div>

      {/* Scrolling trees and decorations */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {ZONE_TREES.map((tree, i) => (
          <motion.div
            key={i}
            className="absolute text-3xl md:text-4xl"
            style={{
              bottom: `${60 + (i % 3) * 40}px`,
              filter: i % 3 === 2 ? 'blur(2px) opacity(0.5)' : 'none',
            }}
            initial={{ x: `${100 + i * 180}px` }}
            animate={{ x: '-100px' }}
            transition={{
              duration: 2.5 + (i % 3) * 0.5,
              ease: 'linear',
              repeat: Infinity,
              delay: i * 0.25,
            }}
          >
            {tree}
          </motion.div>
        ))}
      </div>

      {/* Farmer walking */}
      <motion.div
        className="relative z-10 flex flex-col items-center"
        animate={phase === 'walk'
          ? { y: [0, -6, 0] }
          : { scale: [1, 1.15, 1] }
        }
        transition={phase === 'walk'
          ? { duration: 0.5, repeat: Infinity, ease: 'easeInOut' }
          : { duration: 0.6, ease: 'easeOut' }
        }
      >
        {/* Sparkles around farmer */}
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            className="absolute pointer-events-none"
            style={{ top: -10, left: -20 + i * 30 }}
            animate={{
              opacity: [0, 0.8, 0],
              y: [-5, -25],
              scale: [0.5, 1, 0.5],
            }}
            transition={{ duration: 1.2, delay: i * 0.3, repeat: Infinity }}
          >
            <Sparkles className="w-4 h-4" style={{ color: meta.color }} />
          </motion.div>
        ))}

        {/* Farmer image */}
        <motion.img
          src={farmerImg}
          alt="Amos"
          className="w-24 h-24 md:w-32 md:h-32 object-contain drop-shadow-2xl"
          style={{ mixBlendMode: 'multiply' }}
          animate={phase === 'walk'
            ? { rotate: [0, -3, 0, 3, 0] }
            : { rotate: 0 }
          }
          transition={phase === 'walk'
            ? { duration: 0.5, repeat: Infinity, ease: 'easeInOut' }
            : { duration: 0.3 }
          }
        />

        {/* Dust particles while walking */}
        {phase === 'walk' && (
          <div className="absolute bottom-0 flex gap-2">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full bg-muted-foreground/30"
                animate={{
                  opacity: [0, 0.6, 0],
                  y: [0, -8],
                  x: [0, (i - 1) * 10],
                  scale: [0.5, 1.2, 0],
                }}
                transition={{ duration: 0.6, delay: i * 0.15, repeat: Infinity }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Game destination icon */}
      <AnimatePresence>
        {phase === 'arrive' && (
          <motion.div
            className="absolute z-10 flex flex-col items-center"
            initial={{ opacity: 0, scale: 0, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 15 }}
          >
            <motion.div
              className="text-6xl md:text-7xl mb-2"
              animate={{ scale: [1, 1.2, 1], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
            >
              {meta.emoji}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Text overlay */}
      <motion.div
        className="absolute top-1/4 left-0 right-0 text-center z-20 px-4"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        <motion.p
          className="font-display text-xl md:text-2xl font-bold text-foreground"
          style={{ textShadow: '0 2px 12px hsl(var(--background) / 0.8)' }}
          key={phase}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
        >
          {phase === 'walk' ? walkText : arriveText}
        </motion.p>

        {/* Loading dots */}
        {phase === 'walk' && (
          <div className="flex justify-center gap-1.5 mt-3">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{ background: meta.color }}
                animate={{ opacity: [0.3, 1, 0.3], scale: [0.8, 1.2, 0.8] }}
                transition={{ duration: 0.8, delay: i * 0.2, repeat: Infinity }}
              />
            ))}
          </div>
        )}
      </motion.div>

      {/* Signpost at arrival */}
      <AnimatePresence>
        {phase === 'arrive' && (
          <motion.div
            className="absolute bottom-40 right-1/4 z-10"
            initial={{ opacity: 0, x: 50, rotate: -15 }}
            animate={{ opacity: 1, x: 0, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 12 }}
          >
            <div className="flex flex-col items-center">
              <div
                className="px-4 py-2 rounded-xl font-display font-bold text-sm text-white shadow-lg"
                style={{ background: meta.color }}
              >
                {meta.emoji} {gameName[game][language] || gameName[game].en}
              </div>
              <div className="w-1.5 h-10 rounded-b" style={{ background: `${meta.color}80` }} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default OrchardJourney;
