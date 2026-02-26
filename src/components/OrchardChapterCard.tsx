import React, { useRef, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Star, Volume2, Leaf, ChevronRight, Zap } from 'lucide-react';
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

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;
    setTilt({ x: (py - 0.5) * -15, y: (px - 0.5) * 15 });
    setMousePos({ x: px * 100, y: py * 100 });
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
      initial={{ opacity: 0, y: 35, scale: 0.92 }}
      animate={{ 
        opacity: isClicked ? 0 : 1, 
        y: 0, 
        scale: isClicked ? 0.88 : 1,
      }}
      transition={isClicked 
        ? { duration: 0.35, ease: [0.4, 0, 0.2, 1] } 
        : { delay: index * 0.05, duration: 0.55, type: 'spring', stiffness: 200, damping: 18 }
      }
      whileTap={{ scale: 0.95 }}
      onClick={handleClick}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => { setIsHovering(true); playSound('cardHover'); }}
      onMouseLeave={handleMouseLeave}
      className="group relative cursor-pointer rounded-3xl overflow-hidden border border-border/30"
      style={{
        background: 'hsl(var(--card) / 0.5)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        transform: `perspective(700px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.12s cubic-bezier(0.33,1,0.68,1), box-shadow 0.3s ease',
        transformStyle: 'preserve-3d',
        boxShadow: isHovering 
          ? 'var(--shadow-elevated), 0 0 30px -8px hsl(var(--primary) / 0.15)' 
          : 'var(--shadow-card)',
      }}
    >
      {/* Spotlight following cursor */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl z-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(circle at ${mousePos.x}% ${mousePos.y}%, hsl(var(--primary) / 0.1) 0%, transparent 55%)`,
          opacity: isHovering ? 1 : 0,
        }}
      />

      {/* Shimmer sweep */}
      <div
        className="absolute inset-0 pointer-events-none rounded-3xl z-0"
        style={{
          background: 'linear-gradient(105deg, transparent 35%, hsl(var(--primary-foreground) / 0.06) 50%, transparent 65%)',
          opacity: isHovering ? 1 : 0,
          animation: isHovering ? 'cardShimmer 1.2s ease-in-out' : 'none',
        }}
      />

      {/* Chapter number tab */}
      <div className="absolute top-0 end-0 z-10">
        <div className={`bg-gradient-to-br ${gradient} text-white font-display font-bold text-xs px-3 py-1.5 rounded-bl-xl rounded-tr-2xl shadow-md`}>
          {language === 'he' ? 'משחק' : language === 'ar' ? 'لعبة' : 'Game'} {index + 1}
        </div>
      </div>

      {/* Best score badge */}
      {bestScore != null && bestScore > 0 && (
        <div className="absolute top-0 start-0 z-10">
          <div className="badge-gold flex items-center gap-1 rounded-br-xl rounded-tl-2xl shadow-md">
            <Star className="w-3 h-3" />{bestScore}
          </div>
        </div>
      )}

      <div className="p-4 md:p-5 relative z-10" style={{ transform: 'translateZ(24px)' }}>
        {/* Icon & title row */}
        <div className="flex items-center gap-3 mb-3">
          <motion.div
            className={`w-13 h-13 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center text-2xl shadow-lg relative overflow-hidden`}
            whileHover={{ rotate: [0, -8, 8, -4, 0], scale: 1.12 }}
            transition={{ duration: 0.5, type: 'spring', stiffness: 300, damping: 10 }}
            style={{ boxShadow: '0 4px 15px -3px hsl(var(--foreground) / 0.2)' }}
          >
            {emoji}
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
            onClick={(e) => { e.stopPropagation(); try { speak(storySnippet, language); } catch {} }}
            className="w-8 h-8 rounded-full flex items-center justify-center transition-all duration-200 hover:scale-110 active:scale-90"
            style={{ background: 'hsl(var(--primary) / 0.12)' }}
            aria-label="Read story aloud"
          >
            <Volume2 className="w-3.5 h-3.5 text-primary" />
          </button>

          <div className="flex items-center gap-1 text-primary font-display text-xs font-semibold">
            <Leaf className="w-3.5 h-3.5" />
            <span>{language === 'he' ? 'שחק' : language === 'ar' ? 'العب' : 'Play'}</span>
            <ChevronRight 
              className="w-3 h-3 transition-all duration-300 opacity-0 -translate-x-1 group-hover:opacity-100 group-hover:translate-x-0" 
            />
          </div>
        </div>
      </div>

      {/* Bottom gradient accent */}
      <div 
        className={`absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r ${gradient}`}
        style={{
          transform: isHovering ? 'scaleX(1)' : 'scaleX(0)',
          transition: 'transform 0.4s cubic-bezier(0.33,1,0.68,1)',
          transformOrigin: 'left',
        }}
      />

      <style>{`
        @keyframes cardShimmer {
          0%   { transform: translateX(-120%); }
          100% { transform: translateX(120%); }
        }
      `}</style>
    </motion.div>
  );
};

export default OrchardChapterCard;
