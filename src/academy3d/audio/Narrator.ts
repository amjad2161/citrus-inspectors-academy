import type { Language } from '../i18n/strings';
import { academyStore } from '../state/store';
import { audio } from './AudioManager';

const BCP47: Record<Language, string> = {
  en: 'en-US',
  he: 'he-IL',
  ar: 'ar-SA',
};

// Friendly narration uses the browser's built-in speech synthesis — no audio
// files required. It degrades silently where the API is unavailable.
class Narrator {
  private get synth(): SpeechSynthesis | null {
    if (typeof window === 'undefined') return null;
    return window.speechSynthesis ?? null;
  }

  private pickVoice(lang: Language): SpeechSynthesisVoice | null {
    const synth = this.synth;
    if (!synth) return null;
    const voices = synth.getVoices();
    if (!voices.length) return null;
    const want = BCP47[lang].toLowerCase();
    const short = lang.toLowerCase();
    return (
      voices.find((v) => v.lang.toLowerCase() === want) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(short)) ||
      null
    );
  }

  speak(text: string, lang: Language) {
    const synth = this.synth;
    if (!synth) return;
    if (academyStore.getState().muted) return;
    try {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = BCP47[lang];
      const voice = this.pickVoice(lang);
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.pitch = 1.08;
      u.volume = 1;
      audio.duckHold();
      u.onend = () => audio.duckRelease();
      u.onerror = () => audio.duckRelease();
      synth.speak(u);
    } catch {
      audio.duckRelease();
    }
  }

  stop() {
    try {
      this.synth?.cancel();
    } catch {
      /* noop */
    }
    audio.duckRelease();
  }
}

export const narrator = new Narrator();
