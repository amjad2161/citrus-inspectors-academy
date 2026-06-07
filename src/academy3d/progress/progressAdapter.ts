import type { Language } from '../i18n/strings';

export interface PersistedProgress {
  language?: Language;
  muted?: boolean;
  stars?: number;
  completed?: string[];
}

const KEY = 'kidgenius.academy3d.progress';

export function loadProgress(): PersistedProgress {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as PersistedProgress;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function saveProgress(progress: PersistedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(progress));
  } catch {
    // Storage may be unavailable (private mode / quota) — fail silently so the
    // experience keeps running.
  }
}
