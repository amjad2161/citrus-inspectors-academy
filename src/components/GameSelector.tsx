import React, { useState, useCallback } from 'react';
import ZoneEntryEffects from '@/components/ZoneEntryEffects';
import { playSound, initAudio } from '@/utils/sounds';
import { useLanguage } from '@/contexts/LanguageContext';
import { GameType } from '@/contexts/GameContext';
import { Eye, Link, Type, ArrowUpDown, Brain, Skull, Droplets, HelpCircle, Play, ChevronRight, Heart, Leaf, Sun, Globe, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ProduceCategory, categoryInfo, getProduceByCategory, ProduceItem } from '@/data/produceData';
import orchardWorld from '@/assets/orchard-world.jpg';
import farmerGuide from '@/assets/farmer-guide.png';
import zoneCitrus from '@/assets/zone-citrus.png';
import zoneVegetables from '@/assets/zone-vegetables.png';
import zoneTropical from '@/assets/zone-tropical.png';
import zoneGreens from '@/assets/zone-greens.png';

const zoneImages: Record<ProduceCategory, string> = {
  citrus: zoneCitrus,
  tropical: zoneTropical,
  vegetables: zoneVegetables,
  greens: zoneGreens,
};

interface GameOption {
  id: GameType;
  nameKey: string;
  descKey: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  emoji: string;
}

const gameOptions: GameOption[] = [
  { id: 'visualId', nameKey: 'visualId', descKey: 'visualIdDesc', icon: <Eye className="w-6 h-6" />, color: '#FF8C00', gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)', emoji: '🔍' },
  { id: 'matching', nameKey: 'matching', descKey: 'matchingDesc', icon: <Link className="w-6 h-6" />, color: '#FFE135', gradient: 'linear-gradient(135deg, #FFE135 0%, #FFF44F 100%)', emoji: '🔗' },
  { id: 'letterBox', nameKey: 'letterBox', descKey: 'letterBoxDesc', icon: <Type className="w-6 h-6" />, color: '#32CD32', gradient: 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)', emoji: '🔤' },
  { id: 'sorting', nameKey: 'sorting', descKey: 'sortingDesc', icon: <ArrowUpDown className="w-6 h-6" />, color: '#FF7F50', gradient: 'linear-gradient(135deg, #FF7F50 0%, #FFA07A 100%)', emoji: '📦' },
  { id: 'memory', nameKey: 'memory', descKey: 'memoryDesc', icon: <Brain className="w-6 h-6" />, color: '#9ACD32', gradient: 'linear-gradient(135deg, #9ACD32 0%, #ADFF2F 100%)', emoji: '🧠' },
  { id: 'bossMode', nameKey: 'bossMode', descKey: 'bossModeDesc', icon: <Skull className="w-6 h-6" />, color: '#FF6B6B', gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)', emoji: '👾' },
  { id: 'juiceSqueeze', nameKey: 'juiceSqueeze', descKey: 'juiceSqueezeDesc', icon: <Droplets className="w-6 h-6" />, color: '#FF9F43', gradient: 'linear-gradient(135deg, #FF9F43 0%, #FECA57 100%)', emoji: '🧃' },
  { id: 'trivia', nameKey: 'trivia', descKey: 'triviaDesc', icon: <HelpCircle className="w-6 h-6" />, color: '#9B59B6', gradient: 'linear-gradient(135deg, #9B59B6 0%, #8E44AD 100%)', emoji: '🧠' },
];

interface GameSelectorProps {
  onSelectGame: (game: GameType) => void;
}

function ProduceInfoCard({ item, language }: { item: ProduceItem; language: string }) {
  const lang = language as 'he' | 'ar' | 'en';
  const { t } = useLanguage();
  return (
    <motion.div
      className="rounded-xl p-3 backdrop-blur-sm border border-white/10"
      style={{ background: 'rgba(255,255,255,0.08)' }}
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      layout
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl">{item.emoji}</span>
        <span className="font-bold text-white text-sm">{t(item.nameKey)}</span>
        <div className="flex gap-1 ml-auto">
          {item.vitamins.map(v => (
            <span key={v} className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-white/15 text-white/90">{v}</span>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-2 gap-1.5 text-[11px] text-white/75 mb-2">
        <div className="flex items-center gap-1"><Sun className="w-3 h-3" />{item.season[lang]}</div>
        <div className="flex items-center gap-1"><Globe className="w-3 h-3" />{item.origin[lang]}</div>
      </div>
      <p className="text-[11px] text-yellow-200/90 italic">💡 {item.funFact[lang]}</p>
      <p className="text-[11px] text-green-200/90 mt-1 flex items-start gap-1">
        <Heart className="w-3 h-3 mt-0.5 flex-shrink-0" />{item.healthBenefit[lang]}
      </p>
    </motion.div>
  );
}

// 3D tilt card component
function GameCard({ game, index, onSelect, language }: { game: GameOption; index: number; onSelect: (id: GameType) => void; language: string }) {
  const { t } = useLanguage();
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [isHovered, setIsHovered] = useState(false);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 20;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -20;
    setTilt({ x, y });
  }, []);

  const handleMouseLeave = useCallback(() => {
    setTilt({ x: 0, y: 0 });
    setIsHovered(false);
  }, []);

  return (
    <motion.button
      onClick={() => { playSound('cardSelect'); onSelect(game.id); }}
      className="group relative p-4 rounded-2xl text-start overflow-hidden"
      style={{
        perspective: '800px',
        transformStyle: 'preserve-3d',
      }}
      initial={{ opacity: 0, y: 40, rotateX: 15 }}
      animate={{ opacity: 1, y: 0, rotateX: 0 }}
      transition={{ delay: 0.5 + index * 0.08, type: 'spring', stiffness: 80, damping: 14 }}
      onMouseMove={handleMouseMove}
      onMouseEnter={() => { setIsHovered(true); playSound('cardHover'); }}
      onMouseLeave={handleMouseLeave}
      whileTap={{ scale: 0.95 }}
    >
      {/* Animated background layers */}
      <motion.div
        className="absolute inset-0 rounded-2xl"
        style={{
          background: `linear-gradient(135deg, ${game.color}15 0%, rgba(255,255,255,0.05) 50%, ${game.color}10 100%)`,
          backdropFilter: 'blur(12px)',
          border: `1.5px solid ${game.color}25`,
        }}
        animate={{
          rotateX: tilt.y * 0.5,
          rotateY: tilt.x * 0.5,
          borderColor: isHovered ? `${game.color}60` : `${game.color}25`,
          boxShadow: isHovered
            ? `0 15px 40px -10px ${game.color}40, inset 0 1px 0 rgba(255,255,255,0.15)`
            : `0 4px 15px -5px ${game.color}20`,
        }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
      />

      {/* Glowing orb on hover */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 120,
          height: 120,
          background: `radial-gradient(circle, ${game.color}30 0%, transparent 70%)`,
          filter: 'blur(20px)',
          left: `calc(50% + ${tilt.x * 2}px)`,
          top: `calc(50% + ${tilt.y * -2}px)`,
          transform: 'translate(-50%, -50%)',
        }}
        animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.5 }}
        transition={{ duration: 0.3 }}
      />

      {/* Content */}
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <motion.div
            className="w-10 h-10 rounded-xl flex items-center justify-center text-white"
            style={{ background: game.gradient, boxShadow: `0 4px 12px ${game.color}40` }}
            animate={{
              rotate: isHovered ? [0, -8, 8, 0] : 0,
              scale: isHovered ? 1.1 : 1,
            }}
            transition={{ duration: 0.5 }}
          >
            {game.icon}
          </motion.div>
          <motion.span
            className="text-2xl"
            animate={{
              y: isHovered ? [0, -8, 0] : 0,
              rotate: isHovered ? [0, 15, -10, 0] : 0,
            }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
          >
            {game.emoji}
          </motion.span>
        </div>
        <h4 className="font-bold text-white text-sm mb-1">{t(game.nameKey)}</h4>
        <p className="text-white/50 text-xs leading-tight mb-2">{t(game.descKey)}</p>
        <motion.div
          className="flex items-center gap-1.5 text-xs font-semibold"
          style={{ color: game.color }}
          animate={{ x: isHovered ? 4 : 0 }}
          transition={{ type: 'spring', stiffness: 300 }}
        >
          <Play className="w-3.5 h-3.5" fill={game.color} />
          {language === 'he' ? 'שחקו' : language === 'ar' ? 'العب' : 'Play'}
          <motion.span
            animate={{ x: isHovered ? 3 : 0, opacity: isHovered ? 1 : 0 }}
            transition={{ type: 'spring', stiffness: 300 }}
          >
            →
          </motion.span>
        </motion.div>
      </div>
    </motion.button>
  );
}

// Explosion directions for each card position in a 2x2/4-col grid
const explodeDirections = [
  { x: -120, y: -80, rotate: -25, scale: 0.3 },
  { x: 120, y: -80, rotate: 25, scale: 0.3 },
  { x: -120, y: 80, rotate: 15, scale: 0.3 },
  { x: 120, y: 80, rotate: -15, scale: 0.3 },
];

export function GameSelector({ onSelectGame }: GameSelectorProps) {
  const { t, language } = useLanguage();
  const [selectedZone, setSelectedZone] = useState<ProduceCategory | null>(null);
  const [hoveredProduce, setHoveredProduce] = useState<ProduceItem | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [pendingZone, setPendingZone] = useState<ProduceCategory | null>(null);

  const zones: ProduceCategory[] = ['citrus', 'tropical', 'vegetables', 'greens'];

  const handleZoneSelect = (zone: ProduceCategory) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setPendingZone(zone);
    playSound('transition');
    // Wait for exit animations to finish before showing detail
    setTimeout(() => {
      setSelectedZone(zone);
      setPendingZone(null);
      setIsTransitioning(false);
    }, 500);
  };

  const handleBack = () => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setHoveredProduce(null);
    playSound('transition');
    setTimeout(() => {
      setSelectedZone(null);
      setIsTransitioning(false);
    }, 400);
  };

  return (
    <div className="relative min-h-screen overflow-hidden">
      {/* Full-screen orchard background */}
      <div className="fixed inset-0 -z-10">
        <img src={orchardWorld} alt="" className="w-full h-full object-cover" />
        <div className="absolute inset-0" style={{
          background: selectedZone
            ? `linear-gradient(180deg, rgba(0,0,0,0.5) 0%, ${categoryInfo[selectedZone].color}30 50%, rgba(0,0,0,0.7) 100%)`
            : 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.5) 50%, rgba(0,0,0,0.7) 100%)',
          transition: 'all 0.6s ease',
        }} />
        {/* Zone entry particle effects */}
        <ZoneEntryEffects zone={(selectedZone || 'citrus') as 'citrus' | 'tropical' | 'vegetables' | 'greens'} active={isTransitioning && pendingZone !== null} />
      </div>

      <div className="relative z-10 w-full max-w-6xl mx-auto p-4 md:p-6 pt-20 md:pt-24">
        
        {/* Farmer guide in corner */}
        <motion.div 
          className="fixed bottom-4 left-4 z-50"
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ delay: 0.5, type: 'spring' }}
        >
          <motion.img
            src={farmerGuide}
            alt="Farmer"
            className="w-20 h-20 md:w-24 md:h-24 object-contain cursor-pointer"
            style={{ filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.4))' }}
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 3, repeat: Infinity }}
            whileHover={{ scale: 1.15 }}
          />
        </motion.div>

        {/* Zone selection - Orchard map style */}
        <AnimatePresence mode="wait">
          {!selectedZone ? (
            <motion.div key="zones" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              {/* Header */}
              <motion.div 
                className="text-center mb-8"
                initial={{ y: -30, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
              >
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-2" style={{ textShadow: '0 3px 12px rgba(0,0,0,0.5)' }}>
                  {t('selectGame')}
                </h2>
                <p className="text-white/80 text-base" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                  {t('orchardSubtitle')}
                </p>
              </motion.div>

              {/* Zone cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {zones.map((zone, i) => {
                  const info = categoryInfo[zone];
                  const items = getProduceByCategory(zone);
                  const dir = explodeDirections[i];
                  const isExploding = pendingZone !== null;
                  const isSelected = pendingZone === zone;
                  return (
                    <motion.button
                      key={zone}
                      onClick={() => handleZoneSelect(zone)}
                      className="group relative rounded-2xl overflow-hidden text-start"
                      style={{ 
                        boxShadow: `0 8px 30px -10px ${info.color}60`,
                        border: `1.5px solid ${info.color}30`,
                      }}
                      initial={{ opacity: 0, y: 30 }}
                      animate={isExploding 
                        ? isSelected 
                          ? { opacity: 0, scale: 1.15, filter: 'blur(8px)', transition: { duration: 0.4 } }
                          : { opacity: 0, x: dir.x, y: dir.y, rotate: dir.rotate, scale: dir.scale, transition: { duration: 0.45, delay: i * 0.04 } }
                        : { opacity: 1, y: 0, x: 0, rotate: 0, scale: 1, filter: 'blur(0px)' }
                      }
                      transition={{ delay: i * 0.1, type: 'spring', stiffness: 100 }}
                      whileHover={!isExploding ? { y: -6, scale: 1.02 } : {}}
                      whileTap={!isExploding ? { scale: 0.97 } : {}}
                    >
                      {/* Zone image */}
                      <div className="relative h-28 md:h-36 overflow-hidden">
                        <img 
                          src={zoneImages[zone]} 
                          alt={t(info.nameKey)} 
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0" style={{
                          background: `linear-gradient(180deg, transparent 20%, ${info.color}CC 100%)`,
                        }} />
                        <div className="absolute bottom-2 left-3 right-3">
                          <h3 className="text-white font-bold text-sm md:text-base" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.5)' }}>
                            {info.emoji} {t(info.nameKey)}
                          </h3>
                        </div>
                      </div>

                      {/* Items preview */}
                      <div className="p-3 backdrop-blur-md" style={{ background: 'rgba(0,0,0,0.4)' }}>
                        <div className="flex gap-1 flex-wrap">
                          {items.map(item => (
                            <span key={item.id} className="text-lg" title={t(item.nameKey)}>{item.emoji}</span>
                          ))}
                        </div>
                        <div className="flex items-center gap-1 mt-2 text-xs text-white/60 font-medium">
                          <span>{items.length} {language === 'he' ? 'פריטים' : language === 'ar' ? 'عناصر' : 'items'}</span>
                          <ChevronRight className="w-3 h-3 ml-auto group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </motion.button>
                  );
                })}
              </div>

              {/* Games grid */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={pendingZone ? { opacity: 0, y: 40, transition: { duration: 0.3 } } : { opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                <h3 className="text-xl font-bold text-white mb-4 text-center" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.5)' }}>
                  {t('selectGame')}
                </h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {gameOptions.map((game, index) => (
                    <GameCard key={game.id} game={game} index={index} onSelect={onSelectGame} language={language} />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          ) : (
            /* Zone detail view */
            <motion.div 
              key="zone-detail" 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0, scale: 0.9, filter: 'blur(6px)', transition: { duration: 0.35 } }}
            >
              {/* Back button */}
              <motion.button
                onClick={handleBack}
                className="mb-4 px-4 py-2 rounded-xl backdrop-blur-md border border-white/15 text-white font-medium text-sm flex items-center gap-2"
                style={{ background: 'rgba(255,255,255,0.1)' }}
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
                whileHover={{ background: 'rgba(255,255,255,0.2)' }}
              >
                ← {t('back')}
              </motion.button>

              <div className="flex flex-col lg:flex-row gap-6">
                {/* Zone header + items */}
                <div className="flex-1">
                  <motion.div 
                    className="flex items-center gap-3 mb-5" 
                    initial={{ x: -40, opacity: 0, scale: 0.9 }} 
                    animate={{ x: 0, opacity: 1, scale: 1 }}
                    transition={{ type: 'spring', stiffness: 120, damping: 14 }}
                  >
                    <motion.img 
                      src={zoneImages[selectedZone]} 
                      alt="" 
                      className="w-16 h-16 rounded-xl object-cover" 
                      style={{ boxShadow: `0 4px 15px ${categoryInfo[selectedZone].color}40` }}
                      initial={{ rotate: -15, scale: 0.5 }}
                      animate={{ rotate: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 200, delay: 0.1 }}
                    />
                    <div>
                      <h2 className="text-2xl font-bold text-white" style={{ textShadow: '0 2px 8px rgba(0,0,0,0.4)' }}>
                        {categoryInfo[selectedZone].emoji} {t(categoryInfo[selectedZone].nameKey)}
                      </h2>
                      <p className="text-white/60 text-sm">{t('exploreZone')}</p>
                    </div>
                  </motion.div>

                  {/* Produce grid */}
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 mb-6">
                    {getProduceByCategory(selectedZone).map((item, i) => (
                      <motion.button
                        key={item.id}
                        onClick={() => setHoveredProduce(hoveredProduce?.id === item.id ? null : item)}
                        className={`p-3 rounded-xl text-center backdrop-blur-md border transition-all ${
                          hoveredProduce?.id === item.id ? 'border-white/40' : 'border-white/10'
                        }`}
                        style={{ 
                          background: hoveredProduce?.id === item.id ? `${item.color}30` : 'rgba(255,255,255,0.08)',
                        }}
                        initial={{ opacity: 0, scale: 0.3, y: 20, rotate: -10 + Math.random() * 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0, rotate: 0 }}
                        transition={{ delay: 0.15 + i * 0.04, type: 'spring', stiffness: 150, damping: 12 }}
                        whileHover={{ scale: 1.05, background: `${item.color}25` }}
                      >
                        <span className="text-3xl block mb-1">{item.emoji}</span>
                        <span className="text-white text-xs font-medium">{t(item.nameKey)}</span>
                      </motion.button>
                    ))}
                  </div>

                  {/* Games for this zone */}
                  <h3 className="text-lg font-bold text-white mb-3" style={{ textShadow: '0 2px 6px rgba(0,0,0,0.4)' }}>
                    <Sparkles className="w-4 h-4 inline mr-1" />
                    {t('selectGame')}
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {gameOptions.map((game, i) => (
                      <GameCard key={game.id} game={game} index={i} onSelect={onSelectGame} language={language} />
                    ))}
                  </div>
                </div>

                {/* Info panel */}
                <div className="lg:w-80">
                  <AnimatePresence mode="wait">
                    {hoveredProduce ? (
                      <ProduceInfoCard key={hoveredProduce.id} item={hoveredProduce} language={language} />
                    ) : (
                      <motion.div
                        key="hint"
                        className="rounded-xl p-4 backdrop-blur-sm border border-white/10 text-center"
                        style={{ background: 'rgba(255,255,255,0.05)' }}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                      >
                        <Leaf className="w-8 h-8 mx-auto mb-2 text-green-300/60" />
                        <p className="text-white/50 text-sm">
                          {language === 'he' ? 'לחצו על פרי או ירק ללמוד עליו' :
                           language === 'ar' ? 'اضغط على فاكهة أو خضار لتتعلم عنها' :
                           'Click on a fruit or vegetable to learn about it'}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
