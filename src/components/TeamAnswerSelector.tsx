import React from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Users, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface TeamAnswerSelectorProps {
  onTeamSelect: (teamId: string) => void;
  show: boolean;
}

export function TeamAnswerSelector({ onTeamSelect, show }: TeamAnswerSelectorProps) {
  const { teams, gameMode, projectorMode } = useGame();
  const { language } = useLanguage();

  const translations = {
    whoAnswered: { he: 'מי ענה נכון?', ar: 'من أجاب بشكل صحيح؟', en: 'Who answered correctly?' },
  };

  const t = (key: keyof typeof translations) => translations[key][language];

  if (gameMode !== 'competition' || !show) {
    return null;
  }

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        className={`
          mt-6 p-4 bg-card/95 backdrop-blur-md rounded-2xl border border-border shadow-lg
          ${projectorMode ? 'p-6' : 'p-4'}
        `}
      >
        <div className="flex items-center gap-2 mb-4 text-foreground">
          <Users className={`${projectorMode ? 'w-6 h-6' : 'w-5 h-5'} text-primary`} />
          <span className={`font-semibold ${projectorMode ? 'text-xl' : 'text-lg'}`}>
            {t('whoAnswered')}
          </span>
        </div>
        
        <div className={`grid gap-3 ${teams.length <= 3 ? 'grid-cols-3' : 'grid-cols-2 sm:grid-cols-3'}`}>
          {teams.map((team, index) => (
            <motion.button
              key={team.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => onTeamSelect(team.id)}
              className={`
                flex flex-col items-center gap-2 rounded-xl transition-all
                ${projectorMode ? 'p-5' : 'p-4'}
                hover:ring-2 hover:ring-primary
              `}
              style={{ 
                background: `linear-gradient(135deg, ${team.color}20 0%, ${team.color}40 100%)`,
                borderColor: team.color,
                borderWidth: '2px',
                borderStyle: 'solid'
              }}
            >
              <div 
                className={`
                  rounded-full flex items-center justify-center text-white font-bold
                  ${projectorMode ? 'w-14 h-14 text-2xl' : 'w-10 h-10 text-lg'}
                `}
                style={{ background: team.color }}
              >
                {index + 1}
              </div>
              <span className={`font-semibold text-foreground ${projectorMode ? 'text-lg' : 'text-base'}`}>
                {team.name}
              </span>
              <div className="flex items-center gap-1 text-primary">
                <Check className={`${projectorMode ? 'w-5 h-5' : 'w-4 h-4'}`} />
                <span className={`font-bold ${projectorMode ? 'text-lg' : 'text-sm'}`}>
                  +10
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
