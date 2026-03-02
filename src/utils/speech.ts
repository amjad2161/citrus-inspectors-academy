// Text-to-Speech utility using Web Speech API

type Language = 'he' | 'ar' | 'en';

const languageVoiceMap: Record<Language, string[]> = {
  he: ['he-IL', 'he'],
  ar: ['ar-SA', 'ar-EG', 'ar'],
  en: ['en-US', 'en-GB', 'en'],
};

// Quality indicator substrings (case-insensitive) — higher index = lower priority
const HIGH_QUALITY_INDICATORS = ['Google', 'Microsoft', 'Natural', 'Premium'];

let voices: SpeechSynthesisVoice[] = [];

/**
 * Score a candidate voice for a given language: higher is better.
 * Priority order:
 *  1. Exact lang match (e.g. "he-IL")
 *  2. Non-local-service (online) voice
 *  3. Name contains a known quality indicator (Google, Microsoft, Natural, Premium)
 */
const scoreVoice = (voice: SpeechSynthesisVoice, primaryCode: string): number => {
  let score = 0;
  if (voice.lang === primaryCode) score += 100;
  if (!voice.localService) score += 50;
  const upperName = voice.name.toUpperCase();
  for (const indicator of HIGH_QUALITY_INDICATORS) {
    if (upperName.includes(indicator.toUpperCase())) {
      score += 10;
      break;
    }
  }
  return score;
};

const getBestVoice = (lang: Language): SpeechSynthesisVoice | null => {
  if (voices.length === 0 && typeof window !== 'undefined' && window.speechSynthesis) {
    voices = window.speechSynthesis.getVoices();
  }

  const langCodes = languageVoiceMap[lang];
  const primaryCode = langCodes[0]; // e.g. "he-IL"

  // Collect all voices whose lang starts with any accepted code for this language
  const candidates = voices.filter(v =>
    langCodes.some(code => v.lang === code || v.lang.startsWith(code + '-'))
  );

  if (candidates.length === 0) {
    // Last-resort fallback: prefix match (e.g. "he")
    return voices.find(v => v.lang.startsWith(lang)) ?? null;
  }

  // Sort by descending score for deterministic selection
  candidates.sort((a, b) => scoreVoice(b, primaryCode) - scoreVoice(a, primaryCode));
  return candidates[0];
};

// Load voices when they become available
if (typeof window !== 'undefined' && window.speechSynthesis) {
  const loadVoices = () => {
    voices = window.speechSynthesis.getVoices();
    if (import.meta.env.DEV) {
      const selected = getBestVoice('he');
      console.debug('[TTS] Available voices:', voices.map(v => `${v.name} (${v.lang}, local=${v.localService})`));
      console.debug('[TTS] Selected Hebrew voice:', selected ? `${selected.name} (${selected.lang})` : 'none');
    }
  };

  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

export const speak = (text: string, lang: Language): Promise<void> => {
  return new Promise((resolve, reject) => {
    if (!window.speechSynthesis) {
      reject(new Error('Speech synthesis not supported'));
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);

    const voice = getBestVoice(lang);
    if (voice) {
      utterance.voice = voice;
    }

    // Set language
    utterance.lang = languageVoiceMap[lang][0];

    // Adjust rate for clarity (slightly slower for kids, natural pitch)
    utterance.rate = 0.9;
    utterance.pitch = 1.0;
    utterance.volume = 1;

    utterance.onend = () => resolve();
    utterance.onerror = (e) => reject(e);

    window.speechSynthesis.speak(utterance);
  });
};

export const speakFruit = (fruitName: string, lang: Language): Promise<void> => {
  return speak(fruitName, lang);
};

export const isSpeechSupported = (): boolean => {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
};

export const cancelSpeech = (): void => {
  if (window.speechSynthesis) {
    window.speechSynthesis.cancel();
  }
};
