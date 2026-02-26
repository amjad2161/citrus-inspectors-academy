// Simple sound effects using Web Audio API - no backend required
const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

export type SoundType = 'correct' | 'incorrect' | 'drop' | 'pickup' | 'complete' | 'click';
export type CategorySound = 'vitamin' | 'nutrition' | 'health' | 'fun' | 'history' | 'growing' | 'recipes';

export const playSound = (type: SoundType) => {
  if (!audioContext) return;
  
  const oscillator = audioContext.createOscillator();
  const gainNode = audioContext.createGain();
  
  oscillator.connect(gainNode);
  gainNode.connect(audioContext.destination);
  
  const now = audioContext.currentTime;
  
  switch (type) {
    case 'correct':
      // Happy ascending tone
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(523.25, now); // C5
      oscillator.frequency.setValueAtTime(659.25, now + 0.1); // E5
      oscillator.frequency.setValueAtTime(783.99, now + 0.2); // G5
      gainNode.gain.setValueAtTime(0.3, now);
      gainNode.gain.exponentialDecayTo?.(0.01, now + 0.4) || gainNode.gain.setValueAtTime(0.01, now + 0.4);
      oscillator.start(now);
      oscillator.stop(now + 0.4);
      break;
      
    case 'incorrect':
      // Descending buzz
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(200, now);
      oscillator.frequency.setValueAtTime(150, now + 0.15);
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.3);
      oscillator.start(now);
      oscillator.stop(now + 0.3);
      break;
      
    case 'drop':
      // Soft thud
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(150, now);
      oscillator.frequency.setValueAtTime(80, now + 0.1);
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.15);
      oscillator.start(now);
      oscillator.stop(now + 0.15);
      break;
      
    case 'pickup':
      // Quick pop
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(400, now);
      oscillator.frequency.setValueAtTime(600, now + 0.05);
      gainNode.gain.setValueAtTime(0.2, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.1);
      oscillator.start(now);
      oscillator.stop(now + 0.1);
      break;
      
    case 'complete':
      // Victory fanfare
      oscillator.type = 'sine';
      const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
      notes.forEach((freq, i) => {
        const noteOsc = audioContext.createOscillator();
        const noteGain = audioContext.createGain();
        noteOsc.connect(noteGain);
        noteGain.connect(audioContext.destination);
        noteOsc.type = 'sine';
        noteOsc.frequency.setValueAtTime(freq, now + i * 0.15);
        noteGain.gain.setValueAtTime(0.25, now + i * 0.15);
        noteGain.gain.setValueAtTime(0.01, now + i * 0.15 + 0.2);
        noteOsc.start(now + i * 0.15);
        noteOsc.stop(now + i * 0.15 + 0.25);
      });
      return; // Early return since we handle this differently
      
    case 'click':
      // Soft click
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(800, now);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.05);
      oscillator.start(now);
      oscillator.stop(now + 0.05);
      break;
  }
};

// Category-specific sound effects for trivia
export const playCategorySound = (category: CategorySound) => {
  if (!audioContext) return;
  
  const now = audioContext.currentTime;
  
  switch (category) {
    case 'vitamin':
      // Energetic sparkle - ascending arpeggio
      playArpeggio([523.25, 659.25, 783.99, 1046.50], 'sine', 0.08, 0.25);
      break;
      
    case 'nutrition':
      // Fresh crisp sound - like biting into something
      playChord([440, 554.37, 659.25], 'sine', 0.15, 0.2);
      break;
      
    case 'health':
      // Heartbeat pulse - two gentle thumps
      playHeartbeat();
      break;
      
    case 'fun':
      // Playful bouncy sound
      playBounce();
      break;
      
    case 'history':
      // Ancient mystical tone - deep resonant sound
      playMystical();
      break;
      
    case 'growing':
      // Nature growth sound - rising tone with shimmer
      playGrowth();
      break;
      
    case 'recipes':
      // Kitchen sizzle/chime
      playKitchen();
      break;
  }
};

// Helper functions for complex sounds
const playArpeggio = (notes: number[], type: OscillatorType, delay: number, volume: number) => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  notes.forEach((freq, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now + i * delay);
    gain.gain.setValueAtTime(volume, now + i * delay);
    gain.gain.setValueAtTime(0.01, now + i * delay + 0.15);
    osc.start(now + i * delay);
    osc.stop(now + i * delay + 0.2);
  });
};

const playChord = (notes: number[], type: OscillatorType, duration: number, volume: number) => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  notes.forEach((freq) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.linearRampToValueAtTime(0.01, now + duration);
    osc.start(now);
    osc.stop(now + duration);
  });
};

const playHeartbeat = () => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  // First beat (louder)
  const osc1 = audioContext.createOscillator();
  const gain1 = audioContext.createGain();
  osc1.connect(gain1);
  gain1.connect(audioContext.destination);
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(80, now);
  osc1.frequency.setValueAtTime(60, now + 0.1);
  gain1.gain.setValueAtTime(0.3, now);
  gain1.gain.setValueAtTime(0.01, now + 0.15);
  osc1.start(now);
  osc1.stop(now + 0.15);
  
  // Second beat (softer)
  const osc2 = audioContext.createOscillator();
  const gain2 = audioContext.createGain();
  osc2.connect(gain2);
  gain2.connect(audioContext.destination);
  osc2.type = 'sine';
  osc2.frequency.setValueAtTime(70, now + 0.2);
  osc2.frequency.setValueAtTime(50, now + 0.3);
  gain2.gain.setValueAtTime(0.2, now + 0.2);
  gain2.gain.setValueAtTime(0.01, now + 0.35);
  osc2.start(now + 0.2);
  osc2.stop(now + 0.35);
};

const playBounce = () => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  const bounceNotes = [300, 450, 350, 500, 400];
  bounceNotes.forEach((freq, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + i * 0.06);
    gain.gain.setValueAtTime(0.2 - i * 0.03, now + i * 0.06);
    gain.gain.setValueAtTime(0.01, now + i * 0.06 + 0.08);
    osc.start(now + i * 0.06);
    osc.stop(now + i * 0.06 + 0.1);
  });
};

const playMystical = () => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  // Deep drone
  const osc1 = audioContext.createOscillator();
  const gain1 = audioContext.createGain();
  osc1.connect(gain1);
  gain1.connect(audioContext.destination);
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(110, now);
  gain1.gain.setValueAtTime(0.2, now);
  gain1.gain.linearRampToValueAtTime(0.01, now + 0.5);
  osc1.start(now);
  osc1.stop(now + 0.5);
  
  // Shimmer overtone
  const osc2 = audioContext.createOscillator();
  const gain2 = audioContext.createGain();
  osc2.connect(gain2);
  gain2.connect(audioContext.destination);
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(330, now + 0.1);
  gain2.gain.setValueAtTime(0.1, now + 0.1);
  gain2.gain.linearRampToValueAtTime(0.01, now + 0.4);
  osc2.start(now + 0.1);
  osc2.stop(now + 0.4);
};

const playGrowth = () => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  // Rising tone like something growing
  const osc = audioContext.createOscillator();
  const gain = audioContext.createGain();
  osc.connect(gain);
  gain.connect(audioContext.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(200, now);
  osc.frequency.exponentialRampToValueAtTime(600, now + 0.3);
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.linearRampToValueAtTime(0.25, now + 0.15);
  gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
  osc.start(now);
  osc.stop(now + 0.4);
  
  // Sparkle at the end
  setTimeout(() => {
    if (!audioContext) return;
    const sparkle = audioContext.createOscillator();
    const sparkleGain = audioContext.createGain();
    sparkle.connect(sparkleGain);
    sparkleGain.connect(audioContext.destination);
    sparkle.type = 'sine';
    sparkle.frequency.setValueAtTime(1200, audioContext.currentTime);
    sparkleGain.gain.setValueAtTime(0.1, audioContext.currentTime);
    sparkleGain.gain.setValueAtTime(0.01, audioContext.currentTime + 0.1);
    sparkle.start(audioContext.currentTime);
    sparkle.stop(audioContext.currentTime + 0.1);
  }, 250);
};

const playKitchen = () => {
  if (!audioContext) return;
  const now = audioContext.currentTime;
  
  // Sizzle effect - white noise burst
  const bufferSize = audioContext.sampleRate * 0.15;
  const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * 0.3;
  }
  
  const noise = audioContext.createBufferSource();
  const noiseGain = audioContext.createGain();
  const filter = audioContext.createBiquadFilter();
  
  noise.buffer = buffer;
  filter.type = 'highpass';
  filter.frequency.setValueAtTime(3000, now);
  
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioContext.destination);
  
  noiseGain.gain.setValueAtTime(0.15, now);
  noiseGain.gain.linearRampToValueAtTime(0.01, now + 0.15);
  
  noise.start(now);
  noise.stop(now + 0.15);
  
  // Chime after sizzle
  const chime = audioContext.createOscillator();
  const chimeGain = audioContext.createGain();
  chime.connect(chimeGain);
  chimeGain.connect(audioContext.destination);
  chime.type = 'sine';
  chime.frequency.setValueAtTime(880, now + 0.1);
  chimeGain.gain.setValueAtTime(0.15, now + 0.1);
  chimeGain.gain.linearRampToValueAtTime(0.01, now + 0.3);
  chime.start(now + 0.1);
  chime.stop(now + 0.3);
};

// Discovery sound - magical reveal with sparkle cascade
export const playDiscoverySound = () => {
  if (!audioContext) return;
  const now = audioContext.currentTime;

  // Magical rising sweep
  const sweep = audioContext.createOscillator();
  const sweepGain = audioContext.createGain();
  sweep.connect(sweepGain);
  sweepGain.connect(audioContext.destination);
  sweep.type = 'sine';
  sweep.frequency.setValueAtTime(300, now);
  sweep.frequency.exponentialRampToValueAtTime(900, now + 0.3);
  sweepGain.gain.setValueAtTime(0.2, now);
  sweepGain.gain.linearRampToValueAtTime(0.01, now + 0.4);
  sweep.start(now);
  sweep.stop(now + 0.4);

  // Sparkle cascade
  const sparkleNotes = [1047, 1319, 1568, 2093, 1568, 2093];
  sparkleNotes.forEach((freq, i) => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(audioContext.destination);
    osc.type = 'sine';
    const t = now + 0.25 + i * 0.07;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.15 - i * 0.02, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.12);
    osc.start(t);
    osc.stop(t + 0.15);
  });

  // Deep confirmation tone
  const confirm = audioContext.createOscillator();
  const confirmGain = audioContext.createGain();
  confirm.connect(confirmGain);
  confirmGain.connect(audioContext.destination);
  confirm.type = 'triangle';
  confirm.frequency.setValueAtTime(262, now + 0.5);
  confirmGain.gain.setValueAtTime(0.2, now + 0.5);
  confirmGain.gain.linearRampToValueAtTime(0.01, now + 0.9);
  confirm.start(now + 0.5);
  confirm.stop(now + 0.9);
};

// Resume audio context on user interaction (required by browsers)
export const initAudio = () => {
  if (audioContext?.state === 'suspended') {
    audioContext.resume();
  }
};
