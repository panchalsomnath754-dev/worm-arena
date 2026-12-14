/**
 * WORM ARENA - Collision, Warp Portal, Special Zone & Magnet Pickup Engine
 * Handles:
 * - Food & Loot collection + Magnet attraction + Custom Food FX
 * - Power-Up capsule collection + XP Multiplier scaling
 * - Arena Warp Portals & Special Nexus Zones
 * - Arena boundary & Worm Head-to-Body collisions (with Team Battle friendly-fire immunity)
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  class CollisionSystem {
    constructor(worldWidth, worldHeight) {
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.wallMargin = 45;
    }

    processFoodAndPowerups(worms, foodManager, powerupManager, particleSystem, audioSystem, storage, onPlayerFood, onPlayerPowerup) {
      const foods = foodManager.items;
      const foodFx = storage.data.selectedFoodFx || 'pop_classic';

      for (let w = 0; w < worms.length; w++) {
        const worm = worms[w];
        if (worm.dead) continue;

        const upgradePull = worm.isPlayer ? 1 + (storage.data.upgrades.magnetRange || 0) * 0.12 : 1;
        const pickupRadius = (worm.radius + 10) * upgradePull;
        const magnetActive = worm.powerups.magnet > 0;
        const magnetRadius = magnetActive ? 255 * upgradePull : pickupRadius * 1.45;

        for (let f = 0; f < foods.length; f++) {
          const item = foods[f];
          if (!item.active) continue;

          const dx = worm.x - item.x;
          const dy = worm.y - item.y;
          if (Math.abs(dx) > magnetRadius || Math.abs(dy) > magnetRadius) continue;

          const dist = Math.hypot(dx, dy);
          if (dist <= pickupRadius + item.radius * 0.65) {
            item.active = false;
            const scoreMult = worm.powerups.multiplier > 0 ? 2 : 1;
            const xpGrowthMult = worm.powerups.xp_boost > 0 ? 1.35 : 1;
            const pts = Math.round(item.points * scoreMult);
            worm.score += pts;
            worm.length += item.growth * xpGrowthMult;

            if (worm.isPlayer) {
              if (onPlayerFood) onPlayerFood(item, pts);
              const burstColor = foodFx === 'pop_golden' ? '#fde047' : foodFx === 'pop_lightning' ? '#00f2fe' : item.color;
              particleSystem.spawnBurst(item.x, item.y, burstColor, 7, 105, 4.2, 'spark');
              if (foodFx === 'pop_nova') {
                particleSystem.spawnRing(item.x, item.y, burstColor, 48, 0.32);
              }
              if (pts >= 22 || item.type === 'rare' || item.type === 'event' || scoreMult > 1) {
                particleSystem.spawnFloatingText(
                  item.x,
                  item.y,
                  `+${pts}${scoreMult > 1 ? ' (2x)' : ''}`,
                  item.type === 'rare' || item.type === 'event' ? '#fde047' : item.color,
                  item.type === 'rare' || item.type === 'event' ? 19 : 15
                );
              }
            }
          } else if (dist < magnetRadius) {
            item.beingPulled = true;
            const pullSpeed = magnetActive ? 420 : 210;
            const step = Math.min(dist, pullSpeed * 0.016);
            item.x += (dx / dist) * step;
            item.y += (dy / dist) * step;
            item.baseX = item.x;
            item.baseY = item.y;
          }
        }

        for (let p = powerupManager.spawns.length - 1; p >= 0; p--) {
          const pu = powerupManager.spawns[p];
          const dist = Math.hypot(worm.x - pu.x, worm.y - pu.y);
          if (dist <= worm.radius + pu.radius) {
            worm.activatePowerUp(pu);
            powerupManager.spawns.splice(p, 1);

            if (worm.isPlayer) {
              audioSystem.playPowerup(pu.type);
              particleSystem.spawnRing(pu.x, pu.y, pu.color, 85, 0.5);
              particleSystem.spawnBurst(pu.x, pu.y, pu.color, 16, 160, 5.5);
              particleSystem.spawnFloatingText(pu.x, pu.y, `${pu.icon} ${pu.name.toUpperCase()}!`, pu.color, 18, 1.2);
              if (onPlayerPowerup) onPlayerPowerup(pu);
            }
          }
        }
      }
    }

    processPortalsAndZones(worms, portals = [], zones = [], particleSystem = null, audioSystem = null, dt = 0.016) {
      for (let w = 0; w < worms.length; w++) {
        const worm = worms[w];
        if (worm.dead) continue;

        // Check Warp Portals
        if (worm.portalCooldown <= 0 && portals.length >= 2) {
          for (let i = 0; i < portals.length; i++) {
            const p = portals[i];
            if (Math.hypot(worm.x - p.x, worm.y - p.y) <= worm.radius + p.radius) {
              const dest = portals[(i + 1) % portals.length];
              worm.x = dest.x + Math.cos(worm.angle) * (dest.radius + 25);
              worm.y = dest.y + Math.sin(worm.angle) * (dest.radius + 25);
              worm.portalCooldown = 3.0;
              worm.recalculateGeometry(true);
              if (particleSystem) {
                particleSystem.spawnRing(dest.x, dest.y, dest.color, 95, 0.45);
                if (worm.isPlayer) {
                  particleSystem.spawnFloatingText(dest.x, dest.y, '🌀 WARP PORTAL!', '#38bdf8', 18, 1.0);
                }
              }
              if (worm.isPlayer && audioSystem) {
                audioSystem.playPowerup('vision');
              }
              break;
            }
          }
        }

        // Check Special Nexus Zones (grant passive score & speed boost inside zone)
        for (let z = 0; z < zones.length; z++) {
          const zone = zones[z];
          if (Math.hypot(worm.x - zone.x, worm.y - zone.y) <= zone.radius) {
            worm.score += 18 * dt;
            worm.length += 0.25 * dt;
          }
        }
      }
    }

    processWormCollisions(worms, isPracticeMode, onWormEliminated, particleSystem, audioSystem, camera) {
      const minBound = this.wallMargin;
      const maxBoundX = this.worldWidth - this.wallMargin;
      const maxBoundY = this.worldHeight - this.wallMargin;

      for (let i = 0; i < worms.length; i++) {
        const w = worms[i];
        if (w.dead) continue;

        const hitWall =
          w.x - w.radius < minBound ||
          w.x + w.radius > maxBoundX ||
          w.y - w.radius < minBound ||
          w.y + w.radius > maxBoundY;

        if (hitWall) {
          if (isPracticeMode || w.powerups.shield > 0 || w.invulnerableTimer > 0 || w.isBoss) {
            w.x = Math.max(minBound + w.radius + 8, Math.min(maxBoundX - w.radius - 8, w.x));
            w.y = Math.max(minBound + w.radius + 8, Math.min(maxBoundY - w.radius - 8, w.y));
            const toCenter = Math.atan2(this.worldHeight * 0.5 - w.y, this.worldWidth * 0.5 - w.x);
            w.angle = toCenter;
            w.targetAngle = toCenter;

            if (!isPracticeMode && w.powerups.shield > 0) {
              w.powerups.shield = 0;
              w.invulnerableTimer = 1.6;
              if (w.isPlayer) {
                audioSystem.playShieldBreak();
                camera.shake(9, 0.25);
                particleSystem.spawnRing(w.x, w.y, '#34d399', 90, 0.45);
                particleSystem.spawnFloatingText(w.x, w.y, 'SHIELD SAVED YOU!', '#34d399', 18, 1.1);
              }
            }
          } else {
            onWormEliminated(w, null, 'boundary');
          }
        }
      }

      for (let i = 0; i < worms.length; i++) {
        const attacker = worms[i];
        if (attacker.dead || attacker.invulnerableTimer > 0) continue;

        for (let j = 0; j < worms.length; j++) {
          if (i === j) continue;
          const target = worms[j];
          if (target.dead || target.invulnerableTimer > 0) continue;

          // Team Battle friendly-fire protection
          if (attacker.team && target.team && attacker.team === target.team) continue;

          const maxReach = target.segments.length * target.segmentSpacing + target.radius + attacker.radius + 40;
          if (Math.hypot(attacker.x - target.x, attacker.y - target.y) > maxReach) continue;

          const hitRadius = attacker.radius * 0.78 + target.radius * 0.82;
          const hitRadiusSq = hitRadius * hitRadius;

          let collided = false;
          for (let s = 0; s < target.segments.length; s++) {
            const seg = target.segments[s];
            const dx = attacker.x - seg.x;
            const dy = attacker.y - seg.y;
            if (dx * dx + dy * dy <= hitRadiusSq) {
              collided = true;
              break;
            }
          }

          if (collided) {
            if (isPracticeMode && attacker.isPlayer) {
              attacker.angle += Math.PI;
              attacker.targetAngle = attacker.angle;
              attacker.invulnerableTimer = 0.8;
              particleSystem.spawnRing(attacker.x, attacker.y, '#38bdf8', 55, 0.3);
              break;
            }

            if (attacker.powerups.shield > 0) {
              attacker.powerups.shield = 0;
              attacker.invulnerableTimer = 1.6;
              attacker.angle += Math.PI * 0.85;
              attacker.targetAngle = attacker.angle;
              if (attacker.isPlayer) {
                audioSystem.playShieldBreak();
                camera.shake(10, 0.28);
                particleSystem.spawnRing(attacker.x, attacker.y, '#34d399', 95, 0.45);
                particleSystem.spawnFloatingText(attacker.x, attacker.y, 'SHIELD DEFLECTED!', '#34d399', 18, 1.1);
              }
              break;
            }

            onWormEliminated(attacker, target, 'body');
            break;
          }
        }
      }
    }
  }

  ns.CollisionSystem = CollisionSystem;
})(window.WormArena);
