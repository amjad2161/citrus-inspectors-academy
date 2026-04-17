import { useState, useCallback, useEffect, useRef } from 'react';
import { AgeGroup, GameType } from '@/contexts/GameContext';

// Difficulty levels per game
export type DifficultyLevel = 'easy' | 'medium' | 'hard' | 'expert';

interface PerformanceEntry {
  game: GameType;
  correct: boolean;
  responseTimeMs: number;
  timestamp: number;
}

interface GameProfile {
  totalAttempts: number;
  correctAttempts: number;
  avgResponseTimeMs: number;
  streak: number;
  lastPlayed: number;
  difficulty: DifficultyLevel;
  masteryScore: number; // 0-100
}

interface AdaptiveState {
  profiles: Record<GameType, GameProfile>;
  overallMastery: number;
  suggestedNextGame: GameType | null;
  sessionStruggleCount: number;
  sessionSuccessCount: number;
  learningPath: GameType[];
  encouragementNeeded: boolean;
}

const STORAGE_KEY = 'citrus-adaptive-ai';

const defaultProfile: GameProfile = {
  totalAttempts: 0, correctAttempts: 0, avgResponseTimeMs: 0,
  streak: 0, lastPlayed: 0, difficulty: 'easy', masteryScore: 0,
};

const allGames: GameType[] = ['visualId', 'matching', 'letterBox', 'sorting', 'memory', 'bossMode', 'juiceSqueeze', 'trivia', 'puzzle', 'creative'];

// Cap on how many recent performance entries we keep in memory.
// Prevents unbounded growth during long sessions.
const MAX_RECENT_ENTRIES = 200;

// Difficulty thresholds by age group
const difficultyConfig: Record<AgeGroup, { promotionThreshold: number; demotionThreshold: number; optionsCount: Record<DifficultyLevel, number>; timeLimit: Record<DifficultyLevel, number> }> = {
  toddler: {
    promotionThreshold: 70,
    demotionThreshold: 30,
    optionsCount: { easy: 2, medium: 3, hard: 3, expert: 4 },
    timeLimit: { easy: 30, medium: 25, hard: 20, expert: 15 },
  },
  young: {
    promotionThreshold: 75,
    demotionThreshold: 35,
    optionsCount: { easy: 3, medium: 4, hard: 4, expert: 5 },
    timeLimit: { easy: 25, medium: 20, hard: 15, expert: 12 },
  },
  middle: {
    promotionThreshold: 80,
    demotionThreshold: 40,
    optionsCount: { easy: 4, medium: 4, hard: 5, expert: 6 },
    timeLimit: { easy: 20, medium: 15, hard: 12, expert: 10 },
  },
  advanced: {
    promotionThreshold: 85,
    demotionThreshold: 45,
    optionsCount: { easy: 4, medium: 5, hard: 6, expert: 6 },
    timeLimit: { easy: 15, medium: 12, hard: 10, expert: 8 },
  },
};

const createDefaultState = (): AdaptiveState => {
  const profiles = {} as Record<GameType, GameProfile>;
  allGames.forEach(g => profiles[g] = { ...defaultProfile });
  return {
    profiles, overallMastery: 0, suggestedNextGame: null,
    sessionStruggleCount: 0, sessionSuccessCount: 0,
    learningPath: [], encouragementNeeded: false,
  };
};

// Merge a partial/legacy stored state onto the default state so every
// game in `allGames` has a fully-populated GameProfile. This prevents
// `undefined` profile crashes when new games are added after persistence
// or when stored data is from an older schema.
const normalizeState = (parsed: Partial<AdaptiveState> | null | undefined): AdaptiveState => {
  const base = createDefaultState();
  if (!parsed || typeof parsed !== 'object') return base;
  const storedProfiles = (parsed.profiles ?? {}) as Partial<Record<GameType, Partial<GameProfile>>>;
  const profiles = {} as Record<GameType, GameProfile>;
  allGames.forEach(g => {
    profiles[g] = { ...defaultProfile, ...(storedProfiles[g] ?? {}) };
  });
  return {
    ...base,
    ...parsed,
    profiles,
  };
};

const loadState = (): AdaptiveState => {
  if (typeof window === 'undefined') return createDefaultState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return normalizeState(JSON.parse(raw));
  } catch { /* storage may be unavailable or contain invalid JSON */ }
  return createDefaultState();
};

export function useAdaptiveAI(ageGroup: AgeGroup | null) {
  const [state, setState] = useState<AdaptiveState>(loadState);
  const recentEntries = useRef<PerformanceEntry[]>([]);
  const age = ageGroup || 'young';

  // Persist
  useEffect(() => {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // storage may be unavailable or quota exceeded; fail silently
    }
  }, [state]);

  // Record an answer
  const recordAnswer = useCallback((game: GameType, correct: boolean, responseTimeMs: number = 3000) => {
    recentEntries.current.push({ game, correct, responseTimeMs, timestamp: Date.now() });
    // Keep only the most recent entries to bound memory usage over long sessions
    if (recentEntries.current.length > MAX_RECENT_ENTRIES) {
      recentEntries.current = recentEntries.current.slice(-MAX_RECENT_ENTRIES);
    }

    setState(prev => {
      // Defensive: if a game is missing from stored profiles (e.g. added after
      // persistence), fall back to the default profile instead of spreading undefined.
      const profile = { ...defaultProfile, ...(prev.profiles[game] ?? {}) };
      profile.totalAttempts++;
      if (correct) {
        profile.correctAttempts++;
        profile.streak++;
      } else {
        profile.streak = 0;
      }
      profile.avgResponseTimeMs = profile.totalAttempts === 1 
        ? responseTimeMs 
        : (profile.avgResponseTimeMs * (profile.totalAttempts - 1) + responseTimeMs) / profile.totalAttempts;
      profile.lastPlayed = Date.now();

      // Calculate mastery (accuracy * speed factor * consistency)
      const accuracy = profile.totalAttempts > 0 ? (profile.correctAttempts / profile.totalAttempts) * 100 : 0;
      const config = difficultyConfig[age];
      const timeFactor = Math.min(1, config.timeLimit[profile.difficulty] * 1000 / Math.max(profile.avgResponseTimeMs, 500));
      const consistencyBonus = Math.min(20, profile.streak * 4);
      profile.masteryScore = Math.min(100, Math.round(accuracy * 0.6 + timeFactor * 25 + consistencyBonus));

      // Difficulty adjustment
      if (profile.totalAttempts >= 3) {
        const recentAccuracy = getRecentAccuracy(recentEntries.current, game, 5);
        if (recentAccuracy >= config.promotionThreshold && profile.difficulty !== 'expert') {
          const levels: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
          const idx = levels.indexOf(profile.difficulty);
          if (idx < levels.length - 1) profile.difficulty = levels[idx + 1];
        } else if (recentAccuracy <= config.demotionThreshold && profile.difficulty !== 'easy') {
          const levels: DifficultyLevel[] = ['easy', 'medium', 'hard', 'expert'];
          const idx = levels.indexOf(profile.difficulty);
          if (idx > 0) profile.difficulty = levels[idx - 1];
        }
      }

      const newProfiles = { ...prev.profiles, [game]: profile };

      // Overall mastery
      const masteries = Object.values(newProfiles).map(p => p.masteryScore);
      const overallMastery = Math.round(masteries.reduce((a, b) => a + b, 0) / masteries.length);

      // Suggest next game (weakest or least played)
      const sorted = allGames
        .map(g => ({ game: g, score: newProfiles[g].masteryScore, played: newProfiles[g].totalAttempts }))
        .sort((a, b) => {
          if (a.played === 0 && b.played > 0) return -1;
          if (b.played === 0 && a.played > 0) return 1;
          return a.score - b.score;
        });
      const suggestedNextGame = sorted[0]?.game || null;

      // Encouragement detection
      const sessionStruggleCount = correct ? prev.sessionStruggleCount : prev.sessionStruggleCount + 1;
      const sessionSuccessCount = correct ? prev.sessionSuccessCount + 1 : prev.sessionSuccessCount;
      const encouragementNeeded = sessionStruggleCount >= 3 && sessionStruggleCount > sessionSuccessCount;

      // Learning path - ordered by mastery (lowest first)
      const learningPath = [...sorted].slice(0, 4).map(s => s.game);

      return {
        profiles: newProfiles, overallMastery, suggestedNextGame,
        sessionStruggleCount, sessionSuccessCount,
        learningPath, encouragementNeeded,
      };
    });
  }, [age]);

  // Get current difficulty config for a game
  const getGameConfig = useCallback((game: GameType) => {
    const profile = state.profiles[game];
    const config = difficultyConfig[age];
    return {
      difficulty: profile.difficulty,
      optionsCount: config.optionsCount[profile.difficulty],
      timeLimitSeconds: config.timeLimit[profile.difficulty],
      masteryScore: profile.masteryScore,
      streak: profile.streak,
    };
  }, [state.profiles, age]);

  // Reset session counters
  const resetSession = useCallback(() => {
    setState(prev => ({ ...prev, sessionStruggleCount: 0, sessionSuccessCount: 0, encouragementNeeded: false }));
    recentEntries.current = [];
  }, []);

  // Get mastery breakdown for dashboard
  const getMasteryBreakdown = useCallback(() => {
    return allGames.map(game => ({
      game,
      ...state.profiles[game],
    }));
  }, [state.profiles]);

  return {
    recordAnswer,
    getGameConfig,
    resetSession,
    getMasteryBreakdown,
    overallMastery: state.overallMastery,
    suggestedNextGame: state.suggestedNextGame,
    learningPath: state.learningPath,
    encouragementNeeded: state.encouragementNeeded,
    profiles: state.profiles,
  };
}

function getRecentAccuracy(entries: PerformanceEntry[], game: GameType, count: number): number {
  const gameEntries = entries.filter(e => e.game === game).slice(-count);
  if (gameEntries.length === 0) return 50;
  return (gameEntries.filter(e => e.correct).length / gameEntries.length) * 100;
}

// Difficulty display helpers
export const difficultyLabels: Record<DifficultyLevel, Record<string, string>> = {
  easy: { he: 'קל', ar: 'سهل', en: 'Easy' },
  medium: { he: 'בינוני', ar: 'متوسط', en: 'Medium' },
  hard: { he: 'קשה', ar: 'صعب', en: 'Hard' },
  expert: { he: 'מומחה', ar: 'خبير', en: 'Expert' },
};

export const difficultyColors: Record<DifficultyLevel, string> = {
  easy: 'hsl(142, 71%, 45%)',
  medium: 'hsl(38, 92%, 50%)',
  hard: 'hsl(0, 84%, 60%)',
  expert: 'hsl(280, 87%, 55%)',
};
