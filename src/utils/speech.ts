// Text-to-Speech utility using Web Speech API

type Language = 'he' | 'ar' | 'en';

const languageVoiceMap: Record<Language, string[]> = {
  he: ['he-IL', 'he'],
  ar: ['ar-SA', 'ar-EG', 'ar'],
  en: ['en-US', 'en-GB', 'en'],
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

const getBestVoice = (lang: Language): SpeechSynthesisVoice | null => {
  if (voices.length === 0) {
    voices = window.speechSynthesis.getVoices();
  }
  
  const langCodes = languageVoiceMap[lang];
  
  for (const code of langCodes) {
    const voice = voices.find(v => v.lang.startsWith(code));
    if (voice) return voice;
  }
  
  // Fallback to any voice with matching prefix
  const fallback = voices.find(v => v.lang.startsWith(lang));
  return fallback || null;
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
    utterance.lang = languageVoiceMap[lang][0];
    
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
