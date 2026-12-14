/**
 * WORM ARENA - Landscape Widescreen 2D Camera & Viewport Manager
 * Calibrated for 16:9, 18:9, 19.5:9, and 20:9 horizontal landscape displays
 * across Android phones, tablets, laptops, and desktop monitors without distortion.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  class Camera {
    constructor(worldWidth, worldHeight) {
      this.worldWidth = worldWidth;
      this.worldHeight = worldHeight;
      this.x = worldWidth / 2;
      this.y = worldHeight / 2;
      this.targetX = this.x;
      this.targetY = this.y;
      this.zoom = 1.0;
      this.targetZoom = 1.0;
      this.viewportWidth = window.innerWidth;
      this.viewportHeight = window.innerHeight;
      this.aspectRatio = this.viewportWidth / Math.max(1, this.viewportHeight);
      this.shakeTimer = 0;
      this.shakeIntensity = 0;
      this.shakeOffsetX = 0;
      this.shakeOffsetY = 0;
    }

    resize(width, height) {
      this.viewportWidth = Math.max(320, width);
      this.viewportHeight = Math.max(200, height);
      this.aspectRatio = this.viewportWidth / this.viewportHeight;
    }

    snapTo(x, y) {
      this.x = x;
      this.y = y;
      this.targetX = x;
      this.targetY = y;
    }

    shake(intensity = 10, duration = 0.28) {
      this.shakeIntensity = Math.max(this.shakeIntensity, intensity);
      this.shakeTimer = Math.max(this.shakeTimer, duration);
    }

    update(dt, targetWorm, visionBoostActive = false) {
      if (targetWorm && !targetWorm.dead) {
        const lookAhead = targetWorm.isBoosting ? 48 : 26;
        this.targetX = targetWorm.x + Math.cos(targetWorm.angle) * lookAhead;
        this.targetY = targetWorm.y + Math.sin(targetWorm.angle) * lookAhead;

        // Widescreen Landscape Reference Scaling (16:9 to 20:9 adaptive field of view)
        // Ensures ultra-wide mobile screens (18:9, 19.5:9, 20:9) and 16:9 desktops
        // maintain an un-stretched, balanced vertical and horizontal arena view.
        const refHeight = 720;
        const refWidth = 1280;
        const scaleW = this.viewportWidth / refWidth;
        const scaleH = this.viewportHeight / refHeight;
        const landscapeBaseScale = Math.max(0.68, Math.min(1.18, Math.sqrt(scaleW * scaleH)));

        const sizeZoom = Math.max(0.58, 1.0 - (targetWorm.radius - 13) * 0.014);
        const visionFactor = visionBoostActive ? 0.72 : 1.0;
        this.targetZoom = landscapeBaseScale * sizeZoom * visionFactor;
      }

      const followSpeed = 8.5;
      this.x += (this.targetX - this.x) * Math.min(1, followSpeed * dt);
      this.y += (this.targetY - this.y) * Math.min(1, followSpeed * dt);
      this.zoom += (this.targetZoom - this.zoom) * Math.min(1, 3.8 * dt);

      if (this.shakeTimer > 0) {
        this.shakeTimer -= dt;
        const mag = this.shakeIntensity * (this.shakeTimer / 0.3);
        this.shakeOffsetX = (Math.random() - 0.5) * 2 * mag;
        this.shakeOffsetY = (Math.random() - 0.5) * 2 * mag;
      } else {
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
        this.shakeIntensity = 0;
      }
    }

    applyTransform(ctx) {
      ctx.save();
      ctx.translate(
        this.viewportWidth * 0.5 + this.shakeOffsetX,
        this.viewportHeight * 0.5 + this.shakeOffsetY
      );
      ctx.scale(this.zoom, this.zoom);
      ctx.translate(-this.x, -this.y);
    }

    restoreTransform(ctx) {
      ctx.restore();
    }

    isVisible(wx, wy, margin = 90) {
      const halfW = (this.viewportWidth * 0.5) / this.zoom + margin;
      const halfH = (this.viewportHeight * 0.5) / this.zoom + margin;
      return (
        wx >= this.x - halfW &&
        wx <= this.x + halfW &&
        wy >= this.y - halfH &&
        wy <= this.y + halfH
      );
    }

    screenToWorld(sx, sy) {
      return {
        x: (sx - this.viewportWidth * 0.5) / this.zoom + this.x,
        y: (sy - this.viewportHeight * 0.5) / this.zoom + this.y
      };
    }
  }

  ns.Camera = Camera;
})(window.WormArena);
