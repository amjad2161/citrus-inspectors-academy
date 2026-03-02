// Text-to-Speech utility using Web Speech API

type Language = 'he' | 'ar' | 'en';

// Enable to log available voices and selection to the console.
// Set VITE_TTS_DEBUG=true in your .env to enable.
const TTS_DEBUG = import.meta.env.VITE_TTS_DEBUG === 'true';

/**
 * Voice quality markers used to score voices.
 * Voices whose names contain these strings (case-insensitive) are preferred
 * as they typically indicate higher-quality synthesis engines.
 */
const QUALITY_MARKERS = ['google', 'microsoft', 'natural', 'premium', 'enhanced'];

const languageBCP47: Record<Language, string> = {
  he: 'he-IL',
  ar: 'ar-SA',
  en: 'en-US',
};

let voices: SpeechSynthesisVoice[] = [];

// Load voices when they become available
if (typeof window !== 'undefined' && window.speechSynthesis) {
  const loadVoices = () => {
    voices = window.speechSynthesis.getVoices();
  };
  
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

/** Score a voice: higher = better. */
const scoreVoice = (v: SpeechSynthesisVoice): number => {
  let score = 0;
  // Non-localService voices tend to be higher quality
  if (!v.localService) score += 10;
  const nameLower = v.name.toLowerCase();
  for (const marker of QUALITY_MARKERS) {
    if (nameLower.includes(marker)) { score += 5; break; }
  }
  return score;
};

const getBestVoice = (lang: Language): SpeechSynthesisVoice | null => {
  if (voices.length === 0) {
    voices = window.speechSynthesis.getVoices();
  }

  if (TTS_DEBUG) {
    console.debug('[TTS] Available voices:', voices.map(v => `${v.name} (${v.lang}, local=${v.localService})`));
  }

  const bcp47 = languageBCP47[lang];

  // 1. Exact BCP-47 match (e.g. he-IL), sorted by quality score descending
  const exactMatches = voices
    .filter(v => v.lang === bcp47)
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
  if (exactMatches.length > 0) {
    if (TTS_DEBUG) console.debug('[TTS] Selected (exact):', exactMatches[0].name);
    return exactMatches[0];
  }

  // 2. Prefix match on the language subtag only (e.g. he-*)
  const langPrefix = bcp47.split('-')[0];
  const prefixMatches = voices
    .filter(v => v.lang.startsWith(langPrefix + '-') || v.lang === langPrefix)
    .sort((a, b) => scoreVoice(b) - scoreVoice(a));
  if (prefixMatches.length > 0) {
    if (TTS_DEBUG) console.debug('[TTS] Selected (prefix):', prefixMatches[0].name);
    return prefixMatches[0];
  }

  if (TTS_DEBUG) console.debug('[TTS] No voice found for', lang);
  return null;
};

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
    utterance.lang = languageBCP47[lang];
    
    // Adjust rate for clarity (slightly slower for kids)
    utterance.rate = 0.9;
    utterance.pitch = 1.1;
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
