import React, { createContext, useContext, useState, ReactNode, useCallback, useEffect } from 'react';
import { Language } from './LanguageContext';
import { achievements, Achievement } from '@/data/achievements';
import { produceItems, ProduceItem, ProduceCategory, getProduceByCategory } from '@/data/produceData';
import { useCloudSync, getCloudSession } from '@/hooks/useCloudSync';

export type GameMode = 'competition' | 'cooperation' | 'practice';
export type GameType = 'visualId' | 'matching' | 'letterBox' | 'sorting' | 'memory' | 'bossMode' | 'juiceSqueeze' | 'trivia' | 'puzzle' | 'creative';
export type AgeGroup = 'toddler' | 'young' | 'middle' | 'advanced';

// Fruit interface — now derived from ProduceItem for backward compat
export interface Fruit {
  id: string;
  nameKey: string;
  color: string;
  emoji: string;
  category: string;
  letters: {
    he: string[];
    ar: string[];
    en: string[];
  };
}

// Build the fruits array from the central produce database
export const fruits: Fruit[] = produceItems.map(p => ({
  id: p.id,
  nameKey: p.nameKey,
  color: p.color,
  emoji: p.emoji,
  category: p.category,
  letters: p.letters,
}));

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
  ageGroup: AgeGroup | null;
  score: number;
  level: number;
  round: number;
  questionsPerRound: number;
  currentQuestion: number;
  correctAnswers: number;
  streak: number;
  soundEnabled: boolean;
  projectorMode: boolean;
  teams: Team[];
  activeTeamIndex: number;
  totalScore: number;
  maxStreak: number;
  perfectGames: number;
  gamesPlayed: number;
  bossesDefeated: number;
  unlockedAchievements: string[];
  newAchievement: Achievement | null;
  discoveredProduce: string[];
  newlyDiscoveredProduce: ProduceItem | null;
  completedCategory: ProduceCategory | null;
  completedGameTypes: string[];
}

// Streak multiplier tiers
export const getStreakMultiplier = (streak: number): number => {
  if (streak >= 10) return 5;
  if (streak >= 7) return 4;
  if (streak >= 5) return 3;
  if (streak >= 3) return 2;
  return 1;
};

interface GameContextType extends GameState {
  setCurrentGame: (game: GameType | null) => void;
  setGameMode: (mode: GameMode) => void;
  setAgeGroup: (group: AgeGroup) => void;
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
  setTeams: (teams: Team[]) => void;
  addTeam: (name?: string) => void;
  removeTeam: (id: string) => void;
  updateTeamName: (id: string, name: string) => void;
  addTeamScore: (teamId: string, points: number) => void;
  setActiveTeam: (index: number) => void;
  nextTeam: () => void;
  resetTeamScores: () => void;
  discoverProduce: (produceId: string) => void;
  clearNewlyDiscovered: () => void;
  clearCompletedCategory: () => void;
  loadCloudStats: (stats: { totalScore: number; gamesPlayed: number; perfectGames: number; maxStreak: number; bossesDefeated: number; discoveredProduce: string[]; unlockedAchievements: string[] }) => void;
  isCloudConnected: boolean;
  cloudStudentName: string | null;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

const loadPersistedStats = () => {
  try {
    const saved = localStorage.getItem('citrus-achievements');
    if (saved) return JSON.parse(saved);
  } catch (e) {
    console.error('Failed to load achievements:', e);
  }
  return {
    totalScore: 0, maxStreak: 0, perfectGames: 0, gamesPlayed: 0, bossesDefeated: 0, unlockedAchievements: [], discoveredProduce: [], completedGameTypes: [],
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
  ageGroup: null,
  score: 0,
  level: 1,
  round: 1,
  questionsPerRound: 10,
  currentQuestion: 1,
  correctAnswers: 0,
  streak: 0,
  soundEnabled: true,
  projectorMode: false,
  teams: defaultTeams,
  activeTeamIndex: 0,
  totalScore: persistedStats.totalScore,
  maxStreak: persistedStats.maxStreak,
  perfectGames: persistedStats.perfectGames,
  gamesPlayed: persistedStats.gamesPlayed,
  bossesDefeated: persistedStats.bossesDefeated,
  unlockedAchievements: persistedStats.unlockedAchievements,
  newAchievement: null,
  discoveredProduce: persistedStats.discoveredProduce || [],
  newlyDiscoveredProduce: null,
  completedCategory: null,
  completedGameTypes: persistedStats.completedGameTypes || [],
};

export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(initialState);

  const cloudSession = getCloudSession();
  const isCloudConnected = !!cloudSession;
  const cloudStudentName = cloudSession?.studentName || null;

  // Cloud sync
  const syncableStats = {
    totalScore: state.totalScore,
    gamesPlayed: state.gamesPlayed,
    perfectGames: state.perfectGames,
    maxStreak: state.maxStreak,
    bossesDefeated: state.bossesDefeated,
    discoveredProduce: state.discoveredProduce,
    unlockedAchievements: state.unlockedAchievements,
    completedGameTypes: state.completedGameTypes,
  };
  useCloudSync(syncableStats);

  useEffect(() => {
    const dataToSave = syncableStats;
    localStorage.setItem('citrus-achievements', JSON.stringify(dataToSave));
  }, [state.totalScore, state.maxStreak, state.perfectGames, state.gamesPlayed, state.bossesDefeated, state.unlockedAchievements, state.discoveredProduce, state.completedGameTypes]);

  const checkAchievements = useCallback((newState: GameState): Achievement | null => {
    for (const achievement of achievements) {
      if (newState.unlockedAchievements.includes(achievement.id)) continue;
      let unlocked = false;
      switch (achievement.requirement.type) {
        case 'score': unlocked = newState.totalScore >= achievement.requirement.value; break;
        case 'streak': unlocked = newState.maxStreak >= achievement.requirement.value; break;
        case 'perfect': unlocked = newState.perfectGames >= achievement.requirement.value; break;
        case 'games': unlocked = newState.gamesPlayed >= achievement.requirement.value; break;
        case 'boss': unlocked = newState.bossesDefeated >= achievement.requirement.value; break;
      }
      if (unlocked) return achievement;
    }
    return null;
  }, []);

  const setCurrentGame = useCallback((game: GameType | null) => {
    setState(prev => ({ ...prev, currentGame: game, currentQuestion: 1, correctAnswers: 0, streak: 0 }));
  }, []);

  const setGameMode = useCallback((mode: GameMode) => setState(prev => ({ ...prev, gameMode: mode })), []);
  const setAgeGroup = useCallback((group: AgeGroup) => setState(prev => ({ ...prev, ageGroup: group })), []);

  const addScore = useCallback((points: number) => {
    setState(prev => {
      const multiplier = getStreakMultiplier(prev.streak);
      const multipliedPoints = points * multiplier;
      const newScore = prev.score + multipliedPoints;
      const newTotalScore = prev.totalScore + multipliedPoints;
      const newState = { ...prev, score: newScore, totalScore: newTotalScore };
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
      const newState = { ...prev, streak: newStreak, correctAnswers: prev.correctAnswers + 1, maxStreak: Math.max(prev.maxStreak, newStreak) };
      const newAchievement = checkAchievements(newState);
      if (newAchievement) {
        newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id];
        newState.newAchievement = newAchievement;
      }
      return newState;
    });
  }, [checkAchievements]);

  const resetStreak = useCallback(() => setState(prev => ({ ...prev, streak: 0 })), []);
  const nextQuestion = useCallback(() => setState(prev => ({ ...prev, currentQuestion: prev.currentQuestion + 1 })), []);
  const resetGame = useCallback(() => setState(prev => ({ ...prev, currentGame: null, currentQuestion: 1, correctAnswers: 0, streak: 0 })), []);
  const setQuestionsPerRound = useCallback((count: number) => setState(prev => ({ ...prev, questionsPerRound: count })), []);
  const toggleSound = useCallback(() => setState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled })), []);
  const toggleProjectorMode = useCallback(() => setState(prev => ({ ...prev, projectorMode: !prev.projectorMode })), []);

  const completeGame = useCallback((isPerfect: boolean) => {
    setState(prev => {
      const newState = { ...prev, gamesPlayed: prev.gamesPlayed + 1, perfectGames: isPerfect ? prev.perfectGames + 1 : prev.perfectGames };
      // Track completed game type
      if (prev.currentGame && !prev.completedGameTypes.includes(prev.currentGame)) {
        newState.completedGameTypes = [...prev.completedGameTypes, prev.currentGame];
      }
      const newAchievement = checkAchievements(newState);
      if (newAchievement) { newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id]; newState.newAchievement = newAchievement; }
      return newState;
    });
  }, [checkAchievements]);

  const defeatBoss = useCallback(() => {
    setState(prev => {
      const newState = { ...prev, bossesDefeated: prev.bossesDefeated + 1 };
      const newAchievement = checkAchievements(newState);
      if (newAchievement) { newState.unlockedAchievements = [...prev.unlockedAchievements, newAchievement.id]; newState.newAchievement = newAchievement; }
      return newState;
    });
  }, [checkAchievements]);

  const clearNewAchievement = useCallback(() => setState(prev => ({ ...prev, newAchievement: null })), []);

  const discoverProduce = useCallback((produceId: string) => {
    setState(prev => {
      if (prev.discoveredProduce.includes(produceId)) return prev;
      const item = produceItems.find(p => p.id === produceId) || null;
      const newDiscovered = [...prev.discoveredProduce, produceId];
      
      // Check if this completes a category
      let completedCategory: ProduceCategory | null = null;
      if (item) {
        const categoryItems = getProduceByCategory(item.category);
        const allDiscovered = categoryItems.every(ci => newDiscovered.includes(ci.id));
        // Only trigger if wasn't already complete before
        const wasComplete = categoryItems.every(ci => prev.discoveredProduce.includes(ci.id));
        if (allDiscovered && !wasComplete) {
          completedCategory = item.category;
        }
      }
      
      return { ...prev, discoveredProduce: newDiscovered, newlyDiscoveredProduce: item, completedCategory };
    });
  }, []);

  const clearNewlyDiscovered = useCallback(() => setState(prev => ({ ...prev, newlyDiscoveredProduce: null })), []);
  const clearCompletedCategory = useCallback(() => setState(prev => ({ ...prev, completedCategory: null })), []);

  const loadCloudStats = useCallback((stats: { totalScore: number; gamesPlayed: number; perfectGames: number; maxStreak: number; bossesDefeated: number; discoveredProduce: string[]; unlockedAchievements: string[] }) => {
    setState(prev => ({
      ...prev,
      totalScore: Math.max(prev.totalScore, stats.totalScore),
      gamesPlayed: Math.max(prev.gamesPlayed, stats.gamesPlayed),
      perfectGames: Math.max(prev.perfectGames, stats.perfectGames),
      maxStreak: Math.max(prev.maxStreak, stats.maxStreak),
      bossesDefeated: Math.max(prev.bossesDefeated, stats.bossesDefeated),
      discoveredProduce: [...new Set([...prev.discoveredProduce, ...stats.discoveredProduce])],
      unlockedAchievements: [...new Set([...prev.unlockedAchievements, ...stats.unlockedAchievements])],
    }));
  }, []);

  const setTeams = useCallback((teams: Team[]) => setState(prev => ({ ...prev, teams })), []);
  const addTeam = useCallback((name?: string) => {
    setState(prev => {
      if (prev.teams.length >= 6) return prev;
      const newTeam: Team = { id: Date.now().toString(), name: name || `Team ${String.fromCharCode(65 + prev.teams.length)}`, color: teamColors[prev.teams.length % teamColors.length], score: 0 };
      return { ...prev, teams: [...prev.teams, newTeam] };
    });
  }, []);
  const removeTeam = useCallback((id: string) => setState(prev => prev.teams.length <= 2 ? prev : { ...prev, teams: prev.teams.filter(t => t.id !== id) }), []);
  const updateTeamName = useCallback((id: string, name: string) => setState(prev => ({ ...prev, teams: prev.teams.map(t => t.id === id ? { ...t, name } : t) })), []);
  const addTeamScore = useCallback((teamId: string, points: number) => setState(prev => ({ ...prev, teams: prev.teams.map(t => t.id === teamId ? { ...t, score: t.score + points } : t) })), []);
  const setActiveTeam = useCallback((index: number) => setState(prev => ({ ...prev, activeTeamIndex: index })), []);
  const nextTeam = useCallback(() => setState(prev => ({ ...prev, activeTeamIndex: (prev.activeTeamIndex + 1) % prev.teams.length })), []);
  const resetTeamScores = useCallback(() => setState(prev => ({ ...prev, teams: prev.teams.map(t => ({ ...t, score: 0 })) })), []);

  const shuffleArray = useCallback(<T,>(array: T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }, []);

  const getRandomFruit = useCallback((): Fruit => fruits[Math.floor(Math.random() * fruits.length)], []);
  const getRandomFruits = useCallback((count: number, exclude?: string): Fruit[] => {
    const available = exclude ? fruits.filter(f => f.id !== exclude) : fruits;
    return shuffleArray(available).slice(0, count);
  }, [shuffleArray]);

  return (
    <GameContext.Provider value={{
      ...state, setCurrentGame, setGameMode, setAgeGroup, addScore, incrementStreak, resetStreak, nextQuestion,
      resetGame, setQuestionsPerRound, toggleSound, toggleProjectorMode, getRandomFruits, getRandomFruit,
      shuffleArray, completeGame, defeatBoss, clearNewAchievement, setTeams, addTeam, removeTeam,
      updateTeamName, addTeamScore, setActiveTeam, nextTeam, resetTeamScores, discoverProduce, clearNewlyDiscovered,
      clearCompletedCategory, loadCloudStats, isCloudConnected, cloudStudentName,
    }}>
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (!context) throw new Error('useGame must be used within GameProvider');
  return context;
}
