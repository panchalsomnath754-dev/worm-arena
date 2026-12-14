/**
 * WORM ARENA – CINEMATIC 3D ULTIMATE EDITION
 * Main Game Engine, 8 Dynamic 3D Arenas, 9 Game Modes & Real-Time Multiplayer Integration
 *
 * Separates Core Gameplay Logic (Movement, Food, Power-Ups, AI, Collisions, Scoring, Progression,
 * and 8-Player WebSocket Sync) from the Cinematic 3D Rendering Engine (`Renderer3D`).
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const ARENA_MAPS = {
    classic: { id: 'classic', name: 'Classic Arena', icon: '🏟️', bg: '#0b1120', grid: 'rgba(148, 163, 184, 0.08)', border: '#f43f5e', hasPortals: true, desc: 'Balanced 3D verdant-slate arena with dual warp portals.' },
    neon: { id: 'neon', name: 'Neon Synth Arena', icon: '🌆', bg: '#090618', grid: 'rgba(244, 63, 94, 0.13)', border: '#00f2fe', hasPortals: true, desc: 'High-contrast 3D synthwave laser grid with speed nexus zones.' },
    jungle: { id: 'jungle', name: 'Bioluminescent Jungle', icon: '🌴', bg: '#061812', grid: 'rgba(16, 185, 129, 0.11)', border: '#84cc16', hasPortals: false, desc: 'Lush 3D emerald canopy with glowing bio-spore nexus zones.' },
    desert: { id: 'desert', name: 'Solar Mirage Desert', icon: '🏜️', bg: '#1c1208', grid: 'rgba(251, 191, 36, 0.1)', border: '#f97316', hasPortals: false, desc: 'Golden 3D dune expanse with high-value solar oasis zones.' },
    ice: { id: 'ice', name: 'Sub-Zero Glacier', icon: '❄️', bg: '#071626', grid: 'rgba(56, 189, 248, 0.13)', border: '#38bdf8', hasPortals: true, desc: 'Crystalline 3D frost floor with slipstream portals.' },
    space: { id: 'space', name: 'Deep Space Nebula', icon: '🌌', bg: '#050510', grid: 'rgba(168, 85, 247, 0.1)', border: '#c084fc', hasPortals: true, desc: 'Zero-gravity 3D starfield featuring wormhole warp gates.' },
    cyber: { id: 'cyber', name: 'Cyber Matrix Core', icon: '💻', bg: '#041218', grid: 'rgba(6, 182, 212, 0.13)', border: '#10b981', hasPortals: true, desc: 'Digital 3D circuit motherboard with data-core XP zones.' },
    night: { id: 'night', name: 'Midnight Stealth Arena', icon: '🌙', bg: '#03050a', grid: 'rgba(100, 116, 139, 0.06)', border: '#6366f1', hasPortals: true, isNight: true, desc: 'Pitch-dark 3D tactical arena illuminated by worm headlights.' }
  };

  const GAME_MODES = {
    classic: { id: 'classic', name: 'Classic Survival', badge: 'SURVIVAL', aiCount: 20, timeLimit: 0, desc: 'Compete against 20 AI worms in 3D, feast on loot, and claim the #1 Arena Crown.' },
    timed: { id: 'timed', name: 'Time Challenge', badge: '3:00 BLITZ', aiCount: 18, timeLimit: 180, desc: 'Score as many points as possible before the 3-minute countdown expires!' },
    endless: { id: 'endless', name: 'Endless Mode', badge: 'ESCALATION', aiCount: 22, timeLimit: 0, desc: 'Continuous 3D survival where rival worms grow faster and fiercer every 45 seconds.' },
    boss: { id: 'boss', name: 'Boss Arena', badge: 'BOSS BATTLE', aiCount: 14, timeLimit: 0, desc: 'Outmaneuver and defeat the colossal 3D Titan Leviathan Boss Worm!' },
    team: { id: 'team', name: 'Team Battle', badge: 'RED vs GREEN', aiCount: 19, timeLimit: 180, desc: '10v10 Squadron battle! Teammates cannot hurt each other—highest team score wins.' },
    tournament: { id: 'tournament', name: 'Tournament Mode', badge: 'TOURNAMENT', aiCount: 15, timeLimit: 120, desc: '3-Round Elimination Cup (Quarterfinal → Semifinal → Grand Final) for bonus trophies!' },
    practice: { id: 'practice', name: 'Practice Mode', badge: 'SANDBOX', aiCount: 14, timeLimit: 0, desc: 'Train stress-free with non-lethal collisions and customizable movement speed.' },
    public_mp: { id: 'public_mp', name: 'Public Multiplayer', badge: '8P PUBLIC', aiCount: 7, timeLimit: 180, desc: '8-Player Public 3D Arena Room (live server sync with [AI] slot fillers when offline).' },
    private_mp: { id: 'private_mp', name: 'Private Room', badge: '8P PRIVATE', aiCount: 7, timeLimit: 180, desc: 'Custom 8-Player Private 3D Room with invite room code and host controls.' }
  };

  class GameEngine {
    constructor(canvas, minimapCanvas, storage, audio) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.minimapCanvas = minimapCanvas;
      this.minimapCtx = minimapCanvas ? minimapCanvas.getContext('2d') : null;

      this.storage = storage;
      this.audio = audio;

      this.worldWidth = 4400;
      this.worldHeight = 4400;

      this.camera = new ns.Camera(this.worldWidth, this.worldHeight);
      this.particles = new ns.ParticleSystem(storage);
      this.foodManager = new ns.FoodManager(this.worldWidth, this.worldHeight, storage);
      this.powerupManager = new ns.PowerUpManager(this.worldWidth, this.worldHeight, storage);
      this.aiManager = new ns.AIManager(this.worldWidth, this.worldHeight);
      this.collisionSystem = new ns.CollisionSystem(this.worldWidth, this.worldHeight);
      this.network = new ns.NetworkAdapter(storage);

      // Initialize 3D GLB Asset Loader & Decoupled Cinematic 3D Renderer
      this.assetLoader = ns.Asset3DLoader ? new ns.Asset3DLoader() : null;
      this.renderer3d = ns.Renderer3D ? new ns.Renderer3D(this.canvas, this.storage, this.assetLoader) : null;

      this.playerController = new ns.PlayerController(canvas, () => {
        if (this.state === 'playing' || this.state === 'paused') {
          this.togglePause();
        }
      });

      this.state = 'menu';
      this.mode = 'classic';
      this.arenaId = storage.data.selectedArena || 'classic';
      this.tournamentRound = 1;
      this.player = null;
      this.remoteWorms = new Map();

      this.matchTime = 0;
      this.remainingTime = 0;
      this.waveLevel = 1;
      this.matchCoinsEarned = 0;
      this.matchFoodCount = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.currentRank = 1;
      this.totalWorms = 21;
      this.leaderboard = [];
      this.teamScores = { red: 0, emerald: 0 };
      this.isIntenseMusic = false;

      this.fps = 60;
      this.lastDt = 0.016;
      this.frameCounter = 0;
      this.fpsTimer = 0;
      this.lastFrameTime = performance.now();

      this.decorations = this.generateArenaDecorations();
      this.portals = [];
      this.zones = [];
      this.initArenaFeatures();

      this.onHudUpdate = null;
      this.onGameOver = null;
      this.onPauseChanged = null;
      this.onToast = null;

      this.handleResize();
      window.addEventListener('resize', () => this.handleResize());
      window.addEventListener('orientationchange', () => {
        setTimeout(() => this.handleResize(), 120);
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => this.handleResize());
      }

      this.loop = this.loop.bind(this);
      this.rafId = requestAnimationFrame(this.loop);
    }

    initArenaFeatures() {
      const mapCfg = ARENA_MAPS[this.arenaId] || ARENA_MAPS.classic;
      this.portals = [];
      if (mapCfg.hasPortals) {
        this.portals = [
          { x: 1100, y: 1100, radius: 42, color: '#00f2fe', label: 'WARP A' },
          { x: 3300, y: 3300, radius: 42, color: '#a855f7', label: 'WARP B' },
          { x: 3300, y: 1100, radius: 42, color: '#34d399', label: 'WARP C' },
          { x: 1100, y: 3300, radius: 42, color: '#fde047', label: 'WARP D' }
        ];
      }
      this.zones = [
        { x: this.worldWidth * 0.5, y: this.worldHeight * 0.5, radius: 260, color: 'rgba(56, 189, 248, 0.1)', border: '#38bdf8', label: '⚡ NEXUS CORE (+2X GROWTH)' },
        { x: 1600, y: 2200, radius: 180, color: 'rgba(16, 185, 129, 0.08)', border: '#10b981', label: '✨ BIO ZONE' },
        { x: 2800, y: 2200, radius: 180, color: 'rgba(251, 191, 36, 0.08)', border: '#fbbf24', label: '🪙 GOLD ZONE' }
      ];
    }

    generateArenaDecorations() {
      const decs = [];
      const colors = [
        'rgba(56, 189, 248, 0.055)',
        'rgba(168, 85, 247, 0.055)',
        'rgba(16, 185, 129, 0.05)',
        'rgba(244, 63, 94, 0.05)'
      ];
      for (let i = 0; i < 28; i++) {
        decs.push({
          x: 300 + Math.random() * (this.worldWidth - 600),
          y: 300 + Math.random() * (this.worldHeight - 600),
          radius: 140 + Math.random() * 240,
          color: colors[i % colors.length],
          ringRadius: 70 + Math.random() * 110
        });
      }
      return decs;
    }

    handleResize() {
      const qScale = (this.renderer3d && this.renderer3d.getEffectiveQualityConfig().resolutionScale) || 1.0;
      const dpr = Math.max(0.65, Math.min(window.devicePixelRatio || 1, 2) * qScale);
      const w = window.innerWidth;
      const h = window.innerHeight;
      this.canvas.width = Math.floor(w * dpr);
      this.canvas.height = Math.floor(h * dpr);
      this.canvas.style.width = w + 'px';
      this.canvas.style.height = h + 'px';
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.camera.resize(w, h);
      if (this.renderer3d) {
        this.renderer3d.handleResize(w, h);
      }
    }

    setArenaMap(arenaId) {
      if (ARENA_MAPS[arenaId]) {
        this.arenaId = arenaId;
        this.storage.data.selectedArena = arenaId;
        this.storage.save();
        this.initArenaFeatures();
      }
    }

    startMatch(modeId = 'classic') {
      this.mode = GAME_MODES[modeId] ? modeId : 'classic';
      const modeCfg = GAME_MODES[this.mode];
      this.arenaId = this.storage.data.selectedArena || 'classic';
      this.initArenaFeatures();

      this.audio.init();
      this.audio.setPaused(false);
      this.audio.setTrack('normal', true);
      this.isIntenseMusic = false;

      this.playerController.resetInputs();
      this.particles.clear();
      this.foodManager.initArenaFood();
      this.powerupManager.init();
      this.remoteWorms.clear();

      const loadout = this.storage.getValidatedLoadout();
      const skin = this.storage.getSkinById(loadout.skin);

      this.player = new ns.Worm({
        id: 'player_1',
        name: this.storage.data.playerName || 'NovaWorm',
        badge: loadout.badge,
        title: loadout.title,
        isPlayer: true,
        team: this.mode === 'team' ? 'emerald' : null,
        skin: skin,
        eyeStyle: loadout.eyeStyle,
        faceStyle: loadout.faceStyle,
        accessory: loadout.accessory,
        patternOverride: loadout.pattern,
        glowTrail: loadout.glowTrail,
        specialFx: loadout.specialFx,
        x: this.worldWidth * 0.5,
        y: this.worldHeight * 0.5,
        length: 24,
        score: 0,
        baseSpeed: 222,
        upgrades: this.storage.data.upgrades,
        invulnerableTimer: 2.5
      });

      this.camera.snapTo(this.player.x, this.player.y);

      // In online multiplayer rooms, adjust AI bot count based on connected real human players
      const connectedRemoteCount = this.network.connected ? this.network.remoteSnapshots.size : 0;
      const aiCount = this.mode === 'practice'
        ? Number(this.storage.data.settings.practiceAiCount ?? 14)
        : (this.mode === 'public_mp' || this.mode === 'private_mp')
          ? Math.max(0, 7 - connectedRemoteCount)
          : modeCfg.aiCount;
      const aiDiff = this.storage.data.settings.aiDifficulty || 'normal';

      this.aiManager.initBots(aiCount, this.player, this.mode, aiDiff);

      this.matchTime = 0;
      this.remainingTime = modeCfg.timeLimit;
      this.waveLevel = 1;
      this.matchCoinsEarned = 0;
      this.matchFoodCount = 0;
      this.comboCount = 0;
      this.comboTimer = 0;
      this.state = 'playing';

      this.storage.data.stats.gamesPlayed += 1;
      this.storage.save();

      this.updateLeaderboard();
      if (this.onHudUpdate) this.onHudUpdate(this.getHudState());
    }

    /**
     * Synchronizes & smoothly interpolates remote human multiplayer worms from authoritative
     * 20Hz WebSocket server snapshots so real opponents render seamlessly in 3D.
     */
    syncRemoteWorms(dt) {
      if (!this.network || this.network.remoteSnapshots.size === 0) {
        if (this.remoteWorms.size > 0) this.remoteWorms.clear();
        return;
      }

      const activeIds = new Set();
      for (const [id, snap] of this.network.remoteSnapshots.entries()) {
        activeIds.add(id);
        let rw = this.remoteWorms.get(id);
        const loadout = snap.loadout || {};
        const skin = this.storage.getSkinById(loadout.skin || 'neon_cyber');

        if (!rw) {
          rw = new ns.Worm({
            id: id,
            name: snap.name || 'OnlinePlayer',
            badge: loadout.badge || '🌐',
            title: loadout.title || 'Online Challenger',
            isPlayer: false,
            skin: skin,
            eyeStyle: loadout.eyeStyle || 'classic',
            faceStyle: loadout.faceStyle || 'happy',
            accessory: loadout.accessory || 'none',
            patternOverride: loadout.pattern || 'skin_default',
            glowTrail: loadout.glowTrail || 'glow_default',
            specialFx: loadout.specialFx || '',
            x: snap.x || 2200,
            y: snap.y || 2200,
            length: snap.length || 24,
            score: snap.score || 0,
            baseSpeed: 220
          });
          rw.isRemotePlayer = true;
          this.remoteWorms.set(id, rw);
        }

        // Smooth client-side position & angle interpolation toward server snapshot
        const interp = Math.min(1, dt * 12);
        rw.name = snap.name || rw.name;
        rw.skin = skin;
        rw.accessory = loadout.accessory || rw.accessory;
        rw.eyeStyle = loadout.eyeStyle || rw.eyeStyle;
        rw.x += (snap.x - rw.x) * interp;
        rw.y += (snap.y - rw.y) * interp;
        rw.angle = snap.angle ?? rw.angle;
        rw.targetAngle = rw.angle;
        rw.isBoosting = Boolean(snap.boost);
        rw.score = snap.score ?? rw.score;
        rw.length = Math.max(12, snap.length ?? rw.length);
        rw.kills = snap.kills ?? rw.kills;

        // Update 3D body spine segments to follow interpolated head smoothly
        if (rw.segments && rw.segments.length > 0) {
          rw.segments[0].x = rw.x;
          rw.segments[0].y = rw.y;
          const spacing = Math.max(5.5, rw.radius * 0.58);
          for (let i = 1; i < rw.segments.length; i++) {
            const prev = rw.segments[i - 1];
            const cur = rw.segments[i];
            const dx = prev.x - cur.x;
            const dy = prev.y - cur.y;
            const d = Math.hypot(dx, dy);
            if (d > spacing) {
              const ang = Math.atan2(dy, dx);
              cur.x = prev.x - Math.cos(ang) * spacing;
              cur.y = prev.y - Math.sin(ang) * spacing;
            }
          }
        }
      }

      for (const existingId of this.remoteWorms.keys()) {
        if (!activeIds.has(existingId)) {
          this.remoteWorms.delete(existingId);
        }
      }
    }

    togglePause() {
      if (this.state === 'playing') {
        this.state = 'paused';
        this.audio.setPaused(true);
        this.playerController.resetInputs();
        if (this.onPauseChanged) this.onPauseChanged(true);
      } else if (this.state === 'paused') {
        this.state = 'playing';
        this.audio.setPaused(false);
        this.lastFrameTime = performance.now();
        if (this.onPauseChanged) this.onPauseChanged(false);
      }
    }

    quitToMenu() {
      this.state = 'menu';
      this.audio.setPaused(false);
      this.audio.setTrack('menu', true);
      this.playerController.resetInputs();
    }

    loop(now) {
      const rawDt = (now - this.lastFrameTime) / 1000;
      this.lastFrameTime = now;
      const dt = Math.min(0.05, Math.max(0.001, rawDt));
      this.lastDt = dt;

      this.frameCounter++;
      this.fpsTimer += rawDt;
      if (this.fpsTimer >= 0.5) {
        this.fps = Math.round(this.frameCounter / this.fpsTimer);
        this.frameCounter = 0;
        this.fpsTimer = 0;
      }

      if (this.state === 'playing') {
        this.updateMatch(dt);
      } else if (this.state === 'menu') {
        this.updateMenuBackground(dt);
      }

      this.render();
      this.rafId = requestAnimationFrame(this.loop);
    }

    updateMenuBackground(dt) {
      if (this.aiManager.bots.length === 0) {
        this.foodManager.initArenaFood();
        this.powerupManager.init();
        this.aiManager.initBots(16, null, 'classic', 'normal');
      }
      this.foodManager.update(dt);
      this.powerupManager.update(dt);
      this.aiManager.update(dt, null, this.foodManager, this.powerupManager, this.particles, this.audio, 1.0);
      this.collisionSystem.processFoodAndPowerups(
        this.aiManager.bots,
        this.foodManager,
        this.powerupManager,
        this.particles,
        this.audio,
        this.storage
      );
      this.collisionSystem.processWormCollisions(
        this.aiManager.bots,
        false,
        (loser) => {
          loser.dead = true;
          this.foodManager.spawnWormLoot(loser);
        },
        this.particles,
        this.audio,
        this.camera
      );
      this.particles.update(dt);
      if (this.aiManager.bots[0]) {
        this.camera.update(dt, this.aiManager.bots[0], false);
      }
    }

    evaluateAdaptiveMusic() {
      if (!this.player || this.state !== 'playing') return;
      const shouldBeIntense =
        this.mode === 'boss' ||
        (this.currentRank <= 3 && this.player.length >= 42) ||
        this.player.length >= 75 ||
        this.waveLevel >= 2 ||
        (this.remainingTime > 0 && this.remainingTime <= 45) ||
        this.comboCount >= 8 ||
        this.player.powerups.speed > 0 ||
        this.player.powerups.multiplier > 0;

      if (shouldBeIntense && !this.isIntenseMusic) {
        this.isIntenseMusic = true;
        this.audio.setTrack('intense', false);
      } else if (!shouldBeIntense && this.isIntenseMusic && this.comboCount === 0) {
        this.isIntenseMusic = false;
        this.audio.setTrack('normal', false);
      }
    }

    updateMatch(dt) {
      this.matchTime += dt;
      if (this.comboTimer > 0) {
        this.comboTimer -= dt;
        if (this.comboTimer <= 0) this.comboCount = 0;
      }

      if (this.remainingTime > 0) {
        this.remainingTime = Math.max(0, this.remainingTime - dt);
        if (this.remainingTime <= 0) {
          if (this.mode === 'tournament' && this.currentRank <= 3 && this.tournamentRound < 3) {
            this.tournamentRound += 1;
            this.remainingTime = 120;
            const roundNames = ['', 'Quarterfinal', 'Semifinal', 'Grand Final'];
            this.particles.spawnFloatingText(
              this.player.x,
              this.player.y - 45,
              `🏆 ADVANCED TO ${roundNames[this.tournamentRound].toUpperCase()}!`,
              '#fde047',
              21,
              1.8
            );
            return;
          }
          this.finishMatch('Time Limit Reached!', true);
          return;
        }
      }

      if (this.mode === 'endless') {
        const newWave = 1 + Math.floor(this.matchTime / 45);
        if (newWave > this.waveLevel) {
          this.waveLevel = newWave;
          this.aiManager.difficultyEscalation = 1 + (newWave - 1) * 0.22;
          this.aiManager.targetCount = Math.min(25, 20 + newWave);
          this.particles.spawnFloatingText(
            this.player.x,
            this.player.y - 40,
            `⚠️ WAVE ${newWave}: RIVALS GROW STRONGER!`,
            '#f43f5e',
            20,
            1.6
          );
        }
      }

      const settings = this.storage.data.settings;
      const speedMult = this.mode === 'practice' ? Number(settings.practiceSpeed || 1.0) : 1.0;

      this.playerController.applyToWorm(this.player, this.camera);
      this.network.sendPlayerInput(this.player.angle, this.player.isBoosting, this.player);

      this.player.update(
        dt,
        Number(settings.sensitivity || 1.0),
        speedMult,
        this.foodManager,
        this.particles,
        this.audio
      );

      if (this.player.isBoosting) {
        this.storage.data.stats.boostSeconds += dt;
      }

      this.syncRemoteWorms(dt);

      this.aiManager.update(
        dt,
        this.player,
        this.foodManager,
        this.powerupManager,
        this.particles,
        this.audio,
        speedMult
      );

      const allWorms = [this.player, ...Array.from(this.remoteWorms.values()), ...this.aiManager.bots];

      this.foodManager.update(dt);
      this.powerupManager.update(dt);

      // Process Warp Portals and Special Nexus Zones
      this.collisionSystem.processPortalsAndZones(
        allWorms,
        this.portals,
        this.zones,
        this.particles,
        this.audio,
        dt
      );

      this.collisionSystem.processFoodAndPowerups(
        allWorms,
        this.foodManager,
        this.powerupManager,
        this.particles,
        this.audio,
        this.storage,
        (foodItem, pts) => {
          this.matchFoodCount++;
          this.comboCount = Math.min(25, this.comboCount + 1);
          this.comboTimer = 2.5;
          this.audio.playFood(foodItem.type, this.comboCount);
          this.network.sendFoodEaten(pts);
          if (foodItem.coins > 0) {
            this.matchCoinsEarned += foodItem.coins;
          }
          this.storage.data.stats.foodCollected += 1;
          this.storage.updateMissionProgress('food', 1, false);
          this.storage.updateMissionProgress('score', pts, false);
          this.storage.updateMissionProgress('length', Math.floor(this.player.length), true);
        },
        (pu) => {
          if (this.player.specialFx === 'fx_prismatic_ring') {
            this.particles.spawnRing(pu.x, pu.y, '#fde047', 125, 0.6);
          }
          this.storage.data.stats.powerupsCollected += 1;
          this.storage.updateMissionProgress('powerup', 1, false);
        }
      );

      this.collisionSystem.processWormCollisions(
        allWorms,
        this.mode === 'practice',
        (loser, winner, reason) => this.handleWormElimination(loser, winner, reason),
        this.particles,
        this.audio,
        this.camera
      );

      this.particles.update(dt);
      this.camera.update(dt, this.player, this.player.powerups.vision > 0);

      this.updateLeaderboard();
      this.evaluateAdaptiveMusic();
      if (this.onHudUpdate) {
        this.onHudUpdate(this.getHudState());
      }
    }

    handleWormElimination(loser, winner, reason) {
      if (loser.dead || loser.isRemotePlayer) return;
      loser.dead = true;

      this.foodManager.spawnWormLoot(loser);
      this.particles.spawnBurst(loser.x, loser.y, loser.skin.colors[0], 24, 210, 6.5);
      this.particles.spawnRing(loser.x, loser.y, loser.skin.glow || '#ffffff', 110, 0.55);

      if (this.storage.data.settings.vibrationEnabled && navigator.vibrate) {
        try { navigator.vibrate(loser.isPlayer ? [80, 40, 120] : 35); } catch (e) {}
      }

      if (loser.isPlayer) {
        this.audio.playElimination(true);
        this.camera.shake(16, 0.45);
        const killerName = winner ? winner.name : 'Arena Boundary';
        this.finishMatch(reason === 'boundary' ? 'Hit Arena Boundary' : `Defeated by ${killerName}`, false);
        return;
      }

      // Check if Boss Worm was defeated!
      if (loser.isBoss) {
        this.storage.data.stats.bossesDefeated = (this.storage.data.stats.bossesDefeated || 0) + 1;
        this.player.score += 3500;
        this.matchCoinsEarned += 150;
        this.particles.spawnFloatingText(loser.x, loser.y, '🐉 BOSS DEFEATED! +3500', '#fde047', 24, 2.0);
        this.finishMatch('Titan Leviathan Boss Defeated!', true);
        return;
      }

      const distToPlayer = Math.hypot(loser.x - this.player.x, loser.y - this.player.y);
      if (winner && winner.isPlayer) {
        this.player.kills += 1;
        const mult = this.player.powerups.multiplier > 0 ? 2 : 1;
        const koBonus = Math.round((150 + loser.length * 2.5) * mult);
        this.player.score += koBonus;
        this.matchCoinsEarned += 12;
        this.audio.playElimination(false);
        this.camera.shake(8, 0.25);

        if (this.player.specialFx === 'fx_prismatic_ring') {
          this.particles.spawnRing(loser.x, loser.y, '#00f2fe', 145, 0.65);
        }

        this.particles.spawnFloatingText(
          loser.x,
          loser.y,
          `💥 KO ${loser.name}! +${koBonus}`,
          '#fde047',
          20,
          1.35
        );

        this.storage.data.stats.wormsDefeated += 1;
        this.storage.updateMissionProgress('defeat', 1, false);
        this.storage.updateMissionProgress('score', koBonus, false);
      } else if (distToPlayer < 750) {
        this.audio.playElimination(false);
        if (winner) {
          winner.kills += 1;
          winner.score += Math.round(100 + loser.length * 1.5);
        }
      }
    }

    finishMatch(reasonText = 'Match Complete', timeCompleted = false) {
      this.state = 'gameover';
      this.audio.setPaused(false);
      this.playerController.resetInputs();

      const finalScore = Math.floor(this.player.score);
      const maxLen = Math.floor(this.player.length);
      const survivalSecs = Math.floor(this.matchTime);

      const st = this.storage.data.stats;
      st.totalScore += finalScore;
      st.highestSingleScore = Math.max(st.highestSingleScore || 0, finalScore);
      st.maxLength = Math.max(st.maxLength || 24, maxLen);
      st.totalPlayTime += survivalSecs;

      const prevBest = this.storage.data.bestScores[this.mode] || 0;
      const isNewRecord = finalScore > prevBest && finalScore > 0;
      if (isNewRecord) {
        this.storage.data.bestScores[this.mode] = finalScore;
      }

      const isVictory = this.currentRank === 1 || isNewRecord || timeCompleted;
      if (isVictory) {
        st.wins = (st.wins || 0) + 1;
        if (this.mode === 'tournament') {
          st.tournamentsWon = (st.tournamentsWon || 0) + 1;
        }
      }
      this.audio.setTrack(isVictory ? 'victory' : 'gameover', true);

      if (isVictory && this.player) {
        for (let b = 0; b < 4; b++) {
          this.particles.spawnBurst(
            this.player.x + (Math.random() - 0.5) * 160,
            this.player.y + (Math.random() - 0.5) * 120,
            ['#fde047', '#34d399', '#38bdf8', '#f43f5e'][b % 4],
            22,
            220,
            6
          );
        }
      }

      this.storage.updateMissionProgress('survive', survivalSecs, false);
      this.storage.updateMissionProgress('length', maxLen, true);

      const baseCoins = Math.floor(finalScore / 45) + this.player.kills * 12 + this.matchCoinsEarned + (isVictory ? 50 : 0);
      const totalCoinsAdded = this.storage.addCoins(Math.max(10, baseCoins));
      const xpEarned = Math.floor(finalScore / 12) + survivalSecs * 2 + this.player.kills * 45;
      const xpResult = this.storage.addXp(xpEarned);
      const newAchievements = this.storage.checkAchievements();

      this.storage.recordMatchHistory({
        mode: GAME_MODES[this.mode].name,
        arena: (ARENA_MAPS[this.arenaId] || ARENA_MAPS.classic).name,
        score: finalScore,
        length: maxLen,
        rank: this.currentRank,
        kills: this.player.kills,
        victory: isVictory
      });

      if (this.onGameOver) {
        this.onGameOver({
          reason: reasonText,
          isVictory,
          modeName: GAME_MODES[this.mode].name,
          score: finalScore,
          bestScore: this.storage.data.bestScores[this.mode],
          isNewRecord,
          maxLength: maxLen,
          survivalTime: survivalSecs,
          rank: this.currentRank,
          totalWorms: this.totalWorms,
          kills: this.player.kills,
          coinsEarned: totalCoinsAdded,
          xpEarned,
          leveledUp: xpResult.leveledUp,
          newLevel: xpResult.level,
          newAchievements
        });
      }
    }

    updateLeaderboard() {
      const list = [];
      let redTotal = 0;
      let emeraldTotal = 0;

      if (this.player && !this.player.dead) {
        list.push(this.player);
        if (this.player.team === 'emerald') emeraldTotal += Math.floor(this.player.length);
      }
      for (const rw of this.remoteWorms.values()) {
        if (!rw.dead) {
          list.push(rw);
        }
      }
      for (let i = 0; i < this.aiManager.bots.length; i++) {
        const b = this.aiManager.bots[i];
        if (!b.dead) {
          list.push(b);
          if (b.team === 'red') redTotal += Math.floor(b.length);
          if (b.team === 'emerald') emeraldTotal += Math.floor(b.length);
        }
      }
      list.sort((a, b) => b.length - a.length);
      this.leaderboard = list;
      this.totalWorms = list.length;
      this.teamScores = { red: redTotal, emerald: emeraldTotal };
      const pIdx = list.findIndex(w => w.isPlayer);
      this.currentRank = pIdx >= 0 ? pIdx + 1 : list.length + 1;
    }

    getHudState() {
      const activePowerups = [];
      if (this.player) {
        for (const cfg of ns.POWERUP_TYPES) {
          const rem = this.player.powerups[cfg.id] || 0;
          if (rem > 0) {
            const maxD = this.player.powerupMaxDurations[cfg.id] || cfg.duration;
            activePowerups.push({
              ...cfg,
              remaining: rem,
              pct: Math.max(0, Math.min(100, (rem / maxD) * 100))
            });
          }
        }
      }

      let badgeText = GAME_MODES[this.mode].badge;
      if (this.mode === 'endless') badgeText = `WAVE ${this.waveLevel}`;
      else if (this.mode === 'tournament') badgeText = `ROUND ${this.tournamentRound}/3`;
      else if (this.mode === 'team') badgeText = `🟢${this.teamScores.emerald} : 🔴${this.teamScores.red}`;

      return {
        mode: this.mode,
        modeBadge: badgeText,
        arenaName: (ARENA_MAPS[this.arenaId] || ARENA_MAPS.classic).name,
        score: this.player ? Math.floor(this.player.score) : 0,
        length: this.player ? Math.floor(this.player.length) : 0,
        kills: this.player ? this.player.kills : 0,
        combo: this.comboCount,
        rank: this.currentRank,
        totalWorms: this.totalWorms,
        matchTime: this.matchTime,
        remainingTime: this.remainingTime,
        waveLevel: this.waveLevel,
        fps: this.fps,
        musicTrack: this.audio.currentTrack,
        musicTrackName: this.audio.getCurrentTrackLabel(),
        activePowerups,
        topWorms: this.leaderboard.slice(0, 5).map((w, idx) => ({
          rank: idx + 1,
          name: w.name,
          length: Math.floor(w.length),
          isPlayer: w.isPlayer,
          color: w.skin.colors[0]
        }))
      };
    }

    render() {
      if (this.renderer3d) {
        this.renderer3d.updateAdaptivePerformance(this.lastDt || 0.016, this.fps);
        this.renderer3d.renderScene(this);
      }

      if (this.state === 'playing') {
        this.playerController.renderJoystick(this.ctx);
        this.renderMinimap();
      }
    }

    renderMinimap() {
      if (!this.minimapCtx || !this.storage.data.settings.showMinimap) return;
      const mctx = this.minimapCtx;
      const mw = this.minimapCanvas.width;
      const mh = this.minimapCanvas.height;

      mctx.clearRect(0, 0, mw, mh);

      mctx.fillStyle = 'rgba(9, 13, 22, 0.85)';
      mctx.fillRect(0, 0, mw, mh);

      mctx.strokeStyle = 'rgba(148, 163, 184, 0.15)';
      mctx.lineWidth = 1;
      mctx.beginPath();
      mctx.moveTo(mw * 0.5, 0);
      mctx.lineTo(mw * 0.5, mh);
      mctx.moveTo(0, mh * 0.5);
      mctx.lineTo(mw, mh * 0.5);
      mctx.stroke();

      const scaleX = mw / this.worldWidth;
      const scaleY = mh / this.worldHeight;

      for (let i = 0; i < this.portals.length; i++) {
        const pt = this.portals[i];
        mctx.strokeStyle = pt.color;
        mctx.lineWidth = 1.5;
        mctx.beginPath();
        mctx.arc(pt.x * scaleX, pt.y * scaleY, 3.2, 0, Math.PI * 2);
        mctx.stroke();
      }

      for (let i = 0; i < this.powerupManager.spawns.length; i++) {
        const pu = this.powerupManager.spawns[i];
        mctx.fillStyle = pu.color;
        mctx.fillRect(pu.x * scaleX - 1.5, pu.y * scaleY - 1.5, 3, 3);
      }

      // Remote human multiplayer worms on minimap
      for (const rw of this.remoteWorms.values()) {
        if (rw.dead) continue;
        mctx.fillStyle = '#38bdf8';
        mctx.beginPath();
        mctx.arc(rw.x * scaleX, rw.y * scaleY, 3.4, 0, Math.PI * 2);
        mctx.fill();
      }

      for (let i = 0; i < this.aiManager.bots.length; i++) {
        const b = this.aiManager.bots[i];
        if (b.dead || b.powerups.invisibility > 0) continue;
        const bx = b.x * scaleX;
        const by = b.y * scaleY;
        const isLeader = this.leaderboard[0] === b;
        mctx.fillStyle = b.isBoss
          ? '#f43f5e'
          : isLeader
            ? '#fde047'
            : b.team === 'emerald'
              ? '#34d399'
              : 'rgba(248, 113, 113, 0.85)';
        mctx.beginPath();
        mctx.arc(bx, by, b.isBoss ? 5 : isLeader ? 3.5 : 2.3, 0, Math.PI * 2);
        mctx.fill();
      }

      if (this.player && !this.player.dead) {
        const px = this.player.x * scaleX;
        const py = this.player.y * scaleY;

        mctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
        mctx.lineWidth = 1.5;
        mctx.beginPath();
        mctx.arc(px, py, 7, 0, Math.PI * 2);
        mctx.stroke();

        mctx.fillStyle = '#34d399';
        mctx.beginPath();
        mctx.arc(px, py, 3.8, 0, Math.PI * 2);
        mctx.fill();
      }
    }
  }

  ns.ARENA_MAPS = ARENA_MAPS;
  ns.GAME_MODES = GAME_MODES;
  ns.GameEngine = GameEngine;
})(window.WormArena);
