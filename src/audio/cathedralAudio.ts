export const LYDIAN_SCALE: readonly number[] = [
  293.66, 329.63, 369.99, 415.3, 440.0, 493.88, 554.37, 587.33, 659.25, 739.99,
];

interface DroneNodeEntry {
  readonly osc: OscillatorNode;
  readonly droneGain: GainNode;
}

interface WebkitAudioWindow extends Window {
  webkitAudioContext?: typeof AudioContext;
}

export class CathedralAudioEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private droneNodes: DroneNodeEntry[] = [];
  private enabled = false;
  private readonly onToast: (msg: string) => void;

  constructor(onToast: (msg: string) => void) {
    this.onToast = onToast;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  public init(): void {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext ?? (window as WebkitAudioWindow).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.24;
    this.master.connect(this.ctx.destination);
  }

  public enableFromUserGesture(): boolean {
    this.init();
    if (!this.ctx) return false;
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    if (!this.enabled) {
      this.enabled = true;
      this.startDrone();
    }
    return true;
  }

  public toggle(): boolean {
    this.init();
    if (!this.ctx) {
      this.onToast('이 브라우저에서는 성가대 음향 합성을 지원하지 않습니다.');
      return false;
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    this.enabled = !this.enabled;
    if (this.enabled) {
      this.startDrone();
      this.playChime(587.33, 0.9);
      this.onToast('대성전 파이프 오르간과 성가대 공명이 울려 퍼집니다.');
    } else {
      this.stopDrone();
      this.onToast('성가대 음향을 고요히 잠재웠습니다.');
    }
    return this.enabled;
  }

  public startDrone(): void {
    if (!this.ctx || !this.master || this.droneNodes.length > 0) return;
    const now = this.ctx.currentTime;

    // Dual Formant Cathedral Choir Bus (~420Hz & ~980Hz) + Warm Lowpass
    const formantA = this.ctx.createBiquadFilter();
    formantA.type = 'bandpass';
    formantA.frequency.value = 420;
    formantA.Q.value = 2.4;

    const formantB = this.ctx.createBiquadFilter();
    formantB.type = 'bandpass';
    formantB.frequency.value = 980;
    formantB.Q.value = 3.2;

    const warmLP = this.ctx.createBiquadFilter();
    warmLP.type = 'lowpass';
    warmLP.frequency.value = 720;

    const droneGain = this.ctx.createGain();
    droneGain.gain.setValueAtTime(0.0001, now);
    droneGain.gain.exponentialRampToValueAtTime(0.22, now + 1.8);

    formantA.connect(droneGain);
    formantB.connect(droneGain);
    warmLP.connect(droneGain);
    droneGain.connect(this.master);

    // D major 9 cathedral chord drone (D3, A3, D4, F#4, E4)
    const freqs = [146.83, 220.0, 293.66, 369.99, 329.63];
    freqs.forEach((f, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (idx - 2) * 5;
      osc.connect(formantA);
      osc.connect(formantB);
      osc.connect(warmLP);
      osc.start(now);
      this.droneNodes.push({ osc, droneGain });
    });
  }

  public stopDrone(): void {
    if (!this.ctx || this.droneNodes.length === 0) return;
    const now = this.ctx.currentTime;
    const { droneGain } = this.droneNodes[0];
    droneGain.gain.cancelScheduledValues(now);
    droneGain.gain.setValueAtTime(Math.max(droneGain.gain.value, 0.0001), now);
    droneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);

    const toStop = [...this.droneNodes];
    this.droneNodes = [];
    window.setTimeout(() => {
      toStop.forEach(({ osc }) => {
        try {
          osc.stop();
          osc.disconnect();
        } catch {
          // Ignore already stopped oscillators
        }
      });
    }, 600);
  }

  public playChime(baseFreq = 523.25, duration = 1.1): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const master = this.master;
    const now = ctx.currentTime;

    [1, 2, 2.756].forEach((ratio, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq * ratio, now);
      const peak = 0.14 / (i + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration / (i * 0.6 + 1));
      osc.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + duration + 0.06);
    });
  }

  public playChord(): void {
    if (!this.enabled || !this.ctx) return;
    [440, 554.37, 659.25, 880].forEach((freq, i) => {
      window.setTimeout(() => this.playChime(freq, 1.45), i * 85);
    });
  }

  public playFanfare(forceIfReady = false): void {
    if (!this.ctx || !this.master) return;
    if (!this.enabled && !forceIfReady) return;
    const ctx = this.ctx;
    const master = this.master;
    const now = ctx.currentTime;

    // Deep Cathedral Pipe-Organ Sub-Bass Pedal (D2 + D3)
    [73.42, 146.83].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(idx === 0 ? 280 : 560, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(idx === 0 ? 0.34 : 0.16, now + 0.16);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 2.8);
      osc.connect(lp);
      lp.connect(gain);
      gain.connect(master);
      osc.start(now);
      osc.stop(now + 2.85);
    });

    // Rising Majestic Lydian Bells & Major-9 Bloom
    [293.66, 440.0, 554.37, 659.25, 739.99, 880.0, 1174.66].forEach((freq, i) => {
      window.setTimeout(() => {
        const t = ctx.currentTime;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(0.15, t + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.9);
        osc.connect(gain);
        gain.connect(master);
        osc.start(t);
        osc.stop(t + 1.95);
      }, i * 75);
    });
  }
}
