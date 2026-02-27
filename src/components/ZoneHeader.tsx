import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ProduceImage } from '@/components/ProduceImage';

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
  zone: { id: string; label: Record<string, string>; hue: number };
  language: string;
  zoneIdx: number;
}

const ZoneHeader: React.FC<ZoneHeaderProps> = ({ zone, language, zoneIdx }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mouseX, setMouseX] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const produce = zoneProduceMap[zone.id] || [];

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    setMouseX(((e.clientX - rect.left) / rect.width - 0.5) * 2); // -1 to 1
  };

  return (
    <div
      ref={containerRef}
      className="relative flex items-center gap-3 mb-5 py-3 group cursor-default"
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
            {/* Glow behind */}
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
        className="font-display font-bold text-sm md:text-base px-4 py-1.5 rounded-full relative z-10"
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
      </motion.h3>

      {/* Right produce image (parallax — opposite direction) */}
      <div className="hidden sm:flex items-center gap-1 -mx-1">
        {produce.slice(2, 3).map((p, i) => (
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
  );
};

export default ZoneHeader;
