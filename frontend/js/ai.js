/**
 * WORM ARENA - Advanced Multi-Difficulty AI Opponent System
 * Supports 4 Difficulty Tiers: 'easy', 'normal', 'hard', 'expert'
 * Plus Boss Arena Leviathan AI, Team Battle Squadron coordination,
 * and explicit [AI] identification in Multiplayer filler slots.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const AI_NAMES = [
    'VortexByte', 'PyroViper', 'NebulaFang', 'JadeCoil', 'HyperNova',
    'FrostBite', 'VoltSerpent', 'ApexSlither', 'ShadowWinder', 'RubyScale',
    'SolarDrake', 'AstraCoil', 'ToxicMamba', 'ChronoWyrm', 'BlazeTail',
    'ZephyrStrike', 'OmegaBoa', 'PrismScale', 'CyberCobra', 'TitanAdder',
    'NeonHydra', 'GlacierWyrm', 'CrimsonKrait', 'StarlightAsp', 'MagmaPython'
  ];

  const STRATEGIES = ['forager', 'hunter', 'opportunist', 'giant'];

  const DIFFICULTY_PRESETS = {
    easy: { decisionInterval: 0.26, lookMult: 0.8, speedMult: 0.88, boostChance: 0.15 },
    normal: { decisionInterval: 0.16, lookMult: 1.0, speedMult: 1.0, boostChance: 0.42 },
    hard: { decisionInterval: 0.11, lookMult: 1.25, speedMult: 1.08, boostChance: 0.65 },
    expert: { decisionInterval: 0.07, lookMult: 1.45, speedMult: 1.15, boostChance: 0.85 }
  };

  class AIManager {
    constructor(worldWidth, worldHeight) {
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.bots = [];
      this.targetCount = 20;
      this.difficulty = 'normal';
      this.difficultyEscalation = 1.0;
      this.mode = 'classic';
    }

    initBots(count = 20, playerWorm = null, mode = 'classic', difficulty = 'normal') {
      this.targetCount = count;
      this.mode = mode;
      this.difficulty = DIFFICULTY_PRESETS[difficulty] ? difficulty : 'normal';
      this.bots = [];
      this.difficultyEscalation = 1.0;

      // In Boss Arena mode, spawn the colossal Titan Leviathan Boss first!
      if (mode === 'boss') {
        this.spawnBossWorm(playerWorm);
      }

      const regularCount = mode === 'boss' ? Math.max(0, count - 1) : count;
      for (let i = 0; i < regularCount; i++) {
        this.spawnBot(playerWorm, true, i);
      }
    }

    spawnBossWorm(playerWorm = null) {
      const skin = ns.SKINS.find(s => s.id === 'solar_emperor') || ns.SKINS[0];
      const boss = new ns.Worm({
        name: '🐉 TITAN LEVIATHAN [BOSS]',
        isPlayer: false,
        isAi: true,
        isBoss: true,
        skin: skin,
        eyeStyle: 'angry',
        faceStyle: 'fangs',
        accessory: 'crown',
        glowTrail: 'glow_gold',
        x: this.worldWidth * 0.5 + 750,
        y: this.worldHeight * 0.5,
        length: 240,
        score: 6000,
        baseSpeed: 225,
        invulnerableTimer: 2.0
      });
      boss.ai = {
        strategy: 'hunter',
        decisionTimer: 0.08,
        wanderAngle: boss.angle,
        aggression: 0.95
      };
      this.bots.push(boss);
      return boss;
    }

    spawnBot(playerWorm = null, initialSpawn = false, index = 0) {
      const margin = 320;
      let x = margin + Math.random() * (this.worldWidth - margin * 2);
      let y = margin + Math.random() * (this.worldHeight - margin * 2);

      if (playerWorm && !playerWorm.dead) {
        for (let attempt = 0; attempt < 10; attempt++) {
          if (Math.hypot(x - playerWorm.x, y - playerWorm.y) > 550) break;
          x = margin + Math.random() * (this.worldWidth - margin * 2);
          y = margin + Math.random() * (this.worldHeight - margin * 2);
        }
      }

      const rawName = AI_NAMES[Math.floor(Math.random() * AI_NAMES.length)];
      const isMpMode = this.mode === 'public_mp' || this.mode === 'private_mp';
      const name = isMpMode ? `${rawName} [AI]` : rawName;

      const skin = ns.SKINS[Math.floor(Math.random() * ns.SKINS.length)];
      const eye = ns.EYE_STYLES[Math.floor(Math.random() * ns.EYE_STYLES.length)].id;
      const face = ns.FACE_STYLES ? ns.FACE_STYLES[Math.floor(Math.random() * ns.FACE_STYLES.length)].id : 'happy';
      const accessoryList = ns.HEAD_ACCESSORIES || [{ id: 'none' }];
      const acc = Math.random() < 0.45
        ? accessoryList[Math.floor(Math.random() * accessoryList.length)].id
        : 'none';
      const strategy = STRATEGIES[Math.floor(Math.random() * STRATEGIES.length)];
      const preset = DIFFICULTY_PRESETS[this.difficulty] || DIFFICULTY_PRESETS.normal;

      let startLen = 20 + Math.random() * 45;
      if (strategy === 'giant' && initialSpawn) {
        startLen = 65 + Math.random() * 85;
      }
      startLen *= this.difficultyEscalation;

      const baseSpd = (195 + Math.random() * 32) * preset.speedMult * Math.min(1.25, 0.95 + (this.difficultyEscalation - 1) * 0.3);

      // Assign team in Team Battle mode
      let team = null;
      if (this.mode === 'team') {
        team = index % 2 === 0 ? 'red' : 'emerald';
      }

      const worm = new ns.Worm({
        name: name,
        isPlayer: false,
        isAi: true,
        team: team,
        skin: skin,
        eyeStyle: eye,
        faceStyle: face,
        accessory: acc,
        x: x,
        y: y,
        length: startLen,
        score: Math.round(startLen * 18),
        baseSpeed: baseSpd,
        invulnerableTimer: initialSpawn ? 1.0 : 2.0
      });

      worm.ai = {
        strategy: strategy,
        decisionTimer: Math.random() * preset.decisionInterval,
        wanderAngle: worm.angle,
        targetX: x,
        targetY: y,
        aggression: strategy === 'hunter' ? 0.85 : strategy === 'opportunist' ? 0.55 : 0.25
      };

      this.bots.push(worm);
      return worm;
    }

    update(dt, playerWorm, foodManager, powerupManager, particleSystem, audioSystem, speedMultiplier = 1.0) {
      for (let i = this.bots.length - 1; i >= 0; i--) {
        if (this.bots[i].dead) {
          this.bots.splice(i, 1);
        }
      }
      while (this.bots.length < this.targetCount) {
        this.spawnBot(playerWorm, false, this.bots.length);
      }

      const preset = DIFFICULTY_PRESETS[this.difficulty] || DIFFICULTY_PRESETS.normal;
      const allWorms = playerWorm && !playerWorm.dead ? [playerWorm, ...this.bots] : [...this.bots];

      for (let i = 0; i < this.bots.length; i++) {
        const bot = this.bots[i];
        bot.ai.decisionTimer -= dt;
        if (bot.ai.decisionTimer <= 0) {
          bot.ai.decisionTimer = preset.decisionInterval * (0.85 + Math.random() * 0.3);
          this.evaluateBotDecision(bot, allWorms, foodManager, powerupManager, preset);
        }

        bot.update(dt, 1.0, speedMultiplier, foodManager, particleSystem, audioSystem);
      }
    }

    evaluateBotDecision(bot, allWorms, foodManager, powerupManager, preset) {
      const margin = 260;
      const lookDist = (175 + bot.radius * 3) * preset.lookMult;
      bot.wantBoost = false;

      if (
        bot.x < margin ||
        bot.x > this.worldWidth - margin ||
        bot.y < margin ||
        bot.y > this.worldHeight - margin
      ) {
        const centerX = this.worldWidth * 0.5 + (Math.random() - 0.5) * 600;
        const centerY = this.worldHeight * 0.5 + (Math.random() - 0.5) * 600;
        bot.targetAngle = Math.atan2(centerY - bot.y, centerX - bot.x);
        bot.lookTargetX = centerX;
        bot.lookTargetY = centerY;
        return;
      }

      let dangerX = 0;
      let dangerY = 0;
      let hasDanger = false;
      let interceptTarget = null;

      for (let w = 0; w < allWorms.length; w++) {
        const other = allWorms[w];
        if (other === bot || other.dead) continue;
        // Same-team worms don't collide in Team Battle!
        if (bot.team && other.team && bot.team === other.team) continue;

        const headDist = Math.hypot(other.x - bot.x, other.y - bot.y);
        if (headDist > 700) continue;

        const step = Math.max(1, Math.floor(other.segments.length / 24));
        for (let s = 0; s < other.segments.length; s += step) {
          const seg = other.segments[s];
          const dx = seg.x - bot.x;
          const dy = seg.y - bot.y;
          const d = Math.hypot(dx, dy);
          const safeThreshold = lookDist + other.radius + bot.radius;

          if (d < safeThreshold) {
            const angToSeg = Math.atan2(dy, dx);
            let diff = Math.abs(angToSeg - bot.angle);
            if (diff > Math.PI) diff = Math.PI * 2 - diff;

            if (diff < 1.18 || d < (other.radius + bot.radius + 55)) {
              const weight = Math.pow(1 - d / safeThreshold, 2);
              dangerX -= (dx / Math.max(1, d)) * weight;
              dangerY -= (dy / Math.max(1, d)) * weight;
              hasDanger = true;
            }
          }
        }

        // Cannot track or intercept an invisible worm!
        if (other.powerups && other.powerups.invisibility > 0) continue;

        if (
          !hasDanger &&
          (bot.ai.strategy === 'hunter' || bot.isBoss) &&
          bot.length > 36 &&
          headDist < 380 &&
          other.length < bot.length * 1.2
        ) {
          interceptTarget = {
            x: other.x + Math.cos(other.angle) * 135,
            y: other.y + Math.sin(other.angle) * 135
          };
        }
      }

      if (hasDanger) {
        const escapeAngle = Math.atan2(dangerY, dangerX);
        bot.targetAngle = escapeAngle;
        bot.lookTargetX = bot.x + Math.cos(escapeAngle) * 150;
        bot.lookTargetY = bot.y + Math.sin(escapeAngle) * 150;
        if (bot.length > 35 && Math.random() < preset.boostChance) {
          bot.wantBoost = true;
        }
        return;
      }

      if (powerupManager && (bot.ai.strategy === 'opportunist' || bot.ai.strategy === 'hunter' || preset.lookMult > 1.1)) {
        for (let p = 0; p < powerupManager.spawns.length; p++) {
          const pu = powerupManager.spawns[p];
          const d = Math.hypot(pu.x - bot.x, pu.y - bot.y);
          if (d < 360) {
            bot.targetAngle = Math.atan2(pu.y - bot.y, pu.x - bot.x);
            bot.lookTargetX = pu.x;
            bot.lookTargetY = pu.y;
            return;
          }
        }
      }

      if (interceptTarget) {
        bot.targetAngle = Math.atan2(interceptTarget.y - bot.y, interceptTarget.x - bot.x);
        bot.lookTargetX = interceptTarget.x;
        bot.lookTargetY = interceptTarget.y;
        bot.wantBoost = bot.length > 42 && Math.random() < preset.boostChance;
        return;
      }

      let bestFood = null;
      let bestScore = -Infinity;
      const items = foodManager.items;

      for (let f = 0; f < items.length; f++) {
        const item = items[f];
        if (!item.active) continue;
        const d = Math.hypot(item.x - bot.x, item.y - bot.y);
        if (d > 480) continue;

        const val = item.points * (item.type === 'loot' || item.type === 'rare' || item.type === 'event' ? 2.5 : 1.0);
        const utility = val / Math.max(30, d);
        if (utility > bestScore) {
          bestScore = utility;
          bestFood = item;
        }
      }

      if (bestFood) {
        bot.targetAngle = Math.atan2(bestFood.y - bot.y, bestFood.x - bot.x);
        bot.lookTargetX = bestFood.x;
        bot.lookTargetY = bestFood.y;
        if ((bestFood.type === 'loot' || bestFood.type === 'rare' || bestFood.type === 'event') && bot.length > 35) {
          const dist = Math.hypot(bestFood.x - bot.x, bestFood.y - bot.y);
          if (dist > 90 && dist < 320 && Math.random() < preset.boostChance) {
            bot.wantBoost = true;
          }
        }
      } else {
        bot.ai.wanderAngle += (Math.random() - 0.5) * 0.65;
        bot.targetAngle = bot.ai.wanderAngle;
        bot.lookTargetX = bot.x + Math.cos(bot.targetAngle) * 140;
        bot.lookTargetY = bot.y + Math.sin(bot.targetAngle) * 140;
      }
    }
  }

  ns.DIFFICULTY_PRESETS = DIFFICULTY_PRESETS;
  ns.AIManager = AIManager;
})(window.WormArena);
