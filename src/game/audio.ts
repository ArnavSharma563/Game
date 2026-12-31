class GameAudioEngine {
  private ctx: AudioContext | null = null;
  private muted = false;
  private snoreInterval: number | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public setMuted(muted: boolean): void {
    this.muted = muted;
    if (muted) {
      this.stopSnoring();
    }
  }

  public isMuted(): boolean {
    return this.muted;
  }

  public unlock(): void {
    const ctx = this.ensureContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {
        // Ignore resume rejection if browser requires another gesture
      });
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const sampleRate = this.ctx.sampleRate;
      const length = sampleRate * 1.0;
      const buffer = this.ctx.createBuffer(1, length, sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  /**
   * Synthesizes a comedic cartoon fart propulsion sound with random pitch & raspberry flutter.
   */
  public playFart(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const duration = 0.16 + Math.random() * 0.11;
    const baseFreq = 95 + Math.random() * 45;
    const endFreq = 42 + Math.random() * 20;

    // Main low brassy raspberry oscillator
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    // Rapid flutter LFO for authentic cartoon "pfffrrrt" texture
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(26 + Math.random() * 14, now);
    lfoGain.gain.setValueAtTime(22 + Math.random() * 14, now);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    // Warm low-pass filter so it's comedic and punchy rather than harsh
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(520 + Math.random() * 220, now);
    filter.frequency.exponentialRampToValueAtTime(170, now + duration);
    filter.Q.setValueAtTime(4.2, now);

    const amp = ctx.createGain();
    amp.gain.setValueAtTime(0.001, now);
    amp.gain.linearRampToValueAtTime(0.28, now + 0.018);
    amp.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(amp);
    amp.connect(ctx.destination);

    osc.start(now);
    lfo.start(now);
    osc.stop(now + duration + 0.02);
    lfo.stop(now + duration + 0.02);

    // Air puff noise layer
    if (this.noiseBuffer) {
      const noise = ctx.createBufferSource();
      noise.buffer = this.noiseBuffer;

      const bandpass = ctx.createBiquadFilter();
      bandpass.type = 'bandpass';
      bandpass.frequency.setValueAtTime(340 + Math.random() * 160, now);
      bandpass.Q.setValueAtTime(1.6, now);

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.14, now + 0.015);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + duration * 0.85);

      noise.connect(bandpass);
      bandpass.connect(nGain);
      nGain.connect(ctx.destination);

      noise.start(now);
      noise.stop(now + duration);
    }
  }

  public playScore(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [659.25, 880]; // E5 -> A5 crisp chime
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const start = now + idx * 0.055;
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.13, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.16);
    });
  }

  public playStageChange(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      const t = now + i * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  public playCrash(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Cartoon bonk thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(165, now);
    thud.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    thudGain.gain.setValueAtTime(0.32, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    thud.connect(thudGain);
    thudGain.connect(ctx.destination);
    thud.start(now);
    thud.stop(now + 0.26);

    // Comedic downward slide whistle into sleep
    const whistle = ctx.createOscillator();
    const whistleGain = ctx.createGain();
    whistle.type = 'sine';
    whistle.frequency.setValueAtTime(620, now + 0.04);
    whistle.frequency.exponentialRampToValueAtTime(190, now + 0.42);
    whistleGain.gain.setValueAtTime(0.001, now + 0.04);
    whistleGain.gain.linearRampToValueAtTime(0.11, now + 0.08);
    whistleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    whistle.connect(whistleGain);
    whistleGain.connect(ctx.destination);
    whistle.start(now + 0.04);
    whistle.stop(now + 0.46);
  }

  private playSingleSnore(): void {
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;

    // Nasal inhale rumble ("hrrrrk...")
    const snoreOsc = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    snoreOsc.type = 'sawtooth';
    snoreOsc.frequency.setValueAtTime(78, now);
    snoreOsc.frequency.linearRampToValueAtTime(98, now + 0.55);

    lfo.type = 'sine';
    lfo.frequency.setValueAtTime(18, now);
    lfoGain.gain.setValueAtTime(10, now);
    lfo.connect(lfoGain);
    lfoGain.connect(snoreOsc.frequency);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(240, now);
    filter.Q.setValueAtTime(2.5, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.18);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.52);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.72);

    snoreOsc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    snoreOsc.start(now);
    lfo.start(now);
    snoreOsc.stop(now + 0.75);
    lfo.stop(now + 0.75);

    // Gentle sleepy whistle exhale ("...mi-mi-mi")
    const exhale = ctx.createOscillator();
    const exhaleGain = ctx.createGain();
    exhale.type = 'sine';
    exhale.frequency.setValueAtTime(510, now + 0.88);
    exhale.frequency.exponentialRampToValueAtTime(360, now + 1.45);
    exhaleGain.gain.setValueAtTime(0.001, now + 0.88);
    exhaleGain.gain.linearRampToValueAtTime(0.045, now + 1.0);
    exhaleGain.gain.exponentialRampToValueAtTime(0.001, now + 1.48);

    exhale.connect(exhaleGain);
    exhaleGain.connect(ctx.destination);
    exhale.start(now + 0.88);
    exhale.stop(now + 1.5);
  }

  public startSnoring(): void {
    this.stopSnoring();
    if (this.muted) return;
    // Play first snore shortly after falling asleep
    window.setTimeout(() => {
      if (this.snoreInterval !== null && !this.muted) {
        this.playSingleSnore();
      }
    }, 450);
    this.snoreInterval = window.setInterval(() => {
      this.playSingleSnore();
    }, 2150);
  }

  public stopSnoring(): void {
    if (this.snoreInterval !== null) {
      window.clearInterval(this.snoreInterval);
      this.snoreInterval = null;
    }
  }

  /**
   * Regal brass-like victory fanfare for claiming the Golden Toilet.
   */
  public playVictoryFanfare(): void {
    this.stopSnoring();
    if (this.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const sequence = [
      {freq: 523.25, t: 0.0, dur: 0.16}, // C5
      {freq: 523.25, t: 0.17, dur: 0.14}, // C5
      {freq: 523.25, t: 0.32, dur: 0.14}, // C5
      {freq: 659.25, t: 0.48, dur: 0.34}, // E5
      {freq: 587.33, t: 0.84, dur: 0.18}, // D5
      {freq: 659.25, t: 1.04, dur: 0.18}, // E5
      {freq: 783.99, t: 1.24, dur: 0.72}, // G5
      {freq: 1046.5, t: 1.24, dur: 0.72}, // C6 harmony
    ];

    sequence.forEach(({freq, t, dur}) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + t);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1900, now + t);
      filter.frequency.exponentialRampToValueAtTime(900, now + t + dur);

      gain.gain.setValueAtTime(0.001, now + t);
      gain.gain.linearRampToValueAtTime(0.11, now + t + 0.025);
      gain.gain.setValueAtTime(0.095, now + t + dur * 0.7);
      gain.gain.exponentialRampToValueAtTime(0.001, now + t + dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + t);
      osc.stop(now + t + dur + 0.03);
    });
  }
}

export const gameAudio = new GameAudioEngine();
