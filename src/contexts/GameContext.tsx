import React, { createContext, useContext, useState, ReactNode, useCallback } from 'react';
import { Language } from './LanguageContext';

export type GameMode = 'competition' | 'cooperation' | 'practice';
export type GameType = 'visualId' | 'matching' | 'letterBox' | 'sorting' | 'memory' | 'bossMode';

export interface Fruit {
  id: string;
  nameKey: string;
  color: string;
  emoji: string;
  letters: {
    he: string[];
    ar: string[];
    en: string[];
  };
}

export const fruits: Fruit[] = [
  {
    id: 'orange',
    nameKey: 'orange',
    color: '#FF8C00',
    emoji: '🍊',
    letters: {
      he: ['ת', 'פ', 'ו', 'ז'],
      ar: ['ب', 'ر', 'ت', 'ق', 'ا', 'ل'],
      en: ['O', 'r', 'a', 'n', 'g', 'e'],
    },
  },
  {
    id: 'lemon',
    nameKey: 'lemon',
    color: '#FFE135',
    emoji: '🍋',
    letters: {
      he: ['ל', 'י', 'מ', 'ו', 'ן'],
      ar: ['ل', 'ي', 'م', 'و', 'ن'],
      en: ['L', 'e', 'm', 'o', 'n'],
    },
  },
  {
    id: 'lime',
    nameKey: 'lime',
    color: '#32CD32',
    emoji: '🍋',
    letters: {
      he: ['ל', 'י', 'י', 'ם'],
      ar: ['ل', 'ي', 'م'],
      en: ['L', 'i', 'm', 'e'],
    },
  },
  {
    id: 'grapefruit',
    nameKey: 'grapefruit',
    color: '#FF6B6B',
    emoji: '🍊',
    letters: {
      he: ['א', 'ש', 'כ', 'ו', 'ל', 'י', 'ת'],
      ar: ['ج', 'ر', 'ي', 'ب', 'ف', 'ر', 'و', 'ت'],
      en: ['G', 'r', 'a', 'p', 'e', 'f', 'r', 'u', 'i', 't'],
    },
  },
  {
    id: 'clementine',
    nameKey: 'clementine',
    color: '#FF7F50',
    emoji: '🍊',
    letters: {
      he: ['ק', 'ל', 'מ', 'נ', 'ט', 'י', 'נ', 'ה'],
      ar: ['ك', 'ل', 'م', 'ن', 'ت', 'ي', 'ن', 'ا'],
      en: ['C', 'l', 'e', 'm', 'e', 'n', 't', 'i', 'n', 'e'],
    },
  },
  {
    id: 'pomelo',
    nameKey: 'pomelo',
    color: '#ADFF2F',
    emoji: '🍈',
    letters: {
      he: ['פ', 'ו', 'מ', 'ל', 'ה'],
      ar: ['ب', 'و', 'م', 'ل', 'ي'],
      en: ['P', 'o', 'm', 'e', 'l', 'o'],
    },
  },
  {
    id: 'tangerine',
    nameKey: 'tangerine',
    color: '#FF9966',
    emoji: '🍊',
    letters: {
      he: ['מ', 'נ', 'ד', 'ר', 'י', 'נ', 'ה'],
      ar: ['ي', 'و', 'س', 'ف', 'ي'],
      en: ['T', 'a', 'n', 'g', 'e', 'r', 'i', 'n', 'e'],
    },
  },
];

interface GameState {
  currentGame: GameType | null;
  gameMode: GameMode;
  score: number;
  level: number;
  round: number;
  questionsPerRound: number;
  currentQuestion: number;
  correctAnswers: number;
  streak: number;
  soundEnabled: boolean;
  projectorMode: boolean;
}

interface GameContextType extends GameState {
  setCurrentGame: (game: GameType | null) => void;
  setGameMode: (mode: GameMode) => void;
  addScore: (points: number) => void;
  incrementStreak: () => void;
  resetStreak: () => void;
  nextQuestion: () => void;
  resetGame: () => void;
  setQuestionsPerRound: (count: number) => void;
  toggleSound: () => void;
  toggleProjectorMode: () => void;
  getRandomFruits: (count: number, exclude?: string) => Fruit[];
  getRandomFruit: () => Fruit;
  shuffleArray: <T>(array: T[]) => T[];
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const initialState: GameState = {
  currentGame: null,
  gameMode: 'practice',
  score: 0,
  level: 1,
  round: 1,
  questionsPerRound: 10,
  currentQuestion: 1,
  correctAnswers: 0,
  streak: 0,
  soundEnabled: true,
  projectorMode: false,
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);

  const setCurrentGame = useCallback((game: GameType | null) => {
    setState(prev => ({ ...prev, currentGame: game, currentQuestion: 1, correctAnswers: 0, streak: 0 }));
  }, []);

  const setGameMode = useCallback((mode: GameMode) => {
    setState(prev => ({ ...prev, gameMode: mode }));
  }, []);

  const addScore = useCallback((points: number) => {
    setState(prev => {
      const streakBonus = prev.streak >= 3 ? Math.floor(prev.streak / 3) * 5 : 0;
      return { ...prev, score: prev.score + points + streakBonus };
    });
  }, []);

  const incrementStreak = useCallback(() => {
    setState(prev => ({ ...prev, streak: prev.streak + 1, correctAnswers: prev.correctAnswers + 1 }));
  }, []);

  const resetStreak = useCallback(() => {
    setState(prev => ({ ...prev, streak: 0 }));
  }, []);

  const nextQuestion = useCallback(() => {
    setState(prev => ({ ...prev, currentQuestion: prev.currentQuestion + 1 }));
  }, []);

  const resetGame = useCallback(() => {
    setState(prev => ({ 
      ...prev, 
      currentGame: null, 
      currentQuestion: 1, 
      correctAnswers: 0, 
      streak: 0 
    }));
  }, []);

  const setQuestionsPerRound = useCallback((count: number) => {
    setState(prev => ({ ...prev, questionsPerRound: count }));
  }, []);

  const toggleSound = useCallback(() => {
    setState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const toggleProjectorMode = useCallback(() => {
    setState(prev => ({ ...prev, projectorMode: !prev.projectorMode }));
  }, []);

  const shuffleArray = useCallback(<T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  const getRandomFruit = useCallback((): Fruit => {
    return fruits[Math.floor(Math.random() * fruits.length)];
  }, []);

  const getRandomFruits = useCallback((count: number, exclude?: string): Fruit[] => {
    const available = exclude ? fruits.filter(f => f.id !== exclude) : fruits;
    const shuffled = shuffleArray(available);
    return shuffled.slice(0, count);
  }, [shuffleArray]);

  return (
    <GameContext.Provider
      value={{
        ...state,
        setCurrentGame,
        setGameMode,
        addScore,
        incrementStreak,
        resetStreak,
        nextQuestion,
        resetGame,
        setQuestionsPerRound,
        toggleSound,
        toggleProjectorMode,
        getRandomFruits,
        getRandomFruit,
        shuffleArray,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
