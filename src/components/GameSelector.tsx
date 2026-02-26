import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { GameType } from '@/contexts/GameContext';
import { Eye, Link, Type, ArrowUpDown, Brain, Skull, Droplets, HelpCircle, Play } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import charOrange from '@/assets/char-orange.png';
import charLemon from '@/assets/char-lemon.png';
import charWatermelon from '@/assets/char-watermelon.png';
import charGrape from '@/assets/char-grape.png';

interface GameOption {
  id: GameType;
  nameKey: string;
  descKey: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  emoji: string;
  character?: string;
  available: boolean;
}

const gameOptions: GameOption[] = [
  { id: 'visualId', nameKey: 'visualId', descKey: 'visualIdDesc', icon: <Eye className="w-7 h-7" />, color: '#FF8C00', gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)', emoji: '🔍', available: true },
  { id: 'matching', nameKey: 'matching', descKey: 'matchingDesc', icon: <Link className="w-7 h-7" />, color: '#FFE135', gradient: 'linear-gradient(135deg, #FFE135 0%, #FFF44F 100%)', emoji: '🔗', available: true },
  { id: 'letterBox', nameKey: 'letterBox', descKey: 'letterBoxDesc', icon: <Type className="w-7 h-7" />, color: '#32CD32', gradient: 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)', emoji: '🔤', available: true },
  { id: 'sorting', nameKey: 'sorting', descKey: 'sortingDesc', icon: <ArrowUpDown className="w-7 h-7" />, color: '#FF7F50', gradient: 'linear-gradient(135deg, #FF7F50 0%, #FFA07A 100%)', emoji: '📦', available: true },
  { id: 'memory', nameKey: 'memory', descKey: 'memoryDesc', icon: <Brain className="w-7 h-7" />, color: '#9ACD32', gradient: 'linear-gradient(135deg, #9ACD32 0%, #ADFF2F 100%)', emoji: '🧠', available: true },
  { id: 'bossMode', nameKey: 'bossMode', descKey: 'bossModeDesc', icon: <Skull className="w-7 h-7" />, color: '#FF6B6B', gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)', emoji: '👾', available: true },
  { id: 'juiceSqueeze', nameKey: 'juiceSqueeze', descKey: 'juiceSqueezeDesc', icon: <Droplets className="w-7 h-7" />, color: '#FF9F43', gradient: 'linear-gradient(135deg, #FF9F43 0%, #FECA57 100%)', emoji: '🧃', available: true },
  { id: 'trivia', nameKey: 'trivia', descKey: 'triviaDesc', icon: <HelpCircle className="w-7 h-7" />, color: '#9B59B6', gradient: 'linear-gradient(135deg, #9B59B6 0%, #8E44AD 100%)', emoji: '🧠', available: true },
];

const characterMap: Record<number, string> = {
  0: charOrange,
  1: charLemon,
  2: charWatermelon,
  3: charGrape,
};

interface GameSelectorProps {
  onSelectGame: (game: GameType) => void;
}

export function GameSelector({ onSelectGame }: GameSelectorProps) {
  const { t, language } = useLanguage();

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.06, delayChildren: 0.1 },
    },
  };

  return (
    <motion.div 
      className="w-full max-w-6xl mx-auto p-4 md:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header */}
      <motion.div 
        className="text-center mb-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 80 }}
      >
        <h2 className="text-4xl md:text-5xl font-bold text-foreground mb-2">
          {t('selectGame')}
        </h2>
        <p className="text-muted-foreground text-lg">
          {language === 'he' ? 'בחרו משחק והתחילו ללמוד!' : 
           language === 'ar' ? 'اختر لعبة وابدأ التعلم!' : 
           'Choose a game and start learning!'}
        </p>
      </motion.div>

      {/* Game cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {gameOptions.map((game, index) => (
          <motion.button
            key={game.id}
            onClick={() => game.available && onSelectGame(game.id)}
            disabled={!game.available}
            className="group relative text-start rounded-3xl overflow-hidden transition-all duration-300"
            style={{
              background: 'rgba(255,255,255,0.85)',
              backdropFilter: 'blur(12px)',
              boxShadow: `0 8px 30px -10px ${game.color}40, 0 2px 10px rgba(0,0,0,0.06)`,
              border: `1.5px solid ${game.color}20`,
            }}
            variants={{
              hidden: { opacity: 0, y: 30, scale: 0.95 },
              visible: { opacity: 1, y: 0, scale: 1 },
            }}
            whileHover={{ 
              y: -6, 
              scale: 1.02,
              boxShadow: `0 16px 40px -10px ${game.color}60, 0 4px 15px rgba(0,0,0,0.08)`,
            }}
            whileTap={{ scale: 0.97 }}
          >
            {/* Top gradient bar */}
            <div 
              className="h-1.5 w-full transition-all duration-300 group-hover:h-2"
              style={{ background: game.gradient }}
            />

            <div className="p-5 relative">
              {/* Character peek */}
              {characterMap[index % 4] && (
                <motion.img
                  src={characterMap[index % 4]}
                  alt=""
                  className="absolute -top-3 -right-2 w-16 h-16 object-contain opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                  style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.15))' }}
                  initial={false}
                  animate={{}}
                />
              )}

              {/* Icon */}
              <motion.div 
                className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg mb-4"
                style={{ background: game.gradient, color: 'white' }}
                whileHover={{ rotate: 8, scale: 1.1 }}
              >
                {game.icon}
              </motion.div>

              {/* Title */}
              <h3 className="text-lg font-bold mb-1.5 text-foreground">
                {t(game.nameKey)}
              </h3>

              {/* Description */}
              <p className="text-muted-foreground text-sm leading-relaxed mb-4">
                {t(game.descKey)}
              </p>

              {/* Play button indicator */}
              <div 
                className="flex items-center gap-2 text-sm font-semibold opacity-60 group-hover:opacity-100 transition-opacity"
                style={{ color: game.color }}
              >
                <Play className="w-4 h-4" fill={game.color} />
                {language === 'he' ? 'שחקו עכשיו' : language === 'ar' ? 'العب الآن' : 'Play now'}
              </div>
            </div>
          </motion.button>
        ))}
      </div>

      {/* Character mascots at the bottom */}
      <motion.div 
        className="flex justify-center items-end gap-4 mt-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
      >
        {[charOrange, charLemon, charWatermelon, charGrape].map((char, i) => (
          <motion.img
            key={i}
            src={char}
            alt=""
            className="w-12 h-12 md:w-16 md:h-16 object-contain"
            style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.15))' }}
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 2 + i * 0.3, repeat: Infinity, ease: 'easeInOut', delay: i * 0.3 }}
          />
        ))}
      </motion.div>
    </motion.div>
  );
}
