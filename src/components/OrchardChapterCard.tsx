import React, { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Volume2, Leaf, ChevronRight, Zap, Sparkles } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { speak } from '@/utils/speech';
import { GameType } from '@/contexts/GameContext';
import { playSound } from '@/utils/sounds';

interface OrchardChapterCardProps {
  index: number;
  emoji: string;
  title: string;
  storySnippet: string;
  gameType: GameType;
  bestScore?: number;
  gradient: string;
  onSelect: (game: GameType) => void;
  onParticleBurst?: (x: number, y: number) => void;
}

const OrchardChapterCard: React.FC<OrchardChapterCardProps> = ({ 
  index, emoji, title, storySnippet, gameType, bestScore, gradient, onSelect, onParticleBurst 
}) => {
  const { language } = useLanguage();
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);
  const [isClicked, setIsClicked] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });
  const [glowAngle, setGlowAngle] = useState(0);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (py - 0.5) * -18, y: (px - 0.5) * 18 });
    setMousePos({ x: px * 100, y: py * 100 });
    setGlowAngle(Math.atan2(py - 0.5, px - 0.5) * (180 / Math.PI));
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setIsHovering(false);
  }, []);

  const handleClick = useCallback((e: React.MouseEvent) => {
    setIsClicked(true);
    playSound('cardSelect');
    if (onParticleBurst) onParticleBurst(e.clientX, e.clientY);
    setTimeout(() => onSelect(gameType), 400);
  }, [onSelect, gameType, onParticleBurst]);

  return (
    <motion.div
      ref={cardRef}
      initial={{ opacity: 0, y: 35, scale: 0.92, rotateX: 10 }}
      animate={{ 
        opacity: isClicked ? 0 : 1, 
        y: 0, 
        scale: isClicked ? 0.85 : 1,
        rotateX: 0,
        filter: isClicked ? 'blur(8px)' : 'blur(0px)',
      }}
      transition={isClicked 
        ? { duration: 0.35, ease: [0.4, 0, 0.2, 1] } 
        : { delay: index * 0.06, duration: 0.6, type: 'spring', stiffness: 180, damping: 16 }
      }
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => { setIsHovering(true); playSound('cardHover'); }}
      onMouseLeave={handleMouseLeave}
      className="group relative cursor-pointer rounded-3xl overflow-hidden"
      style={{
        background: 'hsl(var(--card) / 0.45)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.1s cubic-bezier(0.33,1,0.68,1), box-shadow 0.3s ease',
        transformStyle: 'preserve-3d',
        boxShadow: isHovering 
          ? '0 20px 50px -12px hsl(var(--primary) / 0.25), 0 0 0 1px hsl(var(--primary) / 0.15), inset 0 1px 0 hsl(var(--primary-foreground) / 0.08)' 
          : '0 4px 20px -6px hsl(var(--foreground) / 0.1), 0 0 0 1px hsl(var(--border) / 0.3)',
      }}
    >
      {/* Holographic rainbow refraction */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl z-0 mix-blend-overlay"
        style={{
          background: `linear-gradient(${glowAngle + 90}deg, 
            transparent 20%, 
            hsl(0 80% 60% / 0.06) 30%, 
            hsl(45 90% 60% / 0.08) 40%, 
            hsl(120 80% 60% / 0.06) 50%, 
            hsl(200 90% 60% / 0.08) 60%, 
            hsl(280 80% 60% / 0.06) 70%, 
            transparent 80%)`,
          opacity: isHovering ? 1 : 0,
          transition: 'opacity 0.4s ease',
        }}
      />

      {/* Spotlight following cursor */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl z-0 transition-opacity duration-400"
        style={{
          background: `radial-gradient(circle 150px at ${mousePos.x}% ${mousePos.y}%, hsl(var(--primary) / 0.15) 0%, transparent 70%)`,
          opacity: isHovering ? 1 : 0,
        }}
      />

      {/* Shimmer sweep */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl z-0 overflow-hidden"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(105deg, transparent 35%, hsl(var(--primary-foreground) / 0.08) 48%, hsl(var(--primary-foreground) / 0.12) 50%, hsl(var(--primary-foreground) / 0.08) 52%, transparent 65%)',
            opacity: isHovering ? 1 : 0,
            animation: isHovering ? 'cardShimmerSweep 1.5s ease-in-out' : 'none',
          }}
        />
      </div>

      {/* Chapter number tab — floating with depth */}
      <div className="absolute top-0 end-0 z-10" style={{ transform: 'translateZ(32px)' }}>
        <div className={`bg-gradient-to-br ${gradient} text-white font-display font-bold text-xs px-3 py-1.5 rounded-bl-xl rounded-tr-2xl shadow-lg`}
          style={{ boxShadow: '0 4px 12px -2px hsl(var(--foreground) / 0.2)' }}
        >
          {language === 'he' ? 'משחק' : language === 'ar' ? 'لعبة' : 'Game'} {index + 1}
        </div>
      </div>

      {/* Best score badge */}
      {bestScore != null && bestScore > 0 && (
        <div className="absolute top-0 start-0 z-10" style={{ transform: 'translateZ(32px)' }}>
          <div className="badge-gold flex items-center gap-1 rounded-br-xl rounded-tl-2xl shadow-md">
            <Sparkles className="w-3 h-3" />{bestScore}
          </div>
        </div>
      )}

      <div className="p-4 md:p-5 relative z-10" style={{ transform: 'translateZ(24px)' }}>
        {/* Icon & title row */}
        <div className="flex items-center gap-3 mb-3">
          <motion.div
            className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl shadow-lg relative overflow-hidden`}
            whileHover={{ rotate: [0, -10, 10, -5, 0], scale: 1.15 }}
            transition={{ duration: 0.5, type: 'spring', stiffness: 300, damping: 10 }}
            style={{ boxShadow: `0 6px 20px -4px hsl(var(--foreground) / 0.25)` }}
          >
            <motion.span
              animate={isHovering ? { 
                y: [0, -6, 0], 
                rotate: [0, 15, -10, 0],
                scale: [1, 1.2, 1],
              } : {}}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            >
              {emoji}
            </motion.span>
            <div className="absolute inset-0 bg-white/0 group-hover:bg-white/15 transition-colors duration-300 rounded-2xl" />
          </motion.div>
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-bold text-sm md:text-base text-foreground truncate">{title}</h3>
            {bestScore != null && bestScore > 0 && (
              <div className="flex items-center gap-1 mt-0.5">
                <Zap className="w-3 h-3 text-gold" />
                <span className="text-xs text-muted-foreground font-display">
                  {language === 'he' ? 'שוחק' : language === 'ar' ? 'تم اللعب' : 'Played'}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Story snippet */}
        <p className="font-display text-xs md:text-sm text-muted-foreground leading-relaxed line-clamp-2 mb-3">
          {storySnippet}
        </p>

        {/* Action buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={(e) => { e.stopPropagation(); try { speak(storySnippet, language); } catch { /* expected to fail silently */ } }}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90"
            style={{ background: 'hsl(var(--primary) / 0.12)' }}
            aria-label="Read story aloud"
          >
            <Volume2 className="w-3.5 h-3.5 text-primary" />
          </button>

          <motion.div 
            className="flex items-center gap-1.5 text-primary font-display text-xs font-semibold"
            animate={isHovering ? { x: 3 } : { x: 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            <Leaf className="w-3.5 h-3.5" />
            <span>{language === 'he' ? 'שחק' : language === 'ar' ? 'العب' : 'Play'}</span>
            <motion.div
              animate={isHovering ? { opacity: 1, x: 0 } : { opacity: 0, x: -4 }}
              transition={{ type: 'spring', stiffness: 300 }}
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </motion.div>
          </motion.div>
        </div>
      </div>

      {/* Bottom gradient accent — cinematic reveal */}
      <div 
        className={`absolute bottom-0 inset-x-0 h-1.5 bg-gradient-to-r ${gradient}`}
        style={{
          transform: isHovering ? 'scaleX(1)' : 'scaleX(0)',
          transition: 'transform 0.5s cubic-bezier(0.33,1,0.68,1)',
          transformOrigin: language === 'he' || language === 'ar' ? 'right' : 'left',
          boxShadow: isHovering ? '0 -2px 12px 0 hsl(var(--primary) / 0.2)' : 'none',
        }}
      />

      {/* Inner edge glow on hover */}
      <div
        className="absolute inset-0 rounded-3xl pointer-events-none"
        style={{
          boxShadow: isHovering 
            ? 'inset 0 0 20px 0 hsl(var(--primary) / 0.08)' 
            : 'inset 0 0 0 0 transparent',
          transition: 'box-shadow 0.4s ease',
        }}
      />

      <style>{`
        @keyframes cardShimmerSweep {
          0%   { transform: translateX(-150%); }
          100% { transform: translateX(150%); }
        }
      `}</style>
    </motion.div>
  );
};

export default OrchardChapterCard;
