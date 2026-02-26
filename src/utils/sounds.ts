// Simple sound effects using Web Audio API - no backend required
const audioContext = typeof window !== 'undefined' ? new (window.AudioContext || (window as any).webkitAudioContext)() : null;

export type SoundType = 'correct' | 'incorrect' | 'drop' | 'pickup' | 'complete' | 'click' | 'gameStart' | 'timerWarning' | 'combo' | 'levelUp' | 'cardFlip' | 'squeeze' | 'whoosh' | 'starCollect';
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

    case 'gameStart': {
      // Epic rising sweep + fanfare
      oscillator.type = 'sawtooth';
      oscillator.frequency.setValueAtTime(100, now);
      oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.4);
      gainNode.gain.setValueAtTime(0.12, now);
      gainNode.gain.linearRampToValueAtTime(0.01, now + 0.5);
      oscillator.start(now);
      oscillator.stop(now + 0.5);
      // Fanfare notes
      const fanfare = [523, 659, 784, 1047, 784, 1047];
      fanfare.forEach((freq, i) => {
        const o = audioContext.createOscillator();
        const g = audioContext.createGain();
        o.connect(g); g.connect(audioContext.destination);
        o.type = 'sine';
        const t = now + 0.35 + i * 0.1;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.18 - i * 0.02, t);
        g.gain.linearRampToValueAtTime(0.01, t + 0.18);
        o.start(t); o.stop(t + 0.2);
      });
      return;
    }

    case 'timerWarning': {
      // Urgent ticking - two short beeps
      oscillator.type = 'square';
      oscillator.frequency.setValueAtTime(880, now);
      gainNode.gain.setValueAtTime(0.08, now);
      gainNode.gain.setValueAtTime(0.01, now + 0.05);
      oscillator.start(now);
      oscillator.stop(now + 0.05);
      const tick2 = audioContext.createOscillator();
      const tg2 = audioContext.createGain();
      tick2.connect(tg2); tg2.connect(audioContext.destination);
      tick2.type = 'square';
      tick2.frequency.setValueAtTime(880, now + 0.12);
      tg2.gain.setValueAtTime(0.08, now + 0.12);
      tg2.gain.setValueAtTime(0.01, now + 0.17);
      tick2.start(now + 0.12); tick2.stop(now + 0.17);
      return;
    }

    case 'combo': {
      // Rising sparkle cascade - pitch depends on nothing external, just sounds exciting
      const comboNotes = [660, 880, 1100, 1320, 1540];
      comboNotes.forEach((freq, i) => {
        const o = audioContext.createOscillator();
        const g = audioContext.createGain();
        o.connect(g); g.connect(audioContext.destination);
        o.type = 'sine';
        const t = now + i * 0.05;
        o.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.12, t);
        g.gain.linearRampToValueAtTime(0.01, t + 0.1);
        o.start(t); o.stop(t + 0.12);
      });
      return;
    }

    case 'levelUp': {
      // Triumphant chord progression
      const chords = [
        [262, 330, 392],   // C major
        [294, 370, 440],   // D major
        [330, 415, 494],   // E major
      ];
      chords.forEach((chord, ci) => {
        chord.forEach(freq => {
          const o = audioContext.createOscillator();
          const g = audioContext.createGain();
          o.connect(g); g.connect(audioContext.destination);
          o.type = 'sine';
          const t = now + ci * 0.25;
          o.frequency.setValueAtTime(freq, t);
          g.gain.setValueAtTime(0.12, t);
          g.gain.linearRampToValueAtTime(0.01, t + 0.35);
          o.start(t); o.stop(t + 0.4);
        });
      });
      // Final high sparkle
      const sparkle = audioContext.createOscillator();
      const sg = audioContext.createGain();
      sparkle.connect(sg); sg.connect(audioContext.destination);
      sparkle.type = 'sine';
      sparkle.frequency.setValueAtTime(1568, now + 0.7);
      sg.gain.setValueAtTime(0.15, now + 0.7);
      sg.gain.linearRampToValueAtTime(0.01, now + 1.0);
      sparkle.start(now + 0.7); sparkle.stop(now + 1.0);
      return;
    }

    case 'cardFlip': {
      // Quick swoosh + tap
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(300, now);
      oscillator.frequency.exponentialRampToValueAtTime(1200, now + 0.06);
      gainNode.gain.setValueAtTime(0.1, now);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      oscillator.start(now);
      oscillator.stop(now + 0.08);
      break;
    }

    case 'squeeze': {
      // Juicy squish sound
      const buf = audioContext.createBuffer(1, audioContext.sampleRate * 0.1, audioContext.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * 0.3;
      const n = audioContext.createBufferSource();
      const ng = audioContext.createGain();
      const f = audioContext.createBiquadFilter();
      n.buffer = buf; f.type = 'lowpass'; f.frequency.setValueAtTime(600, now);
      n.connect(f); f.connect(ng); ng.connect(audioContext.destination);
      ng.gain.setValueAtTime(0.15, now);
      ng.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      n.start(now); n.stop(now + 0.1);
      // Bubble pop
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(500, now + 0.03);
      oscillator.frequency.exponentialRampToValueAtTime(200, now + 0.1);
      gainNode.gain.setValueAtTime(0.1, now + 0.03);
      gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.1);
      oscillator.start(now + 0.03);
      oscillator.stop(now + 0.1);
      return;
    }

    case 'whoosh': {
      // Swoosh for transitions
      const wBuf = audioContext.createBuffer(1, audioContext.sampleRate * 0.2, audioContext.sampleRate);
      const wD = wBuf.getChannelData(0);
      for (let i = 0; i < wD.length; i++) wD[i] = (Math.random() * 2 - 1);
      const wN = audioContext.createBufferSource();
      const wG = audioContext.createGain();
      const wF = audioContext.createBiquadFilter();
      wN.buffer = wBuf; wF.type = 'bandpass';
      wF.frequency.setValueAtTime(300, now);
      wF.frequency.exponentialRampToValueAtTime(2000, now + 0.1);
      wF.frequency.exponentialRampToValueAtTime(300, now + 0.2);
      wN.connect(wF); wF.connect(wG); wG.connect(audioContext.destination);
      wG.gain.setValueAtTime(0.01, now);
      wG.gain.linearRampToValueAtTime(0.12, now + 0.08);
      wG.gain.linearRampToValueAtTime(0.01, now + 0.2);
      wN.start(now); wN.stop(now + 0.2);
      return;
    }

    case 'starCollect': {
      // Magical star pickup - ding + shimmer
      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(1200, now);
      oscillator.frequency.setValueAtTime(1600, now + 0.05);
      oscillator.frequency.setValueAtTime(2000, now + 0.1);
      gainNode.gain.setValueAtTime(0.15, now);
      gainNode.gain.linearRampToValueAtTime(0.01, now + 0.2);
      oscillator.start(now);
      oscillator.stop(now + 0.2);
      // Shimmer trail
      const sh = audioContext.createOscillator();
      const shg = audioContext.createGain();
      sh.connect(shg); shg.connect(audioContext.destination);
      sh.type = 'triangle';
      sh.frequency.setValueAtTime(2400, now + 0.1);
      shg.gain.setValueAtTime(0.08, now + 0.1);
      shg.gain.linearRampToValueAtTime(0.01, now + 0.3);
      sh.start(now + 0.1); sh.stop(now + 0.3);
      return;
    }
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

// ─── Journey ambient sounds ───

interface JourneyAudio {
  stop: () => void;
}

// Footstep sounds - rhythmic crunchy steps on dirt
export const startFootsteps = (): JourneyAudio => {
  if (!audioContext) return { stop: () => {} };
  
  let active = true;
  let timeoutId: ReturnType<typeof setTimeout>;

  const playStep = () => {
    if (!active || !audioContext) return;

    const now = audioContext.currentTime;
    
    // Noise burst for crunch
    const bufferSize = audioContext.sampleRate * 0.06;
    const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.4;
    }
    
    const noise = audioContext.createBufferSource();
    const noiseGain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    
    noise.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(800 + Math.random() * 400, now);
    filter.Q.setValueAtTime(1.5, now);
    
    noise.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(audioContext.destination);
    
    noiseGain.gain.setValueAtTime(0.12, now);
    noiseGain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
    
    noise.start(now);
    noise.stop(now + 0.08);
    
    // Low thud
    const thud = audioContext.createOscillator();
    const thudGain = audioContext.createGain();
    thud.connect(thudGain);
    thudGain.connect(audioContext.destination);
    thud.type = 'sine';
    thud.frequency.setValueAtTime(80 + Math.random() * 20, now);
    thud.frequency.exponentialRampToValueAtTime(40, now + 0.06);
    thudGain.gain.setValueAtTime(0.08, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    thud.start(now);
    thud.stop(now + 0.08);
    
    // Schedule next step with slight variation
    const interval = 280 + Math.random() * 40;
    timeoutId = setTimeout(playStep, interval);
  };
  
  playStep();
  
  return {
    stop: () => {
      active = false;
      clearTimeout(timeoutId);
    }
  };
};

// Ambient orchard music - gentle melodic loop with nature
export const startOrchardAmbient = (): JourneyAudio => {
  if (!audioContext) return { stop: () => {} };
  
  let active = true;
  const nodes: (OscillatorNode | AudioBufferSourceNode)[] = [];
  const gains: GainNode[] = [];
  const now = audioContext.currentTime;
  const masterGain = audioContext.createGain();
  masterGain.connect(audioContext.destination);
  masterGain.gain.setValueAtTime(0, now);
  masterGain.gain.linearRampToValueAtTime(1, now + 0.5);
  gains.push(masterGain);
  
  // 1. Warm pad drone (C major chord)
  const padNotes = [130.81, 164.81, 196.00]; // C3, E3, G3
  padNotes.forEach(freq => {
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(masterGain);
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.04, now);
    osc.start(now);
    nodes.push(osc);
    gains.push(gain);
  });
  
  // 2. Gentle melody arpeggio
  const melodyNotes = [523, 659, 784, 659, 523, 440, 523, 784]; // C5-E5-G5 pattern
  let melodyTimeout: ReturnType<typeof setTimeout>;
  let melodyIndex = 0;
  
  const playMelodyNote = () => {
    if (!active || !audioContext) return;
    const t = audioContext.currentTime;
    const freq = melodyNotes[melodyIndex % melodyNotes.length];
    
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(masterGain);
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.06, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.4);
    osc.start(t);
    osc.stop(t + 0.45);
    
    melodyIndex++;
    melodyTimeout = setTimeout(playMelodyNote, 350);
  };
  
  setTimeout(playMelodyNote, 200);
  
  // 3. Bird chirps (random high-pitched blips)
  let birdTimeout: ReturnType<typeof setTimeout>;
  
  const playBirdChirp = () => {
    if (!active || !audioContext) return;
    const t = audioContext.currentTime;
    
    const osc = audioContext.createOscillator();
    const gain = audioContext.createGain();
    osc.connect(gain);
    gain.connect(masterGain);
    osc.type = 'sine';
    
    const baseFreq = 2000 + Math.random() * 2000;
    osc.frequency.setValueAtTime(baseFreq, t);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.3, t + 0.05);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.8, t + 0.12);
    
    gain.gain.setValueAtTime(0.03, t);
    gain.gain.linearRampToValueAtTime(0.01, t + 0.15);
    
    osc.start(t);
    osc.stop(t + 0.15);
    
    // Random double chirp
    if (Math.random() > 0.5) {
      const osc2 = audioContext.createOscillator();
      const gain2 = audioContext.createGain();
      osc2.connect(gain2);
      gain2.connect(masterGain);
      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(baseFreq * 1.2, t + 0.12);
      osc2.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, t + 0.17);
      gain2.gain.setValueAtTime(0.025, t + 0.12);
      gain2.gain.linearRampToValueAtTime(0.01, t + 0.22);
      osc2.start(t + 0.12);
      osc2.stop(t + 0.22);
    }
    
    birdTimeout = setTimeout(playBirdChirp, 600 + Math.random() * 1200);
  };
  
  setTimeout(playBirdChirp, 500);
  
  // 4. Soft wind (filtered noise)
  const windBuffer = audioContext.createBuffer(1, audioContext.sampleRate * 4, audioContext.sampleRate);
  const windData = windBuffer.getChannelData(0);
  for (let i = 0; i < windData.length; i++) {
    windData[i] = (Math.random() * 2 - 1);
  }
  const wind = audioContext.createBufferSource();
  const windGain = audioContext.createGain();
  const windFilter = audioContext.createBiquadFilter();
  wind.buffer = windBuffer;
  wind.loop = true;
  windFilter.type = 'lowpass';
  windFilter.frequency.setValueAtTime(400, now);
  wind.connect(windFilter);
  windFilter.connect(windGain);
  windGain.connect(masterGain);
  windGain.gain.setValueAtTime(0.03, now);
  wind.start(now);
  nodes.push(wind);
  gains.push(windGain);
  
  // Arrival chime (plays after 2.2s)
  let arriveTimeout: ReturnType<typeof setTimeout>;
  arriveTimeout = setTimeout(() => {
    if (!active || !audioContext) return;
    const t = audioContext.currentTime;
    const arriveNotes = [523, 659, 784, 1047]; // C5 E5 G5 C6
    arriveNotes.forEach((freq, i) => {
      const osc = audioContext.createOscillator();
      const gain = audioContext.createGain();
      osc.connect(gain);
      gain.connect(masterGain);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t + i * 0.12);
      gain.gain.setValueAtTime(0.1, t + i * 0.12);
      gain.gain.linearRampToValueAtTime(0.01, t + i * 0.12 + 0.3);
      osc.start(t + i * 0.12);
      osc.stop(t + i * 0.12 + 0.35);
    });
  }, 2200);
  
  return {
    stop: () => {
      active = false;
      clearTimeout(melodyTimeout);
      clearTimeout(birdTimeout);
      clearTimeout(arriveTimeout);
      
      // Fade out master
      if (audioContext) {
        const t = audioContext.currentTime;
        masterGain.gain.linearRampToValueAtTime(0, t + 0.3);
      }
      
      // Stop all oscillators after fade
      setTimeout(() => {
        nodes.forEach(n => { try { n.stop(); } catch {} });
      }, 350);
    }
  };
};

// Resume audio context on user interaction (required by browsers)
export const initAudio = () => {
  if (audioContext?.state === 'suspended') {
    audioContext.resume();
  }
};
