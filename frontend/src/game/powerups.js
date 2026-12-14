/**
 * WORM ARENA - Complete 7-Power-Up System with Cooldowns & Multiplayer Sync
 * Power-Ups:
 * 1. Speed Boost ('speed')
 * 2. Protective Shield ('shield')
 * 3. Food Magnet ('magnet')
 * 4. Double Score ('multiplier')
 * 5. Temporary Invisibility ('invisibility')
 * 6. Energy Boost ('energy')
 * 7. XP Multiplier ('xp_boost')
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const POWERUP_TYPES = [
    {
      id: 'speed',
      name: 'Speed Boost',
      shortName: 'SPEED',
      icon: '⚡',
      color: '#00f2fe',
      duration: 8.5,
      cooldown: 2.5,
      desc: '+45% speed & zero boost mass loss'
    },
    {
      id: 'magnet',
      name: 'Food Magnet',
      shortName: 'MAGNET',
      icon: '🧲',
      color: '#ff4d6d',
      duration: 10.0,
      cooldown: 2.5,
      desc: 'Attracts nearby food automatically'
    },
    {
      id: 'multiplier',
      name: 'Double Score',
      shortName: '2X SCORE',
      icon: '⭐',
      color: '#fde047',
      duration: 12.0,
      cooldown: 3.0,
      desc: 'Doubles all points earned'
    },
    {
      id: 'shield',
      name: 'Protective Shield',
      shortName: 'SHIELD',
      icon: '🛡️',
      color: '#34d399',
      duration: 12.0,
      cooldown: 4.0,
      desc: 'Blocks a lethal collision & deflects danger'
    },
    {
      id: 'invisibility',
      name: 'Stealth Cloak',
      shortName: 'STEALTH',
      icon: '👻',
      color: '#a855f7',
      duration: 9.0,
      cooldown: 4.0,
      desc: 'Temporary invisibility hiding you from AI hunters'
    },
    {
      id: 'energy',
      name: 'Energy Overcharge',
      shortName: 'ENERGY',
      icon: '🔋',
      color: '#84cc16',
      duration: 9.5,
      cooldown: 3.0,
      desc: 'Instant mass surge + rapid turning & free boost'
    },
    {
      id: 'xp_boost',
      name: 'XP Multiplier',
      shortName: '2X XP',
      icon: '💠',
      color: '#38bdf8',
      duration: 12.0,
      cooldown: 2.5,
      desc: 'Doubles XP & boosts growth from food by +35%'
    },
    {
      id: 'vision',
      name: 'Vision Boost',
      shortName: 'VISION',
      icon: '👁️',
      color: '#c084fc',
      duration: 12.0,
      cooldown: 2.5,
      desc: 'Expands visible arena & highlights rare food'
    }
  ];

  class PowerUpManager {
    constructor(worldWidth, worldHeight, storage) {
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.storage = storage;
      this.maxSpawns = 16;
      this.spawns = [];
      this.spawnTimer = 0;
    }

    init() {
      this.spawns = [];
      this.spawnTimer = 0;
      for (let i = 0; i < this.maxSpawns; i++) {
        this.spawnRandomPowerUp();
      }
    }

    spawnRandomPowerUp() {
      if (this.spawns.length >= this.maxSpawns) return;
      const cfg = POWERUP_TYPES[Math.floor(Math.random() * POWERUP_TYPES.length)];
      const margin = 220;
      this.spawns.push({
        id: 'pu_' + Math.random().toString(36).slice(2, 8),
        type: cfg.id,
        name: cfg.name,
        shortName: cfg.shortName,
        icon: cfg.icon,
        color: cfg.color,
        duration: cfg.duration,
        cooldown: cfg.cooldown || 2.5,
        x: margin + Math.random() * (this.worldWidth - margin * 2),
        y: margin + Math.random() * (this.worldHeight - margin * 2),
        radius: 22,
        phase: Math.random() * Math.PI * 2
      });
    }

    getDurationMultiplier() {
      const lvl = (this.storage && this.storage.data.upgrades.powerupDuration) || 0;
      return 1 + lvl * 0.12;
    }

    update(dt) {
      for (let i = 0; i < this.spawns.length; i++) {
        this.spawns[i].phase += dt * 3.0;
      }
      this.spawnTimer += dt;
      if (this.spawnTimer >= 3.5) {
        this.spawnTimer = 0;
        if (this.spawns.length < this.maxSpawns) {
          this.spawnRandomPowerUp();
        }
      }
    }

    render(ctx, camera) {
      ctx.save();
      for (let i = 0; i < this.spawns.length; i++) {
        const p = this.spawns[i];
        if (!camera.isVisible(p.x, p.y, 60)) continue;

        const bobY = Math.sin(p.phase) * 4;
        const pulse = 1 + Math.sin(p.phase * 1.5) * 0.08;
        const r = p.radius * pulse;

        ctx.save();
        ctx.translate(p.x, p.y + bobY);

        ctx.save();
        ctx.rotate(p.phase * 0.6);
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        for (let s = 0; s < 6; s++) {
          const ang = (s * Math.PI) / 3;
          const hx = Math.cos(ang) * (r + 5);
          const hy = Math.sin(ang) * (r + 5);
          if (s === 0) ctx.moveTo(hx, hy);
          else ctx.lineTo(hx, hy);
        }
        ctx.closePath();
        ctx.stroke();
        ctx.restore();

        ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
        ctx.beginPath();
        ctx.arc(0, 0, r, 0, Math.PI * 2);
        ctx.fill();

        ctx.lineWidth = 2.2;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.font = '17px system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.icon, 0, 1);

        ctx.font = '800 9px "Inter", system-ui, sans-serif';
        ctx.fillStyle = p.color;
        ctx.fillText(p.shortName, 0, r + 13);

        ctx.restore();
      }
      ctx.restore();
    }
  }

  ns.POWERUP_TYPES = POWERUP_TYPES;
  ns.PowerUpManager = PowerUpManager;
})(window.WormArena);
