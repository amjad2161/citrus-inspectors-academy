// Professional sound effects using Web Audio API with warm, musical tones
let audioContext: AudioContext | null = null;

const getCtx = (): AudioContext | null => {
  if (!audioContext && typeof window !== 'undefined') {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

export type SoundType = 'correct' | 'incorrect' | 'drop' | 'pickup' | 'complete' | 'click' | 'cardHover' | 'cardSelect' | 'transition' | 'gateOpen';
export type CategorySound = 'vitamin' | 'nutrition' | 'health' | 'fun' | 'history' | 'growing' | 'recipes';

// Create a soft reverb-like tail using delay nodes
const addWarmth = (ctx: AudioContext, source: AudioNode, volume = 0.08) => {
  const delay = ctx.createDelay();
  const feedback = ctx.createGain();
  const wetGain = ctx.createGain();
  delay.delayTime.value = 0.06;
  feedback.gain.value = 0.25;
  wetGain.gain.value = volume;
  source.connect(delay);
  delay.connect(feedback);
  feedback.connect(delay);
  delay.connect(wetGain);
  wetGain.connect(ctx.destination);
};

// Play a warm note with harmonics
const warmNote = (ctx: AudioContext, freq: number, time: number, duration: number, vol: number) => {
  // Fundamental
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  gain.gain.setValueAtTime(vol, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  addWarmth(ctx, gain, vol * 0.3);
  osc.start(time);
  osc.stop(time + duration + 0.1);

  // Soft octave harmonic
  const harm = ctx.createOscillator();
  const harmGain = ctx.createGain();
  harm.type = 'sine';
  harm.frequency.setValueAtTime(freq * 2, time);
  harmGain.gain.setValueAtTime(vol * 0.15, time);
  harmGain.gain.exponentialRampToValueAtTime(0.001, time + duration * 0.7);
  harm.connect(harmGain);
  harmGain.connect(ctx.destination);
  harm.start(time);
  harm.stop(time + duration + 0.1);
};

export const playSound = (type: SoundType) => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  
  const now = ctx.currentTime;
  
  switch (type) {
    case 'correct': {
      // Warm major triad arpeggio (C-E-G)
      warmNote(ctx, 523.25, now, 0.35, 0.18);
      warmNote(ctx, 659.25, now + 0.08, 0.3, 0.16);
      warmNote(ctx, 783.99, now + 0.16, 0.35, 0.2);
      break;
    }
      
    case 'incorrect': {
      // Gentle descending minor second
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.25);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.35);
      break;
    }
      
    case 'drop': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.2);
      break;
    }
      
    case 'pickup': {
      warmNote(ctx, 440, now, 0.12, 0.12);
      warmNote(ctx, 660, now + 0.04, 0.1, 0.1);
      break;
    }

    case 'click': {
      // Soft tap - very short sine blip
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(900, now);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.03);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.06);
      break;
    }

    case 'cardHover': {
      // Subtle crystalline ping
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      addWarmth(ctx, gain, 0.02);
      osc.start(now);
      osc.stop(now + 0.12);
      break;
    }

    case 'cardSelect': {
      // Musical chime - ascending fifth with shimmer
      warmNote(ctx, 587.33, now, 0.25, 0.14); // D5
      warmNote(ctx, 880, now + 0.06, 0.3, 0.16); // A5

      // Tiny shimmer sparkle
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(2400, now + 0.12);
      shimmerGain.gain.setValueAtTime(0.03, now + 0.12);
      shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(ctx.destination);
      shimmer.start(now + 0.12);
      shimmer.stop(now + 0.3);
      break;
    }

    case 'transition': {
      // Swoosh + warm chord — cinematic but brief
      // White noise swoosh
      const bufferSize = ctx.sampleRate * 0.2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      const noiseGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      noise.buffer = buffer;
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(2000, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 0.2);
      filter.Q.value = 0.5;
      noiseGain.gain.setValueAtTime(0.06, now);
      noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.25);

      // Warm landing chord
      warmNote(ctx, 392, now + 0.1, 0.4, 0.1);  // G4
      warmNote(ctx, 493.88, now + 0.13, 0.38, 0.08); // B4
      warmNote(ctx, 587.33, now + 0.16, 0.35, 0.1); // D5
      break;
    }

    case 'gateOpen': {
      // Rising magical sweep
      const sweep = ctx.createOscillator();
      const sweepGain = ctx.createGain();
      sweep.type = 'sine';
      sweep.frequency.setValueAtTime(200, now);
      sweep.frequency.exponentialRampToValueAtTime(800, now + 0.5);
      sweepGain.gain.setValueAtTime(0.08, now);
      sweepGain.gain.setValueAtTime(0.12, now + 0.25);
      sweepGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      sweep.connect(sweepGain);
      sweepGain.connect(ctx.destination);
      addWarmth(ctx, sweepGain, 0.05);
      sweep.start(now);
      sweep.stop(now + 0.65);

      // Resolution chord
      warmNote(ctx, 523.25, now + 0.4, 0.5, 0.12);
      warmNote(ctx, 659.25, now + 0.45, 0.45, 0.1);
      warmNote(ctx, 783.99, now + 0.5, 0.4, 0.12);
      break;
    }
      
    case 'complete': {
      // Celebratory arpeggio with warm harmonics
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => {
        warmNote(ctx, freq, now + i * 0.12, 0.4, 0.15 + i * 0.02);
      });
      // Final shimmer
      const shimmer = ctx.createOscillator();
      const shimmerGain = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(2093, now + 0.5);
      shimmerGain.gain.setValueAtTime(0.04, now + 0.5);
      shimmerGain.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(ctx.destination);
      shimmer.start(now + 0.5);
      shimmer.stop(now + 1);
      break;
    }
  }
};

// Category-specific sound effects for trivia
export const playCategorySound = (category: CategorySound) => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  
  switch (category) {
    case 'vitamin':
      playSound('correct');
      break;
    case 'nutrition':
      playSound('pickup');
      break;
    case 'health':
      playSound('complete');
      break;
    case 'fun':
      playSound('cardSelect');
      break;
    case 'history':
      playSound('transition');
      break;
    case 'growing':
      playSound('gateOpen');
      break;
    case 'recipes':
      playSound('click');
      break;
  }
};

// Discovery sound
export const playDiscoverySound = () => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  
  const now = ctx.currentTime;
  // Rising sweep
  warmNote(ctx, 392, now, 0.3, 0.12);
  warmNote(ctx, 523.25, now + 0.1, 0.3, 0.14);
  warmNote(ctx, 659.25, now + 0.2, 0.3, 0.16);
  warmNote(ctx, 783.99, now + 0.3, 0.4, 0.18);
  warmNote(ctx, 1046.50, now + 0.4, 0.5, 0.2);
};

// Resume audio context on user interaction (required by browsers)
export const initAudio = () => {
  const ctx = getCtx();
  if (ctx?.state === 'suspended') {
    ctx.resume();
  }
};
