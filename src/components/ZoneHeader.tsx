import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProduceImage } from '@/components/ProduceImage';
import { Star } from 'lucide-react';

const zoneProduceMap: Record<string, { id: string; emoji: string }[]> = {
  citrus: [
    { id: 'orange', emoji: '🍊' },
    { id: 'lemon', emoji: '🍋' },
    { id: 'grapefruit', emoji: '🍊' },
  ],
  tropical: [
    { id: 'mango', emoji: '🥭' },
    { id: 'pineapple', emoji: '🍍' },
    { id: 'banana', emoji: '🍌' },
  ],
  vegetables: [
    { id: 'carrot', emoji: '🥕' },
    { id: 'pepper', emoji: '🌶️' },
    { id: 'tomato', emoji: '🍅' },
  ],
  greens: [
    { id: 'spinach', emoji: '🥬' },
    { id: 'broccoli', emoji: '🥦' },
    { id: 'cucumber', emoji: '🥒' },
  ],
};

interface ZoneHeaderProps {
  zone: { id: string; label: Record<string, string>; hue: number; chapters: { key: string }[] };
  language: string;
  zoneIdx: number;
  completedGameTypes: string[];
}

const ZoneHeader: React.FC<ZoneHeaderProps> = ({ zone, language, zoneIdx, completedGameTypes }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const produce = zoneProduceMap[zone.id] || [];

  const totalGames = zone.chapters.length;
  const completedCount = zone.chapters.filter(ch => completedGameTypes.includes(ch.key)).length;
  const progress = totalGames > 0 ? completedCount / totalGames : 0;
  const isComplete = completedCount === totalGames;

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMouseX(((e.clientX - rect.left) / rect.width - 0.5) * 2);
  };

  return (
    <div className="mb-5">
      <div
        ref={containerRef}
        className="relative flex items-center gap-3 py-3 group cursor-default"
        onMouseMove={handleMouseMove}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => { setIsHovering(false); setMouseX(0); }}
      >
        {/* Left line */}
        <div
          className="h-px flex-1"
          style={{ background: `linear-gradient(90deg, hsl(${zone.hue} 50% 50% / 0.4), transparent)` }}
        />

        {/* Left produce images (parallax) */}
        <div className="hidden sm:flex items-center gap-1 -mx-1">
          {produce.slice(0, 2).map((p, i) => (
            <motion.div
              key={p.id}
              className="relative"
              animate={{
                x: isHovering ? mouseX * (8 + i * 6) : 0,
                y: isHovering ? [0, -4, 0] : 0,
                rotate: isHovering ? [0, -5, 5, 0] : 0,
              }}
              transition={{
                x: { type: 'spring', stiffness: 150, damping: 15 },
                y: { duration: 1.5 + i * 0.3, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 2 + i * 0.4, repeat: Infinity, ease: 'easeInOut' },
              }}
              initial={{ opacity: 0, scale: 0, rotate: -20 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
            >
              <div
                className="absolute inset-[-4px] rounded-full pointer-events-none"
                style={{
                  background: `radial-gradient(circle, hsl(${zone.hue} 60% 55% / ${isHovering ? 0.3 : 0.1}) 0%, transparent 70%)`,
                  filter: 'blur(6px)',
                  transition: 'background 0.3s',
                }}
              />
              <ProduceImage id={p.id} emoji={p.emoji} size="sm" className="relative z-10 drop-shadow-lg" />
            </motion.div>
          ))}
        </div>

        {/* Zone title pill */}
        <motion.h3
          className="font-display font-bold text-sm md:text-base px-4 py-1.5 rounded-full relative z-10 flex items-center gap-2"
          style={{
            background: `hsl(${zone.hue} 40% 25% / 0.5)`,
            color: `hsl(${zone.hue} 60% 75%)`,
            border: `1px solid hsl(${zone.hue} 50% 50% / 0.2)`,
            backdropFilter: 'blur(8px)',
          }}
          whileHover={{ scale: 1.05 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          {zone.label[language] || zone.label.en}
          <AnimatePresence>
            {isComplete && (
              <motion.div
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                transition={{ type: 'spring', stiffness: 300, damping: 12 }}
              >
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400 drop-shadow-md" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.h3>

        {/* Right produce image (parallax — opposite direction) */}
        <div className="hidden sm:flex items-center gap-1 -mx-1">
          {produce.slice(2, 3).map((p) => (
            <motion.div
              key={p.id}
              className="relative"
              animate={{
                x: isHovering ? mouseX * -10 : 0,
                y: isHovering ? [0, -5, 0] : 0,
                rotate: isHovering ? [0, 6, -4, 0] : 0,
              }}
              transition={{
                x: { type: 'spring', stiffness: 150, damping: 15 },
                y: { duration: 1.8, repeat: Infinity, ease: 'easeInOut' },
                rotate: { duration: 2.2, repeat: Infinity, ease: 'easeInOut' },
              }}
              initial={{ opacity: 0, scale: 0, rotate: 20 }}
              whileInView={{ opacity: 1, scale: 1, rotate: 0 }}
              viewport={{ once: true }}
            >
              <div
                className="absolute inset-[-4px] rounded-full pointer-events-none"
                style={{
                  background: `radial-gradient(circle, hsl(${zone.hue} 60% 55% / ${isHovering ? 0.3 : 0.1}) 0%, transparent 70%)`,
                  filter: 'blur(6px)',
                  transition: 'background 0.3s',
                }}
              />
              <ProduceImage id={p.id} emoji={p.emoji} size="sm" className="relative z-10 drop-shadow-lg" />
            </motion.div>
          ))}
        </div>

        {/* Right line */}
        <div
          className="h-px flex-1"
          style={{ background: `linear-gradient(90deg, transparent, hsl(${zone.hue} 50% 50% / 0.4))` }}
        />
      </div>

      {/* Progress bar */}
      <div className="flex items-center gap-2 px-2">
        <div className="flex-1 h-2 rounded-full overflow-hidden relative" style={{ background: `hsl(${zone.hue} 30% 20% / 0.4)` }}>
          <motion.div
            className="h-full rounded-full relative"
            style={{
              background: isComplete
                ? `linear-gradient(90deg, hsl(45 90% 55%), hsl(35 95% 50%))`
                : `linear-gradient(90deg, hsl(${zone.hue} 60% 50%), hsl(${zone.hue} 70% 60%))`,
              boxShadow: progress > 0
                ? isComplete
                  ? '0 0 12px hsl(45 90% 55% / 0.5)'
                  : `0 0 8px hsl(${zone.hue} 60% 50% / 0.4)`
                : 'none',
            }}
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut', delay: 0.3 + zoneIdx * 0.1 }}
          />
          {/* Shimmer on complete */}
          {isComplete && (
            <motion.div
              className="absolute inset-0 rounded-full"
              style={{ background: 'linear-gradient(90deg, transparent 30%, hsl(45 90% 80% / 0.4) 50%, transparent 70%)' }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', repeatDelay: 1 }}
            />
          )}
        </div>
        <span
          className="font-display text-xs font-bold min-w-[2.5rem] text-end"
          style={{ color: isComplete ? 'hsl(45 90% 60%)' : `hsl(${zone.hue} 50% 65%)` }}
        >
          {completedCount}/{totalGames}
        </span>
      </div>
    </div>
  );
};

export default ZoneHeader;
