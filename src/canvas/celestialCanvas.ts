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

interface TrailMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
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
  private lastTrailTime = 0;
  private rafId: number | null = null;

  private readonly ambientMotes: AmbientMote[] = [];
  private readonly burstMotes: BurstMote[] = [];
  private readonly trailMotes: TrailMote[] = [];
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
    window.addEventListener(
      'pointermove',
      (e: PointerEvent) => {
        if (this.isMotionPaused()) return;
        const now = performance.now();
        if (now - this.lastTrailTime < 22) return;
        this.lastTrailTime = now;
        if (this.trailMotes.length > 90) this.trailMotes.shift();
        this.trailMotes.push({
          x: e.clientX,
          y: e.clientY,
          vx: (Math.random() - 0.5) * 0.45,
          vy: -0.25 - Math.random() * 0.45,
          r: 1.1 + Math.random() * 1.6,
          life: 1,
        });
      },
      { passive: true },
    );

    window.addEventListener('resize', () => {
      this.resizeCanvas();
      this.seedAmbientMotes();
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
    const count = Math.min(54, Math.max(22, Math.floor(this.width / 30)));
    for (let i = 0; i < count; i++) {
      this.ambientMotes.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.8 + Math.random() * 1.9,
        vy: -(0.14 + Math.random() * 0.3),
        vx: (Math.random() - 0.5) * 0.16,
        alpha: 0.16 + Math.random() * 0.48,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  public burstParticles(x: number, y: number, count: number): void {
    if (this.isMotionPaused()) return;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 1.4 + Math.random() * 4.4;
      this.burstMotes.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.0,
        r: 1.3 + Math.random() * 2.5,
        life: 1,
        decay: 0.014 + Math.random() * 0.017,
      });
    }
  }

  public spawnShockwave(x: number, y: number, maxR = 180): void {
    if (this.isMotionPaused()) return;
    this.shockwaves.push({ x, y, r: 14, maxR, alpha: 0.72 });
  }

  public spawnEpiphanyFountain(): void {
    if (this.isMotionPaused()) return;
    const cx = this.width * 0.5;
    const cy = this.height * 0.52;
    this.burstParticles(cx, cy, 48);
    for (let i = 0; i < 42; i++) {
      const angle = -Math.PI * 0.12 - Math.random() * Math.PI * 0.76;
      const speed = 3.2 + Math.random() * 5.8;
      this.petals.push({
        x: cx + (Math.random() - 0.5) * 140,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(angle) * speed + (Math.random() - 0.5) * 2.4,
        vy: Math.sin(angle) * speed - 1.5,
        w: 6 + Math.random() * 7,
        h: 3 + Math.random() * 4,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.14,
        wobble: Math.random() * Math.PI * 2,
        life: 1,
        decay: 0.0065 + Math.random() * 0.006,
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
    const boost = 1 + (allSevenCandlesLit ? 0.45 : 0) + Math.min(0.6, comboCount * 0.08);
    const rayCount = 6;

    for (let i = 0; i < rayCount; i++) {
      const norm = i / (rayCount - 1) - 0.5;
      const sway = paused ? 0 : Math.sin(time * 0.00032 + i * 1.2) * 34;
      const topX = this.width * 0.5 + norm * this.width * 0.28 + sway * 0.4;
      const botX = this.width * 0.5 + norm * this.width * 0.92 + sway;
      const topHalf = 28 + (i % 2) * 14;
      const botHalf = 110 + (i % 3) * 32;

      const grad = this.ctx.createLinearGradient(topX, -20, botX, this.height * 0.85);
      const peakAlpha = Math.min(0.11, (0.032 + (i % 2) * 0.012) * boost);
      grad.addColorStop(0, `rgba(244, 214, 148, ${peakAlpha.toFixed(3)})`);
      grad.addColorStop(0.55, `rgba(218, 178, 104, ${(peakAlpha * 0.4).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(218, 178, 104, 0)');

      this.ctx.fillStyle = grad;
      this.ctx.beginPath();
      this.ctx.moveTo(topX - topHalf, -20);
      this.ctx.lineTo(topX + topHalf, -20);
      this.ctx.lineTo(botX + botHalf, this.height * 0.88);
      this.ctx.lineTo(botX - botHalf, this.height * 0.88);
      this.ctx.closePath();
      this.ctx.fill();
    }
  }

  private readonly drawCanvas = (time = 0): void => {
    const { ctx, width, height } = this;
    const paused = this.isMotionPaused();
    ctx.clearRect(0, 0, width, height);

    // Layer 1: Volumetric Cathedral God-Rays
    this.drawGodRays(time);

    const beam = ctx.createRadialGradient(
      width * 0.5,
      -40,
      20,
      width * 0.5,
      190,
      Math.max(width * 0.5, 420),
    );
    beam.addColorStop(0, 'rgba(238, 208, 142, 0.09)');
    beam.addColorStop(1, 'rgba(238, 208, 142, 0)');
    ctx.fillStyle = beam;
    ctx.fillRect(0, 0, width, height * 0.72);

    // Layer 2: Ambient Incense Embers
    for (const m of this.ambientMotes) {
      if (!paused) {
        m.y += m.vy;
        m.x += m.vx + Math.sin(time * 0.0007 + m.phase) * 0.12;
        if (m.y < -10) {
          m.y = height + 10;
          m.x = Math.random() * width;
        }
        if (m.x < -10) m.x = width + 10;
        if (m.x > width + 10) m.x = -10;
      }
      const twinkle = 0.65 + 0.35 * Math.sin(time * 0.0014 + m.phase);
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(228, 193, 124, ${(m.alpha * twinkle).toFixed(3)})`;
      ctx.fill();
    }

    // Layer 2.5: Pointer Stardust Comet Ribbon
    for (let i = this.trailMotes.length - 1; i >= 0; i--) {
      const t = this.trailMotes[i];
      t.x += t.vx;
      t.y += t.vy;
      t.life -= 0.04;
      if (t.life <= 0) {
        this.trailMotes.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(t.x, t.y, t.r * t.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(244, 218, 152, ${(t.life * 0.55).toFixed(3)})`;
      ctx.fill();
    }

    // Layer 3: Burst Motes
    for (let i = this.burstMotes.length - 1; i >= 0; i--) {
      const p = this.burstMotes[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.032;
      p.life -= p.decay;
      if (p.life <= 0) {
        this.burstMotes.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(246, 218, 154, ${(p.life * 0.88).toFixed(3)})`;
      ctx.fill();
    }

    // Layer 3.5: Expanding Shockwave Rings
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.r += (s.maxR - s.r) * 0.08 + 2.2;
      s.alpha *= 0.92;
      if (s.alpha < 0.02 || s.r >= s.maxR) {
        this.shockwaves.splice(i, 1);
        continue;
      }
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(240, 208, 134, ${s.alpha.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // Layer 3.8: Epiphany Gold-Foil Leaf Petals
    for (let i = this.petals.length - 1; i >= 0; i--) {
      const pt = this.petals[i];
      pt.x += pt.vx + Math.sin(time * 0.004 + pt.wobble) * 0.45;
      pt.y += pt.vy;
      pt.vy += 0.065;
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
      ctx.scale(1, Math.cos(time * 0.007 + pt.wobble));
      ctx.fillStyle = `rgba(242, 208, 126, ${(pt.life * 0.88).toFixed(3)})`;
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
