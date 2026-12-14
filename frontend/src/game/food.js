/**
 * WORM ARENA - Advanced Food System
 * Includes Normal Food, Golden Food, Rare Food, Energy Food, Bonus Food
 * (Berry, Apple, Cookie, Donut), and Special Event Relic Food, plus defeated rival Loot.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const FOOD_TYPES = [
    {
      id: 'candy',
      category: 'Normal Food',
      name: 'Candy Drop',
      weight: 34,
      points: 8,
      growth: 0.38,
      radius: 7.5,
      colors: ['#ff4d6d', '#00f5d4', '#fee440', '#ff9f1c', '#b5179e']
    },
    {
      id: 'berry',
      category: 'Bonus Food',
      name: 'Wild Berry',
      weight: 18,
      points: 14,
      growth: 0.65,
      radius: 9.5,
      colors: ['#7209b7', '#4361ee', '#f72585']
    },
    {
      id: 'apple',
      category: 'Bonus Food',
      name: 'Glossy Apple',
      weight: 14,
      points: 22,
      growth: 1.05,
      radius: 11.5,
      colors: ['#ef233c', '#80ed99', '#ffb703']
    },
    {
      id: 'cookie',
      category: 'Bonus Food',
      name: 'Choco Cookie',
      weight: 10,
      points: 32,
      growth: 1.45,
      radius: 12.5,
      colors: ['#d4a373', '#e09f3e']
    },
    {
      id: 'donut',
      category: 'Bonus Food',
      name: 'Sprinkle Donut',
      weight: 8,
      points: 45,
      growth: 2.1,
      radius: 13.5,
      colors: ['#ff70a6', '#70d6ff', '#ffd670']
    },
    {
      id: 'golden',
      category: 'Golden Food',
      name: 'Golden Nectar',
      weight: 7,
      points: 80,
      growth: 3.5,
      coins: 3,
      radius: 14.5,
      colors: ['#fde047', '#fbbf24', '#f59e0b']
    },
    {
      id: 'energy',
      category: 'Energy Food',
      name: 'Energy Orb',
      weight: 5,
      points: 65,
      growth: 3.0,
      radius: 14,
      colors: ['#00bbf9', '#00f5d4', '#9b5de5']
    },
    {
      id: 'rare',
      category: 'Rare Food',
      name: 'Starlight Crystal',
      weight: 2.5,
      points: 140,
      growth: 6.2,
      radius: 17,
      coins: 5,
      colors: ['#fde047', '#f43f5e', '#38bdf8']
    },
    {
      id: 'event',
      category: 'Special Event Food',
      name: 'Cosmic Relic',
      weight: 1.5,
      points: 220,
      growth: 9.0,
      radius: 19,
      coins: 10,
      colors: ['#a855f7', '#00f2fe', '#fde047']
    }
  ];

  const TOTAL_WEIGHT = FOOD_TYPES.reduce((acc, t) => acc + t.weight, 0);

  class FoodManager {
    constructor(worldWidth, worldHeight, storage) {
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.storage = storage;
      this.maxFood = 540;
      this.targetNaturalFood = 370;
      this.items = new Array(this.maxFood);

      for (let i = 0; i < this.maxFood; i++) {
        this.items[i] = {
          active: false,
          x: 0,
          y: 0,
          baseX: 0,
          baseY: 0,
          type: 'candy',
          color: '#ff4d6d',
          points: 8,
          growth: 0.4,
          coins: 0,
          radius: 8,
          phase: 0,
          spin: 0,
          ttl: 0,
          age: 0,
          beingPulled: false
        };
      }
    }

    initArenaFood() {
      for (let i = 0; i < this.maxFood; i++) {
        this.items[i].active = false;
      }
      for (let i = 0; i < this.targetNaturalFood; i++) {
        this.spawnRandomFood();
      }
    }

    pickRandomFoodType() {
      let r = Math.random() * TOTAL_WEIGHT;
      for (const t of FOOD_TYPES) {
        if (r < t.weight) return t;
        r -= t.weight;
      }
      return FOOD_TYPES[0];
    }

    getFreeSlot() {
      for (let i = 0; i < this.maxFood; i++) {
        if (!this.items[i].active) return this.items[i];
      }
      for (let i = 0; i < this.maxFood; i++) {
        if (this.items[i].type === 'candy') return this.items[i];
      }
      return this.items[0];
    }

    spawnRandomFood() {
      const slot = this.getFreeSlot();
      const cfg = this.pickRandomFoodType();
      const margin = 120;
      const x = margin + Math.random() * (this.worldWidth - margin * 2);
      const y = margin + Math.random() * (this.worldHeight - margin * 2);

      slot.active = true;
      slot.x = x;
      slot.y = y;
      slot.baseX = x;
      slot.baseY = y;
      slot.type = cfg.id;
      slot.color = cfg.colors[Math.floor(Math.random() * cfg.colors.length)];
      slot.points = cfg.points;
      slot.growth = cfg.growth;
      slot.coins = cfg.coins || 0;
      slot.radius = cfg.radius;
      slot.phase = Math.random() * Math.PI * 2;
      slot.spin = (Math.random() - 0.5) * 2.5;
      slot.ttl = 0;
      slot.age = 0;
      slot.beingPulled = false;
      return slot;
    }

    spawnDroppedFood(x, y, points, growth, color, radius = 12, isBoostPellet = false) {
      const slot = this.getFreeSlot();
      const jitter = isBoostPellet ? 6 : 22;
      const fx = Math.max(80, Math.min(this.worldWidth - 80, x + (Math.random() - 0.5) * jitter));
      const fy = Math.max(80, Math.min(this.worldHeight - 80, y + (Math.random() - 0.5) * jitter));

      slot.active = true;
      slot.x = fx;
      slot.y = fy;
      slot.baseX = fx;
      slot.baseY = fy;
      slot.type = isBoostPellet ? 'boostDrop' : 'loot';
      slot.color = color;
      slot.points = points;
      slot.growth = growth;
      slot.coins = !isBoostPellet && Math.random() < 0.18 ? 1 : 0;
      slot.radius = radius;
      slot.phase = Math.random() * Math.PI * 2;
      slot.spin = 1.5;
      slot.ttl = isBoostPellet ? 18 : 35;
      slot.age = 0;
      slot.beingPulled = false;
      return slot;
    }

    spawnWormLoot(worm) {
      const segments = worm.segments;
      const step = Math.max(2, Math.floor(segments.length / 26));
      const skinColors = worm.skin.colors;
      for (let i = 0; i < segments.length; i += step) {
        const seg = segments[i];
        const col = skinColors[i % skinColors.length];
        const valPts = Math.max(15, Math.round(22 + worm.length * 0.12));
        const valGrowth = Math.max(0.9, Math.min(3.2, 0.9 + worm.length * 0.005));
        this.spawnDroppedFood(
          seg.x,
          seg.y,
          valPts,
          valGrowth,
          col,
          Math.min(16, Math.max(10, worm.radius * 0.62)),
          false
        );
      }
    }

    update(dt) {
      let naturalCount = 0;

      for (let i = 0; i < this.maxFood; i++) {
        const f = this.items[i];
        if (!f.active) continue;

        if (f.ttl === 0) naturalCount++;
        f.age += dt;
        f.phase += dt * 3.2;

        if (f.ttl > 0 && f.age >= f.ttl) {
          f.active = false;
          continue;
        }

        if (!f.beingPulled) {
          f.x = f.baseX + Math.cos(f.phase) * 2.2;
          f.y = f.baseY + Math.sin(f.phase * 1.3) * 2.2;
        }
        f.beingPulled = false;
      }

      const deficit = this.targetNaturalFood - naturalCount;
      const spawnBatch = Math.min(6, deficit);
      for (let s = 0; s < spawnBatch; s++) {
        this.spawnRandomFood();
      }
    }

    render(ctx, camera, visionHighlight = false) {
      const highQuality = this.storage.data.settings.graphicsQuality !== 'low';
      ctx.save();

      for (let i = 0; i < this.maxFood; i++) {
        const f = this.items[i];
        if (!f.active) continue;
        if (!camera.isVisible(f.x, f.y, f.radius + 22)) continue;

        const pulse = 1 + Math.sin(f.phase) * 0.09;
        const r = f.radius * pulse;

        ctx.save();
        ctx.translate(f.x, f.y);

        if (visionHighlight && (f.type === 'rare' || f.type === 'event' || f.type === 'golden' || f.type === 'loot')) {
          ctx.strokeStyle = 'rgba(250, 204, 21, 0.7)';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(0, 0, r + 7 + Math.sin(f.phase * 2) * 3, 0, Math.PI * 2);
          ctx.stroke();
        }

        switch (f.type) {
          case 'candy': {
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = 'rgba(255,255,255,0.65)';
            ctx.beginPath();
            ctx.arc(-r * 0.3, -r * 0.3, r * 0.32, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'berry': {
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(0, 1, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#4ade80';
            ctx.beginPath();
            ctx.ellipse(0, -r * 0.75, r * 0.55, r * 0.28, -0.2, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'apple': {
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(0, 1.5, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#22c55e';
            ctx.beginPath();
            ctx.ellipse(r * 0.35, -r * 0.9, r * 0.4, r * 0.22, 0.4, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'cookie': {
            ctx.fillStyle = '#d97706';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#451a03';
            const chips = [[-0.35, -0.3], [0.35, -0.2], [0, 0.35], [-0.3, 0.25]];
            for (const [cx, cy] of chips) {
              ctx.beginPath();
              ctx.arc(cx * r, cy * r, r * 0.17, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case 'donut': {
            ctx.fillStyle = '#fcd34d';
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0b1020';
            ctx.beginPath();
            ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
            ctx.fill();
            break;
          }
          case 'golden': {
            ctx.fillStyle = 'rgba(250, 204, 21, 0.25)';
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#fbbf24';
            ctx.strokeStyle = '#fef08a';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
            break;
          }
          case 'energy':
          case 'loot': {
            if (highQuality) {
              const grad = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.45);
              grad.addColorStop(0, '#ffffff');
              grad.addColorStop(0.45, f.color);
              grad.addColorStop(1, 'rgba(0,0,0,0)');
              ctx.fillStyle = grad;
              ctx.beginPath();
              ctx.arc(0, 0, r * 1.45, 0, Math.PI * 2);
              ctx.fill();
            } else {
              ctx.fillStyle = f.color;
              ctx.beginPath();
              ctx.arc(0, 0, r, 0, Math.PI * 2);
              ctx.fill();
            }
            break;
          }
          case 'rare':
          case 'event': {
            ctx.rotate(f.phase * 0.6);
            ctx.fillStyle = f.type === 'event' ? 'rgba(168, 85, 247, 0.32)' : 'rgba(250, 204, 21, 0.28)';
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = f.color;
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.8;
            ctx.beginPath();
            const points = f.type === 'event' ? 12 : 10;
            for (let p = 0; p < points; p++) {
              const rad = p % 2 === 0 ? r : r * 0.48;
              const ang = (p * Math.PI) / (points / 2);
              const sx = Math.cos(ang) * rad;
              const sy = Math.sin(ang) * rad;
              if (p === 0) ctx.moveTo(sx, sy);
              else ctx.lineTo(sx, sy);
            }
            ctx.closePath();
            ctx.fill();
            ctx.stroke();
            break;
          }
          default: {
            ctx.fillStyle = f.color;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.fill();
          }
        }
        ctx.restore();
      }

      ctx.restore();
    }
  }

  ns.FOOD_TYPES = FOOD_TYPES;
  ns.FoodManager = FoodManager;
})(window.WormArena);
