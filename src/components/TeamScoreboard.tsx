import React, { useEffect, useState } from 'react';
import { useGame } from '@/contexts/GameContext';
import { useLanguage } from '@/contexts/LanguageContext';
import { Trophy, Crown, Star, TrendingUp, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ScoreAnimation {
  teamId: string;
  points: number;
  id: number;
}

export function TeamScoreboard() {
  const { teams, projectorMode, gameMode } = useGame();
  const { language } = useLanguage();
  const [scoreAnimations, setScoreAnimations] = useState<ScoreAnimation[]>([]);
  const [prevScores, setPrevScores] = useState<Record<string, number>>({});

  const translations = {
    scoreboard: { he: 'לוח תוצאות', ar: 'لوحة النتائج', en: 'Scoreboard' },
    leading: { he: 'מוביל!', ar: 'الرائد!', en: 'Leading!' },
  };

  const t = (key: keyof typeof translations) => translations[key][language];

  // Sort teams by score (descending)
  const sortedTeams = [...teams].sort((a, b) => b.score - a.score);
  const leadingScore = sortedTeams[0]?.score || 0;

  // Detect score changes and trigger animations
  useEffect(() => {
    teams.forEach(team => {
      const prevScore = prevScores[team.id] || 0;
      if (team.score > prevScore) {
        const pointsGained = team.score - prevScore;
        setScoreAnimations(prev => [
          ...prev,
          { teamId: team.id, points: pointsGained, id: Date.now() + Math.random() }
        ]);
        
        // Remove animation after delay
        setTimeout(() => {
          setScoreAnimations(prev => prev.filter(a => a.teamId !== team.id || a.id !== Date.now()));
        }, 1500);
      }
    });
    
    const newPrevScores: Record<string, number> = {};
    teams.forEach(team => {
      newPrevScores[team.id] = team.score;
    });
    setPrevScores(newPrevScores);
  }, [teams]);

  // Clear old animations
  useEffect(() => {
    const timer = setInterval(() => {
      setScoreAnimations(prev => prev.filter(a => Date.now() - a.id < 2000));
    }, 500);
    return () => clearInterval(timer);
  }, []);

  if (gameMode !== 'competition' || teams.length === 0) {
    return null;
  }

  return (
    <div 
      className={`
        fixed z-40 bg-card/95 backdrop-blur-md rounded-2xl shadow-2xl border border-border
        ${projectorMode 
          ? 'top-24 right-6 w-80' 
          : 'top-20 right-4 w-64'
        }
      `}
    >
      {/* Header */}
      <div 
        className={`
          flex items-center gap-2 rounded-t-2xl
          ${projectorMode ? 'px-5 py-4' : 'px-4 py-3'}
        `}
        style={{ background: 'var(--gradient-citrus)' }}
      >
        <Trophy className={`${projectorMode ? 'w-7 h-7' : 'w-5 h-5'} text-white`} />
        <h3 className={`font-bold text-white ${projectorMode ? 'text-xl' : 'text-lg'}`}>
          {t('scoreboard')}
        </h3>
      </div>

      {/* Team List */}
      <div className={`${projectorMode ? 'p-4 space-y-3' : 'p-3 space-y-2'}`}>
        <AnimatePresence>
          {sortedTeams.map((team, index) => {
            const isLeading = team.score === leadingScore && leadingScore > 0;
            const currentAnimations = scoreAnimations.filter(a => a.teamId === team.id);
            
            return (
              <motion.div
                key={team.id}
                layout
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ 
                  type: "spring", 
                  stiffness: 300, 
                  damping: 25,
                  delay: index * 0.1 
                }}
                className={`
                  relative flex items-center gap-3 rounded-xl transition-all
                  ${projectorMode ? 'p-4' : 'p-3'}
                  ${isLeading ? 'ring-2 ring-primary bg-primary/10' : 'bg-muted/50'}
                `}
              >
                {/* Rank */}
                <div 
                  className={`
                    flex-shrink-0 rounded-full flex items-center justify-center font-bold text-white
                    ${projectorMode ? 'w-10 h-10 text-lg' : 'w-8 h-8 text-sm'}
                  `}
                  style={{ 
                    background: index === 0 
                      ? 'linear-gradient(135deg, #FFD700 0%, #FFA500 100%)' 
                      : index === 1 
                        ? 'linear-gradient(135deg, #C0C0C0 0%, #A0A0A0 100%)'
                        : index === 2
                          ? 'linear-gradient(135deg, #CD7F32 0%, #8B4513 100%)'
                          : team.color
                  }}
                >
                  {index === 0 ? (
                    <Crown className={projectorMode ? 'w-5 h-5' : 'w-4 h-4'} />
                  ) : (
                    index + 1
                  )}
                </div>

                {/* Team Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span 
                      className={`font-semibold truncate ${projectorMode ? 'text-lg' : 'text-base'}`}
                    >
                      {team.name}
                    </span>
                    {isLeading && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="flex items-center gap-1 text-primary text-xs font-bold"
                      >
                        <Star className="w-3 h-3" fill="currentColor" />
                        {t('leading')}
                      </motion.span>
                    )}
                  </div>
                  
                  {/* Progress Bar */}
                  <div className="mt-1 h-1.5 bg-border rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full"
                      style={{ background: team.color }}
                      initial={{ width: 0 }}
                      animate={{ 
                        width: leadingScore > 0 
                          ? `${(team.score / leadingScore) * 100}%` 
                          : '0%' 
                      }}
                      transition={{ type: "spring", stiffness: 100, damping: 20 }}
                    />
                  </div>
                </div>

                {/* Score */}
                <div className="relative">
                  <motion.div
                    key={team.score}
                    initial={{ scale: 1.5, color: 'hsl(var(--primary))' }}
                    animate={{ scale: 1, color: 'hsl(var(--foreground))' }}
                    className={`font-bold ${projectorMode ? 'text-2xl' : 'text-xl'}`}
                  >
                    {team.score}
                  </motion.div>
                  
                  {/* Score Animation */}
                  <AnimatePresence>
                    {currentAnimations.map((anim) => (
                      <motion.div
                        key={anim.id}
                        initial={{ opacity: 1, y: 0, scale: 1 }}
                        animate={{ opacity: 0, y: -30, scale: 1.5 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 1 }}
                        className="absolute -top-2 right-0 flex items-center gap-1 text-primary font-bold pointer-events-none"
                      >
                        <TrendingUp className="w-3 h-3" />
                        +{anim.points}
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>

                {/* Sparkle effect for leading team */}
                {isLeading && (
                  <motion.div
                    className="absolute -top-1 -right-1"
                    animate={{ 
                      rotate: [0, 15, -15, 0],
                      scale: [1, 1.2, 1]
                    }}
                    transition={{ 
                      duration: 2,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  >
                    <Sparkles className="w-5 h-5 text-primary" />
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}
