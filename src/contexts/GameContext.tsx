import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Language } from './LanguageContext';
import { achievements, Achievement } from '@/data/achievements';

export type GameMode = 'competition' | 'cooperation' | 'practice';
export type GameType = 'visualId' | 'matching' | 'letterBox' | 'sorting' | 'memory' | 'bossMode' | 'juiceSqueeze' | 'trivia';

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

export interface Team {
  id: string;
  name: string;
  color: string;
  score: number;
}

export const teamColors = ['#FF8C00', '#32CD32', '#3B82F6', '#EC4899', '#8B5CF6', '#F59E0B'];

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
  // Team tracking
  teams: Team[];
  activeTeamIndex: number;
  // Achievement tracking
  totalScore: number;
  maxStreak: number;
  perfectGames: number;
  gamesPlayed: number;
  bossesDefeated: number;
  unlockedAchievements: string[];
  newAchievement: Achievement | null;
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
  completeGame: (isPerfect: boolean) => void;
  defeatBoss: () => void;
  clearNewAchievement: () => void;
  // Team management
  setTeams: (teams: Team[]) => void;
  addTeam: (name?: string) => void;
  removeTeam: (id: string) => void;
  updateTeamName: (id: string, name: string) => void;
  addTeamScore: (teamId: string, points: number) => void;
  setActiveTeam: (index: number) => void;
  nextTeam: () => void;
  resetTeamScores: () => void;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

// Load persisted stats from localStorage
const loadPersistedStats = () => {
  try {
    const saved = localStorage.getItem('citrus-achievements');
    if (saved) {
      return JSON.parse(saved);
    }
  } catch (e) {
    console.error('Failed to load achievements:', e);
  }
  return {
    totalScore: 0,
    maxStreak: 0,
    perfectGames: 0,
    gamesPlayed: 0,
    bossesDefeated: 0,
    unlockedAchievements: [],
  };
};

const persistedStats = loadPersistedStats();

const defaultTeams: Team[] = [
  { id: '1', name: 'Team A', color: teamColors[0], score: 0 },
  { id: '2', name: 'Team B', color: teamColors[1], score: 0 },
];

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
  // Team tracking
  teams: defaultTeams,
  activeTeamIndex: 0,
  // Persisted stats
  totalScore: persistedStats.totalScore,
  maxStreak: persistedStats.maxStreak,
  perfectGames: persistedStats.perfectGames,
  gamesPlayed: persistedStats.gamesPlayed,
  bossesDefeated: persistedStats.bossesDefeated,
  unlockedAchievements: persistedStats.unlockedAchievements,
  newAchievement: null,
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);

  // Persist achievement data
  useEffect(() => {
    const dataToSave = {
      totalScore: state.totalScore,
      maxStreak: state.maxStreak,
      perfectGames: state.perfectGames,
      gamesPlayed: state.gamesPlayed,
      bossesDefeated: state.bossesDefeated,
      unlockedAchievements: state.unlockedAchievements,
    };
    localStorage.setItem('citrus-achievements', JSON.stringify(dataToSave));
  }, [state.totalScore, state.maxStreak, state.perfectGames, state.gamesPlayed, state.bossesDefeated, state.unlockedAchievements]);

  // Check for new achievements
  const checkAchievements = useCallback((newState: GameState): Achievement | null => {
    for (const achievement of achievements) {
      if (newState.unlockedAchievements.includes(achievement.id)) continue;

      let unlocked = false;
      switch (achievement.requirement.type) {
        case 'score':
          unlocked = newState.totalScore >= achievement.requirement.value;
          break;
        case 'streak':
          unlocked = newState.maxStreak >= achievement.requirement.value;
          break;
        case 'perfect':
          unlocked = newState.perfectGames >= achievement.requirement.value;
          break;
        case 'games':
          unlocked = newState.gamesPlayed >= achievement.requirement.value;
          break;
        case 'boss':
          unlocked = newState.bossesDefeated >= achievement.requirement.value;
          break;
      }

      if (unlocked) {
        return achievement;
      }
    }
    return null;
  }, []);

  const setCurrentGame = useCallback((game: GameType | null) => {
    setState(prev => ({ ...prev, currentGame: game, currentQuestion: 1, correctAnswers: 0, streak: 0 }));
  }, []);

  const setGameMode = useCallback((mode: GameMode) => {
    setState(prev => ({ ...prev, gameMode: mode }));
  }, []);

  const addScore = useCallback((points: number) => {
    setState(prev => {
      const streakBonus = prev.streak >= 3 ? Math.floor(prev.streak / 3) * 5 : 0;
      const newScore = prev.score + points + streakBonus;
      const newTotalScore = prev.totalScore + points + streakBonus;
      
      const newState = { 
        ...prev, 
        score: newScore,
        totalScore: newTotalScore,
      };
      
      const newAchievement = checkAchievements(newState);
      if (newAchievement) {
        newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id];
        newState.newAchievement = newAchievement;
      }
      
      return newState;
    });
  }, [checkAchievements]);

  const incrementStreak = useCallback(() => {
    setState(prev => {
      const newStreak = prev.streak + 1;
      const newMaxStreak = Math.max(prev.maxStreak, newStreak);
      
      const newState = { 
        ...prev, 
        streak: newStreak, 
        correctAnswers: prev.correctAnswers + 1,
        maxStreak: newMaxStreak,
      };
      
      const newAchievement = checkAchievements(newState);
      if (newAchievement) {
        newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id];
        newState.newAchievement = newAchievement;
      }
      
      return newState;
    });
  }, [checkAchievements]);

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

  const completeGame = useCallback((isPerfect: boolean) => {
    setState(prev => {
      const newState = {
        ...prev,
        gamesPlayed: prev.gamesPlayed + 1,
        perfectGames: isPerfect ? prev.perfectGames + 1 : prev.perfectGames,
      };
      
      const newAchievement = checkAchievements(newState);
      if (newAchievement) {
        newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id];
        newState.newAchievement = newAchievement;
      }
      
      return newState;
    });
  }, [checkAchievements]);

  const defeatBoss = useCallback(() => {
    setState(prev => {
      const newState = {
        ...prev,
        bossesDefeated: prev.bossesDefeated + 1,
      };
      
      const newAchievement = checkAchievements(newState);
      if (newAchievement) {
        newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id];
        newState.newAchievement = newAchievement;
      }
      
      return newState;
    });
  }, [checkAchievements]);

  const clearNewAchievement = useCallback(() => {
    setState(prev => ({ ...prev, newAchievement: null }));
  }, []);

  // Team management functions
  const setTeams = useCallback((teams: Team[]) => {
    setState(prev => ({ ...prev, teams }));
  }, []);

  const addTeam = useCallback((name?: string) => {
    setState(prev => {
      if (prev.teams.length >= 6) return prev;
      const defaultName = `Team ${String.fromCharCode(65 + prev.teams.length)}`;
      const newTeam: Team = {
        id: Date.now().toString(),
        name: name || defaultName,
        color: teamColors[prev.teams.length % teamColors.length],
        score: 0,
      };
      return { ...prev, teams: [...prev.teams, newTeam] };
    });
  }, []);

  const removeTeam = useCallback((id: string) => {
    setState(prev => {
      if (prev.teams.length <= 2) return prev;
      return { ...prev, teams: prev.teams.filter(t => t.id !== id) };
    });
  }, []);

  const updateTeamName = useCallback((id: string, name: string) => {
    setState(prev => ({
      ...prev,
      teams: prev.teams.map(t => t.id === id ? { ...t, name } : t)
    }));
  }, []);

  const addTeamScore = useCallback((teamId: string, points: number) => {
    setState(prev => ({
      ...prev,
      teams: prev.teams.map(t => 
        t.id === teamId ? { ...t, score: t.score + points } : t
      )
    }));
  }, []);

  const setActiveTeam = useCallback((index: number) => {
    setState(prev => ({ ...prev, activeTeamIndex: index }));
  }, []);

  const nextTeam = useCallback(() => {
    setState(prev => ({
      ...prev,
      activeTeamIndex: (prev.activeTeamIndex + 1) % prev.teams.length
    }));
  }, []);

  const resetTeamScores = useCallback(() => {
    setState(prev => ({
      ...prev,
      teams: prev.teams.map(t => ({ ...t, score: 0 }))
    }));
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
        completeGame,
        defeatBoss,
        clearNewAchievement,
        setTeams,
        addTeam,
        removeTeam,
        updateTeamName,
        addTeamScore,
        setActiveTeam,
        nextTeam,
        resetTeamScores,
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
