import React from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import { useGame, GameType } from '@/contexts/GameContext';
import { Eye, Link, Type, ArrowUpDown, Brain, Skull } from 'lucide-react';

interface GameOption {
  id: GameType;
  nameKey: string;
  descKey: string;
  icon: React.ReactNode;
  color: string;
  available: boolean;
}

const gameOptions: GameOption[] = [
  {
    id: 'visualId',
    nameKey: 'visualId',
    descKey: 'visualIdDesc',
    icon: <Eye className="w-10 h-10" />,
    color: '#FF8C00',
    available: true,
  },
  {
    id: 'matching',
    nameKey: 'matching',
    descKey: 'matchingDesc',
    icon: <Link className="w-10 h-10" />,
    color: '#FFE135',
    available: true,
  },
  {
    id: 'letterBox',
    nameKey: 'letterBox',
    descKey: 'letterBoxDesc',
    icon: <Type className="w-10 h-10" />,
    color: '#32CD32',
    available: true,
  },
  {
    id: 'sorting',
    nameKey: 'sorting',
    descKey: 'sortingDesc',
    icon: <ArrowUpDown className="w-10 h-10" />,
    color: '#FF7F50',
    available: false,
  },
  {
    id: 'memory',
    nameKey: 'memory',
    descKey: 'memoryDesc',
    icon: <Brain className="w-10 h-10" />,
    color: '#ADFF2F',
    available: false,
  },
  {
    id: 'bossMode',
    nameKey: 'bossMode',
    descKey: 'bossModeDesc',
    icon: <Skull className="w-10 h-10" />,
    color: '#FF6B6B',
    available: false,
  },
];

interface GameSelectorProps {
  onSelectGame: (game: GameType) => void;
}

export function GameSelector({ onSelectGame }: GameSelectorProps) {
  const { t } = useLanguage();

  return (
    <div className="w-full max-w-5xl mx-auto p-4 md:p-8 animate-slide-up">
      <h2 className="text-3xl md:text-4xl font-bold text-center mb-8 text-foreground">
        {t('selectGame')}
      </h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {gameOptions.map((game, index) => (
          <button
            key={game.id}
            onClick={() => game.available && onSelectGame(game.id)}
            disabled={!game.available}
            className={`
              game-card group text-start
              ${!game.available ? 'opacity-50 cursor-not-allowed' : ''}
            `}
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
          >
            {/* Icon */}
            <div 
              className="w-20 h-20 rounded-2xl flex items-center justify-center mb-4 transition-transform group-hover:scale-110"
              style={{
                background: `linear-gradient(135deg, ${game.color}30 0%, ${game.color}10 100%)`,
                color: game.color,
              }}
            >
              {game.icon}
            </div>

            {/* Title */}
            <h3 className="text-xl font-bold mb-2 text-foreground">
              {t(game.nameKey)}
            </h3>

            {/* Description */}
            <p className="text-muted-foreground">
              {t(game.descKey)}
            </p>

            {/* Coming Soon Badge */}
            {!game.available && (
              <span className="absolute top-4 right-4 px-3 py-1 bg-muted rounded-full text-xs font-medium text-muted-foreground">
                {t('language') === 'he' ? 'בקרוב' : 
                 t('language') === 'ar' ? 'قريباً' : 'Coming Soon'}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
