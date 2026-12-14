/**
 * WORM ARENA - Application Bootstrapper
 * Initializes Storage, Web Audio, 2D Game Engine, and UI Controller on load.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  function bootstrapWormArena() {
    const canvas = document.getElementById('game-canvas');
    const minimapCanvas = document.getElementById('minimap-canvas');
    if (!canvas) return;

    const storage = new ns.StorageManager();
    const audio = new ns.AudioSystem(storage);
    const game = new ns.GameEngine(canvas, minimapCanvas, storage, audio);
    const ui = new ns.UIController(game, storage, audio);

    ns.app = { storage, audio, game, ui };
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', bootstrapWormArena);
  } else {
    bootstrapWormArena();
  }
})(window.WormArena);
