// 🎵 AAA Orchard Sound System — Cinematic Web Audio API with Ambient Music
let audioContext: AudioContext | null = null;
let ambientGain: GainNode | null = null;
let currentAmbient: { sources: AudioBufferSourceNode[]; gainNode: GainNode } | null = null;

const getCtx = (): AudioContext | null => {
  if (!audioContext && typeof window !== 'undefined') {
    audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    ambientGain = audioContext.createGain();
    ambientGain.gain.value = 0.12;
    ambientGain.connect(audioContext.destination);
  }
  return audioContext;
};

export type SoundType = 
  | 'correct' | 'incorrect' | 'drop' | 'pickup' | 'complete' | 'click'
  | 'cardHover' | 'cardSelect' | 'transition' | 'gateOpen' | 'xpGain'
  | 'levelUp' | 'cardFlip' | 'letterPlace' | 'letterRemove'
  | 'comboX3' | 'comboX5' | 'timerTick' | 'victoryFanfare'
  | 'welcomeChime' | 'starEarned' | 'matchFound' | 'boing'
  | 'whoosh' | 'magicSparkle' | 'drumRoll' | 'chapterReveal';

export type CategorySound = 'vitamin' | 'nutrition' | 'health' | 'fun' | 'history' | 'growing' | 'recipes';
export type AmbientTheme = 'welcome' | 'orchard' | 'visualId' | 'matching' | 'letterBox' | 'sorting' | 'memory' | 'bossMode' | 'juiceSqueeze' | 'trivia' | 'puzzle' | 'creative' | 'certificate' | 'none';

// ═══════════════════════════════════════════════════════════
// REVERB & WARMTH
// ═══════════════════════════════════════════════════════════

const createConvolver = (ctx: AudioContext, duration = 1.5, decay = 2): ConvolverNode => {
  const conv = ctx.createConvolver();
  const rate = ctx.sampleRate;
  const length = rate * duration;
  const impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    const data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  conv.buffer = impulse;
  return conv;
};

let reverbNode: ConvolverNode | null = null;
const getReverb = (ctx: AudioContext): ConvolverNode => {
  if (!reverbNode) {
    reverbNode = createConvolver(ctx, 1.2, 2.5);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.15;
    reverbNode.connect(reverbGain);
    reverbGain.connect(ctx.destination);
  }
  return reverbNode;
};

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

// ═══════════════════════════════════════════════════════════
// CORE NOTE HELPERS
// ═══════════════════════════════════════════════════════════

const warmNote = (ctx: AudioContext, freq: number, time: number, duration: number, vol: number) => {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  gain.gain.setValueAtTime(vol, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  // Send to reverb
  try { gain.connect(getReverb(ctx)); } catch {}
  addWarmth(ctx, gain, vol * 0.3);
  osc.start(time);
  osc.stop(time + duration + 0.1);
  // Harmonic overtone
  const harm = ctx.createOscillator();
  const harmGain = ctx.createGain();
  harm.type = 'sine';
  harm.frequency.setValueAtTime(freq * 2, time);
  harmGain.gain.setValueAtTime(vol * 0.12, time);
  harmGain.gain.exponentialRampToValueAtTime(0.001, time + duration * 0.7);
  harm.connect(harmGain);
  harmGain.connect(ctx.destination);
  harm.start(time);
  harm.stop(time + duration + 0.1);
};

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

const playChord = (ctx: AudioContext, freqs: number[], start: number, dur: number, vol = 0.12) => {
  freqs.forEach(f => playTone(ctx, f, start, dur, vol));
};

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

const playSparkleTrail = (ctx: AudioContext, start: number, count = 5, vol = 0.04) => {
  for (let i = 0; i < count; i++) {
    playTone(ctx, 2000 + i * 400, start + i * 0.04, 0.08, vol, 'triangle');
  }
};

// Cinematic whoosh
const playWhoosh = (ctx: AudioContext, start: number, direction: 'up' | 'down' = 'up', vol = 0.1) => {
  const bufferSize = ctx.sampleRate * 0.4;
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.sin((i / bufferSize) * Math.PI);
    data[i] = (Math.random() * 2 - 1) * env;
  }
  const noise = ctx.createBufferSource();
  const ng = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  noise.buffer = buffer;
  filter.type = 'bandpass';
  filter.Q.value = 1.5;
  if (direction === 'up') {
    filter.frequency.setValueAtTime(200, start);
    filter.frequency.exponentialRampToValueAtTime(4000, start + 0.35);
  } else {
    filter.frequency.setValueAtTime(4000, start);
    filter.frequency.exponentialRampToValueAtTime(200, start + 0.35);
  }
  ng.gain.setValueAtTime(vol, start);
  ng.gain.exponentialRampToValueAtTime(0.001, start + 0.4);
  noise.connect(filter);
  filter.connect(ng);
  ng.connect(ctx.destination);
  noise.start(start);
  noise.stop(start + 0.45);
};

// Magic sparkle cascade
const playMagicSparkle = (ctx: AudioContext, start: number) => {
  const notes = [1568, 2093, 2637, 3136, 3520, 4186];
  notes.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, start + i * 0.06);
    gain.gain.setValueAtTime(0.06 - i * 0.008, start + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, start + i * 0.06 + 0.15);
    osc.connect(gain);
    gain.connect(ctx.destination);
    try { gain.connect(getReverb(ctx)); } catch {}
    osc.start(start + i * 0.06);
    osc.stop(start + i * 0.06 + 0.2);
  });
};

// ═══════════════════════════════════════════════════════════
// AMBIENT MUSIC SYSTEM — Generative loops per game
// ═══════════════════════════════════════════════════════════

type AmbientConfig = {
  baseNote: number;
  scale: number[];
  tempo: number; // BPM
  padFreqs: number[];
  mood: 'warm' | 'mysterious' | 'playful' | 'epic' | 'calm' | 'adventurous';
};

const ambientConfigs: Record<AmbientTheme, AmbientConfig | null> = {
  none: null,
  welcome: { baseNote: 261.63, scale: [0, 4, 7, 11, 12, 16], tempo: 72, padFreqs: [261.63, 329.63, 392, 523.25], mood: 'warm' },
  orchard: { baseNote: 293.66, scale: [0, 2, 4, 7, 9, 12], tempo: 80, padFreqs: [293.66, 369.99, 440, 587.33], mood: 'adventurous' },
  visualId: { baseNote: 329.63, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 90, padFreqs: [329.63, 415.30, 493.88], mood: 'playful' },
  matching: { baseNote: 349.23, scale: [0, 3, 5, 7, 10, 12], tempo: 85, padFreqs: [349.23, 440, 523.25], mood: 'mysterious' },
  letterBox: { baseNote: 392, scale: [0, 2, 4, 7, 9], tempo: 95, padFreqs: [392, 493.88, 587.33], mood: 'playful' },
  sorting: { baseNote: 293.66, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 88, padFreqs: [293.66, 349.23, 440], mood: 'calm' },
  memory: { baseNote: 261.63, scale: [0, 3, 7, 10, 12, 15], tempo: 70, padFreqs: [261.63, 311.13, 392], mood: 'mysterious' },
  bossMode: { baseNote: 196, scale: [0, 3, 5, 6, 7, 10], tempo: 120, padFreqs: [196, 233.08, 293.66, 392], mood: 'epic' },
  juiceSqueeze: { baseNote: 349.23, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 110, padFreqs: [349.23, 440, 523.25, 659.25], mood: 'playful' },
  trivia: { baseNote: 440, scale: [0, 2, 4, 7, 9], tempo: 82, padFreqs: [440, 523.25, 659.25], mood: 'warm' },
  puzzle: { baseNote: 329.63, scale: [0, 2, 4, 5, 7, 9], tempo: 75, padFreqs: [329.63, 392, 493.88], mood: 'calm' },
  creative: { baseNote: 523.25, scale: [0, 2, 4, 7, 9, 12], tempo: 100, padFreqs: [523.25, 659.25, 783.99], mood: 'adventurous' },
  certificate: { baseNote: 392, scale: [0, 4, 7, 11, 12, 16], tempo: 68, padFreqs: [392, 493.88, 587.33, 783.99], mood: 'warm' },
};

const semitoneToFreq = (base: number, semitones: number) => base * Math.pow(2, semitones / 12);

let ambientInterval: ReturnType<typeof setInterval> | null = null;
let currentTheme: AmbientTheme = 'none';

export const startAmbientMusic = (theme: AmbientTheme) => {
  if (theme === currentTheme) return;
  stopAmbientMusic();
  currentTheme = theme;

  const ctx = getCtx();
  if (!ctx || !ambientGain) return;
  if (ctx.state === 'suspended') ctx.resume();

  const config = ambientConfigs[theme];
  if (!config) return;

  // Create pad (sustained chords)
  const padOscs: OscillatorNode[] = [];
  const padGainNode = ctx.createGain();
  padGainNode.gain.value = 0;
  padGainNode.gain.linearRampToValueAtTime(0.06, ctx.currentTime + 2);
  padGainNode.connect(ambientGain);

  config.padFreqs.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    // Gentle detuning for richness
    osc.detune.setValueAtTime((Math.random() - 0.5) * 8, ctx.currentTime);
    const individualGain = ctx.createGain();
    individualGain.gain.value = 0.4 / config.padFreqs.length;
    osc.connect(individualGain);
    individualGain.connect(padGainNode);
    osc.start(ctx.currentTime);
    padOscs.push(osc);
  });

  // Melodic arpeggios on interval
  const beatInterval = 60000 / config.tempo;
  let noteIndex = 0;

  ambientInterval = setInterval(() => {
    if (!ctx || ctx.state === 'closed') { stopAmbientMusic(); return; }
    const now = ctx.currentTime;
    const semitone = config.scale[noteIndex % config.scale.length];
    const octaveShift = Math.floor(noteIndex / config.scale.length) % 2;
    const freq = semitoneToFreq(config.baseNote, semitone + octaveShift * 12);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = config.mood === 'mysterious' ? 'triangle' : config.mood === 'epic' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.04, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
    osc.connect(gain);
    gain.connect(ambientGain!);
    osc.start(now);
    osc.stop(now + 0.7);

    noteIndex = (noteIndex + 1) % (config.scale.length * 2);
  }, beatInterval);

  currentAmbient = { sources: padOscs as any, gainNode: padGainNode };
};

export const stopAmbientMusic = () => {
  if (ambientInterval) { clearInterval(ambientInterval); ambientInterval = null; }
  if (currentAmbient) {
    const ctx = getCtx();
    if (ctx) {
      const now = ctx.currentTime;
      currentAmbient.gainNode.gain.linearRampToValueAtTime(0, now + 1);
      const sources = currentAmbient.sources;
      setTimeout(() => { sources.forEach(s => { try { s.stop(); } catch {} }); }, 1200);
    }
    currentAmbient = null;
  }
  currentTheme = 'none';
};

export const setMusicVolume = (vol: number) => {
  if (ambientGain) ambientGain.gain.value = Math.max(0, Math.min(1, vol));
};

// ═══════════════════════════════════════════════════════════
// SFX DISPATCHER
// ═══════════════════════════════════════════════════════════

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
      playMagicSparkle(ctx, now + 0.15);
      break;
    }
    case 'transition': {
      playWhoosh(ctx, now, 'up', 0.08);
      warmNote(ctx, 392, now + 0.1, 0.4, 0.1);
      warmNote(ctx, 493.88, now + 0.13, 0.38, 0.08);
      warmNote(ctx, 587.33, now + 0.16, 0.35, 0.1);
      break;
    }
    case 'whoosh': {
      playWhoosh(ctx, now, 'up', 0.12);
      break;
    }
    case 'magicSparkle': {
      playMagicSparkle(ctx, now);
      break;
    }
    case 'drumRoll': {
      // Rapid timpani-style roll
      for (let i = 0; i < 16; i++) {
        const freq = 100 + Math.random() * 30;
        playTone(ctx, freq, now + i * 0.04, 0.06, 0.08 + i * 0.005, 'sine');
      }
      playTone(ctx, 80, now + 0.7, 0.3, 0.15, 'sine');
      break;
    }
    case 'chapterReveal': {
      playWhoosh(ctx, now, 'up', 0.06);
      warmNote(ctx, 392, now + 0.15, 0.3, 0.12);
      warmNote(ctx, 523.25, now + 0.25, 0.3, 0.14);
      warmNote(ctx, 659.25, now + 0.35, 0.4, 0.16);
      playMagicSparkle(ctx, now + 0.45);
      break;
    }
    case 'gateOpen': {
      // Cinematic gate with low rumble + sweep + fanfare
      playWhoosh(ctx, now, 'up', 0.06);
      // Low rumble
      const rumble = ctx.createOscillator();
      const rg = ctx.createGain();
      rumble.type = 'sine'; rumble.frequency.setValueAtTime(55, now);
      rg.gain.setValueAtTime(0.08, now);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      rumble.connect(rg); rg.connect(ctx.destination);
      rumble.start(now); rumble.stop(now + 0.85);
      // Sweep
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
      // Fanfare chord
      warmNote(ctx, 523.25, now + 0.4, 0.5, 0.12);
      warmNote(ctx, 659.25, now + 0.45, 0.45, 0.1);
      warmNote(ctx, 783.99, now + 0.5, 0.4, 0.12);
      playSparkleTrail(ctx, now + 0.6, 6, 0.04);
      break;
    }
    case 'complete': {
      const notes = [523.25, 659.25, 783.99, 1046.50];
      notes.forEach((freq, i) => warmNote(ctx, freq, now + i * 0.12, 0.4, 0.15 + i * 0.02));
      playMagicSparkle(ctx, now + 0.5);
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
      // Epic orchestral fanfare
      playWhoosh(ctx, now, 'up', 0.05);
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

// ═══════════════════════════════════════════════════════════
// UTILITY EXPORTS
// ═══════════════════════════════════════════════════════════

export const playCategorySound = (category: CategorySound) => {
  const map: Record<CategorySound, SoundType> = {
    vitamin: 'correct', nutrition: 'pickup', health: 'complete',
    fun: 'cardSelect', history: 'transition', growing: 'gateOpen', recipes: 'click',
  };
  playSound(map[category]);
};

export const playComboSound = (combo: number) => {
  if (combo >= 5) playSound('comboX5');
  else if (combo >= 3) playSound('comboX3');
};

export const playDiscoverySound = () => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;
  playWhoosh(ctx, now, 'up', 0.04);
  warmNote(ctx, 392, now + 0.1, 0.3, 0.12);
  warmNote(ctx, 523.25, now + 0.2, 0.3, 0.14);
  warmNote(ctx, 659.25, now + 0.3, 0.3, 0.16);
  warmNote(ctx, 783.99, now + 0.4, 0.4, 0.18);
  warmNote(ctx, 1046.50, now + 0.5, 0.5, 0.2);
  playMagicSparkle(ctx, now + 0.6);
};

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

export const initAudio = () => {
  const ctx = getCtx();
  if (ctx?.state === 'suspended') ctx.resume();
};
