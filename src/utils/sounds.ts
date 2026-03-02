// 🎵 AAA Orchard Sound System — Cinematic Web Audio API with Layered Ambient Music
let audioContext: AudioContext | null = null;
let ambientGain: GainNode | null = null;
let sfxGain: GainNode | null = null;
let masterCompressor: DynamicsCompressorNode | null = null;
let currentAmbient: { sources: AudioBufferSourceNode[]; gainNode: GainNode; intervals: ReturnType<typeof setInterval>[] } | null = null;

// Volume state
let _musicVolume = 0.14;
let _sfxVolume = 0.7;

const getCtx = (): AudioContext | null => {
  if (!audioContext && typeof window !== 'undefined') {
    audioContext = new (window.AudioContext || (window as unknown as Record<string, new () => AudioContext>).webkitAudioContext)();

    // Master compressor/limiter for professional loudness
    masterCompressor = audioContext.createDynamicsCompressor();
    masterCompressor.threshold.value = -18;
    masterCompressor.knee.value = 12;
    masterCompressor.ratio.value = 4;
    masterCompressor.attack.value = 0.003;
    masterCompressor.release.value = 0.15;
    masterCompressor.connect(audioContext.destination);

    // Separate buses
    ambientGain = audioContext.createGain();
    ambientGain.gain.value = _musicVolume;
    ambientGain.connect(masterCompressor);

    sfxGain = audioContext.createGain();
    sfxGain.gain.value = _sfxVolume;
    sfxGain.connect(masterCompressor);
  }
  return audioContext;
};

const getSfxBus = () => sfxGain || (getCtx(), sfxGain);
const getMusicBus = () => ambientGain || (getCtx(), ambientGain);

export type SoundType =
  | 'correct' | 'incorrect' | 'drop' | 'pickup' | 'complete' | 'click'
  | 'cardHover' | 'cardSelect' | 'transition' | 'gateOpen' | 'xpGain'
  | 'levelUp' | 'cardFlip' | 'letterPlace' | 'letterRemove'
  | 'comboX3' | 'comboX5' | 'timerTick' | 'victoryFanfare'
  | 'welcomeChime' | 'starEarned' | 'matchFound' | 'boing'
  | 'whoosh' | 'magicSparkle' | 'drumRoll' | 'chapterReveal'
  | 'squeeze' | 'sortDrop' | 'puzzleSnap' | 'recipeAdd'
  | 'bossDamage' | 'bossDefeat' | 'countdownBeep' | 'pageFlip';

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
    reverbNode = createConvolver(ctx, 1.4, 2.8);
    const reverbGain = ctx.createGain();
    reverbGain.gain.value = 0.18;
    reverbNode.connect(reverbGain);
    reverbGain.connect(masterCompressor || ctx.destination);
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
  wetGain.connect(sfxGain || ctx.destination);
};

// ═══════════════════════════════════════════════════════════
// CORE NOTE HELPERS
// ═══════════════════════════════════════════════════════════

const warmNote = (ctx: AudioContext, freq: number, time: number, duration: number, vol: number) => {
  const bus = getSfxBus() || ctx.destination;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, time);
  gain.gain.setValueAtTime(vol, time);
  gain.gain.exponentialRampToValueAtTime(0.001, time + duration);
  osc.connect(gain);
  gain.connect(bus as AudioNode);
  try { gain.connect(getReverb(ctx)); } catch { /* reverb may not be available */ }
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
  harmGain.connect(bus as AudioNode);
  harm.start(time);
  harm.stop(time + duration + 0.1);
};

const playTone = (ctx: AudioContext, freq: number, start: number, dur: number, vol = 0.3, type: OscillatorType = 'sine') => {
  const bus = getSfxBus() || ctx.destination;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(bus as AudioNode);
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
  const bus = getSfxBus() || ctx.destination;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(bus as AudioNode);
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

const playWhoosh = (ctx: AudioContext, start: number, direction: 'up' | 'down' = 'up', vol = 0.1) => {
  const bus = getSfxBus() || ctx.destination;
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
  ng.connect(bus as AudioNode);
  noise.start(start);
  noise.stop(start + 0.45);
};

const playMagicSparkle = (ctx: AudioContext, start: number) => {
  const notes = [1568, 2093, 2637, 3136, 3520, 4186];
  const bus = getSfxBus() || ctx.destination;
  notes.forEach((f, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, start + i * 0.06);
    gain.gain.setValueAtTime(0.06 - i * 0.008, start + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, start + i * 0.06 + 0.15);
    osc.connect(gain);
    gain.connect(bus as AudioNode);
    try { gain.connect(getReverb(ctx)); } catch { /* reverb may not be available */ }
    osc.start(start + i * 0.06);
    osc.stop(start + i * 0.06 + 0.2);
  });
};

// Noise burst for percussion
const playNoiseBurst = (ctx: AudioContext, start: number, dur: number, vol: number, filterFreq: number, dest: AudioNode) => {
  const bufSize = ctx.sampleRate * dur;
  const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 3);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const g = ctx.createGain();
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.001, start + dur);
  const f = ctx.createBiquadFilter();
  f.type = 'highpass';
  f.frequency.value = filterFreq;
  src.connect(f);
  f.connect(g);
  g.connect(dest);
  src.start(start);
  src.stop(start + dur + 0.01);
};

// Kick drum synth
const playKick = (ctx: AudioContext, start: number, vol: number, dest: AudioNode) => {
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(150, start);
  osc.frequency.exponentialRampToValueAtTime(40, start + 0.12);
  g.gain.setValueAtTime(vol, start);
  g.gain.exponentialRampToValueAtTime(0.001, start + 0.2);
  osc.connect(g);
  g.connect(dest);
  osc.start(start);
  osc.stop(start + 0.25);
};

// ═══════════════════════════════════════════════════════════
// AMBIENT MUSIC SYSTEM — Layered generative compositions
// ═══════════════════════════════════════════════════════════

type AmbientConfig = {
  baseNote: number;
  scale: number[];
  tempo: number;
  padFreqs: number[];
  mood: 'warm' | 'mysterious' | 'playful' | 'epic' | 'calm' | 'adventurous';
  bassPattern: number[];    // rhythm pattern (1=play, 0=rest)
  percPattern: number[];    // hi-hat/shaker pattern
  kickPattern: number[];    // kick drum pattern
  counterMelody: number[];  // semitone offsets for counter melody
  filterSweep: boolean;     // LPF sweep on pad
  stereoWidth: number;      // 0-1, how wide the stereo image
};

const ambientConfigs: Record<AmbientTheme, AmbientConfig | null> = {
  none: null,
  welcome: {
    baseNote: 261.63, scale: [0, 4, 7, 11, 12, 16], tempo: 72,
    padFreqs: [261.63, 329.63, 392, 523.25], mood: 'warm',
    bassPattern: [1,0,0,1,0,0,1,0], percPattern: [0,0,0,0,0,0,0,0],
    kickPattern: [0,0,0,0,0,0,0,0], counterMelody: [12, 11, 7, 4],
    filterSweep: true, stereoWidth: 0.6,
  },
  orchard: {
    baseNote: 293.66, scale: [0, 2, 4, 7, 9, 12], tempo: 80,
    padFreqs: [293.66, 369.99, 440, 587.33], mood: 'adventurous',
    bassPattern: [1,0,1,0,1,0,0,1], percPattern: [0,1,0,1,0,1,0,1],
    kickPattern: [1,0,0,0,1,0,0,0], counterMelody: [9, 7, 4, 2, 0],
    filterSweep: false, stereoWidth: 0.7,
  },
  visualId: {
    baseNote: 329.63, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 92,
    padFreqs: [329.63, 415.30, 493.88], mood: 'playful',
    bassPattern: [1,0,0,1,1,0,0,1], percPattern: [1,0,1,0,1,0,1,0],
    kickPattern: [1,0,0,0,1,0,0,0], counterMelody: [7, 5, 4, 2],
    filterSweep: false, stereoWidth: 0.8,
  },
  matching: {
    baseNote: 349.23, scale: [0, 3, 5, 7, 10, 12], tempo: 78,
    padFreqs: [349.23, 440, 523.25], mood: 'mysterious',
    bassPattern: [1,0,0,0,1,0,0,0], percPattern: [0,0,1,0,0,0,1,0],
    kickPattern: [1,0,0,0,0,0,0,0], counterMelody: [10, 7, 5, 3],
    filterSweep: true, stereoWidth: 0.9,
  },
  letterBox: {
    baseNote: 392, scale: [0, 2, 4, 7, 9], tempo: 96,
    padFreqs: [392, 493.88, 587.33], mood: 'playful',
    bassPattern: [1,0,1,0,0,1,0,1], percPattern: [1,1,0,1,1,0,1,0],
    kickPattern: [1,0,0,1,0,0,1,0], counterMelody: [4, 7, 9, 12],
    filterSweep: false, stereoWidth: 0.7,
  },
  sorting: {
    baseNote: 293.66, scale: [0, 2, 3, 5, 7, 8, 10], tempo: 84,
    padFreqs: [293.66, 349.23, 440], mood: 'calm',
    bassPattern: [1,0,0,1,0,0,1,0], percPattern: [0,1,0,0,0,1,0,0],
    kickPattern: [1,0,0,0,0,0,1,0], counterMelody: [7, 5, 3, 2],
    filterSweep: true, stereoWidth: 0.5,
  },
  memory: {
    baseNote: 261.63, scale: [0, 3, 7, 10, 12, 15], tempo: 66,
    padFreqs: [261.63, 311.13, 392], mood: 'mysterious',
    bassPattern: [1,0,0,0,0,0,1,0], percPattern: [0,0,0,1,0,0,0,1],
    kickPattern: [1,0,0,0,0,0,0,0], counterMelody: [12, 10, 7, 3],
    filterSweep: true, stereoWidth: 1.0,
  },
  bossMode: {
    baseNote: 196, scale: [0, 3, 5, 6, 7, 10], tempo: 125,
    padFreqs: [196, 233.08, 293.66, 392], mood: 'epic',
    bassPattern: [1,1,0,1,1,0,1,0], percPattern: [1,0,1,1,1,0,1,1],
    kickPattern: [1,0,1,0,1,0,1,0], counterMelody: [10, 7, 6, 5, 3],
    filterSweep: false, stereoWidth: 0.9,
  },
  juiceSqueeze: {
    baseNote: 349.23, scale: [0, 2, 4, 5, 7, 9, 11], tempo: 112,
    padFreqs: [349.23, 440, 523.25, 659.25], mood: 'playful',
    bassPattern: [1,0,1,0,1,0,1,1], percPattern: [1,1,1,0,1,1,1,0],
    kickPattern: [1,0,0,1,1,0,0,1], counterMelody: [5, 7, 9, 11],
    filterSweep: false, stereoWidth: 0.7,
  },
  trivia: {
    baseNote: 440, scale: [0, 2, 4, 7, 9], tempo: 82,
    padFreqs: [440, 523.25, 659.25], mood: 'warm',
    bassPattern: [1,0,0,1,0,0,1,0], percPattern: [0,1,0,1,0,1,0,1],
    kickPattern: [1,0,0,0,1,0,0,0], counterMelody: [7, 4, 2, 0],
    filterSweep: false, stereoWidth: 0.6,
  },
  puzzle: {
    baseNote: 329.63, scale: [0, 2, 4, 5, 7, 9], tempo: 70,
    padFreqs: [329.63, 392, 493.88], mood: 'calm',
    bassPattern: [1,0,0,0,1,0,0,0], percPattern: [0,0,0,0,0,0,0,0],
    kickPattern: [0,0,0,0,0,0,0,0], counterMelody: [9, 7, 5, 4],
    filterSweep: true, stereoWidth: 0.4,
  },
  creative: {
    baseNote: 523.25, scale: [0, 2, 4, 7, 9, 12], tempo: 100,
    padFreqs: [523.25, 659.25, 783.99], mood: 'adventurous',
    bassPattern: [1,0,1,0,0,1,1,0], percPattern: [1,0,1,1,1,0,1,0],
    kickPattern: [1,0,0,0,1,0,0,0], counterMelody: [4, 7, 9, 12, 7],
    filterSweep: false, stereoWidth: 0.8,
  },
  certificate: {
    baseNote: 392, scale: [0, 4, 7, 11, 12, 16], tempo: 68,
    padFreqs: [392, 493.88, 587.33, 783.99], mood: 'warm',
    bassPattern: [1,0,0,0,1,0,0,0], percPattern: [0,0,0,0,0,0,0,0],
    kickPattern: [0,0,0,0,0,0,0,0], counterMelody: [16, 12, 11, 7],
    filterSweep: true, stereoWidth: 0.5,
  },
};

const semitoneToFreq = (base: number, semitones: number) => base * Math.pow(2, semitones / 12);

let ambientIntervals: ReturnType<typeof setInterval>[] = [];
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

  const musicBus = getMusicBus()!;
  const allSources: OscillatorNode[] = [];
  const intervals: ReturnType<typeof setInterval>[] = [];

  // ─── PAD LAYER (sustained chords with optional filter sweep) ───
  const padGainNode = ctx.createGain();
  padGainNode.gain.value = 0;
  padGainNode.gain.linearRampToValueAtTime(0.07, ctx.currentTime + 2.5);

  let padFilter: BiquadFilterNode | null = null;
  if (config.filterSweep) {
    padFilter = ctx.createBiquadFilter();
    padFilter.type = 'lowpass';
    padFilter.Q.value = 1.5;
    padFilter.frequency.value = 400;
    padGainNode.connect(padFilter);
    padFilter.connect(musicBus as AudioNode);
    // Slow filter sweep
    const sweepUp = () => {
      if (!padFilter || !ctx) return;
      const n = ctx.currentTime;
      padFilter.frequency.setValueAtTime(400, n);
      padFilter.frequency.linearRampToValueAtTime(3000, n + 8);
      padFilter.frequency.linearRampToValueAtTime(400, n + 16);
    };
    sweepUp();
    const sweepInterval = setInterval(sweepUp, 16000);
    intervals.push(sweepInterval);
  } else {
    padGainNode.connect(musicBus as AudioNode);
  }

  config.padFreqs.forEach((freq, i) => {
    // Main pad voice
    const osc = ctx.createOscillator();
    osc.type = i % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    osc.detune.setValueAtTime((Math.random() - 0.5) * 10, ctx.currentTime);

    // Stereo panning
    const panner = ctx.createStereoPanner();
    const panValue = ((i / (config.padFreqs.length - 1)) * 2 - 1) * config.stereoWidth;
    panner.pan.setValueAtTime(panValue, ctx.currentTime);

    const individualGain = ctx.createGain();
    individualGain.gain.value = 0.35 / config.padFreqs.length;
    osc.connect(individualGain);
    individualGain.connect(panner);
    panner.connect(padGainNode);

    // Sub-octave layer for warmth
    if (i === 0) {
      const sub = ctx.createOscillator();
      sub.type = 'sine';
      sub.frequency.setValueAtTime(freq * 0.5, ctx.currentTime);
      const subGain = ctx.createGain();
      subGain.gain.value = 0.08;
      sub.connect(subGain);
      subGain.connect(padGainNode);
      sub.start(ctx.currentTime);
      allSources.push(sub);
    }

    osc.start(ctx.currentTime);
    allSources.push(osc);
  });

  // ─── BASS LINE ───
  const beatDur = 60 / config.tempo;
  let bassStep = 0;

  const bassInterval = setInterval(() => {
    if (!ctx || ctx.state === 'closed') return;
    const patIdx = bassStep % config.bassPattern.length;
    if (config.bassPattern[patIdx]) {
      const now = ctx.currentTime;
      const semitone = config.scale[bassStep % config.scale.length];
      const freq = semitoneToFreq(config.baseNote * 0.5, semitone);

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.value = 500;
      filter.Q.value = 2;
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.06, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + beatDur * 0.8);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(musicBus as AudioNode);
      osc.start(now);
      osc.stop(now + beatDur);
    }
    bassStep++;
  }, beatDur * 1000);
  intervals.push(bassInterval);

  // ─── MELODIC ARPEGGIO (main voice) ───
  let noteIndex = 0;
  const arpeggioInterval = setInterval(() => {
    if (!ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    const semitone = config.scale[noteIndex % config.scale.length];
    const octaveShift = Math.floor(noteIndex / config.scale.length) % 2;
    const freq = semitoneToFreq(config.baseNote, semitone + octaveShift * 12);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const panner = ctx.createStereoPanner();
    osc.type = config.mood === 'mysterious' ? 'triangle' : config.mood === 'epic' ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freq, now);
    // Alternate stereo position
    panner.pan.setValueAtTime(((noteIndex % 4) / 3 * 2 - 1) * config.stereoWidth * 0.5, now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.045, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
    osc.connect(gain);
    gain.connect(panner);
    panner.connect(musicBus as AudioNode);
    osc.start(now);
    osc.stop(now + 0.6);

    noteIndex = (noteIndex + 1) % (config.scale.length * 2);
  }, beatDur * 1000);
  intervals.push(arpeggioInterval);

  // ─── COUNTER MELODY (plays every 4 beats, octave higher) ───
  let counterStep = 0;
  const counterInterval = setInterval(() => {
    if (!ctx || ctx.state === 'closed') return;
    const now = ctx.currentTime;
    const semitone = config.counterMelody[counterStep % config.counterMelody.length];
    const freq = semitoneToFreq(config.baseNote, semitone + 12);

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0, now);
    gain.gain.linearRampToValueAtTime(0.025, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + beatDur * 3);
    osc.connect(gain);
    gain.connect(musicBus as AudioNode);
    try { gain.connect(getReverb(ctx)); } catch { /* reverb may not be available */ }
    osc.start(now);
    osc.stop(now + beatDur * 3.5);

    counterStep++;
  }, beatDur * 4 * 1000);
  intervals.push(counterInterval);

  // ─── PERCUSSION (hi-hat / shaker) ───
  let percStep = 0;
  const percInterval = setInterval(() => {
    if (!ctx || ctx.state === 'closed') return;
    const patIdx = percStep % config.percPattern.length;
    if (config.percPattern[patIdx]) {
      const now = ctx.currentTime;
      playNoiseBurst(ctx, now, 0.04, 0.025, 6000, musicBus as AudioNode);
    }
    percStep++;
  }, beatDur * 0.5 * 1000);
  intervals.push(percInterval);

  // ─── KICK DRUM ───
  let kickStep = 0;
  const kickInterval = setInterval(() => {
    if (!ctx || ctx.state === 'closed') return;
    const patIdx = kickStep % config.kickPattern.length;
    if (config.kickPattern[patIdx]) {
      playKick(ctx, ctx.currentTime, 0.04, musicBus as AudioNode);
    }
    kickStep++;
  }, beatDur * 1000);
  intervals.push(kickInterval);

  ambientIntervals = intervals;
  currentAmbient = { sources: allSources as AudioBufferSourceNode[], gainNode: padGainNode, intervals };
};

export const stopAmbientMusic = () => {
  ambientIntervals.forEach(id => clearInterval(id));
  ambientIntervals = [];
  if (currentAmbient) {
    const ctx = getCtx();
    if (ctx) {
      const now = ctx.currentTime;
      currentAmbient.gainNode.gain.linearRampToValueAtTime(0, now + 1.2);
      const sources = currentAmbient.sources;
      setTimeout(() => { sources.forEach(s => { try { s.stop(); } catch { /* source may already be stopped */ } }); }, 1500);
    }
    currentAmbient = null;
  }
  currentTheme = 'none';
};

export const setMusicVolume = (vol: number) => {
  _musicVolume = Math.max(0, Math.min(1, vol));
  if (ambientGain) ambientGain.gain.value = _musicVolume;
};

export const setSfxVolume = (vol: number) => {
  _sfxVolume = Math.max(0, Math.min(1, vol));
  if (sfxGain) sfxGain.gain.value = _sfxVolume;
};

export const getMusicVolume = () => _musicVolume;
export const getSfxVolume = () => _sfxVolume;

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
      const bus = getSfxBus() || ctx.destination;
      wosc.connect(wg); wg.connect(bus as AudioNode);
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
      const bus = getSfxBus() || ctx.destination;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.12);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(gain); gain.connect(bus as AudioNode);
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
      const bus = getSfxBus() || ctx.destination;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1200, now);
      gain.gain.setValueAtTime(0.035, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain); gain.connect(bus as AudioNode);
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
      const bus = getSfxBus() || ctx.destination;
      playWhoosh(ctx, now, 'up', 0.06);
      const rumble = ctx.createOscillator();
      const rg = ctx.createGain();
      rumble.type = 'sine'; rumble.frequency.setValueAtTime(55, now);
      rg.gain.setValueAtTime(0.08, now);
      rg.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
      rumble.connect(rg); rg.connect(bus as AudioNode);
      rumble.start(now); rumble.stop(now + 0.85);
      const sweep = ctx.createOscillator();
      const sg = ctx.createGain();
      sweep.type = 'sine';
      sweep.frequency.setValueAtTime(200, now);
      sweep.frequency.exponentialRampToValueAtTime(800, now + 0.5);
      sg.gain.setValueAtTime(0.08, now);
      sg.gain.setValueAtTime(0.12, now + 0.25);
      sg.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
      sweep.connect(sg); sg.connect(bus as AudioNode);
      addWarmth(ctx, sg, 0.05);
      sweep.start(now); sweep.stop(now + 0.65);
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
      const bus = getSfxBus() || ctx.destination;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(300, now);
      osc.frequency.exponentialRampToValueAtTime(900, now + 0.04);
      osc.frequency.exponentialRampToValueAtTime(600, now + 0.06);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.01, now + 0.08);
      osc.connect(gain); gain.connect(bus as AudioNode);
      osc.start(now); osc.stop(now + 0.1);
      break;
    }
    case 'letterPlace': {
      warmNote(ctx, 880, now, 0.08, 0.1);
      warmNote(ctx, 1100, now + 0.02, 0.06, 0.08);
      break;
    }
    case 'letterRemove': {
      const bus = getSfxBus() || ctx.destination;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(500, now);
      osc.frequency.exponentialRampToValueAtTime(350, now + 0.06);
      gain.gain.setValueAtTime(0.06, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
      osc.connect(gain); gain.connect(bus as AudioNode);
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
      break;
    }
    case 'timerTick': {
      playTone(ctx, 1200, now, 0.03, 0.05);
      break;
    }
    case 'victoryFanfare': {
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
    // ─── NEW SFX ───
    case 'squeeze': {
      // Juicy squelch sound
      const bus = getSfxBus() || ctx.destination;
      const noise = ctx.createBufferSource();
      const buf = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
      const d = buf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
      noise.buffer = buf;
      const f = ctx.createBiquadFilter();
      f.type = 'bandpass';
      f.frequency.setValueAtTime(800, now);
      f.frequency.exponentialRampToValueAtTime(200, now + 0.2);
      f.Q.value = 5;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.15, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      noise.connect(f); f.connect(g); g.connect(bus as AudioNode);
      noise.start(now); noise.stop(now + 0.3);
      // Liquid drip
      warmNote(ctx, 1200, now + 0.05, 0.1, 0.08);
      warmNote(ctx, 800, now + 0.12, 0.08, 0.06);
      break;
    }
    case 'sortDrop': {
      // Thunk + slide
      playKick(ctx, now, 0.08, getSfxBus() || ctx.destination);
      warmNote(ctx, 250, now + 0.02, 0.08, 0.1);
      warmNote(ctx, 500, now + 0.06, 0.06, 0.06);
      break;
    }
    case 'puzzleSnap': {
      // Satisfying snap-in
      const bus = getSfxBus() || ctx.destination;
      playNoiseBurst(ctx, now, 0.02, 0.12, 4000, bus as AudioNode);
      warmNote(ctx, 800, now + 0.01, 0.08, 0.12);
      warmNote(ctx, 1200, now + 0.03, 0.06, 0.08);
      playBoing(ctx, 1600, now + 0.05, 0.05);
      break;
    }
    case 'recipeAdd': {
      // Bubbly plop
      playBoing(ctx, 500, now, 0.1);
      warmNote(ctx, 784, now + 0.08, 0.15, 0.1);
      warmNote(ctx, 988, now + 0.14, 0.12, 0.08);
      playSparkleTrail(ctx, now + 0.2, 3, 0.03);
      break;
    }
    case 'bossDamage': {
      // Impact hit
      const bus = getSfxBus() || ctx.destination;
      playKick(ctx, now, 0.12, bus as AudioNode);
      playNoiseBurst(ctx, now, 0.08, 0.1, 2000, bus as AudioNode);
      playTone(ctx, 150, now, 0.15, 0.12, 'sawtooth');
      playTone(ctx, 100, now + 0.05, 0.1, 0.08, 'sine');
      break;
    }
    case 'bossDefeat': {
      // Explosion + victory sting
      const bus = getSfxBus() || ctx.destination;
      playKick(ctx, now, 0.15, bus as AudioNode);
      playNoiseBurst(ctx, now, 0.3, 0.12, 1000, bus as AudioNode);
      playWhoosh(ctx, now + 0.1, 'down', 0.1);
      warmNote(ctx, 392, now + 0.4, 0.3, 0.15);
      warmNote(ctx, 523, now + 0.5, 0.3, 0.18);
      warmNote(ctx, 659, now + 0.6, 0.4, 0.2);
      warmNote(ctx, 784, now + 0.7, 0.5, 0.22);
      playMagicSparkle(ctx, now + 0.8);
      break;
    }
    case 'countdownBeep': {
      playTone(ctx, 880, now, 0.06, 0.12, 'square');
      playTone(ctx, 880, now + 0.08, 0.06, 0.08, 'square');
      break;
    }
    case 'pageFlip': {
      const bus = getSfxBus() || ctx.destination;
      playNoiseBurst(ctx, now, 0.06, 0.06, 3000, bus as AudioNode);
      warmNote(ctx, 600, now + 0.02, 0.04, 0.04);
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

// ═══════════════════════════════════════════════════════════
// CATEGORY ZONE SOUNDS — Unique musical identity per produce zone
// ═══════════════════════════════════════════════════════════

export type ProduceZone = 'citrus' | 'tropical' | 'vegetables' | 'greens';

export const playCategoryZoneSound = (zone: ProduceZone) => {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume();
  const now = ctx.currentTime;

  switch (zone) {
    case 'citrus': {
      // Bright, zesty arpeggio — sunny major scale with sparkle
      const notes = [523.25, 659.25, 783.99, 1046.50, 1318.51, 1567.98];
      notes.forEach((freq, i) => {
        warmNote(ctx, freq, now + i * 0.07, 0.25, 0.14 + i * 0.01);
        // Bright overtone shimmer
        playTone(ctx, freq * 2, now + i * 0.07 + 0.01, 0.08, 0.04, 'triangle');
      });
      // Citrus "pop" — short boing at end
      playBoing(ctx, 2093, now + 0.45, 0.08);
      playSparkleTrail(ctx, now + 0.5, 6, 0.05);
      // Sunshine chord
      playChord(ctx, [1046.5, 1318.51, 1567.98], now + 0.55, 0.6, 0.06);
      break;
    }
    case 'tropical': {
      // Warm, rhythmic Caribbean-style with steel drum feel
      const steelDrumNotes = [349.23, 440, 523.25, 659.25, 523.25, 440, 349.23, 523.25];
      steelDrumNotes.forEach((freq, i) => {
        const t = now + i * 0.09;
        // Steel drum = short sine + triangle blend
        playTone(ctx, freq, t, 0.12, 0.13, 'sine');
        playTone(ctx, freq * 1.5, t + 0.005, 0.06, 0.05, 'triangle');
        // Sub bass pulse on beats 0,3,6
        if (i % 3 === 0) playTone(ctx, freq * 0.25, t, 0.15, 0.06, 'sine');
      });
      // Tropical whoosh + sparkle
      playWhoosh(ctx, now + 0.72, 'up', 0.05);
      warmNote(ctx, 880, now + 0.8, 0.4, 0.12);
      playMagicSparkle(ctx, now + 0.85);
      break;
    }
    case 'vegetables': {
      // Earthy, crunchy rhythm — staccato with percussive accents
      const bus = getSfxBus() || ctx.destination;
      // Deep earthy bass notes
      const earthNotes = [196, 220, 261.63, 293.66, 329.63, 392];
      earthNotes.forEach((freq, i) => {
        const t = now + i * 0.1;
        warmNote(ctx, freq, t, 0.15, 0.12);
        // Crunchy percussive layer
        if (i % 2 === 0) {
          playNoiseBurst(ctx, t, 0.03, 0.06, 5000, bus as AudioNode);
        }
      });
      // "Harvest thump" — deep kick + ascending
      playKick(ctx, now + 0.6, 0.08, bus as AudioNode);
      warmNote(ctx, 392, now + 0.65, 0.2, 0.14);
      warmNote(ctx, 523.25, now + 0.72, 0.2, 0.16);
      warmNote(ctx, 659.25, now + 0.79, 0.3, 0.18);
      playSparkleTrail(ctx, now + 0.9, 4, 0.04);
      break;
    }
    case 'greens': {
      // Gentle, nature-like — wind chime / forest feel
      const chimeNotes = [659.25, 783.99, 880, 987.77, 1174.66, 1318.51, 1567.98, 1760];
      chimeNotes.forEach((freq, i) => {
        const t = now + i * 0.11;
        // Wind chime = triangle with long decay
        playTone(ctx, freq, t, 0.5 - i * 0.03, 0.08, 'triangle');
        // Breathy harmonic
        playTone(ctx, freq * 0.5, t + 0.02, 0.3, 0.03, 'sine');
      });
      // Forest ambiance — filtered noise "wind"
      const bus = getSfxBus() || ctx.destination;
      const windBuf = ctx.createBuffer(1, ctx.sampleRate * 0.8, ctx.sampleRate);
      const wd = windBuf.getChannelData(0);
      for (let i = 0; i < wd.length; i++) {
        const env = Math.sin((i / wd.length) * Math.PI);
        wd[i] = (Math.random() * 2 - 1) * env * 0.3;
      }
      const windSrc = ctx.createBufferSource();
      windSrc.buffer = windBuf;
      const wf = ctx.createBiquadFilter();
      wf.type = 'bandpass';
      wf.frequency.value = 800;
      wf.Q.value = 0.5;
      const wg = ctx.createGain();
      wg.gain.setValueAtTime(0, now);
      wg.gain.linearRampToValueAtTime(0.04, now + 0.3);
      wg.gain.linearRampToValueAtTime(0, now + 0.8);
      windSrc.connect(wf);
      wf.connect(wg);
      wg.connect(bus as AudioNode);
      windSrc.start(now);
      windSrc.stop(now + 0.85);
      // Ending chime chord
      playChord(ctx, [880, 1174.66, 1567.98], now + 0.9, 0.7, 0.05);
      break;
    }
  }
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
