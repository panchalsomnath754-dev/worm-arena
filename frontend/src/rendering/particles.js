/**
 * WORM ARENA - Object-Pooled Particle & Floating Text System
 * High-performance visual effects with zero garbage collection spikes.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  class ParticleSystem {
    constructor(storage) {
      this.storage = storage;
      this.maxParticles = 650;
      this.maxTexts = 100;
      this.particles = new Array(this.maxParticles);
      this.texts = new Array(this.maxTexts);

      for (let i = 0; i < this.maxParticles; i++) {
        this.particles[i] = {
          active: false,
          x: 0,
          y: 0,
          vx: 0,
          vy: 0,
          size: 4,
          color: '#ffffff',
          alpha: 1,
          life: 0,
          maxLife: 1,
          type: 'spark', // 'spark' | 'ring' | 'star'
          drag: 0.94
        };
      }

      for (let i = 0; i < this.maxTexts; i++) {
        this.texts[i] = {
          active: false,
          x: 0,
          y: 0,
          vy: -40,
          text: '',
          color: '#ffffff',
          size: 16,
          life: 0,
          maxLife: 0.9
        };
      }
    }

    clear() {
      for (let i = 0; i < this.maxParticles; i++) this.particles[i].active = false;
      for (let i = 0; i < this.maxTexts; i++) this.texts[i].active = false;
    }

    getQualityMultiplier() {
      const q = this.storage.data.settings.graphicsQuality;
      if (q === 'low') return 0.35;
      if (q === 'medium') return 0.7;
      return 1.0;
    }

    spawnParticle(x, y, vx, vy, size, color, maxLife, type = 'spark', drag = 0.94) {
      for (let i = 0; i < this.maxParticles; i++) {
        const p = this.particles[i];
        if (!p.active) {
          p.active = true;
          p.x = x;
          p.y = y;
          p.vx = vx;
          p.vy = vy;
          p.size = size;
          p.color = color;
          p.alpha = 1;
          p.life = 0;
          p.maxLife = maxLife;
          p.type = type;
          p.drag = drag;
          return p;
        }
      }
      return null;
    }

    spawnBurst(x, y, color, count = 10, speed = 140, size = 5, type = 'spark') {
      const mult = this.getQualityMultiplier();
      const actualCount = Math.max(2, Math.round(count * mult));
      for (let i = 0; i < actualCount; i++) {
        const angle = (Math.PI * 2 * i) / actualCount + (Math.random() - 0.5) * 0.5;
        const spd = speed * (0.4 + Math.random() * 0.8);
        this.spawnParticle(
          x,
          y,
          Math.cos(angle) * spd,
          Math.sin(angle) * spd,
          size * (0.65 + Math.random() * 0.6),
          color,
          0.32 + Math.random() * 0.35,
          type
        );
      }
    }

    spawnRing(x, y, color, maxRadius = 60, duration = 0.45) {
      if (this.storage.data.settings.graphicsQuality === 'low') return;
      this.spawnParticle(x, y, 0, 0, maxRadius, color, duration, 'ring', 1);
    }

    spawnBoostTrail(x, y, angle, color, radius) {
      const mult = this.getQualityMultiplier();
      if (Math.random() > mult) return;
      const spread = (Math.random() - 0.5) * 0.8;
      const spd = 40 + Math.random() * 50;
      const px = x - Math.cos(angle) * (radius * 0.6) + (Math.random() - 0.5) * radius;
      const py = y - Math.sin(angle) * (radius * 0.6) + (Math.random() - 0.5) * radius;
      this.spawnParticle(
        px,
        py,
        -Math.cos(angle + spread) * spd,
        -Math.sin(angle + spread) * spd,
        3.5 + Math.random() * 3,
        color,
        0.25 + Math.random() * 0.18,
        'spark',
        0.9
      );
    }

    spawnFloatingText(x, y, text, color = '#fde047', size = 16, duration = 0.95) {
      for (let i = 0; i < this.maxTexts; i++) {
        const t = this.texts[i];
        if (!t.active) {
          t.active = true;
          t.x = x + (Math.random() - 0.5) * 16;
          t.y = y - 10;
          t.vy = -52;
          t.text = text;
          t.color = color;
          t.size = size;
          t.life = 0;
          t.maxLife = duration;
          return;
        }
      }
    }

    update(dt) {
      for (let i = 0; i < this.maxParticles; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.alpha = 1 - p.life / p.maxLife;
      }

      for (let i = 0; i < this.maxTexts; i++) {
        const t = this.texts[i];
        if (!t.active) continue;
        t.life += dt;
        if (t.life >= t.maxLife) {
          t.active = false;
          continue;
        }
        t.y += t.vy * dt;
        t.vy *= 0.95;
      }
    }

    render(ctx, camera) {
      ctx.save();
      for (let i = 0; i < this.maxParticles; i++) {
        const p = this.particles[i];
        if (!p.active) continue;
        if (!camera.isVisible(p.x, p.y, p.size + 20)) continue;

        ctx.globalAlpha = Math.max(0, p.alpha);
        if (p.type === 'ring') {
          const progress = p.life / p.maxLife;
          const currentRadius = p.size * progress;
          ctx.strokeStyle = p.color;
          ctx.lineWidth = 3 * (1 - progress);
          ctx.beginPath();
          ctx.arc(p.x, p.y, currentRadius, 0, Math.PI * 2);
          ctx.stroke();
        } else {
          const r = Math.max(0.8, p.size * p.alpha);
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render floating score & event popups
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      for (let i = 0; i < this.maxTexts; i++) {
        const t = this.texts[i];
        if (!t.active) continue;
        if (!camera.isVisible(t.x, t.y, 80)) continue;

        const progress = t.life / t.maxLife;
        const alpha = progress < 0.2 ? progress / 0.2 : 1 - (progress - 0.2) / 0.8;
        const scale = progress < 0.15 ? 0.7 + (progress / 0.15) * 0.4 : 1.1 - progress * 0.15;

        ctx.save();
        ctx.translate(t.x, t.y);
        ctx.scale(scale, scale);
        ctx.globalAlpha = Math.max(0, alpha);
        ctx.font = `800 ${t.size}px 'Inter', system-ui, sans-serif`;
        ctx.lineWidth = 3.5;
        ctx.strokeStyle = 'rgba(9, 13, 22, 0.88)';
        ctx.strokeText(t.text, 0, 0);
        ctx.fillStyle = t.color;
        ctx.fillText(t.text, 0, 0);
        ctx.restore();
      }
      ctx.restore();
    }
  }

  ns.ParticleSystem = ParticleSystem;
})(window.WormArena);
