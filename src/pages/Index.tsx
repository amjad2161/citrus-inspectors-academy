import React, { useState } from 'react';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { GameProvider, useGame, GameType } from '@/contexts/GameContext';
import { CitrusBackground } from '@/components/CitrusBackground';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { GameSelector } from '@/components/GameSelector';
import { GameHeader } from '@/components/GameHeader';
import { VisualIdGame } from '@/components/games/VisualIdGame';
import { MatchingGame } from '@/components/games/MatchingGame';
import { LetterBoxGame } from '@/components/games/LetterBoxGame';
import { SortingGame } from '@/components/games/SortingGame';
import { MemoryGame } from '@/components/games/MemoryGame';
import { BossModeGame } from '@/components/games/BossModeGame';
import { Certificate } from '@/components/Certificate';

type Screen = 'welcome' | 'select' | 'playing' | 'certificate';

function GameContent() {
  const [screen, setScreen] = useState<Screen>('welcome');
  const { currentGame, setCurrentGame, currentQuestion, questionsPerRound, resetGame } = useGame();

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
      setScreen('certificate');
    }
  }, [currentQuestion, questionsPerRound, screen]);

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
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      <CitrusBackground />

      {screen === 'welcome' && (
        <WelcomeScreen onStart={handleStart} />
      )}

      {screen === 'select' && (
        <div className="relative z-10">
          <GameHeader onHomeClick={handleBackToWelcome} showSettings={false} />
          <GameSelector onSelectGame={handleSelectGame} />
        </div>
      )}

      {screen === 'playing' && (
        <div className="relative z-10">
          <GameHeader onHomeClick={handleHome} />
          <main className="max-w-5xl mx-auto">
            {renderGame()}
          </main>
        </div>
      )}

      {screen === 'certificate' && (
        <Certificate onClose={handleHome} />
      )}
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
