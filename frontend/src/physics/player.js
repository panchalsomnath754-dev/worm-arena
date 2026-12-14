/**
 * WORM ARENA - Desktop & Mobile Player Controller
 * Supports mouse cursor steering, keyboard steering (WASD/Arrows),
 * touch virtual joystick, and boost controls without unwanted page scrolling.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  class PlayerController {
    constructor(canvas, onPauseRequest) {
      this.canvas = canvas;
      this.onPauseRequest = onPauseRequest;

      this.mouseX = window.innerWidth * 0.5 + 120;
      this.mouseY = window.innerHeight * 0.5;
      this.usingKeyboard = false;
      this.keys = {
        up: false,
        down: false,
        left: false,
        right: false,
        boost: false
      };
      this.mouseBoost = false;
      this.touchBoost = false;

      // Mobile Virtual Joystick state
      this.joystick = {
        active: false,
        pointerId: null,
        originX: 0,
        originY: 0,
        currentX: 0,
        currentY: 0,
        angle: 0,
        distance: 0,
        maxRadius: 56
      };

      this.bindEvents();
    }

    resetInputs() {
      this.keys.up = false;
      this.keys.down = false;
      this.keys.left = false;
      this.keys.right = false;
      this.keys.boost = false;
      this.mouseBoost = false;
      this.touchBoost = false;
      this.joystick.active = false;
      this.joystick.pointerId = null;
    }

    bindEvents() {
      // Mouse movement controls worm direction
      window.addEventListener('mousemove', (e) => {
        if (this.joystick.active) return;
        this.mouseX = e.clientX;
        this.mouseY = e.clientY;
        this.usingKeyboard = false;
      }, { passive: true });

      // Mouse buttons for boost
      this.canvas.addEventListener('mousedown', (e) => {
        if (e.button === 0 || e.button === 2) {
          this.mouseBoost = true;
        }
      });

      window.addEventListener('mouseup', () => {
        this.mouseBoost = false;
      });

      // Touch and drag controls worm direction on mobile/tablet
      this.canvas.addEventListener('touchstart', (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (!this.joystick.active) {
            this.joystick.active = true;
            this.joystick.pointerId = t.identifier;
            this.joystick.originX = t.clientX;
            this.joystick.originY = t.clientY;
            this.joystick.currentX = t.clientX;
            this.joystick.currentY = t.clientY;
            this.joystick.distance = 0;
          }
        }
      }, { passive: false });

      this.canvas.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (this.joystick.active && t.identifier === this.joystick.pointerId) {
            const dx = t.clientX - this.joystick.originX;
            const dy = t.clientY - this.joystick.originY;
            const dist = Math.hypot(dx, dy);
            const clamped = Math.min(this.joystick.maxRadius, dist);
            const ang = Math.atan2(dy, dx);
            this.joystick.angle = ang;
            this.joystick.distance = clamped;
            this.joystick.currentX = this.joystick.originX + Math.cos(ang) * clamped;
            this.joystick.currentY = this.joystick.originY + Math.sin(ang) * clamped;
          }
        }
      }, { passive: false });

      const endTouch = (e) => {
        for (let i = 0; i < e.changedTouches.length; i++) {
          const t = e.changedTouches[i];
          if (this.joystick.active && t.identifier === this.joystick.pointerId) {
            this.joystick.active = false;
            this.joystick.pointerId = null;
            this.joystick.distance = 0;
          }
        }
      };
      this.canvas.addEventListener('touchend', endTouch, { passive: true });
      this.canvas.addEventListener('touchcancel', endTouch, { passive: true });

      // Keyboard controls (Space for boost, Escape for pause, Arrows/WASD optional steering)
      window.addEventListener('keydown', (e) => {
        if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;

        if (e.code === 'Escape' || e.code === 'KeyP') {
          if (this.onPauseRequest) this.onPauseRequest();
          return;
        }
        if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          e.preventDefault();
          this.keys.boost = true;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
          this.keys.left = true;
          this.usingKeyboard = true;
        }
        if (e.code === 'ArrowRight' || e.code === 'KeyD') {
          this.keys.right = true;
          this.usingKeyboard = true;
        }
        if (e.code === 'ArrowUp' || e.code === 'KeyW') {
          this.keys.up = true;
          this.usingKeyboard = true;
        }
        if (e.code === 'ArrowDown' || e.code === 'KeyS') {
          this.keys.down = true;
          this.usingKeyboard = true;
        }
      });

      window.addEventListener('keyup', (e) => {
        if (e.code === 'Space' || e.code === 'ShiftLeft' || e.code === 'ShiftRight') {
          this.keys.boost = false;
        }
        if (e.code === 'ArrowLeft' || e.code === 'KeyA') this.keys.left = false;
        if (e.code === 'ArrowRight' || e.code === 'KeyD') this.keys.right = false;
        if (e.code === 'ArrowUp' || e.code === 'KeyW') this.keys.up = false;
        if (e.code === 'ArrowDown' || e.code === 'KeyS') this.keys.down = false;
      });
    }

    setTouchBoost(active) {
      this.touchBoost = Boolean(active);
    }

    applyToWorm(worm, camera) {
      if (!worm || worm.dead) return;

      worm.wantBoost = Boolean(this.mouseBoost || this.keys.boost || this.touchBoost);

      if (this.joystick.active && this.joystick.distance > 6) {
        worm.targetAngle = this.joystick.angle;
        worm.lookTargetX = worm.x + Math.cos(worm.targetAngle) * 140;
        worm.lookTargetY = worm.y + Math.sin(worm.targetAngle) * 140;
        return;
      }

      if (this.usingKeyboard) {
        const kx = (this.keys.right ? 1 : 0) - (this.keys.left ? 1 : 0);
        const ky = (this.keys.down ? 1 : 0) - (this.keys.up ? 1 : 0);
        if (kx !== 0 || ky !== 0) {
          worm.targetAngle = Math.atan2(ky, kx);
          worm.lookTargetX = worm.x + kx * 140;
          worm.lookTargetY = worm.y + ky * 140;
        }
        return;
      }

      // Convert mouse screen coordinates to world position relative to worm head
      const worldMouse = camera.screenToWorld(this.mouseX, this.mouseY);
      const dx = worldMouse.x - worm.x;
      const dy = worldMouse.y - worm.y;
      if (Math.hypot(dx, dy) > 8) {
        worm.targetAngle = Math.atan2(dy, dx);
        worm.lookTargetX = worldMouse.x;
        worm.lookTargetY = worldMouse.y;
      }
    }

    renderJoystick(ctx) {
      if (!this.joystick.active) return;
      ctx.save();
      // Outer base ring
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.55)';
      ctx.fillStyle = 'rgba(15, 23, 42, 0.45)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(this.joystick.originX, this.joystick.originY, this.joystick.maxRadius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner thumb knob
      ctx.fillStyle = 'rgba(56, 189, 248, 0.88)';
      ctx.beginPath();
      ctx.arc(this.joystick.currentX, this.joystick.currentY, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ns.PlayerController = PlayerController;
})(window.WormArena);
