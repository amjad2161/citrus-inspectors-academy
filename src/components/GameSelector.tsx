import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame, GameType } from '@/contexts/GameContext';
import { Eye, Link, Type, ArrowUpDown, Brain, Skull, Sparkles, Star, Droplets, HelpCircle } from 'lucide-react';
import { motion, Variants } from 'framer-motion';
import { AnimatedCard, AnimatedEmoji } from './AnimatedCard';

interface GameOption {
  id: GameType;
  nameKey: string;
  descKey: string;
  icon: React.ReactNode;
  color: string;
  gradient: string;
  emoji: string;
  available: boolean;
}

const gameOptions: GameOption[] = [
  {
    id: 'visualId',
    nameKey: 'visualId',
    descKey: 'visualIdDesc',
    icon: <Eye className="w-8 h-8" />,
    color: '#FF8C00',
    gradient: 'linear-gradient(135deg, #FF8C00 0%, #FFB347 100%)',
    emoji: '🔍',
    available: true,
  },
  {
    id: 'matching',
    nameKey: 'matching',
    descKey: 'matchingDesc',
    icon: <Link className="w-8 h-8" />,
    color: '#FFE135',
    gradient: 'linear-gradient(135deg, #FFE135 0%, #FFF44F 100%)',
    emoji: '🔗',
    available: true,
  },
  {
    id: 'letterBox',
    nameKey: 'letterBox',
    descKey: 'letterBoxDesc',
    icon: <Type className="w-8 h-8" />,
    color: '#32CD32',
    gradient: 'linear-gradient(135deg, #32CD32 0%, #7CFC00 100%)',
    emoji: '🔤',
    available: true,
  },
  {
    id: 'sorting',
    nameKey: 'sorting',
    descKey: 'sortingDesc',
    icon: <ArrowUpDown className="w-8 h-8" />,
    color: '#FF7F50',
    gradient: 'linear-gradient(135deg, #FF7F50 0%, #FFA07A 100%)',
    emoji: '📦',
    available: true,
  },
  {
    id: 'memory',
    nameKey: 'memory',
    descKey: 'memoryDesc',
    icon: <Brain className="w-8 h-8" />,
    color: '#9ACD32',
    gradient: 'linear-gradient(135deg, #9ACD32 0%, #ADFF2F 100%)',
    emoji: '🧠',
    available: true,
  },
  {
    id: 'bossMode',
    nameKey: 'bossMode',
    descKey: 'bossModeDesc',
    icon: <Skull className="w-8 h-8" />,
    color: '#FF6B6B',
    gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)',
    emoji: '👾',
    available: true,
  },
  {
    id: 'juiceSqueeze',
    nameKey: 'juiceSqueeze',
    descKey: 'juiceSqueezeDesc',
    icon: <Droplets className="w-8 h-8" />,
    color: '#FF9F43',
    gradient: 'linear-gradient(135deg, #FF9F43 0%, #FECA57 100%)',
    emoji: '🧃',
    available: true,
  },
  {
    id: 'trivia',
    nameKey: 'trivia',
    descKey: 'triviaDesc',
    icon: <HelpCircle className="w-8 h-8" />,
    color: '#9B59B6',
    gradient: 'linear-gradient(135deg, #9B59B6 0%, #8E44AD 100%)',
    emoji: '🧠',
    available: true,
  },
];

interface GameSelectorProps {
  onSelectGame: (game: GameType) => void;
}

export function GameSelector({ onSelectGame }: GameSelectorProps) {
  const { t, language } = useLanguage();

  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08,
        delayChildren: 0.1,
      },
    },
  };

  const headerVariants: Variants = {
    hidden: { opacity: 0, y: -30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring" as const,
        stiffness: 100,
        damping: 15,
      },
    },
  };

  return (
    <motion.div 
      className="w-full max-w-6xl mx-auto p-4 md:p-8"
      variants={containerVariants}
      initial="hidden"
      animate="visible"
    >
      {/* Header with citrus decoration */}
      <motion.div className="text-center mb-10" variants={headerVariants}>
        <div className="inline-flex items-center gap-4 mb-4">
          <motion.div 
            className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center shadow-lg"
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          >
            <AnimatedEmoji emoji="🍊" size="sm" animate={false} />
          </motion.div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground">
            {t('selectGame')}
          </h2>
          <motion.div 
            className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-lime-400 flex items-center justify-center shadow-lg"
            animate={{ rotate: [0, -10, 10, 0] }}
            transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          >
            <AnimatedEmoji emoji="🍋" size="sm" animate={false} />
          </motion.div>
        </div>
        <motion.p 
          className="text-muted-foreground text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {language === 'he' ? 'בחרו משחק והתחילו ללמוד!' : 
           language === 'ar' ? 'اختر لعبة وابدأ التعلم!' : 
           'Choose a game and start learning!'}
        </motion.p>
      </motion.div>

      {/* Game cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gameOptions.map((game, index) => (
          <AnimatedCard
            key={game.id}
            delay={index * 0.08}
            onClick={() => game.available && onSelectGame(game.id)}
            disabled={!game.available}
            glowColor={game.color}
            className={!game.available ? 'opacity-60 cursor-not-allowed' : ''}
          >
            <div
              className="relative overflow-hidden rounded-3xl p-6 text-start h-full"
              style={{
                background: 'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.8) 100%)',
                backdropFilter: 'blur(10px)',
                boxShadow: game.available 
                  ? `0 10px 40px -15px ${game.color}50, 0 4px 20px -8px rgba(0,0,0,0.08)` 
                  : '0 4px 20px -8px rgba(0,0,0,0.08)',
                border: `2px solid ${game.color}25`,
              }}
            >
              {/* Top decorative bar */}
              <motion.div 
                className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl"
                style={{ background: game.gradient }}
                whileHover={{ height: 4 }}
              />

              {/* Icon with background */}
              <div className="flex items-start justify-between mb-4">
                <motion.div 
                  className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg"
                  style={{ 
                    background: game.gradient,
                    color: 'white',
                  }}
                  whileHover={{ 
                    scale: 1.1, 
                    rotate: 5,
                    boxShadow: `0 8px 25px -5px ${game.color}60`,
                  }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  {game.icon}
                </motion.div>
                <motion.span 
                  className="text-4xl"
                  whileHover={{ scale: 1.3, rotate: 15 }}
                  transition={{ type: "spring", stiffness: 400 }}
                >
                  {game.emoji}
                </motion.span>
              </div>

              {/* Title */}
              <h3 className="text-xl font-bold mb-2 text-foreground">
                {t(game.nameKey)}
              </h3>

              {/* Description */}
              <p className="text-muted-foreground text-sm leading-relaxed">
                {t(game.descKey)}
              </p>

              {/* Play indicator */}
              {game.available && (
                <motion.div 
                  className="absolute bottom-4 right-4 w-10 h-10 rounded-full flex items-center justify-center opacity-0"
                  style={{ background: game.gradient }}
                  whileHover={{ opacity: 1, scale: 1 }}
                  initial={{ scale: 0.5, opacity: 0 }}
                >
                  <Sparkles className="w-5 h-5 text-white" />
                </motion.div>
              )}

              {/* Coming Soon Badge */}
              {!game.available && (
                <div className="absolute top-4 right-4 px-3 py-1.5 bg-muted/80 backdrop-blur-sm rounded-full text-xs font-bold text-muted-foreground flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {language === 'he' ? 'בקרוב' : 
                   language === 'ar' ? 'قريباً' : 'Coming Soon'}
                </div>
              )}
            </div>
          </AnimatedCard>
        ))}
      </div>

      {/* Bottom decoration */}
      <motion.div 
        className="flex justify-center items-center gap-4 mt-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        transition={{ delay: 0.8 }}
      >
        <div className="h-px flex-1 max-w-[100px] bg-gradient-to-r from-transparent to-primary/30" />
        {['🍊', '🍋', '🍈', '🍊'].map((emoji, i) => (
          <motion.span 
            key={i}
            className="text-2xl"
            animate={{ y: [0, -5, 0] }}
            transition={{ duration: 2, repeat: Infinity, delay: i * 0.2 }}
          >
            {emoji}
          </motion.span>
        ))}
        <div className="h-px flex-1 max-w-[100px] bg-gradient-to-l from-transparent to-primary/30" />
      </motion.div>
    </motion.div>
  );
}
