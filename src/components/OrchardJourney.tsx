import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLanguage } from '@/contexts/LanguageContext';
import { playSound } from '@/utils/sounds';
import { GameType, AgeGroup } from '@/contexts/GameContext';
import farmerImg from '@/assets/farmer-guide.png';
import { getNarrative, getCharacter } from '@/data/narratives';
import { seamlessFarmerCutoutStyle } from '@/lib/imageCutouts';
import ZoneEntryEffects from '@/components/ZoneEntryEffects';

const GAME_META: Record<GameType, { emoji: string; hue: number; zone: string }> = {
  visualId: { emoji: '🔍', hue: 28, zone: 'citrus' },
  matching: { emoji: '🔗', hue: 150, zone: 'greens' },
  letterBox: { emoji: '🔤', hue: 210, zone: 'tropical' },
  sorting: { emoji: '📦', hue: 270, zone: 'vegetables' },
  memory: { emoji: '🧠', hue: 330, zone: 'tropical' },
  bossMode: { emoji: '👾', hue: 0, zone: 'citrus' },
  juiceSqueeze: { emoji: '🧃', hue: 40, zone: 'citrus' },
  trivia: { emoji: '❓', hue: 170, zone: 'greens' },
  puzzle: { emoji: '🧩', hue: 200, zone: 'vegetables' },
  creative: { emoji: '🎨', hue: 300, zone: 'tropical' },
};

const gameName: Record<GameType, Record<string, string>> = {
  visualId: { he: 'זיהוי חזותי', ar: 'التعرف البصري', en: 'Visual ID' },
  matching: { he: 'התאמה', ar: 'مطابقة', en: 'Matching' },
  letterBox: { he: 'תיבת אותיות', ar: 'صندوق الحروف', en: 'Letter Box' },
  sorting: { he: 'מיון', ar: 'تصنيف', en: 'Sorting' },
  memory: { he: 'זיכרון', ar: 'ذاكرة', en: 'Memory' },
  bossMode: { he: 'מצב בוס', ar: 'وضع الوحش', en: 'Boss Mode' },
  juiceSqueeze: { he: 'סחיטת מיץ', ar: 'عصر العصير', en: 'Juice Squeeze' },
  trivia: { he: 'חידון', ar: 'مسابقة', en: 'Trivia' },
  puzzle: { he: 'פאזל הפרדס', ar: 'أحجية البستان', en: 'Orchard Puzzle' },
  creative: { he: 'סטודיו יצירתי', ar: 'ستوديو إبداعي', en: 'Creative Studio' },
};

interface OrchardJourneyProps {
  game: GameType;
  onComplete: () => void;
  ageGroup?: AgeGroup | null;
}

const OrchardJourney: React.FC<OrchardJourneyProps> = ({ game, onComplete, ageGroup }) => {
  const { language } = useLanguage();
  const meta = GAME_META[game];
  const [phase, setPhase] = useState<'enter' | 'bloom' | 'reveal'>('enter');
  const narrative = getNarrative(ageGroup || null, game);
  const character = getCharacter(ageGroup || null);

  useEffect(() => {
    playSound('transition');
    const t1 = setTimeout(() => setPhase('bloom'), 1000);
    const t2 = setTimeout(() => setPhase('reveal'), 2200);
    const t3 = setTimeout(onComplete, 3200);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onComplete]);

  const introText = narrative.intro[language] || narrative.intro.en;
  const charName = character.name[language] || character.name.en;
  
  const text = language === 'he'
    ? phase === 'reveal' ? `🎉 ${introText}` : `${charName}: ${gameName[game].he}...`
    : language === 'ar'
    ? phase === 'reveal' ? `🎉 ${introText}` : `${charName}: ${gameName[game].ar}...`
    : phase === 'reveal' ? `🎉 ${introText}` : `${charName}: ${gameName[game].en}...`;

  // Generate organic petal/leaf shapes
  const petals = React.useMemo(() =>
    Array.from({ length: 18 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: 12 + Math.random() * 30,
      rotation: Math.random() * 360,
      delay: Math.random() * 1.5,
      hueShift: (Math.random() - 0.5) * 40,
    }))
  , []);

  const rings = React.useMemo(() =>
    Array.from({ length: 5 }, (_, i) => ({
      id: i,
      delay: i * 0.3,
      scale: 0.3 + i * 0.4,
    }))
  , []);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Deep gradient background that breathes */}
      <motion.div
        className="absolute inset-0"
        animate={{
          background: [
            `radial-gradient(ellipse 80% 60% at 50% 50%, hsl(${meta.hue} 60% 15%) 0%, hsl(${meta.hue} 40% 6%) 100%)`,
            `radial-gradient(ellipse 90% 70% at 50% 45%, hsl(${meta.hue} 70% 18%) 0%, hsl(${meta.hue} 40% 6%) 100%)`,
            `radial-gradient(ellipse 80% 60% at 50% 50%, hsl(${meta.hue} 60% 15%) 0%, hsl(${meta.hue} 40% 6%) 100%)`,
          ],
        }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      />

      {/* Zone-specific entry effects */}
      <ZoneEntryEffects zone={meta.zone as 'citrus' | 'tropical' | 'vegetables' | 'greens'} active={phase !== 'enter'} />

      {/* Expanding concentric rings */}
      {rings.map(ring => (
        <motion.div
          key={ring.id}
          className="absolute rounded-full border"
          style={{
            borderColor: `hsl(${meta.hue} 50% 40% / 0.15)`,
            width: '100vmax',
            height: '100vmax',
          }}
          initial={{ scale: 0, opacity: 0 }}
          animate={phase !== 'enter' ? {
            scale: [0, ring.scale, ring.scale + 0.1],
            opacity: [0, 0.4, 0],
          } : {}}
          transition={{ duration: 2, delay: ring.delay, ease: 'easeOut' }}
        />
      ))}

      {/* Organic floating petals */}
      <AnimatePresence>
        {phase !== 'enter' && petals.map(p => (
          <motion.div
            key={p.id}
            className="absolute rounded-full"
            style={{
              left: `${p.x}%`,
              top: `${p.y}%`,
              width: p.size,
              height: p.size * 0.6,
              borderRadius: '50% 50% 50% 0',
              background: `hsl(${meta.hue + p.hueShift} 60% 55% / 0.3)`,
              filter: 'blur(1px)',
            }}
            initial={{ scale: 0, opacity: 0, rotate: p.rotation }}
            animate={{
              scale: [0, 1.2, 1],
              opacity: [0, 0.6, 0.3],
              rotate: [p.rotation, p.rotation + 60],
              y: [0, -40 - Math.random() * 60],
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{ duration: 2, delay: p.delay, ease: 'easeOut' }}
          />
        ))}
      </AnimatePresence>

      {/* Central composition */}
      <div className="relative z-10 flex flex-col items-center gap-4">
        {/* Glowing aura behind farmer */}
        <motion.div
          className="absolute rounded-full"
          style={{
            width: 200,
            height: 200,
            background: `radial-gradient(circle, hsl(${meta.hue} 70% 50% / 0.3) 0%, transparent 70%)`,
            filter: 'blur(30px)',
          }}
          animate={phase === 'bloom' || phase === 'reveal' ? {
            scale: [1, 1.5, 1.3],
            opacity: [0, 0.8, 0.5],
          } : { scale: 0, opacity: 0 }}
          transition={{ duration: 1.2, ease: 'easeOut' }}
        />

        {/* Farmer - enters with a dramatic drop-in */}
        <motion.div
          className="relative"
          initial={{ y: -100, opacity: 0, scale: 0.5 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
        >
          <motion.img
            src={farmerImg}
            alt="Amos"
            className="w-28 h-28 md:w-36 md:h-36 object-contain cursor-pointer select-none"
            style={{
              ...seamlessFarmerCutoutStyle,
              filter: 'drop-shadow(0 12px 28px rgba(0,0,0,0.45)) saturate(1.04)',
              mixBlendMode: 'multiply',
            }}
            whileHover={{ scale: 1.08, rotate: 2 }}
            whileTap={{ scale: 0.96 }}
            animate={phase === 'reveal' ? {
              scale: [1, 1.15, 1],
              rotate: [0, -5, 5, 0],
            } : {}}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          />
        </motion.div>

        {/* Game emoji - blooms from farmer */}
        <AnimatePresence>
          {(phase === 'bloom' || phase === 'reveal') && (
            <motion.div
              className="text-5xl md:text-6xl"
              initial={{ scale: 0, opacity: 0, y: 20, rotate: -180 }}
              animate={{ scale: 1, opacity: 1, y: 0, rotate: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 12 }}
            >
              {meta.emoji}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Text - cinematic reveal */}
        <motion.p
          key={phase}
          className="font-display text-xl md:text-2xl font-bold text-center px-6"
          style={{
            color: `hsl(${meta.hue} 30% 85%)`,
            textShadow: `0 0 30px hsl(${meta.hue} 60% 40% / 0.5)`,
          }}
          initial={{ opacity: 0, y: 15, filter: 'blur(8px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.5 }}
        >
          {text}
        </motion.p>

        {/* Loading indicator - organic dots */}
        {phase !== 'reveal' && (
          <div className="flex gap-2 mt-2">
            {[0, 1, 2].map(i => (
              <motion.div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{ background: `hsl(${meta.hue} 60% 65%)` }}
                animate={{
                  scale: [0.8, 1.4, 0.8],
                  opacity: [0.4, 1, 0.4],
                }}
                transition={{ duration: 0.7, delay: i * 0.15, repeat: Infinity }}
              />
            ))}
          </div>
        )}
      </div>

      {/* Corner vignette for depth */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 50%, hsl(0 0% 0% / 0.4) 100%)',
        }}
      />
    </motion.div>
  );
};

export default OrchardJourney;
