import React, { useState } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { GameProvider, useGame, GameType } from '@/contexts/GameContext';
import { CitrusBackground } from '@/components/CitrusBackground';
import { FloatingElements } from '@/components/FloatingElements';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { GameSelector } from '@/components/GameSelector';
import { GameHeader } from '@/components/GameHeader';
import { VisualIdGame } from '@/components/games/VisualIdGame';
import { MatchingGame } from '@/components/games/MatchingGame';
import { LetterBoxGame } from '@/components/games/LetterBoxGame';
import { SortingGame } from '@/components/games/SortingGame';
import { MemoryGame } from '@/components/games/MemoryGame';
import { BossModeGame } from '@/components/games/BossModeGame';
import { JuiceSqueezeGame } from '@/components/games/JuiceSqueezeGame';
import { TriviaGame } from '@/components/games/TriviaGame';
import { Certificate } from '@/components/Certificate';
import { AchievementPopup } from '@/components/AchievementPopup';
import { AchievementsPanel } from '@/components/AchievementsPanel';
import { TeamScoreboard } from '@/components/TeamScoreboard';
import { InstallPWA } from '@/components/InstallPWA';
import { motion, AnimatePresence } from 'framer-motion';

type Screen = 'welcome' | 'select' | 'playing' | 'certificate';

const pageTransition = {
  initial: { opacity: 0, scale: 0.96, y: 20 },
  animate: { opacity: 1, scale: 1, y: 0 },
  exit: { opacity: 0, scale: 0.96, y: -20 },
  transition: { duration: 0.4, ease: 'easeInOut' as const },
};

function GameContent() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [showAchievements, setShowAchievements] = useState(false);
  const { 
    currentGame, setCurrentGame, currentQuestion, questionsPerRound, correctAnswers,
    resetGame, newAchievement, clearNewAchievement, completeGame,
  } = useGame();

  const handleStart = () => setScreen('select');
  const handleSelectGame = (game: GameType) => { setCurrentGame(game); setScreen('playing'); };
  const handleHome = () => { resetGame(); setScreen('select'); };
  const handleBackToWelcome = () => { resetGame(); setScreen('welcome'); };

  React.useEffect(() => {
    if (screen === 'playing' && currentQuestion > questionsPerRound) {
      const isPerfect = correctAnswers === questionsPerRound;
      completeGame(isPerfect);
      setScreen('certificate');
    }
  }, [currentQuestion, questionsPerRound, screen, correctAnswers, completeGame]);

  const renderGame = () => {
    switch (currentGame) {
      case 'visualId': return <VisualIdGame />;
      case 'matching': return <MatchingGame />;
      case 'letterBox': return <LetterBoxGame />;
      case 'sorting': return <SortingGame />;
      case 'memory': return <MemoryGame />;
      case 'bossMode': return <BossModeGame />;
      case 'juiceSqueeze': return <JuiceSqueezeGame />;
      case 'trivia': return <TriviaGame />;
      default: return null;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {screen !== 'welcome' && <CitrusBackground />}
      {screen !== 'welcome' && <FloatingElements />}

      <AnimatePresence mode="wait">
        {screen === 'welcome' && (
          <motion.div key="welcome" {...pageTransition}>
            <WelcomeScreen onStart={handleStart} />
          </motion.div>
        )}

        {screen === 'select' && (
          <motion.div key="select" {...pageTransition} className="relative z-10">
            <GameHeader 
              onHomeClick={handleBackToWelcome} 
              showSettings={false} 
              onAchievementsClick={() => setShowAchievements(true)}
            />
            <GameSelector onSelectGame={handleSelectGame} />
          </motion.div>
        )}

        {screen === 'playing' && (
          <motion.div key="playing" {...pageTransition} className="relative z-10">
            <GameHeader 
              onHomeClick={handleHome}
              onAchievementsClick={() => setShowAchievements(true)}
            />
            <main className="max-w-5xl mx-auto">
              {renderGame()}
            </main>
            <TeamScoreboard />
          </motion.div>
        )}

        {screen === 'certificate' && (
          <motion.div key="certificate" {...pageTransition}>
            <Certificate onClose={handleHome} />
          </motion.div>
        )}
      </AnimatePresence>

      {newAchievement && (
        <AchievementPopup achievement={newAchievement} onClose={clearNewAchievement} />
      )}
      {showAchievements && (
        <AchievementsPanel onClose={() => setShowAchievements(false)} />
      )}
      <InstallPWA />
    </div>
  );
}

const Index = () => (
  <LanguageProvider>
    <GameProvider>
      <GameContent />
    </GameProvider>
  </LanguageProvider>
);

export default Index;
