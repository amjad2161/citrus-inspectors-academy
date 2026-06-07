import { useSyncExternalStore } from 'react';
import type { Language } from '../i18n/strings';
import { loadProgress, saveProgress } from '../progress/progressAdapter';

export type WorldId =
  | 'hub'
  | 'citrus'
  | 'logic'
  | 'anatomy'
  | 'garden'
  | 'animals'
  | 'music'
  | 'feelings'
  | 'language'
  | 'finale';

export interface AcademyState {
  language: Language;
  muted: boolean;
  reducedMotion: boolean;
  /** The world the camera currently rests at. */
  currentWorld: WorldId;
  /** The world the camera is travelling toward (drives CameraDirector). */
  targetWorld: WorldId;
  travelling: boolean;
  /** Stars earned across the academy (the universal progress currency). */
  stars: number;
  /** Interaction ids the child has completed at least once. */
  completed: string[];
  /** Short instructional prompt shown in the HUD for the active world. */
  hudPromptKey: string | null;
}

type Listener = () => void;

const prefersReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const persisted = loadProgress();

let state: AcademyState = {
  language: persisted.language ?? 'en',
  muted: persisted.muted ?? false,
  reducedMotion: prefersReducedMotion,
  currentWorld: 'hub',
  targetWorld: 'hub',
  travelling: false,
  stars: persisted.stars ?? 0,
  completed: persisted.completed ?? [],
  hudPromptKey: null,
};

const listeners = new Set<Listener>();

function emit() {
  for (const l of listeners) l();
}

function set(patch: Partial<AcademyState>) {
  state = { ...state, ...patch };
  saveProgress({
    language: state.language,
    muted: state.muted,
    stars: state.stars,
    completed: state.completed,
  });
  emit();
}

export const academyStore = {
  getState: () => state,
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },
  setLanguage(language: Language) {
    set({ language });
  },
  toggleMute() {
    set({ muted: !state.muted });
  },
  navigateTo(world: WorldId) {
    if (world === state.targetWorld) return;
    set({ targetWorld: world, travelling: true });
  },
  /** Called by the CameraDirector once it physically arrives at targetWorld. */
  arrive(world: WorldId) {
    if (state.currentWorld === world && !state.travelling) return;
    set({ currentWorld: world, travelling: false });
  },
  setHudPrompt(key: string | null) {
    if (state.hudPromptKey === key) return;
    set({ hudPromptKey: key });
  },
  addStars(n: number) {
    set({ stars: Math.max(0, state.stars + n) });
  },
  completeInteraction(id: string, reward = 0) {
    if (state.completed.includes(id)) {
      if (reward > 0) set({ stars: state.stars + reward });
      return;
    }
    set({ completed: [...state.completed, id], stars: state.stars + reward });
  },
  isComplete(id: string) {
    return state.completed.includes(id);
  },
};

/** Subscribe to a slice of academy state from any component (inside or outside Canvas). */
export function useAcademy<T>(selector: (s: AcademyState) => T): T {
  return useSyncExternalStore(
    academyStore.subscribe,
    () => selector(academyStore.getState()),
    () => selector(academyStore.getState()),
  );
}
