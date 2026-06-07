// Fully synthesized audio — no external files. A gentle ambient pad plus short
// UI chimes, with music "ducking" while a chime plays. All Web Audio access is
// guarded so it degrades silently where the API is missing (e.g. SSR/jsdom).

type Ctor = typeof AudioContext;

class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientTimer: ReturnType<typeof setInterval> | null = null;
  private started = false;
  private muted = false;
  private readonly musicBase = 0.18;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (this.ctx) return this.ctx;
    const Ctx: Ctor | undefined =
      window.AudioContext || (window as unknown as { webkitAudioContext?: Ctor }).webkitAudioContext;
    if (!Ctx) return null;
    try {
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = this.muted ? 0 : 1;
      this.master.connect(this.ctx.destination);
      this.musicGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicBase;
      this.musicGain.connect(this.master);
      this.sfxGain = this.ctx.createGain();
      this.sfxGain.gain.value = 0.5;
      this.sfxGain.connect(this.master);
    } catch {
      this.ctx = null;
    }
    return this.ctx;
  }

  /** Call from a user gesture (browsers block audio until then). */
  start() {
    const ctx = this.ensure();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    if (this.started) return;
    this.started = true;
    this.startAmbient();
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.05);
    }
  }

  private startAmbient() {
    const ctx = this.ctx;
    if (!ctx || !this.musicGain) return;
    // A slow rotating chord of soft sines = calm pad.
    const freqs = [196, 246.94, 293.66]; // G3 / B3 / D4
    freqs.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = f;
      g.gain.value = 0.0;
      osc.connect(g);
      g.connect(this.musicGain!);
      osc.start();
      // gentle breathing per voice
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.05 + i * 0.02;
      lfoGain.gain.value = 0.06;
      lfo.connect(lfoGain);
      lfoGain.connect(g.gain);
      g.gain.value = 0.08;
      lfo.start();
    });
  }

  private duck() {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(t);
    this.musicGain.gain.setTargetAtTime(this.musicBase * 0.38, t, 0.02);
    this.musicGain.gain.setTargetAtTime(this.musicBase, t + 0.35, 0.15);
  }

  /** Lower the music and keep it down until duckRelease() — used by narration. */
  duckHold() {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(t);
    this.musicGain.gain.setTargetAtTime(this.musicBase * 0.3, t, 0.05);
  }

  duckRelease() {
    if (!this.ctx || !this.musicGain) return;
    const t = this.ctx.currentTime;
    this.musicGain.gain.cancelScheduledValues(t);
    this.musicGain.gain.setTargetAtTime(this.musicBase, t, 0.2);
  }

  private blip(freq: number, dur: number, type: OscillatorType = 'triangle', when = 0) {
    const ctx = this.ensure();
    if (!ctx || !this.sfxGain) return;
    const start = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.5, start + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
    osc.connect(g);
    g.connect(this.sfxGain);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  click() {
    this.blip(520, 0.08, 'square');
  }

  success() {
    this.duck();
    [523.25, 659.25, 783.99].forEach((f, i) => this.blip(f, 0.18, 'triangle', i * 0.08));
  }

  error() {
    this.duck();
    this.blip(196, 0.18, 'sawtooth');
  }

  /** Pitched tone used by the music-stage memory game. */
  tone(freq: number) {
    this.blip(freq, 0.32, 'sine');
  }

  fanfare() {
    this.duck();
    [523.25, 587.33, 659.25, 783.99, 1046.5].forEach((f, i) => this.blip(f, 0.22, 'triangle', i * 0.12));
  }
}

export const audio = new AudioManager();
