/**
 * 60 FPS Particle & Floating Text Effects System.
 * Renders radial bursts on food collection, shockwave rings, and Game Over explosions.
 */

export class ParticleSystem {
  constructor() {
    this.particles = [];
    this.rings = [];
    this.texts = [];
  }

  clear() {
    this.particles.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
  }

  /**
   * Emits a burst of glowing particles at pixel coordinates (x, y).
   */
  emitBurst(x, y, color, count = 16, speedScale = 1) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const speed = (65 + Math.random() * 145) * speedScale;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3.2,
        alpha: 1,
        decay: 1.4 + Math.random() * 1.1,
        color
      });
    }
  }

  /**
   * Emits an expanding neon shockwave ring.
   */
  emitRing(x, y, color, maxRadius = 54) {
    this.rings.push({
      x,
      y,
      radius: 6,
      maxRadius,
      alpha: 0.95,
      color
    });
  }

  /**
   * Spawns floating feedback text (e.g., "+10", "+30 BONUS").
   */
  emitText(x, y, text, color = '#00f0ff') {
    this.texts.push({
      x,
      y,
      text,
      color,
      alpha: 1,
      vy: -38
    });
  }

  /**
   * Advances all active particles using delta-time in seconds for 60 FPS consistency.
   */
  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= Math.pow(0.18, dt);
      p.vy *= Math.pow(0.18, dt);
      p.alpha -= p.decay * dt;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
      }
    }

    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.radius += (r.maxRadius - r.radius) * Math.min(1, dt * 8);
      r.alpha -= dt * 2.1;
      if (r.alpha <= 0) {
        this.rings.splice(i, 1);
      }
    }

    for (let i = this.texts.length - 1; i >= 0; i--) {
      const t = this.texts[i];
      t.y += t.vy * dt;
      t.alpha -= dt * 1.45;
      if (t.alpha <= 0) {
        this.texts.splice(i, 1);
      }
    }
  }

  /**
   * Renders particles, rings, and floating labels onto the 2D canvas.
   */
  draw(ctx) {
    ctx.save();

    for (const r of this.rings) {
      ctx.globalAlpha = Math.max(0, r.alpha);
      ctx.strokeStyle = r.color;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '800 14px Inter, system-ui, sans-serif';
    ctx.textAlign = 'center';
    for (const t of this.texts) {
      ctx.globalAlpha = Math.max(0, t.alpha);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }

    ctx.restore();
  }
}
