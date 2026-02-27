// 🎵 Professional Orchard Sound System — Cartoon-Grade Web Audio API
let audioContext: AudioContext | null = null;

const getCtx = (): AudioContext | null => {
  if (!audioContext && typeof window !== 'undefined') {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  }
  return audioContext;
};

export type SoundType = 'correct' | 'incorrect' | 'drop' | 'pickup' | 'complete' | 'click' | 'cardHover' | 'cardSelect' | 'transition' | 'gateOpen' | 'xpGain' | 'levelUp' | 'cardFlip' | 'letterPlace' | 'letterRemove' | 'comboX3' | 'comboX5' | 'timerTick' | 'victoryFanfare' | 'welcomeChime' | 'starEarned' | 'matchFound' | 'boing';
export type CategorySound = 'vitamin' | 'nutrition' | 'health' | 'fun' | 'history' | 'growing' | 'recipes';

// Soft reverb using delay nodes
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

// Rich warm note with harmonics
const warmNote = (ctx: AudioContext, freq: number, time: number, duration: number, vol: number) => {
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

// Play tone helper
const playTone = (ctx: AudioContext, freq: number, start: number, dur: number, vol = 0.3, type: OscillatorType = 'sine') => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(0, start);
  gain.gain.linearRampToValueAtTime(vol, start + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.01, start + dur);
  osc.start(start);
  osc.stop(start + dur);
};

// Chord helper
const playChord = (ctx: AudioContext, freqs: number[], start: number, dur: number, vol = 0.12) => {
  freqs.forEach(f => playTone(ctx, f, start, dur, vol));
};

// Cartoon boing effect
const playBoing = (ctx: AudioContext, baseFreq: number, start: number, vol = 0.15) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.type = 'sine';
  osc.frequency.setValueAtTime(baseFreq * 0.5, start);
  osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.5, start + 0.06);
  osc.frequency.exponentialRampToValueAtTime(baseFreq, start + 0.15);
  gain.gain.setValueAtTime(vol, start);
  gain.gain.exponentialRampToValueAtTime(0.01, start + 0.25);
  osc.start(start);
  osc.stop(start + 0.25);
};

// Sparkle trail
const playSparkleTrail = (ctx: AudioContext, start: number, count = 5, vol = 0.04) => {
  for (let i = 0; i < count; i++) {
    playTone(ctx, 2000 + i * 400, start + i * 0.04, 0.08, vol, 'triangle');
  }
};

export const playSound = (type: SoundType) => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  
  const now = ctx.currentTime;
  
  switch (type) {
    case 'correct': {
      warmNote(ctx, 523.25, now, 0.35, 0.18);
      warmNote(ctx, 659.25, now + 0.08, 0.3, 0.16);
      warmNote(ctx, 783.99, now + 0.16, 0.35, 0.2);
      playBoing(ctx, 1047, now + 0.2, 0.08);
      playSparkleTrail(ctx, now + 0.28, 4, 0.04);
      break;
    }
      
    case 'incorrect': {
      playTone(ctx, 350, now, 0.15, 0.12, 'triangle');
      playTone(ctx, 300, now + 0.12, 0.15, 0.1, 'triangle');
      playTone(ctx, 260, now + 0.24, 0.2, 0.08, 'triangle');
      // Gentle vibrato wobble
      const wosc = ctx.createOscillator();
      const wg = ctx.createGain();
      wosc.connect(wg); wg.connect(ctx.destination);
      wosc.type = 'sine';
      wosc.frequency.setValueAtTime(220, now + 0.36);
      const lfo = ctx.createOscillator();
      const lfoG = ctx.createGain();
      lfo.type = 'sine'; lfo.frequency.setValueAtTime(6, now + 0.36);
      lfoG.gain.setValueAtTime(15, now + 0.36);
      lfo.connect(lfoG); lfoG.connect(wosc.frequency);
      lfo.start(now + 0.36); lfo.stop(now + 0.7);
      wg.gain.setValueAtTime(0.08, now + 0.36);
      wg.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
      wosc.start(now + 0.36); wosc.stop(now + 0.7);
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
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.2);
      break;
    }
      
    case 'pickup': {
      warmNote(ctx, 440, now, 0.12, 0.12);
      warmNote(ctx, 660, now + 0.04, 0.1, 0.1);
      break;
    }

    case 'click': {
      playBoing(ctx, 900, now, 0.08);
      break;
    }

    case 'boing': {
      playBoing(ctx, 700, now, 0.1);
      break;
    }

    case 'cardHover': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain); gain.connect(ctx.destination);
      addWarmth(ctx, gain, 0.02);
      osc.start(now); osc.stop(now + 0.12);
      break;
    }

    case 'cardSelect': {
      warmNote(ctx, 587.33, now, 0.25, 0.14);
      warmNote(ctx, 880, now + 0.06, 0.3, 0.16);
      const shimmer = ctx.createOscillator();
      const sg = ctx.createGain();
      shimmer.type = 'sine';
      shimmer.frequency.setValueAtTime(2400, now + 0.12);
      sg.gain.setValueAtTime(0.03, now + 0.12);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      shimmer.connect(sg); sg.connect(ctx.destination);
      shimmer.start(now + 0.12); shimmer.stop(now + 0.3);
      break;
    }

    case 'transition': {
      const bufferSize = ctx.sampleRate * 0.2;
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      const noise = ctx.createBufferSource();
      const ng = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      noise.buffer = buffer;
      filter.type = 'bandpass'; filter.frequency.setValueAtTime(2000, now);
      filter.frequency.exponentialRampToValueAtTime(400, now + 0.2);
      filter.Q.value = 0.5;
      ng.gain.setValueAtTime(0.06, now); ng.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
      noise.connect(filter); filter.connect(ng); ng.connect(ctx.destination);
      noise.start(now); noise.stop(now + 0.25);
      warmNote(ctx, 392, now + 0.1, 0.4, 0.1);
      warmNote(ctx, 493.88, now + 0.13, 0.38, 0.08);
      warmNote(ctx, 587.33, now + 0.16, 0.35, 0.1);
      break;
    }

    case 'gateOpen': {
      const sweep = ctx.createOscillator();
      const sg = ctx.createGain();
      sweep.type = 'sine';
      sweep.frequency.setValueAtTime(200, now);
      sweep.frequency.exponentialRampToValueAtTime(800, now + 0.5);
      sg.gain.setValueAtTime(0.08, now);
      sg.gain.setValueAtTime(0.12, now + 0.25);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      sweep.connect(sg); sg.connect(ctx.destination);
      addWarmth(ctx, sg, 0.05);
      sweep.start(now); sweep.stop(now + 0.65);
      warmNote(ctx, 523.25, now + 0.4, 0.5, 0.12);
      warmNote(ctx, 659.25, now + 0.45, 0.45, 0.1);
      warmNote(ctx, 783.99, now + 0.5, 0.4, 0.12);
      break;
    }
      
    case 'complete': {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => warmNote(ctx, freq, now + i * 0.12, 0.4, 0.15 + i * 0.02));
      const sh = ctx.createOscillator();
      const shg = ctx.createGain();
      sh.type = 'sine'; sh.frequency.setValueAtTime(2093, now + 0.5);
      shg.gain.setValueAtTime(0.04, now + 0.5);
      shg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
      sh.connect(shg); shg.connect(ctx.destination);
      sh.start(now + 0.5); sh.stop(now + 1);
      break;
    }

    case 'xpGain': {
      const count = 6;
      for (let i = 0; i < count; i++) {
        playTone(ctx, 800 + i * 150, now + i * 0.035, 0.06, 0.08, 'triangle');
        playTone(ctx, 1600 + i * 150, now + i * 0.035 + 0.01, 0.04, 0.03, 'sine');
      }
      playTone(ctx, 2000, now + count * 0.035, 0.12, 0.06, 'sine');
      break;
    }

    case 'levelUp': {
      const scale = [392, 440, 494, 523, 587, 659, 698, 784, 880, 988, 1047];
      scale.forEach((freq, i) => playTone(ctx, freq, now + i * 0.045, 0.12, 0.1 + i * 0.008));
      const end = now + scale.length * 0.045;
      playChord(ctx, [1047, 1319, 1568, 2093], end, 0.8, 0.1);
      playBoing(ctx, 2093, end + 0.1, 0.08);
      playSparkleTrail(ctx, end + 0.3, 8, 0.04);
      playChord(ctx, [1568, 2093, 2637], end + 0.5, 0.6, 0.04);
      break;
    }

    case 'cardFlip': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.1);
      break;
    }

    case 'letterPlace': {
      warmNote(ctx, 880, now, 0.08, 0.1);
      warmNote(ctx, 1100, now + 0.02, 0.06, 0.08);
      break;
    }

    case 'letterRemove': {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(350, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain); gain.connect(ctx.destination);
      osc.start(now); osc.stop(now + 0.1);
      break;
    }

    case 'comboX3': {
      warmNote(ctx, 659.25, now, 0.15, 0.12);
      warmNote(ctx, 783.99, now + 0.06, 0.15, 0.14);
      warmNote(ctx, 987.77, now + 0.12, 0.2, 0.16);
      playBoing(ctx, 987 * 2, now + 0.2, 0.06);
      break;
    }

    case 'comboX5': {
      warmNote(ctx, 783.99, now, 0.12, 0.14);
      warmNote(ctx, 987.77, now + 0.05, 0.12, 0.16);
      warmNote(ctx, 1174.66, now + 0.1, 0.12, 0.18);
      warmNote(ctx, 1567.98, now + 0.15, 0.25, 0.2);
      playSparkleTrail(ctx, now + 0.25, 8, 0.04);
      // Power beam
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain); gain.connect(ctx.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1568, now + 0.3);
      osc.frequency.exponentialRampToValueAtTime(1568 * 4, now + 0.5);
      gain.gain.setValueAtTime(0.06, now + 0.3);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.5);
      osc.start(now + 0.3); osc.stop(now + 0.5);
      break;
    }

    case 'timerTick': {
      playTone(ctx, 1200, now, 0.03, 0.05);
      break;
    }

    case 'victoryFanfare': {
      const melody = [392, 440, 523, 523, 659, 659, 784, 880, 1047];
      melody.forEach((freq, i) => {
        const delay = i < 4 ? i * 0.1 : 0.4 + (i - 4) * 0.08;
        playTone(ctx, freq, now + delay, 0.18, 0.18);
        if (i >= 4) playTone(ctx, freq * 0.5, now + delay, 0.2, 0.06);
      });
      const finale = now + 1.0;
      playChord(ctx, [523, 659, 784], finale, 0.5, 0.1);
      playChord(ctx, [784, 1047, 1319], finale + 0.25, 0.6, 0.08);
      playChord(ctx, [1047, 1319, 1568], finale + 0.5, 0.8, 0.06);
      playSparkleTrail(ctx, finale + 0.7, 8, 0.04);
      playBoing(ctx, 2093, finale + 1.0, 0.05);
      break;
    }

    case 'welcomeChime': {
      const notes = [349, 440, 523, 659, 784, 1047];
      notes.forEach((freq, i) => {
        playTone(ctx, freq, now + i * 0.12, 0.35, 0.1, 'triangle');
        playTone(ctx, freq * 0.5, now + i * 0.12, 0.25, 0.04, 'sine');
      });
      playChord(ctx, [523, 659, 784, 1047], now + notes.length * 0.12, 0.7, 0.05);
      playSparkleTrail(ctx, now + notes.length * 0.12 + 0.3, 4, 0.03);
      break;
    }

    case 'starEarned': {
      const scale = [523, 659, 784, 988, 1175, 1319];
      scale.forEach((freq, i) => {
        playTone(ctx, freq, now + i * 0.07, 0.3, 0.12);
        playTone(ctx, freq * 2, now + i * 0.07 + 0.02, 0.12, 0.04, 'triangle');
      });
      playChord(ctx, [1047, 1319, 1568, 2093], now + scale.length * 0.07, 0.6, 0.06);
      playSparkleTrail(ctx, now + scale.length * 0.07 + 0.2, 6, 0.03);
      break;
    }

    case 'matchFound': {
      playTone(ctx, 523, now, 0.1, 0.15);
      playTone(ctx, 659, now + 0.05, 0.1, 0.15);
      playTone(ctx, 784, now + 0.1, 0.12, 0.18);
      playTone(ctx, 1047, now + 0.16, 0.15, 0.12);
      playBoing(ctx, 1047, now + 0.2, 0.06);
      playSparkleTrail(ctx, now + 0.25, 3, 0.03);
      break;
    }
  }
};

// Category-specific sound effects
export const playCategorySound = (category: CategorySound) => {
  const map: Record<CategorySound, SoundType> = {
    vitamin: 'correct', nutrition: 'pickup', health: 'complete',
    fun: 'cardSelect', history: 'transition', growing: 'gateOpen', recipes: 'click',
  };
  playSound(map[category]);
};

// Combo sound based on streak
export const playComboSound = (combo: number) => {
  if (combo >= 5) playSound('comboX5');
  else if (combo >= 3) playSound('comboX3');
};

// Discovery sound
export const playDiscoverySound = () => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  warmNote(ctx, 392, now, 0.3, 0.12);
  warmNote(ctx, 523.25, now + 0.1, 0.3, 0.14);
  warmNote(ctx, 659.25, now + 0.2, 0.3, 0.16);
  warmNote(ctx, 783.99, now + 0.3, 0.4, 0.18);
  warmNote(ctx, 1046.50, now + 0.4, 0.5, 0.2);
};

// Letter pop with xylophone pitch
export const playLetterPop = (index: number) => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const t = ctx.currentTime;
  const freq = 350 + index * 60;
  playTone(ctx, freq, t, 0.1, 0.15, 'triangle');
  playTone(ctx, freq * 2, t + 0.015, 0.06, 0.06, 'sine');
  playTone(ctx, freq * 3, t + 0.03, 0.04, 0.02, 'sine');
};

// Resume audio context
export const initAudio = () => {
  const ctx = getCtx();
  if (ctx?.state === 'suspended') ctx.resume();
};