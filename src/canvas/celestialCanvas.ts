export interface CanvasIntensity {
  readonly allSevenCandlesLit: boolean;
  readonly comboCount: number;
}

export interface CelestialCanvasOptions {
  readonly canvas: HTMLCanvasElement;
  readonly isMotionPaused: () => boolean;
  readonly getIntensity: () => CanvasIntensity;
}

interface AmbientMote {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
}

interface BurstMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  decay: number;
}

interface ShockwaveRing {
  x: number;
  y: number;
  r: number;
  maxR: number;
  alpha: number;
}

interface GoldPetal {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  wobble: number;
  life: number;
  decay: number;
}

export class CelestialCanvasEngine {
  private readonly canvas: HTMLCanvasElement;
  private readonly ctx: CanvasRenderingContext2D;
  private readonly isMotionPaused: () => boolean;
  private readonly getIntensity: () => CanvasIntensity;

  private width = 0;
  private height = 0;
  private rafId: number | null = null;

  private readonly ambientMotes: AmbientMote[] = [];
  private readonly burstMotes: BurstMote[] = [];
  private readonly shockwaves: ShockwaveRing[] = [];
  private readonly petals: GoldPetal[] = [];

  constructor(options: CelestialCanvasOptions) {
    const context = options.canvas.getContext('2d');
    if (!context) {
      throw new Error('Failed to initialize 2D rendering context for #celestial-canvas.');
    }

    this.canvas = options.canvas;
    this.ctx = context;
    this.isMotionPaused = options.isMotionPaused;
    this.getIntensity = options.getIntensity;

    this.resizeCanvas();
    this.seedAmbientMotes();
    this.bindEvents();
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      const prevWidth = this.width;
      this.resizeCanvas();
      if (Math.abs(window.innerWidth - prevWidth) > 10) {
        this.seedAmbientMotes();
      }
      if (this.isMotionPaused()) {
        this.renderStaticFrame();
      }
    });
  }

  public resizeCanvas(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = Math.floor(this.width * dpr);
    this.canvas.height = Math.floor(this.height * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  public seedAmbientMotes(): void {
    this.ambientMotes.length = 0;
    const isNarrow = this.width < 640;
    const count = isNarrow
      ? Math.min(16, Math.max(10, Math.floor(this.width / 30)))
      : Math.min(32, Math.max(18, Math.floor(this.width / 46)));
    for (let i = 0; i < count; i++) {
      this.ambientMotes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.6 + Math.random() * 1.25,
        vy: -(0.06 + Math.random() * 0.14),
        vx: (Math.random() - 0.5) * 0.08,
        alpha: 0.1 + Math.random() * 0.26,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public burstParticles(x: number, y: number, count: number): void {
    if (this.isMotionPaused()) return;
    const cappedCount = Math.min(count, 28);
    for (let i = 0; i < cappedCount; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.0 + Math.random() * 2.9;
      this.burstMotes.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 0.75,
        r: 1.0 + Math.random() * 1.7,
        life: 1,
        decay: 0.016 + Math.random() * 0.016,
      });
    }
  }

  public spawnShockwave(x: number, y: number, maxR = 160): void {
    if (this.isMotionPaused()) return;
    this.shockwaves.push({ x, y, r: 14, maxR, alpha: 0.42 });
  }

  public spawnEpiphanyFountain(): void {
    if (this.isMotionPaused()) return;
    const cx = this.width * 0.5;
    const cy = this.height * 0.5;
    this.burstParticles(cx, cy, 26);
    for (let i = 0; i < 24; i++) {
      const angle = -Math.PI * 0.15 - Math.random() * Math.PI * 0.7;
      const speed = 2.6 + Math.random() * 4.4;
      this.petals.push({
        x: cx + (Math.random() - 0.5) * 110,
        y: cy + (Math.random() - 0.5) * 50,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 1.6,
        vy: Math.sin(angle) * speed - 1.1,
        w: 5 + Math.random() * 5.5,
        h: 2.5 + Math.random() * 3,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.11,
        wobble: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.0075 + Math.random() * 0.006,
      });
    }
  }

  public start(): void {
    if (this.rafId !== null) {
      window.cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    this.drawCanvas(0);
  }

  public renderStaticFrame(): void {
    this.drawCanvas(0);
  }

  private drawGodRays(time: number): void {
    const { allSevenCandlesLit, comboCount } = this.getIntensity();
    const paused = this.isMotionPaused();
    const boost = 1 + (allSevenCandlesLit ? 0.3 : 0) + Math.min(0.35, comboCount * 0.05);
    const rayCount = this.width < 640 ? 4 : 5;

    for (let i = 0; i < rayCount; i++) {
      const norm = i / (rayCount - 1) - 0.5;
      const sway = paused ? 0 : Math.sin(time * 0.0002 + i * 1.3) * 20;
      const topX = this.width * 0.5 + norm * this.width * 0.26 + sway * 0.35;
      const botX = this.width * 0.5 + norm * this.width * 0.86 + sway;
      const topHalf = 24 + (i % 2) * 12;
      const botHalf = 96 + (i % 3) * 26;

      const grad = this.ctx.createLinearGradient(topX, -20, botX, this.height * 0.82);
      const peakAlpha = Math.min(0.045, (0.016 + (i % 2) * 0.006) * boost);
      grad.addColorStop(0, `rgba(232, 200, 134, ${peakAlpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(208, 170, 100, ${(peakAlpha * 0.38).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(208, 170, 100, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.moveTo(topX - topHalf, -20);
      this.ctx.lineTo(topX + topHalf, -20);
      this.ctx.lineTo(botX + botHalf, this.height * 0.85);
      this.ctx.lineTo(botX - botHalf, this.height * 0.85);
      this.ctx.closePath();
      this.ctx.fill();
    }
  }

  private readonly drawCanvas = (time = 0): void => {
    const { ctx, width, height } = this;
    const paused = this.isMotionPaused();
    ctx.clearRect(0, 0, width, height);

    // Layer 1: Subtle Cathedral God-Rays
    this.drawGodRays(time);

    const beam = ctx.createRadialGradient(
      width * 0.5,
      -40,
      20,
      width * 0.5,
      180,
      Math.max(width * 0.46, 380),
    );
    beam.addColorStop(0, 'rgba(226, 194, 130, 0.045)');
    beam.addColorStop(1, 'rgba(226, 194, 130, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, width, height * 0.68);

    // Layer 2: Calm Ambient Golden Dust Motes
    for (const m of this.ambientMotes) {
      if (!paused) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(time * 0.00045 + m.phase) * 0.06;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
      }
      const twinkle = 0.72 + 0.28 * Math.sin(time * 0.0009 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(220, 188, 124, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.fill();
    }

    // Layer 3: Subtle Gold Burst Motes
    for (let i = this.burstMotes.length - 1; i >= 0; i--) {
      const p = this.burstMotes[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.028;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.burstMotes.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(236, 206, 144, ${(p.life * 0.68).toFixed(3)})`;
      ctx.fill();
    }

    // Layer 4: Soft Expanding Shockwave Rings
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.r += (s.maxR - s.r) * 0.075 + 1.8;
      s.alpha *= 0.91;
      if (s.alpha < 0.015 || s.r >= s.maxR) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(232, 198, 130, ${s.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }

    // Layer 5: Epiphany Gold-Foil Leaf Petals
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const pt = this.petals[i];
      pt.x += pt.vx + Math.sin(time * 0.0035 + pt.wobble) * 0.35;
      pt.y += pt.vy;
      pt.vy += 0.055;
      pt.vx *= 0.992;
      pt.rot += pt.vRot;
      pt.life -= pt.decay;
      if (pt.life <= 0 || pt.y > height + 30) {
        this.petals.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.rotate(pt.rot);
      ctx.scale(1, Math.cos(time * 0.006 + pt.wobble));
      ctx.fillStyle = `rgba(232, 198, 122, ${(pt.life * 0.72).toFixed(3)})`;
      ctx.beginPath();
      ctx.ellipse(0, 0, pt.w * 0.5, pt.h * 0.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (!paused) {
      this.rafId = window.requestAnimationFrame(this.drawCanvas);
    } else {
      this.rafId = null;
    }
  };
}
