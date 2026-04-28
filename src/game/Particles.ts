import type { PixelCoord } from '../utils/grid';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  maxLife: number;
  size: number;
  drag: number;
  fade: 'shrink' | 'alpha' | 'both';
}

interface Ring {
  x: number;
  y: number;
  color: string;
  life: number;
  maxLife: number;
  startRadius: number;
  endRadius: number;
  width: number;
}

export class ParticleSystem {
  private particles: Particle[] = [];
  private rings: Ring[] = [];

  burst(at: PixelCoord, color: string, count: number, speed: number, size: number, life: number) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const v = speed * (0.5 + Math.random() * 0.5);
      this.particles.push({
        x: at.x,
        y: at.y,
        vx: Math.cos(angle) * v,
        vy: Math.sin(angle) * v,
        color,
        life,
        maxLife: life,
        size,
        drag: 0.94,
        fade: 'both',
      });
    }
  }

  spark(at: PixelCoord, color: string, count = 5) {
    this.burst(at, color, count, 80, 1.8, 0.25);
  }

  ring(at: PixelCoord, color: string, radius: number, life = 0.4, width = 3) {
    this.rings.push({
      x: at.x,
      y: at.y,
      color,
      life,
      maxLife: life,
      startRadius: radius * 0.25,
      endRadius: radius,
      width,
    });
  }

  muzzleFlash(at: PixelCoord, color: string, angle: number) {
    for (let i = 0; i < 3; i++) {
      const a = angle + (Math.random() - 0.5) * 0.4;
      const v = 90 + Math.random() * 60;
      this.particles.push({
        x: at.x,
        y: at.y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v,
        color,
        life: 0.12,
        maxLife: 0.12,
        size: 2,
        drag: 0.9,
        fade: 'both',
      });
    }
  }

  update(dt: number) {
    const dragFactor = (drag: number) => Math.pow(drag, dt * 60);

    for (const p of this.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      const f = dragFactor(p.drag);
      p.vx *= f;
      p.vy *= f;
      p.life -= dt;
    }
    if (this.particles.some((p) => p.life <= 0)) {
      this.particles = this.particles.filter((p) => p.life > 0);
    }

    for (const r of this.rings) r.life -= dt;
    if (this.rings.some((r) => r.life <= 0)) {
      this.rings = this.rings.filter((r) => r.life > 0);
    }
  }

  render(ctx: CanvasRenderingContext2D) {
    for (const r of this.rings) {
      const t = 1 - r.life / r.maxLife;
      const radius = r.startRadius + (r.endRadius - r.startRadius) * t;
      const alpha = 1 - t;
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.width;
      ctx.beginPath();
      ctx.arc(r.x, r.y, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this.particles) {
      const t = p.life / p.maxLife;
      ctx.globalAlpha = p.fade === 'shrink' ? 1 : t;
      const size = p.fade === 'alpha' ? p.size : Math.max(0.5, p.size * t);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
  }
}
