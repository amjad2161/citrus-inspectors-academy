import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame, GameType } from '@/contexts/GameContext';
import { Eye, Link, Type, ArrowUpDown, Brain, Skull, Sparkles, Star, Droplets } from 'lucide-react';
import citrusCharacters from '@/assets/citrus-characters.png';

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
    gradient: 'linear-gradient(135deg, #9ACD32 0%, ADFF2F 100%)',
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
];

interface GameSelectorProps {
  onSelectGame: (game: GameType) => void;
}

export function GameSelector({ onSelectGame }: GameSelectorProps) {
  const { t, language } = useLanguage();

  return (
    <div className="w-full max-w-6xl mx-auto p-4 md:p-8 animate-slide-up">
      {/* Header with citrus decoration */}
      <div className="text-center mb-10">
        <div className="inline-flex items-center gap-4 mb-4">
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-orange-400 to-yellow-400 flex items-center justify-center shadow-lg">
            <span className="text-3xl">🍊</span>
          </div>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground">
            {t('selectGame')}
          </h2>
          <div className="w-16 h-16 rounded-full bg-gradient-to-br from-yellow-400 to-lime-400 flex items-center justify-center shadow-lg">
            <span className="text-3xl">🍋</span>
          </div>
        </div>
        <p className="text-muted-foreground text-lg">
          {language === 'he' ? 'בחרו משחק והתחילו ללמוד!' : 
           language === 'ar' ? 'اختر لعبة وابدأ التعلم!' : 
           'Choose a game and start learning!'}
        </p>
      </div>

      {/* Game cards grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gameOptions.map((game, index) => (
          <button
            key={game.id}
            onClick={() => game.available && onSelectGame(game.id)}
            disabled={!game.available}
            className={`
              group relative overflow-hidden rounded-3xl p-6 text-start transition-all duration-300
              ${!game.available 
                ? 'opacity-60 cursor-not-allowed' 
                : 'hover:scale-[1.02] hover:-translate-y-1 cursor-pointer'
              }
            `}
            style={{
              background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.7) 100%)',
              backdropFilter: 'blur(10px)',
              boxShadow: game.available 
                ? `0 10px 40px -15px ${game.color}60, 0 4px 20px -8px rgba(0,0,0,0.1)` 
                : '0 4px 20px -8px rgba(0,0,0,0.1)',
              border: `2px solid ${game.color}30`,
              animationDelay: `${index * 0.1}s`,
            }}
          >
            {/* Gradient overlay on hover */}
            <div 
              className="absolute inset-0 opacity-0 group-hover:opacity-10 transition-opacity duration-300 rounded-3xl"
              style={{ background: game.gradient }}
            />

            {/* Top decorative bar */}
            <div 
              className="absolute top-0 left-0 right-0 h-1.5 rounded-t-3xl"
              style={{ background: game.gradient }}
            />

            {/* Icon with background */}
            <div className="flex items-start justify-between mb-4">
              <div 
                className="w-16 h-16 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 group-hover:rotate-3"
                style={{ 
                  background: game.gradient,
                  color: 'white',
                }}
              >
                {game.icon}
              </div>
              <span className="text-4xl group-hover:scale-125 transition-transform">{game.emoji}</span>
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold mb-2 text-foreground group-hover:text-primary transition-colors">
              {t(game.nameKey)}
            </h3>

            {/* Description */}
            <p className="text-muted-foreground text-sm leading-relaxed">
              {t(game.descKey)}
            </p>

            {/* Play indicator */}
            {game.available && (
              <div 
                className="absolute bottom-4 right-4 w-10 h-10 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-4 group-hover:translate-x-0"
                style={{ background: game.gradient }}
              >
                <Sparkles className="w-5 h-5 text-white" />
              </div>
            )}

            {/* Coming Soon Badge */}
            {!game.available && (
              <div className="absolute top-4 right-4 px-3 py-1.5 bg-muted/80 backdrop-blur-sm rounded-full text-xs font-bold text-muted-foreground flex items-center gap-1">
                <Star className="w-3 h-3" />
                {language === 'he' ? 'בקרוב' : 
                 language === 'ar' ? 'قريباً' : 'Coming Soon'}
              </div>
            )}
          </button>
        ))}
      </div>

      {/* Bottom decoration */}
      <div className="flex justify-center items-center gap-4 mt-10 opacity-50">
        <div className="h-px flex-1 max-w-[100px] bg-gradient-to-r from-transparent to-primary/30" />
        <span className="text-2xl">🍊</span>
        <span className="text-2xl">🍋</span>
        <span className="text-2xl">🍈</span>
        <span className="text-2xl">🍊</span>
        <div className="h-px flex-1 max-w-[100px] bg-gradient-to-l from-transparent to-primary/30" />
      </div>
    </div>
  );
}
