/**
 * WORM ARENA - Worm Entity, Smooth 360° Physics, 8 Power-Ups & Full Cosmetics Renderer
 * Supports:
 * - 105 Skins, 8 Eye Styles, 6 Face Expressions, 6 Head Accessories, 7 Body Patterns
 * - Glowing Trails, Particle Trails, Temporary Invisibility Cloak, Energy Boost & XP Boost
 * - Team Battle Squadron colors ('red' | 'emerald') & Boss Leviathan rendering
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  class Worm {
    constructor(options = {}) {
      this.id = options.id || 'worm_' + Math.random().toString(36).slice(2, 9);
      this.name = options.name || 'Player';
      this.isPlayer = Boolean(options.isPlayer);
      this.isAi = Boolean(options.isAi);
      this.isBoss = Boolean(options.isBoss);
      this.team = options.team || null; // 'red' | 'emerald' | null
      this.badge = options.badge || '';
      this.title = options.title || '';

      this.skin = options.skin || ns.SKINS[0];
      this.eyeStyle = options.eyeStyle || 'classic';
      this.faceStyle = options.faceStyle || 'happy';
      this.accessory = options.accessory || 'none';
      this.patternOverride = options.patternOverride || 'skin_default';
      this.glowTrail = options.glowTrail || 'glow_default';
      this.specialFx = options.specialFx || '';

      this.x = options.x || 2000;
      this.y = options.y || 2000;
      this.angle = options.angle !== undefined ? options.angle : Math.random() * Math.PI * 2;
      this.targetAngle = this.angle;

      this.length = options.length || 24;
      this.score = options.score || 0;
      this.kills = 0;

      this.baseSpeed = options.baseSpeed || 215;
      this.boostMultiplier = 1.72;
      this.currentSpeed = this.baseSpeed;
      this.isBoosting = false;
      this.wantBoost = false;

      this.upgrades = options.upgrades || {
        startingLength: 0,
        magnetRange: 0,
        boostEfficiency: 0,
        powerupDuration: 0,
        coinBonus: 0
      };

      if (this.isPlayer && this.upgrades.startingLength > 0) {
        this.length += this.upgrades.startingLength * 4;
      }

      // All 8 Active Power-Up Timers
      this.powerups = {
        speed: 0,
        magnet: 0,
        multiplier: 0,
        shield: 0,
        invisibility: 0,
        energy: 0,
        xp_boost: 0,
        vision: 0
      };
      this.powerupMaxDurations = {
        speed: 8.5,
        magnet: 10,
        multiplier: 12,
        shield: 12,
        invisibility: 9,
        energy: 9.5,
        xp_boost: 12,
        vision: 12
      };
      this.powerupCooldowns = {
        speed: 0,
        magnet: 0,
        multiplier: 0,
        shield: 0,
        invisibility: 0,
        energy: 0,
        xp_boost: 0,
        vision: 0
      };

      this.portalCooldown = 0;
      this.invulnerableTimer = options.invulnerableTimer !== undefined ? options.invulnerableTimer : 2.0;
      this.dead = false;
      this.animTime = Math.random() * 10;
      this.boostDropAccumulator = 0;
      this.fxTimer = 0;
      this.blinkTimer = 2 + Math.random() * 4;
      this.isBlinking = false;
      this.lookTargetX = this.x + Math.cos(this.angle) * 100;
      this.lookTargetY = this.y + Math.sin(this.angle) * 100;

      this.segments = [];
      this.recalculateGeometry(true);
    }

    get radius() {
      const base = Math.min(36, 12.5 + Math.pow(Math.max(10, this.length), 0.38) * 2.15);
      return this.isBoss ? Math.min(48, base * 1.32) : base;
    }

    get segmentSpacing() {
      return Math.max(4.8, this.radius * 0.44);
    }

    get targetSegmentCount() {
      return Math.min(160, Math.max(12, Math.floor(this.length * 0.85)));
    }

    recalculateGeometry(initialize = false) {
      const count = this.targetSegmentCount;
      const spacing = this.segmentSpacing;

      if (initialize || this.segments.length === 0) {
        this.segments = [];
        for (let i = 0; i < count; i++) {
          this.segments.push({
            x: this.x - Math.cos(this.angle) * i * spacing,
            y: this.y - Math.sin(this.angle) * i * spacing,
            angle: this.angle
          });
        }
      } else {
        while (this.segments.length < count) {
          const tail = this.segments[this.segments.length - 1];
          this.segments.push({
            x: tail.x,
            y: tail.y,
            angle: tail.angle
          });
        }
        if (this.segments.length > count + 2) {
          this.segments.length = count;
        }
      }
    }

    activatePowerUp(puConfig) {
      const key = puConfig.type || puConfig.id;
      if (!key || !(key in this.powerups)) return false;
      const durMult = 1 + (this.upgrades.powerupDuration || 0) * 0.12;
      const dur = (puConfig.duration || 10) * durMult;
      this.powerups[key] = dur;
      this.powerupMaxDurations[key] = dur;
      this.powerupCooldowns[key] = puConfig.cooldown || 2.5;

      // Energy Boost grants an immediate +6 mass surge
      if (key === 'energy') {
        this.length += 6;
        this.score += 75;
      }
      return true;
    }

    update(dt, sensitivity = 1.0, speedMultiplier = 1.0, foodManager = null, particleSystem = null, audioSystem = null) {
      if (this.dead) return;

      this.animTime += dt;
      if (this.invulnerableTimer > 0) {
        this.invulnerableTimer = Math.max(0, this.invulnerableTimer - dt);
      }
      if (this.portalCooldown > 0) {
        this.portalCooldown = Math.max(0, this.portalCooldown - dt);
      }

      // Cosmetic Particle Trail Emitter
      if (this.specialFx && particleSystem) {
        this.fxTimer += dt;
        if (this.fxTimer >= 0.085) {
          this.fxTimer = 0;
          const tailIdx = Math.min(this.segments.length - 1, 3);
          const refSeg = this.segments[tailIdx] || this;
          let fxColor = '#fde047';
          if (this.specialFx === 'fx_cyber_wake') fxColor = '#00f2fe';
          else if (this.specialFx === 'fx_ember_sparks') fxColor = '#f97316';
          else if (this.specialFx === 'fx_frost_flakes') fxColor = '#bae6fd';
          else if (this.specialFx === 'fx_prismatic_ring') fxColor = `hsl(${(this.animTime * 180) % 360}, 90%, 60%)`;
          particleSystem.spawnBoostTrail(refSeg.x, refSeg.y, this.angle, fxColor, this.radius * 0.85);
        }
      }

      this.blinkTimer -= dt;
      if (this.blinkTimer <= 0) {
        if (!this.isBlinking) {
          this.isBlinking = true;
          this.blinkTimer = 0.14;
        } else {
          this.isBlinking = false;
          this.blinkTimer = 2.8 + Math.random() * 3.5;
        }
      }

      for (const key of Object.keys(this.powerups)) {
        if (this.powerups[key] > 0) {
          this.powerups[key] = Math.max(0, this.powerups[key] - dt);
        }
        if (this.powerupCooldowns[key] > 0) {
          this.powerupCooldowns[key] = Math.max(0, this.powerupCooldowns[key] - dt);
        }
      }

      const hasFreeBoost = this.powerups.speed > 0 || this.powerups.energy > 0;
      this.isBoosting = Boolean(this.wantBoost && (this.length > 18 || hasFreeBoost));

      let targetSpd = this.baseSpeed * speedMultiplier;
      if (this.powerups.speed > 0) targetSpd *= 1.42;
      if (this.powerups.energy > 0) targetSpd *= 1.25;
      if (this.isBoosting) targetSpd *= this.boostMultiplier;
      this.currentSpeed += (targetSpd - this.currentSpeed) * Math.min(1, 9.5 * dt);

      if (this.isBoosting) {
        if (!hasFreeBoost) {
          const eff = 1 - (this.upgrades.boostEfficiency || 0) * 0.12;
          const drain = 2.1 * eff * dt;
          this.length = Math.max(16, this.length - drain);
          this.boostDropAccumulator += drain;

          if (this.boostDropAccumulator >= 0.95 && foodManager && this.segments.length > 2) {
            this.boostDropAccumulator = 0;
            const tail = this.segments[this.segments.length - 1];
            const col = this.skin.colors[Math.floor(Math.random() * this.skin.colors.length)];
            foodManager.spawnDroppedFood(tail.x, tail.y, 6, 0.35, col, 6.5, true);
          }
        }
        if (particleSystem) {
          particleSystem.spawnBoostTrail(
            this.x,
            this.y,
            this.angle,
            this.skin.glow || this.skin.colors[0],
            this.radius
          );
        }
        if (this.isPlayer && audioSystem) {
          audioSystem.playBoostTick();
        }
      }

      let diff = this.targetAngle - this.angle;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;

      const energyTurnBoost = this.powerups.energy > 0 ? 1.3 : 1.0;
      const baseTurnRate = (4.8 - Math.min(1.6, (this.radius - 13) * 0.075)) * sensitivity * energyTurnBoost;
      const maxTurn = baseTurnRate * dt;
      if (Math.abs(diff) <= maxTurn) {
        this.angle = this.targetAngle;
      } else {
        this.angle += Math.sign(diff) * maxTurn;
      }
      this.angle = ((this.angle + Math.PI) % (Math.PI * 2)) - Math.PI;

      this.x += Math.cos(this.angle) * this.currentSpeed * dt;
      this.y += Math.sin(this.angle) * this.currentSpeed * dt;

      this.recalculateGeometry(false);
      if (this.segments.length > 0) {
        this.segments[0].x = this.x;
        this.segments[0].y = this.y;
        this.segments[0].angle = this.angle;
      }

      const spacing = this.segmentSpacing;
      for (let i = 1; i < this.segments.length; i++) {
        const prev = this.segments[i - 1];
        const curr = this.segments[i];
        const dx = prev.x - curr.x;
        const dy = prev.y - curr.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 0.0001) {
          const segAngle = Math.atan2(dy, dx);
          curr.angle = segAngle;
          const pull = dist - spacing;
          curr.x += (dx / dist) * pull * 0.88;
          curr.y += (dy / dist) * pull * 0.88;
        }
      }
    }

    getEffectivePattern() {
      if (this.patternOverride && this.patternOverride !== 'skin_default') {
        return this.patternOverride;
      }
      return this.skin.pattern || 'striped';
    }

    getSegmentColor(index, total) {
      const colors = this.skin.colors;
      const pattern = this.getEffectivePattern();
      const t = this.animTime;

      if (pattern === 'rainbow') {
        const hue = ((index * 12 - t * 140) % 360 + 360) % 360;
        return `hsl(${hue}, 88%, 56%)`;
      }
      if (pattern === 'neon_pulse' || pattern === 'plasma') {
        const wave = Math.sin(index * 0.45 - t * 7);
        return wave > 0.25 ? colors[2 % colors.length] : colors[index % 2];
      }
      if (pattern === 'lava' || pattern === 'celestial') {
        const wave = Math.sin(index * 0.35 - t * 5);
        if (wave > 0.4) return colors[2 % colors.length];
        return index % 2 === 0 ? colors[0] : colors[1 % colors.length];
      }
      if (pattern === 'metallic') {
        return index % 2 === 0 ? colors[0] : colors[1 % colors.length];
      }
      if (pattern === 'striped' || pattern === 'candy' || pattern === 'hazard') {
        const band = Math.floor(index / 2) % colors.length;
        return colors[band];
      }
      if (pattern === 'rings') {
        return index % 3 === 0 ? colors[2 % colors.length] : colors[0];
      }
      if (pattern === 'gradient' || pattern === 'frost') {
        return colors[Math.floor((index / Math.max(1, total)) * colors.length) % colors.length];
      }
      return colors[index % colors.length];
    }

    render(ctx, camera, graphicsQuality = 'high') {
      if (this.dead || this.segments.length === 0) return;

      const rad = this.radius;
      if (!camera.isVisible(this.x, this.y, this.segments.length * this.segmentSpacing + rad + 100)) {
        let anyVis = false;
        for (let i = 0; i < this.segments.length; i += 6) {
          if (camera.isVisible(this.segments[i].x, this.segments[i].y, rad + 40)) {
            anyVis = true;
            break;
          }
        }
        if (!anyVis) return;
      }

      ctx.save();

      // Temporary Invisibility Cloak or Spawn Invulnerability Shimmer
      if (this.powerups.invisibility > 0) {
        ctx.globalAlpha = this.isPlayer ? 0.32 : 0.12;
      } else if (this.invulnerableTimer > 0) {
        ctx.globalAlpha = 0.55 + Math.sin(this.animTime * 18) * 0.28;
      }

      const isHigh = graphicsQuality === 'high';
      const isMed = graphicsQuality === 'medium';
      const effPattern = this.getEffectivePattern();

      // Glowing Trail Ribbon
      const hasCustomGlow = this.glowTrail && this.glowTrail !== 'glow_default';
      if ((this.isBoosting || this.powerups.speed > 0 || this.powerups.energy > 0 || hasCustomGlow || this.skin.category === 'Neon') && (isHigh || isMed)) {
        const glowObj = ns.GLOW_TRAILS ? ns.GLOW_TRAILS.find(g => g.id === this.glowTrail) : null;
        const glowColor = (glowObj && glowObj.color) ? glowObj.color : (this.skin.glow || this.skin.colors[0]);
        ctx.save();
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = rad * (this.isBoosting ? 2.45 : 2.25);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.globalAlpha = (this.isBoosting ? 0.28 : 0.16) * (this.powerups.invisibility > 0 ? 0.35 : 1);
        ctx.beginPath();
        for (let i = 0; i < this.segments.length; i += 2) {
          const s = this.segments[i];
          if (i === 0) ctx.moveTo(s.x, s.y);
          else ctx.lineTo(s.x, s.y);
        }
        ctx.stroke();
        ctx.restore();
      }

      // Continuous dark outline spine (or team-colored outline in Team Battle!)
      ctx.save();
      ctx.strokeStyle = this.team === 'red'
        ? 'rgba(244, 63, 94, 0.85)'
        : this.team === 'emerald'
          ? 'rgba(16, 185, 129, 0.85)'
          : 'rgba(8, 12, 24, 0.75)';
      ctx.lineWidth = rad * 2.08;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let i = this.segments.length - 1; i >= 0; i--) {
        const s = this.segments[i];
        if (i === this.segments.length - 1) ctx.moveTo(s.x, s.y);
        else ctx.lineTo(s.x, s.y);
      }
      ctx.stroke();
      ctx.restore();

      const total = this.segments.length;
      for (let i = total - 1; i >= 0; i--) {
        const seg = this.segments[i];
        if (!camera.isVisible(seg.x, seg.y, rad + 25)) continue;

        const tailRatio = i > total * 0.82 ? 1 - ((i - total * 0.82) / (total * 0.18)) * 0.52 : 1;
        const segRadius = rad * tailRatio;
        const col = this.getSegmentColor(i, total);

        ctx.save();
        ctx.translate(seg.x, seg.y);
        ctx.rotate(seg.angle);

        if ((effPattern === 'dragon' || effPattern === 'celestial' || this.isBoss) && i % 3 === 1 && i < total - 3) {
          ctx.fillStyle = this.skin.finColor || '#fbbf24';
          ctx.beginPath();
          ctx.moveTo(-segRadius * 0.3, -segRadius * 0.9);
          ctx.lineTo(segRadius * 0.2, -segRadius * 1.35);
          ctx.lineTo(segRadius * 0.5, -segRadius * 0.85);
          ctx.closePath();
          ctx.fill();

          ctx.beginPath();
          ctx.moveTo(-segRadius * 0.3, segRadius * 0.9);
          ctx.lineTo(segRadius * 0.2, -segRadius * 1.35);
          ctx.lineTo(segRadius * 0.5, segRadius * 0.85);
          ctx.closePath();
          ctx.fill();
        }

        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(0, 0, segRadius, 0, Math.PI * 2);
        ctx.fill();

        if (effPattern === 'spotted' && i % 2 === 0) {
          ctx.fillStyle = this.skin.finColor || 'rgba(255,255,255,0.45)';
          ctx.beginPath();
          ctx.arc(0, -segRadius * 0.42, segRadius * 0.26, 0, Math.PI * 2);
          ctx.arc(0, segRadius * 0.42, segRadius * 0.26, 0, Math.PI * 2);
          ctx.fill();
        } else if (effPattern === 'diamond' && i % 2 === 0) {
          ctx.fillStyle = this.skin.finColor || 'rgba(255,255,255,0.5)';
          ctx.beginPath();
          ctx.moveTo(segRadius * 0.45, 0);
          ctx.lineTo(0, -segRadius * 0.45);
          ctx.lineTo(-segRadius * 0.45, 0);
          ctx.lineTo(0, segRadius * 0.45);
          ctx.closePath();
          ctx.fill();
        } else if (effPattern === 'metallic') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
          ctx.beginPath();
          ctx.ellipse(segRadius * 0.15, -segRadius * 0.28, segRadius * 0.62, segRadius * 0.24, 0, 0, Math.PI * 2);
          ctx.fill();
        } else if (effPattern === 'galaxy' && i % 2 === 0) {
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(segRadius * 0.2, -segRadius * 0.25, 1.6, 0, Math.PI * 2);
          ctx.fill();
        }

        if ((isHigh || isMed) && effPattern !== 'metallic') {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.beginPath();
          ctx.ellipse(segRadius * 0.12, -segRadius * 0.32, segRadius * 0.52, segRadius * 0.26, 0, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      }

      this.renderHeadDetails(ctx, rad);

      if (this.powerups.shield > 0) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const sPulse = 1 + Math.sin(this.animTime * 8) * 0.06;
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 3;
        ctx.fillStyle = 'rgba(52, 211, 153, 0.16)';
        ctx.beginPath();
        ctx.arc(0, 0, rad * 1.65 * sPulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      if (this.powerups.magnet > 0) {
        ctx.save();
        ctx.translate(this.x, this.y);
        const mRad = rad * (1.8 + ((this.animTime * 2.2) % 1) * 2.2);
        const mAlpha = 0.45 * (1 - ((this.animTime * 2.2) % 1));
        ctx.strokeStyle = `rgba(255, 77, 109, ${mAlpha.toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, mRad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Render Worm Name, Badge & Length Tag above head
      ctx.save();
      ctx.font = this.isBoss ? '900 14px "Inter", system-ui, sans-serif' : '700 12px "Inter", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      const labelY = this.y - rad - 12;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(9, 13, 22, 0.85)';
      const badgePrefix = this.badge ? `${this.badge} ` : '';
      const tagText = `${badgePrefix}${this.name} (${Math.floor(this.length)})`;
      ctx.strokeText(tagText, this.x, labelY);
      ctx.fillStyle = this.isBoss
        ? '#f43f5e'
        : this.team === 'red'
          ? '#fda4af'
          : this.team === 'emerald'
            ? '#6ee7b7'
            : this.isPlayer
              ? '#fde047'
              : '#f8fafc';
      ctx.fillText(tagText, this.x, labelY);
      ctx.restore();

      ctx.restore();
    }

    renderHeadAccessory(ctx, rad) {
      const acc = this.accessory || (this.eyeStyle === 'royal' ? 'crown' : 'none');
      if (!acc || acc === 'none') return;

      ctx.save();
      if (acc === 'crown') {
        ctx.fillStyle = '#fbbf24';
        ctx.strokeStyle = '#78350f';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(-rad * 0.62, -rad * 0.5);
        ctx.lineTo(-rad * 0.12, -rad * 0.88);
        ctx.lineTo(-rad * 0.3, -rad * 0.18);
        ctx.lineTo(0.08 * rad, 0);
        ctx.lineTo(-rad * 0.3, rad * 0.18);
        ctx.lineTo(-rad * 0.12, rad * 0.88);
        ctx.lineTo(-rad * 0.62, rad * 0.5);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      } else if (acc === 'halo') {
        ctx.strokeStyle = '#00f2fe';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(-rad * 0.25, 0, rad * 0.38, rad * 0.78, 0, 0, Math.PI * 2);
        ctx.stroke();
      } else if (acc === 'horns') {
        ctx.fillStyle = '#f97316';
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 1.5;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(-rad * 0.1, dir * rad * 0.65);
          ctx.quadraticCurveTo(-rad * 0.55, dir * rad * 1.38, -rad * 0.95, dir * rad * 0.92);
          ctx.quadraticCurveTo(-rad * 0.45, dir * rad * 0.95, -rad * 0.35, dir * rad * 0.55);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
        }
      } else if (acc === 'antenna') {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 2;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(rad * 0.2, dir * rad * 0.55);
          ctx.lineTo(rad * 0.75, dir * rad * 1.08);
          ctx.stroke();
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(rad * 0.75, dir * rad * 1.08, rad * 0.18, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (acc === 'crest') {
        ctx.fillStyle = '#e11d48';
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(rad * 0.35, 0);
        ctx.lineTo(-rad * 0.45, -rad * 0.95);
        ctx.lineTo(-rad * 0.22, 0);
        ctx.lineTo(-rad * 0.45, rad * 0.95);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    renderFaceExpression(ctx, rad) {
      const face = this.faceStyle || 'happy';
      ctx.save();
      if (face === 'fangs') {
        ctx.fillStyle = '#ffffff';
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(rad * 0.82, dir * rad * 0.25);
          ctx.lineTo(rad * 1.18, dir * rad * 0.18);
          ctx.lineTo(rad * 0.85, dir * rad * 0.08);
          ctx.closePath();
          ctx.fill();
        }
      } else if (face === 'blush') {
        ctx.fillStyle = 'rgba(244, 63, 94, 0.55)';
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.ellipse(rad * 0.18, dir * rad * 0.72, rad * 0.18, rad * 0.12, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (face === 'tongue') {
        const flick = Math.sin(this.animTime * 9) > 0.1;
        if (flick) {
          ctx.strokeStyle = '#f43f5e';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(rad * 0.9, 0);
          ctx.lineTo(rad * 1.35, 0);
          ctx.lineTo(rad * 1.52, -rad * 0.18);
          ctx.moveTo(rad * 1.35, 0);
          ctx.lineTo(rad * 1.52, rad * 0.18);
          ctx.stroke();
        }
      } else if (face === 'mustache') {
        ctx.strokeStyle = '#1e293b';
        ctx.lineWidth = 2.8;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(rad * 0.72, 0);
          ctx.quadraticCurveTo(rad * 0.85, dir * rad * 0.35, rad * 0.62, dir * rad * 0.55);
          ctx.stroke();
        }
      } else if (face === 'cybermask') {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.roundRect(rad * 0.58, -rad * 0.42, rad * 0.42, rad * 0.84, 4);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }

    renderHeadDetails(ctx, rad) {
      ctx.save();
      ctx.translate(this.x, this.y);
      ctx.rotate(this.angle);

      ctx.fillStyle = this.skin.colors[0];
      ctx.beginPath();
      ctx.ellipse(rad * 0.2, 0, rad * 0.95, rad * 0.92, 0, 0, Math.PI * 2);
      ctx.fill();

      this.renderHeadAccessory(ctx, rad);
      this.renderFaceExpression(ctx, rad);

      if (this.eyeStyle === 'cyber') {
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(rad * 0.12, -rad * 0.72, rad * 0.52, rad * 1.44, 5);
        ctx.fill();
        ctx.stroke();

        const scanY = Math.sin(this.animTime * 8) * (rad * 0.42);
        ctx.fillStyle = '#00f2fe';
        ctx.beginPath();
        ctx.arc(rad * 0.38, scanY, rad * 0.18, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      const eyeOffsetX = rad * 0.34;
      const eyeOffsetY = rad * 0.44;
      const eyeRadius = this.eyeStyle === 'cute' ? rad * 0.36 : rad * 0.31;

      if (this.isBlinking) {
        ctx.strokeStyle = '#0f172a';
        ctx.lineWidth = 2.5;
        for (const dir of [-1, 1]) {
          ctx.beginPath();
          ctx.moveTo(eyeOffsetX, dir * (eyeOffsetY - eyeRadius * 0.7));
          ctx.lineTo(eyeOffsetX, dir * (eyeOffsetY + eyeRadius * 0.7));
          ctx.stroke();
        }
        ctx.restore();
        return;
      }

      const lookAng = Math.atan2(this.lookTargetY - this.y, this.lookTargetX - this.x) - this.angle;
      const pupilShiftX = Math.cos(lookAng) * (eyeRadius * 0.28);
      const pupilShiftY = Math.sin(lookAng) * (eyeRadius * 0.28);

      for (const dir of [-1, 1]) {
        const ex = eyeOffsetX;
        const ey = dir * eyeOffsetY;

        ctx.fillStyle = '#ffffff';
        ctx.strokeStyle = 'rgba(15, 23, 42, 0.55)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(ex, ey, eyeRadius, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        let px = ex + pupilShiftX;
        let py = ey + pupilShiftY;
        if (this.eyeStyle === 'derp') {
          px = ex + Math.cos(this.animTime * 6 * dir) * eyeRadius * 0.34;
          py = ey + Math.sin(this.animTime * 6 * dir) * eyeRadius * 0.34;
        }

        ctx.fillStyle = this.eyeStyle === 'royal' ? '#e11d48' : this.eyeStyle === 'hypno' ? '#8b5cf6' : '#0f172a';
        const pRad = this.eyeStyle === 'cute' ? eyeRadius * 0.68 : eyeRadius * 0.56;
        ctx.beginPath();
        ctx.arc(px, py, pRad, 0, Math.PI * 2);
        ctx.fill();

        if (this.eyeStyle === 'starry' || this.eyeStyle === 'hypno') {
          ctx.fillStyle = '#fde047';
          ctx.beginPath();
          ctx.arc(px, py, pRad * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(px - pRad * 0.28, py - pRad * 0.28, pRad * 0.32, 0, Math.PI * 2);
        ctx.fill();

        if (this.eyeStyle === 'angry') {
          ctx.strokeStyle = '#0f172a';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(ex - eyeRadius * 0.7, ey + dir * eyeRadius * 0.85);
          ctx.lineTo(ex + eyeRadius * 0.85, ey - dir * eyeRadius * 0.35);
          ctx.stroke();
        }
      }

      ctx.restore();
    }
  }

  function renderWormPreview(ctx, width, height, skin, eyeStyle, timeSec, accessory = 'none', patternOverride = 'skin_default', faceStyle = 'happy', glowTrail = 'glow_default') {
    ctx.clearRect(0, 0, width, height);

    const bgGrad = ctx.createRadialGradient(width * 0.5, height * 0.5, 10, width * 0.5, height * 0.5, width * 0.55);
    bgGrad.addColorStop(0, 'rgba(30, 41, 59, 0.85)');
    bgGrad.addColorStop(1, 'rgba(9, 13, 22, 0.95)');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, width, height);

    const previewWorm = new Worm({
      name: '',
      skin: skin,
      eyeStyle: eyeStyle,
      faceStyle: faceStyle,
      accessory: accessory,
      patternOverride: patternOverride,
      glowTrail: glowTrail,
      length: 36,
      invulnerableTimer: 0
    });
    previewWorm.animTime = timeSec;

    const segCount = 22;
    const startX = width * 0.72;
    const centerY = height * 0.52;
    previewWorm.segments = [];

    for (let i = 0; i < segCount; i++) {
      const sx = startX - i * 8.5;
      const sy = centerY + Math.sin(timeSec * 4.2 - i * 0.38) * 14;
      const nextY = centerY + Math.sin(timeSec * 4.2 - (i - 1) * 0.38) * 14;
      const ang = i === 0 ? Math.sin(timeSec * 4.2) * 0.22 : Math.atan2(nextY - sy, 8.5);
      previewWorm.segments.push({ x: sx, y: sy, angle: ang });
    }

    previewWorm.x = previewWorm.segments[0].x;
    previewWorm.y = previewWorm.segments[0].y;
    previewWorm.angle = previewWorm.segments[0].angle;
    previewWorm.lookTargetX = width * 0.95;
    previewWorm.lookTargetY = centerY + Math.sin(timeSec * 2.5) * 32;

    const dummyCam = {
      isVisible: () => true
    };
    const origFillText = ctx.fillText;
    ctx.fillText = function(txt, x, y) {
      if (txt && txt.includes('(')) return;
      origFillText.call(ctx, txt, x, y);
    };
    previewWorm.render(ctx, dummyCam, 'high');
    ctx.fillText = origFillText;
  }

  ns.Worm = Worm;
  ns.renderWormPreview = renderWormPreview;
})(window.WormArena);
