export type SoundName =
  | 'boot'
  | 'openHome'
  | 'move'
  | 'hover'
  | 'tab'
  | 'confirm'
  | 'back'
  | 'boundary'
  | 'open'
  | 'close'
  | 'launch'
  | 'notify';

export interface AudioSettings {
  muted: boolean;
  masterVolume: number;
  sfxVolume: number;
  ambientEnabled: boolean;
}

declare global {
  interface Window {
    __audioEvents?: Array<{ type: SoundName | 'ambient_start' | 'ambient_stop'; timestamp: number }>;
  }
}

interface SynthOpts {
  freq: number;
  to?: number;
  type?: OscillatorType;
  dur?: number;
  gain?: number;
  attack?: number;
  delay?: number;
  wet?: number;
  filter?: number | null;
}

interface NoiseOpts {
  dur?: number;
  gain?: number;
  from?: number;
  to?: number;
  q?: number;
  delay?: number;
}

class AudioManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private reverbBus: GainNode | null = null;
  private bgmBuffer: AudioBuffer | null = null;
  private bgmBufferSource: AudioBufferSourceNode | null = null;
  private ambientNodes: AudioNode[] = [];
  private ambientRunning = false;
  private lastMoveTime = 0;
  private settings: AudioSettings = {
    muted: false,
    masterVolume: 1.0,
    sfxVolume: 1.35,
    ambientEnabled: true,
  };

  constructor() {
    if (typeof window !== 'undefined') {
      window.__audioEvents = [];
    }
  }

  private logEvent(type: SoundName | 'ambient_start' | 'ambient_stop') {
    if (typeof window !== 'undefined') {
      window.__audioEvents = window.__audioEvents || [];
      window.__audioEvents.push({ type, timestamp: Date.now() });
      if (window.__audioEvents.length > 100) {
        window.__audioEvents.shift();
      }
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;

      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.ambientGain = this.ctx.createGain();

      this.sfxGain.connect(this.masterGain);
      this.ambientGain.connect(this.masterGain);

      // Soft limiter prevents digital clipping when BGM gain is boosted
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -3;
      limiter.knee.value = 6;
      limiter.ratio.value = 8;
      limiter.attack.value = 0.003;
      limiter.release.value = 0.15;
      this.masterGain.connect(limiter).connect(this.ctx.destination);

      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private getReverbBus(): GainNode | null {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain) return null;
    if (!this.convolver || !this.reverbBus) {
      const dur = 2.6;
      const len = Math.floor(ctx.sampleRate * dur);
      const buf = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = buf.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.2);
        }
      }
      this.convolver = ctx.createConvolver();
      this.convolver.buffer = buf;

      this.reverbBus = ctx.createGain();
      this.reverbBus.gain.value = 0.28;
      this.convolver.connect(this.reverbBus).connect(this.masterGain);
    }
    return this.reverbBus;
  }

  public unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (this.settings.ambientEnabled && !this.ambientRunning && !this.settings.muted) {
      this.startAmbient();
    }
  }

  public getSettings(): AudioSettings {
    return { ...this.settings };
  }

  public updateSettings(partial: Partial<AudioSettings>) {
    this.settings = { ...this.settings, ...partial };
    this.applyVolumes();
    if (this.settings.ambientEnabled && !this.settings.muted) {
      if (!this.ambientRunning && this.ctx) this.startAmbient();
    } else {
      this.stopAmbient();
    }
  }

  private applyVolumes() {
    if (!this.ctx || !this.masterGain || !this.sfxGain || !this.ambientGain) return;
    const now = this.ctx.currentTime;
    const master = this.settings.muted ? 0 : this.settings.masterVolume;
    this.masterGain.gain.setTargetAtTime(master, now, 0.03);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfxVolume, now, 0.03);
    this.ambientGain.gain.setTargetAtTime(this.settings.ambientEnabled ? 25.0 : 0, now, 0.25);
  }

  public startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.ambientGain || this.ambientRunning) return;
    this.ambientRunning = true;
    this.logEvent('ambient_start');

    const playBuffer = (buf: AudioBuffer) => {
      if (!this.ambientRunning || !this.ctx || !this.ambientGain) return;
      const src = this.ctx.createBufferSource();
      src.buffer = buf;
      src.loop = true;
      src.connect(this.ambientGain);
      src.start(0);
      this.bgmBufferSource = src;
    };

    if (this.bgmBuffer) {
      playBuffer(this.bgmBuffer);
      return;
    }

    fetch('/assets/sounds/ps5_bgm_home.ogg')
      .then((res) => {
        if (!res.ok) throw new Error('BGM fetch failed');
        return res.arrayBuffer();
      })
      .then((arr) => ctx.decodeAudioData(arr))
      .then((decoded) => {
        this.bgmBuffer = decoded;
        playBuffer(decoded);
      })
      .catch(() => {
        if (this.ambientRunning) this.startSynthDroneFallback();
      });
  }

  private startSynthDroneFallback() {
    if (!this.ctx || !this.ambientGain || this.ambientNodes.length > 0) return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.Q.setValueAtTime(0.4, now);
    filter.connect(this.ambientGain);

    const lfo = this.ctx.createOscillator();
    const lfoGain = this.ctx.createGain();
    lfo.frequency.setValueAtTime(0.05, now);
    lfoGain.gain.setValueAtTime(380, now);
    lfo.connect(lfoGain).connect(filter.frequency);
    lfo.start(now);

    const freqs = [146.83, 220, 277.18, 329.63];
    const nodes: AudioNode[] = [lfo, lfoGain, filter];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      g.gain.setValueAtTime(0.05, now);
      osc.connect(g).connect(filter);
      osc.start(now);
      nodes.push(osc, g);
    });
    this.ambientNodes = nodes;
  }

  public stopAmbient() {
    if (!this.ambientRunning) return;
    this.ambientRunning = false;
    this.logEvent('ambient_stop');

    if (this.bgmBufferSource) {
      try {
        this.bgmBufferSource.stop();
        this.bgmBufferSource.disconnect();
      } catch {}
      this.bgmBufferSource = null;
    }

    this.ambientNodes.forEach((n) => {
      try {
        if ('stop' in n && typeof (n as OscillatorNode).stop === 'function') {
          (n as OscillatorNode).stop();
        }
        n.disconnect();
      } catch {}
    });
    this.ambientNodes = [];
  }

  /** Exact ps5launcher.live oscillator synth with convolver reverb send */
  private synthTone({
    freq,
    to,
    type = 'sine',
    dur = 0.08,
    gain = 0.2,
    attack = 0.003,
    delay = 0,
    wet = 0.4,
    filter = null,
  }: SynthOpts) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t0 = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (to) osc.frequency.exponentialRampToValueAtTime(to, t0 + dur);

    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + attack);
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);

    let out: AudioNode = osc;
    if (filter) {
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = filter;
      osc.connect(lp);
      out = lp;
    }
    out.connect(g);
    g.connect(this.sfxGain);

    if (wet > 0) {
      this.getReverbBus();
      if (this.convolver) {
        const wetGain = ctx.createGain();
        wetGain.gain.value = wet;
        g.connect(wetGain).connect(this.convolver);
      }
    }

    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  /** Exact ps5launcher.live bandpass noise whoosh */
  private synthWhoosh({
    dur = 0.3,
    gain = 0.08,
    from = 400,
    to = 4000,
    q = 1.2,
    delay = 0,
  }: NoiseOpts) {
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;
    const t0 = ctx.currentTime + delay;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = q;
    bp.frequency.setValueAtTime(from, t0);
    bp.frequency.exponentialRampToValueAtTime(to, t0 + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(1e-4, t0);
    g.gain.exponentialRampToValueAtTime(gain, t0 + dur * 0.35);
    g.gain.exponentialRampToValueAtTime(1e-4, t0 + dur);

    src.connect(bp).connect(g).connect(this.sfxGain);

    this.getReverbBus();
    if (this.convolver) {
      const wet = ctx.createGain();
      wet.gain.value = 0.3;
      g.connect(wet).connect(this.convolver);
    }

    src.start(t0);
  }

  public play(sound: SoundName) {
    this.logEvent(sound);
    if (this.settings.muted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    switch (sound) {
      case 'boot':
        [261.63, 392, 523.25, 659.25, 987.77].forEach((freq, i) =>
          this.synthTone({ freq, dur: 2.8, gain: 0.035, attack: 0.6, delay: i * 0.12, wet: 1, type: 'sine' })
        );
        break;
      case 'openHome': {
        fetch('/assets/sounds/ps5_open_home.ogg')
          .then((r) => {
            if (!r.ok) throw new Error('openHome fetch failed');
            return r.arrayBuffer();
          })
          .then((arr) => ctx.decodeAudioData(arr))
          .then((buf) => {
            if (!this.sfxGain) return;
            const src = ctx.createBufferSource();
            src.buffer = buf;
            src.connect(this.sfxGain);
            src.start(0);
          })
          .catch(() => this.play('boot'));
        break;
      }
      case 'move': {
        const now = performance.now();
        if (now - this.lastMoveTime < 28) return;
        this.lastMoveTime = now;
        this.synthTone({ freq: 2350, dur: 0.035, gain: 0.07, wet: 0.15 });
        this.synthTone({ freq: 1175, type: 'triangle', dur: 0.06, gain: 0.05, wet: 0.2 });
        break;
      }
      case 'hover':
        this.synthTone({ freq: 1900, dur: 0.03, gain: 0.05, wet: 0.1 });
        break;
      case 'confirm':
      case 'tab':
        this.synthTone({ freq: 1318.5, dur: 0.12, gain: 0.09, wet: 0.35 });
        this.synthTone({ freq: 1975.5, dur: 0.18, gain: 0.07, delay: 0.045, wet: 0.45 });
        break;
      case 'back':
        this.synthTone({ freq: 1046.5, dur: 0.09, gain: 0.08, wet: 0.3 });
        this.synthTone({ freq: 784, dur: 0.14, gain: 0.07, delay: 0.04, wet: 0.35 });
        break;
      case 'boundary':
        this.synthTone({ freq: 190, to: 120, dur: 0.12, gain: 0.16, type: 'sine', wet: 0.05 });
        break;
      case 'open':
        this.synthWhoosh({ dur: 0.38, gain: 0.05, from: 300, to: 3200 });
        this.synthTone({ freq: 880, dur: 0.22, gain: 0.05, delay: 0.08, wet: 0.6 });
        this.synthTone({ freq: 1318.5, dur: 0.3, gain: 0.04, delay: 0.14, wet: 0.7 });
        break;
      case 'close':
        this.synthWhoosh({ dur: 0.3, gain: 0.04, from: 2800, to: 400 });
        break;
      case 'launch':
        this.synthWhoosh({ dur: 1.2, gain: 0.05, from: 200, to: 6000, q: 0.8 });
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) =>
          this.synthTone({
            freq,
            dur: 0.9,
            gain: 0.05,
            delay: i * 0.07,
            wet: 0.8,
            type: 'triangle',
            filter: 4000,
          })
        );
        break;
      case 'notify':
        this.synthTone({ freq: 1760, dur: 0.25, gain: 0.07, wet: 0.6 });
        this.synthTone({ freq: 2349.3, dur: 0.4, gain: 0.06, delay: 0.09, wet: 0.7 });
        break;
    }
  }
}

export const audioManager = new AudioManager();
