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

type Screen = 'welcome' | 'select' | 'playing' | 'certificate';

function GameContent() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const [showAchievements, setShowAchievements] = useState(false);
  const { 
    currentGame, 
    setCurrentGame, 
    currentQuestion, 
    questionsPerRound, 
    correctAnswers,
    resetGame,
    newAchievement,
    clearNewAchievement,
    completeGame,
  } = useGame();

  const handleStart = () => {
    setScreen('select');
  };

  const handleSelectGame = (game: GameType) => {
    setCurrentGame(game);
    setScreen('playing');
  };

  const handleHome = () => {
    resetGame();
    setScreen('select');
  };

  const handleBackToWelcome = () => {
    resetGame();
    setScreen('welcome');
  };

  // Check if game is complete
  React.useEffect(() => {
    if (screen === 'playing' && currentQuestion > questionsPerRound) {
      const isPerfect = correctAnswers === questionsPerRound;
      completeGame(isPerfect);
      setScreen('certificate');
    }
  }, [currentQuestion, questionsPerRound, screen, correctAnswers, completeGame]);

  const renderGame = () => {
    switch (currentGame) {
      case 'visualId':
        return <VisualIdGame />;
      case 'matching':
        return <MatchingGame />;
      case 'letterBox':
        return <LetterBoxGame />;
      case 'sorting':
        return <SortingGame />;
      case 'memory':
        return <MemoryGame />;
      case 'bossMode':
        return <BossModeGame />;
      case 'juiceSqueeze':
        return <JuiceSqueezeGame />;
      case 'trivia':
        return <TriviaGame />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <CitrusBackground />
      <FloatingElements />

      {screen === 'welcome' && (
        <WelcomeScreen onStart={handleStart} />
      )}

      {screen === 'select' && (
        <div className="relative z-10">
          <GameHeader 
            onHomeClick={handleBackToWelcome} 
            showSettings={false} 
            onAchievementsClick={() => setShowAchievements(true)}
          />
          <GameSelector onSelectGame={handleSelectGame} />
        </div>
      )}

      {screen === 'playing' && (
        <div className="relative z-10">
          <GameHeader 
            onHomeClick={handleHome}
            onAchievementsClick={() => setShowAchievements(true)}
          />
          <main className="max-w-5xl mx-auto">
            {renderGame()}
          </main>
          {/* Team scoreboard for competition mode */}
          <TeamScoreboard />
        </div>
      )}

      {screen === 'certificate' && (
        <Certificate onClose={handleHome} />
      )}

      {/* Achievement popup */}
      {newAchievement && (
        <AchievementPopup 
          achievement={newAchievement} 
          onClose={clearNewAchievement} 
        />
      )}

      {/* Achievements panel */}
      {showAchievements && (
        <AchievementsPanel onClose={() => setShowAchievements(false)} />
      )}

      {/* PWA Install prompt */}
      <InstallPWA />
    </div>
  );
}

const Index = () => {
  return (
    <LanguageProvider>
      <GameProvider>
        <GameContent />
      </GameProvider>
    </LanguageProvider>
  );
};

export default Index;
