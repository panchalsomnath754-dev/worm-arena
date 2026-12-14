/**
 * WORM ARENA - Complete UI, Cinematic Loading Screen, Auto Screen Fit,
 * 8-Player Multiplayer Lobby, 10-Category Free Shop & Profile/Leaderboard Controller.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const LOADING_MESSAGES = [
    { threshold: 0, text: 'Preparing Worm Arena...' },
    { threshold: 25, text: 'Loading game environment...' },
    { threshold: 50, text: 'Spawning worms...' },
    { threshold: 75, text: 'Preparing arena...' },
    { threshold: 95, text: 'Ready to Play!' }
  ];

  class UIController {
    constructor(game, storage, audio) {
      this.game = game;
      this.storage = storage;
      this.audio = audio;

      this.selectedMode = 'classic';
      this.skinFilter = 'All';
      this.shopCategory = 'skins';
      this.leaderboardTab = 'global';
      this.previewSkinId = this.storage.data.selectedSkin;
      this.previewEyeId = this.storage.data.selectedEyeStyle;
      this.previewFaceId = this.storage.data.selectedFaceStyle || 'happy';
      this.previewAccessoryId = this.storage.data.selectedAccessory || 'none';
      this.previewPatternId = this.storage.data.selectedPattern || 'skin_default';
      this.previewGlowId = this.storage.data.selectedGlowTrail || 'glow_default';
      this.rotateDismissed = false;
      this.resetConfirmPending = false;
      this.previewTime = 0;

      // Cinematic Loader State
      this.loadingProgress = 0;
      this.loadingActive = true;
      this.loadingOrbs = [];
      for (let i = 0; i < 28; i++) {
        this.loadingOrbs.push({
          x: Math.random(),
          y: Math.random(),
          r: 3 + Math.random() * 6,
          spd: 0.04 + Math.random() * 0.08,
          phase: Math.random() * Math.PI * 2,
          color: ['#34d399', '#38bdf8', '#fde047', '#f43f5e', '#a855f7'][i % 5]
        });
      }

      this.cacheElements();
      this.bindEvents();
      this.applyAutoScreenFit();
      this.checkOrientation();
      this.syncMainMenu();
      this.syncSettingsUI();
      this.startCinematicLoader();

      this.game.onHudUpdate = (hudState) => this.updateHud(hudState);
      this.game.onGameOver = (summary) => this.showGameOver(summary);
      this.game.onPauseChanged = (isPaused) => this.togglePauseModal(isPaused);
      this.game.onToast = (msg) => this.showToast(msg);
      this.game.network.onLobbyUpdate = (lobbyState) => this.renderMultiplayerLobby(lobbyState);

      this.animatePreviews = this.animatePreviews.bind(this);
      requestAnimationFrame(this.animatePreviews);
    }

    cacheElements() {
      this.el = {
        // Cinematic Loading Screen
        loadingOverlay: document.getElementById('loading-screen-overlay'),
        loadingSceneCanvas: document.getElementById('loading-scene-canvas'),
        loadingStatusText: document.getElementById('loading-status-text'),
        loadingPercentage: document.getElementById('loading-percentage'),
        loadingProgressFill: document.getElementById('loading-progress-fill'),

        // Rotate Device Overlay
        rotateOverlay: document.getElementById('rotate-device-overlay'),
        btnLockLandscape: document.getElementById('btn-lock-landscape'),
        btnDismissRotate: document.getElementById('btn-dismiss-rotate'),

        // Screens & Modals
        mainMenu: document.getElementById('main-menu-screen'),
        menuFitStage: document.getElementById('menu-fit-stage'),
        hudScreen: document.getElementById('hud-screen'),
        hudBottomRow: document.getElementById('hud-bottom-row'),
        pauseModal: document.getElementById('pause-modal'),
        gameoverModal: document.getElementById('gameover-modal'),
        customizerModal: document.getElementById('customizer-modal'),
        shopModal: document.getElementById('shop-modal'),
        statsModal: document.getElementById('stats-modal'),
        settingsModal: document.getElementById('settings-modal'),
        multiplayerModal: document.getElementById('multiplayer-modal'),
        toastContainer: document.getElementById('toast-container'),

        // Main Menu
        playerNameInput: document.getElementById('player-name-input'),
        arenaMapSelect: document.getElementById('arena-map-select'),
        menuLevelBadge: document.getElementById('menu-level-badge'),
        menuXpText: document.getElementById('menu-xp-text'),
        menuXpBar: document.getElementById('menu-xp-bar'),
        menuCoinsDisplay: document.getElementById('menu-coins-display'),
        menuBestScore: document.getElementById('menu-best-score'),
        menuPreviewCanvas: document.getElementById('menu-preview-canvas'),
        menuSkinName: document.getElementById('menu-skin-name'),
        menuNetStatus: document.getElementById('menu-net-status'),
        selectedModeDesc: document.getElementById('selected-mode-desc'),

        btnPlay: document.getElementById('btn-play'),
        btnOpenMultiplayer: document.getElementById('btn-open-multiplayer'),
        btnOpenCustomizer: document.getElementById('btn-open-customizer'),
        btnOpenShop: document.getElementById('btn-open-shop'),
        btnOpenStats: document.getElementById('btn-open-stats'),
        btnOpenSettings: document.getElementById('btn-open-settings'),
        btnQuickAudio: document.getElementById('btn-quick-audio'),
        btnQuickFullscreen: document.getElementById('btn-quick-fullscreen'),

        // HUD
        hudScore: document.getElementById('hud-score'),
        hudLength: document.getElementById('hud-length'),
        hudRank: document.getElementById('hud-rank'),
        hudKills: document.getElementById('hud-kills'),
        hudModeBadge: document.getElementById('hud-mode-badge'),
        hudTimer: document.getElementById('hud-timer'),
        hudFps: document.getElementById('hud-fps'),
        hudMusicTrack: document.getElementById('hud-music-track'),
        hudLeaderboardList: document.getElementById('hud-leaderboard-list'),
        hudPowerupsList: document.getElementById('hud-powerups-list'),
        minimapContainer: document.getElementById('minimap-container'),
        btnHudPause: document.getElementById('btn-hud-pause'),
        btnHudBoost: document.getElementById('btn-hud-boost'),

        // Pause Modal
        pauseScore: document.getElementById('pause-score'),
        pauseLength: document.getElementById('pause-length'),
        pauseRank: document.getElementById('pause-rank'),
        btnResumeGame: document.getElementById('btn-resume-game'),
        btnPauseRestart: document.getElementById('btn-pause-restart'),
        btnPauseSettings: document.getElementById('btn-pause-settings'),
        btnPauseMenu: document.getElementById('btn-pause-menu'),

        // Game Over Modal
        goReason: document.getElementById('go-reason'),
        goModeName: document.getElementById('go-mode-name'),
        goNewRecordBadge: document.getElementById('go-new-record-badge'),
        goFinalScore: document.getElementById('go-final-score'),
        goBestScore: document.getElementById('go-best-score'),
        goMaxLength: document.getElementById('go-max-length'),
        goSurvivalTime: document.getElementById('go-survival-time'),
        goFinalRank: document.getElementById('go-final-rank'),
        goKills: document.getElementById('go-kills'),
        goCoinsEarned: document.getElementById('go-coins-earned'),
        goXpEarned: document.getElementById('go-xp-earned'),
        goAchievementsBox: document.getElementById('go-achievements-box'),
        btnGameoverRestart: document.getElementById('btn-gameover-restart'),
        btnGameoverCustomizer: document.getElementById('btn-gameover-customizer'),
        btnGameoverMenu: document.getElementById('btn-gameover-menu'),

        // Customizer Modal
        customizerCoins: document.getElementById('customizer-coins'),
        customizerPreviewCanvas: document.getElementById('customizer-preview-canvas'),
        customizerSelectedTitle: document.getElementById('customizer-selected-title'),
        customizerSelectedDesc: document.getElementById('customizer-selected-desc'),
        skinFilterTabs: document.getElementById('skin-filter-tabs'),
        skinsGrid: document.getElementById('skins-grid'),
        eyesGrid: document.getElementById('eyes-grid'),
        facesGrid: document.getElementById('faces-grid'),
        accessoriesGrid: document.getElementById('accessories-grid'),
        patternsGrid: document.getElementById('patterns-grid'),
        btnCloseCustomizer: document.getElementById('btn-close-customizer'),

        // Shop Modal (10 Categories + Missions + Log)
        shopCoins: document.getElementById('shop-coins'),
        shopPreviewCanvas: document.getElementById('shop-preview-canvas'),
        shopSelectedTitle: document.getElementById('shop-selected-title'),
        shopSelectedDesc: document.getElementById('shop-selected-desc'),
        shopCategoryTabs: document.getElementById('shop-category-tabs'),
        shopSectionSkins: document.getElementById('shop-section-skins'),
        shopSectionCustom: document.getElementById('shop-section-custom'),
        shopSectionPowerups: document.getElementById('shop-section-powerups'),
        shopSectionSpecials: document.getElementById('shop-section-specials'),
        shopSectionMissions: document.getElementById('shop-section-missions'),
        shopSkinsGrid: document.getElementById('shop-skins-grid'),
        shopCustomGrid: document.getElementById('shop-custom-grid'),
        upgradesGrid: document.getElementById('upgrades-grid'),
        shopSpecialsGrid: document.getElementById('shop-specials-grid'),
        missionsList: document.getElementById('missions-list'),
        shopHistoryList: document.getElementById('shop-history-list'),
        btnRefreshMissions: document.getElementById('btn-refresh-missions'),
        btnCloseShop: document.getElementById('btn-close-shop'),

        // Multiplayer Modal (8-Player Public & Private Rooms)
        mpRoomBadge: document.getElementById('mp-room-badge'),
        mpRoomCodeInput: document.getElementById('mp-room-code-input'),
        mpPlayersList: document.getElementById('mp-players-list'),
        btnMpPublic: document.getElementById('btn-mp-public'),
        btnMpCreatePrivate: document.getElementById('btn-mp-create-private'),
        btnMpJoinPrivate: document.getElementById('btn-mp-join-private'),
        btnMpCopyCode: document.getElementById('btn-mp-copy-code'),
        btnMpStartMatch: document.getElementById('btn-mp-start-match'),
        btnMpLeave: document.getElementById('btn-mp-leave'),
        btnCloseMultiplayer: document.getElementById('btn-close-multiplayer'),

        // Profile, Daily Rewards, Leaderboards & Stats Modal
        profilePlayerId: document.getElementById('profile-player-id'),
        profileTitleBadge: document.getElementById('profile-title-badge'),
        loginStreakText: document.getElementById('login-streak-text'),
        btnClaimDailyLogin: document.getElementById('btn-claim-daily-login'),
        leaderboardTabs: document.getElementById('leaderboard-tabs'),
        leaderboardTableBody: document.getElementById('leaderboard-table-body'),
        statsGrid: document.getElementById('stats-grid'),
        achievementsGrid: document.getElementById('achievements-grid'),
        matchHistoryList: document.getElementById('match-history-list'),
        btnCloseStats: document.getElementById('btn-close-stats'),

        // Settings Modal
        settingGraphics: document.getElementById('setting-graphics'),
        settingCameraTilt: document.getElementById('setting-camera-tilt'),
        settingShadowQuality: document.getElementById('setting-shadow-quality'),
        settingTextureQuality: document.getElementById('setting-texture-quality'),
        settingEffectsQuality: document.getElementById('setting-effects-quality'),
        settingResolutionScale: document.getElementById('setting-resolution-scale'),
        settingParticleDensity: document.getElementById('setting-particle-density'),
        settingAntialiasToggle: document.getElementById('setting-antialias-toggle'),
        settingAutoQualityToggle: document.getElementById('setting-auto-quality-toggle'),
        settingAiDifficulty: document.getElementById('setting-ai-difficulty'),
        settingSoundToggle: document.getElementById('setting-sound-toggle'),
        settingSoundVolume: document.getElementById('setting-sound-volume'),
        settingMusicToggle: document.getElementById('setting-music-toggle'),
        settingMusicVolume: document.getElementById('setting-music-volume'),
        settingMusicTrackPreview: document.getElementById('setting-music-track-preview'),
        settingVibrationToggle: document.getElementById('setting-vibration-toggle'),
        settingControlLayout: document.getElementById('setting-control-layout'),
        settingLanguage: document.getElementById('setting-language'),
        settingSensitivity: document.getElementById('setting-sensitivity'),
        settingSensitivityVal: document.getElementById('setting-sensitivity-val'),
        settingPracticeSpeed: document.getElementById('setting-practice-speed'),
        settingPracticeSpeedVal: document.getElementById('setting-practice-speed-val'),
        settingPracticeAi: document.getElementById('setting-practice-ai'),
        settingPracticeAiVal: document.getElementById('setting-practice-ai-val'),
        settingMinimapToggle: document.getElementById('setting-minimap-toggle'),
        settingFpsToggle: document.getElementById('setting-fps-toggle'),
        btnToggleFullscreen: document.getElementById('btn-toggle-fullscreen'),
        btnResetProgress: document.getElementById('btn-reset-progress'),
        btnCloseSettings: document.getElementById('btn-close-settings')
      };
    }

    /**
     * Cinematic Loading Screen: Animates progress 0% -> 100%, updates stage status messages,
     * pre-initializes arena pools, and fades out smoothly into the Main Menu.
     */
    startCinematicLoader() {
      if (!this.el.loadingOverlay) return;
      this.loadingProgress = 0;
      this.loadingActive = true;
      this.el.loadingOverlay.classList.remove('fade-out', 'hidden');

      const updateLoaderUI = (pct) => {
        const clamped = Math.min(100, Math.max(0, Math.round(pct)));
        if (this.el.loadingPercentage) {
          this.el.loadingPercentage.textContent = `${clamped}%`;
        }
        if (this.el.loadingProgressFill) {
          this.el.loadingProgressFill.style.width = `${clamped}%`;
        }
        let msg = LOADING_MESSAGES[0].text;
        for (const m of LOADING_MESSAGES) {
          if (clamped >= m.threshold) msg = m.text;
        }
        if (this.el.loadingStatusText) {
          this.el.loadingStatusText.innerHTML = `<span class="loading-pulse-dot"></span><span>${msg}</span>`;
        }
      };

      updateLoaderUI(0);

      const finishLoader = () => {
        if (!this.loadingActive) return;
        this.loadingActive = false;
        updateLoaderUI(100);
        setTimeout(() => {
          if (this.el.loadingOverlay) {
            this.el.loadingOverlay.classList.add('fade-out');
          }
          this.applyAutoScreenFit();
        }, 180);
      };

      // Allow instant finish if user clicks/taps on loading overlay
      this.el.loadingOverlay.addEventListener('click', finishLoader, { once: true });

      if (this.game && this.game.assetLoader) {
        this.game.assetLoader.preloadAll((prog) => {
          if (!this.loadingActive) return;
          this.loadingProgress = prog.pct;
          updateLoaderUI(prog.pct);
        }).then(() => {
          if (this.game.renderer3d) {
            this.game.renderer3d.rebuildThreeEnvironmentMeshes();
          }
          finishLoader();
        }).catch(() => {
          finishLoader();
        });
      } else {
        const stepInterval = setInterval(() => {
          if (!this.loadingActive) {
            clearInterval(stepInterval);
            return;
          }
          this.loadingProgress += 9 + Math.random() * 7;
          if (this.loadingProgress >= 100) {
            this.loadingProgress = 100;
            clearInterval(stepInterval);
            finishLoader();
          } else {
            updateLoaderUI(this.loadingProgress);
          }
        }, 65);
      }
    }

    renderLoadingCanvas(timeSec) {
      const canvas = this.el.loadingSceneCanvas;
      if (!canvas || !this.loadingActive) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, w, h);

      // Subtle cyber-grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.06)';
      ctx.lineWidth = 1;
      const grid = 80;
      const offset = (timeSec * 28) % grid;
      ctx.beginPath();
      for (let x = -offset; x < w; x += grid) {
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
      }
      for (let y = -offset; y < h; y += grid) {
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
      }
      ctx.stroke();

      // Floating glowing food orbs
      for (let i = 0; i < this.loadingOrbs.length; i++) {
        const orb = this.loadingOrbs[i];
        const ox = ((orb.x + timeSec * orb.spd) % 1) * w;
        const oy = orb.y * h + Math.sin(timeSec * 2.5 + orb.phase) * 18;
        const pulse = 1 + Math.sin(timeSec * 4 + orb.phase) * 0.2;

        ctx.save();
        ctx.fillStyle = orb.color;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        ctx.arc(ox, oy, orb.r * pulse, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Animated hero worm slithering across the bottom/foreground of the loading screen
      const skin = this.storage.getSkinById(this.storage.data.selectedSkin);
      const wormY = h * 0.82;
      const headX = w * 0.58 + Math.cos(timeSec * 1.4) * (w * 0.16);
      const segs = 26;
      for (let i = segs - 1; i >= 0; i--) {
        const sx = headX - i * 11;
        const sy = wormY + Math.sin(timeSec * 4.8 - i * 0.35) * 18;
        const r = Math.max(6, 17 * (1 - (i / segs) * 0.45));
        ctx.fillStyle = skin.colors[i % skin.colors.length];
        ctx.beginPath();
        ctx.arc(sx, sy, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    /**
     * Automatic Screen Fit Engine:
     * Dynamically calculates `--ui-scale` and `--hud-scale` so Main Menu, Loading Screen,
     * and Gameplay HUD fit 100% inside any mobile, tablet, or desktop viewport without clipping.
     */
    applyAutoScreenFit() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;

      const stageW = (this.el && this.el.menuFitStage && this.el.menuFitStage.offsetWidth) || 980;
      const stageH = (this.el && this.el.menuFitStage && this.el.menuFitStage.offsetHeight) || 560;
      const scaleX = (vw - 24) / Math.max(300, stageW);
      const scaleY = (vh - 16) / Math.max(240, stageH);
      const uiScale = Math.max(0.05, Math.min(1.05, Math.min(scaleX, scaleY)));

      const hudScale = Math.max(0.05, Math.min(1.0, Math.min((vw - 28) / 920, (vh - 16) / 380)));

      document.documentElement.style.setProperty('--ui-scale', uiScale.toFixed(3));
      document.documentElement.style.setProperty('--hud-scale', hudScale.toFixed(3));
    }

    bindEvents() {
      window.addEventListener('resize', () => {
        this.applyAutoScreenFit();
        this.checkOrientation();
      });
      window.addEventListener('orientationchange', () => {
        setTimeout(() => {
          this.applyAutoScreenFit();
          this.checkOrientation();
        }, 100);
      });
      if (window.visualViewport) {
        window.visualViewport.addEventListener('resize', () => this.applyAutoScreenFit());
      }

      if (this.el.btnLockLandscape) {
        this.el.btnLockLandscape.addEventListener('click', () => {
          this.audio.playButton();
          this.requestLandscapeLock();
          this.rotateDismissed = true;
          this.el.rotateOverlay.classList.add('hidden');
        });
      }
      if (this.el.btnDismissRotate) {
        this.el.btnDismissRotate.addEventListener('click', () => {
          this.audio.playButton();
          this.rotateDismissed = true;
          this.el.rotateOverlay.classList.add('hidden');
        });
      }

      this.el.playerNameInput.addEventListener('input', (e) => {
        const val = e.target.value.trim().slice(0, 16);
        this.storage.data.playerName = val || 'NovaWorm';
        this.storage.save();
      });

      if (this.el.arenaMapSelect) {
        this.el.arenaMapSelect.addEventListener('change', (e) => {
          this.audio.playButton();
          this.game.setArenaMap(e.target.value);
          const mapCfg = ns.ARENA_MAPS[e.target.value];
          if (mapCfg) {
            this.showToast(`${mapCfg.icon} Selected ${mapCfg.name}`);
          }
        });
      }

      const modeBtns = document.querySelectorAll('.mode-select-btn');
      modeBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          this.audio.playButton();
          modeBtns.forEach(b => b.classList.remove('active'));
          btn.classList.add('active');
          this.selectedMode = btn.getAttribute('data-mode') || 'classic';
          const cfg = ns.GAME_MODES[this.selectedMode];
          if (cfg) {
            this.el.selectedModeDesc.textContent = cfg.desc;
          }
          this.syncMainMenu();
        });
      });

      this.el.btnPlay.addEventListener('click', () => {
        this.audio.playButton();
        this.startNewGame();
      });

      if (this.el.btnOpenMultiplayer) {
        this.el.btnOpenMultiplayer.addEventListener('click', () => {
          this.audio.playButton();
          this.openMultiplayerModal();
        });
      }
      if (this.el.btnCloseMultiplayer) {
        this.el.btnCloseMultiplayer.addEventListener('click', () => {
          this.audio.playButton();
          this.el.multiplayerModal.classList.add('hidden');
          this.syncMainMenu();
        });
      }
      if (this.el.btnMpPublic) {
        this.el.btnMpPublic.addEventListener('click', () => {
          this.audio.playButton();
          const code = this.game.network.joinPublicMatchmaking();
          this.selectedMode = 'public_mp';
          this.showToast(`🌐 Joined 8-Player Public Room [${code}]`);
        });
      }
      if (this.el.btnMpCreatePrivate) {
        this.el.btnMpCreatePrivate.addEventListener('click', () => {
          this.audio.playButton();
          const code = this.game.network.createPrivateRoom();
          this.selectedMode = 'private_mp';
          if (this.el.mpRoomCodeInput) this.el.mpRoomCodeInput.value = code;
          this.showToast(`🔒 Created Private Room [${code}]`);
        });
      }
      if (this.el.btnMpJoinPrivate) {
        this.el.btnMpJoinPrivate.addEventListener('click', () => {
          this.audio.playButton();
          const code = this.el.mpRoomCodeInput ? this.el.mpRoomCodeInput.value : '';
          const res = this.game.network.joinPrivateRoom(code);
          if (!res.ok) {
            this.showToast(`⚠️ ${res.reason}`);
            return;
          }
          this.selectedMode = 'private_mp';
          this.showToast(`✅ Joined Private Room [${res.roomCode}]`);
        });
      }
      if (this.el.btnMpCopyCode) {
        this.el.btnMpCopyCode.addEventListener('click', () => {
          const code = this.game.network.roomCode || (this.el.mpRoomCodeInput && this.el.mpRoomCodeInput.value) || 'ARENA8';
          if (this.el.mpRoomCodeInput) {
            this.el.mpRoomCodeInput.value = code;
            this.el.mpRoomCodeInput.select();
            try { document.execCommand('copy'); } catch (e) {}
          }
          this.showToast(`📋 Room Code [${code}] copied!`);
        });
      }
      if (this.el.btnMpStartMatch) {
        this.el.btnMpStartMatch.addEventListener('click', () => {
          this.audio.playButton();
          this.el.multiplayerModal.classList.add('hidden');
          this.selectedMode = this.game.network.roomType === 'private' ? 'private_mp' : 'public_mp';
          this.startNewGame();
        });
      }
      if (this.el.btnMpLeave) {
        this.el.btnMpLeave.addEventListener('click', () => {
          this.audio.playButton();
          this.game.network.leaveRoom();
          this.showToast('Left multiplayer room.');
        });
      }

      this.el.btnQuickAudio.addEventListener('click', () => {
        const s = this.storage.data.settings;
        const nextState = !(s.soundEnabled || s.musicEnabled);
        s.soundEnabled = nextState;
        s.musicEnabled = nextState;
        this.storage.save();
        this.audio.syncSettings();
        this.syncSettingsUI();
        this.syncMainMenu();
      });

      this.el.btnQuickFullscreen.addEventListener('click', () => {
        this.requestLandscapeLock();
      });

      this.el.btnOpenCustomizer.addEventListener('click', () => {
        this.audio.playButton();
        this.openCustomizer();
      });
      this.el.btnCloseCustomizer.addEventListener('click', () => {
        this.audio.playButton();
        this.el.customizerModal.classList.add('hidden');
        this.syncMainMenu();
      });

      this.el.btnOpenShop.addEventListener('click', () => {
        this.audio.playButton();
        this.openShop();
      });
      this.el.btnCloseShop.addEventListener('click', () => {
        this.audio.playButton();
        this.el.shopModal.classList.add('hidden');
        this.syncMainMenu();
      });

      if (this.el.shopCategoryTabs) {
        const catBtns = this.el.shopCategoryTabs.querySelectorAll('.shop-cat-btn');
        catBtns.forEach(btn => {
          btn.addEventListener('click', () => {
            this.audio.playButton();
            this.shopCategory = btn.getAttribute('data-cat') || 'skins';
            this.renderShop();
          });
        });
      }

      this.el.btnRefreshMissions.addEventListener('click', () => {
        this.audio.playButton();
        this.storage.ensureDailyMissions(true);
        this.renderShop();
        this.showToast('🔄 Fresh Daily & Weekly Missions Generated!');
      });

      this.el.btnOpenStats.addEventListener('click', () => {
        this.audio.playButton();
        this.openStats();
      });
      this.el.btnCloseStats.addEventListener('click', () => {
        this.audio.playButton();
        this.el.statsModal.classList.add('hidden');
      });

      if (this.el.btnClaimDailyLogin) {
        this.el.btnClaimDailyLogin.addEventListener('click', () => {
          const res = this.storage.claimDailyLoginReward();
          if (!res.ok) {
            this.showToast(`⏳ ${res.reason}`);
            return;
          }
          this.audio.playUnlock();
          this.showToast(`🎁 Claimed ${res.reward.label}!`);
          this.openStats();
          this.syncMainMenu();
        });
      }

      if (this.el.leaderboardTabs) {
        const lbBtns = this.el.leaderboardTabs.querySelectorAll('.lb-tab-btn');
        lbBtns.forEach(btn => {
          btn.addEventListener('click', () => {
            this.audio.playButton();
            this.leaderboardTab = btn.getAttribute('data-lb') || 'global';
            this.openStats();
          });
        });
      }

      this.el.btnOpenSettings.addEventListener('click', () => {
        this.audio.playButton();
        this.syncSettingsUI();
        this.el.settingsModal.classList.remove('hidden');
      });
      this.el.btnCloseSettings.addEventListener('click', () => {
        this.audio.playButton();
        this.el.settingsModal.classList.add('hidden');
      });

      this.el.btnHudPause.addEventListener('click', () => {
        this.audio.playButton();
        this.game.togglePause();
      });

      const startBoost = (e) => {
        e.preventDefault();
        this.el.btnHudBoost.classList.add('boosting');
        this.game.playerController.setTouchBoost(true);
      };
      const endBoost = (e) => {
        e.preventDefault();
        this.el.btnHudBoost.classList.remove('boosting');
        this.game.playerController.setTouchBoost(false);
      };
      this.el.btnHudBoost.addEventListener('mousedown', startBoost);
      this.el.btnHudBoost.addEventListener('mouseup', endBoost);
      this.el.btnHudBoost.addEventListener('mouseleave', endBoost);
      this.el.btnHudBoost.addEventListener('touchstart', startBoost, { passive: false });
      this.el.btnHudBoost.addEventListener('touchend', endBoost, { passive: false });

      this.el.btnResumeGame.addEventListener('click', () => {
        this.audio.playButton();
        this.game.togglePause();
      });
      this.el.btnPauseRestart.addEventListener('click', () => {
        this.audio.playButton();
        this.el.pauseModal.classList.add('hidden');
        this.startNewGame();
      });
      this.el.btnPauseSettings.addEventListener('click', () => {
        this.audio.playButton();
        this.syncSettingsUI();
        this.el.settingsModal.classList.remove('hidden');
      });
      this.el.btnPauseMenu.addEventListener('click', () => {
        this.audio.playButton();
        this.el.pauseModal.classList.add('hidden');
        this.returnToMainMenu();
      });

      this.el.btnGameoverRestart.addEventListener('click', () => {
        this.audio.playButton();
        this.el.gameoverModal.classList.add('hidden');
        this.startNewGame();
      });
      this.el.btnGameoverCustomizer.addEventListener('click', () => {
        this.audio.playButton();
        this.el.gameoverModal.classList.add('hidden');
        this.returnToMainMenu();
        this.openCustomizer();
      });
      this.el.btnGameoverMenu.addEventListener('click', () => {
        this.audio.playButton();
        this.el.gameoverModal.classList.add('hidden');
        this.returnToMainMenu();
      });

      // Settings Controls
      this.el.settingGraphics.addEventListener('change', (e) => {
        const val = e.target.value;
        const st = this.storage.data.settings;
        st.graphicsQuality = val;
        if (val === 'ultra') {
          st.shadowQuality = 'ultra';
          st.textureQuality = 'ultra';
          st.effectsQuality = 'ultra';
          st.particleDensity = 'ultra';
          st.resolutionScale = 1.25;
          st.antialias = true;
        } else if (val === 'high') {
          st.shadowQuality = 'high';
          st.textureQuality = 'high';
          st.effectsQuality = 'high';
          st.particleDensity = 'high';
          st.resolutionScale = 1.0;
          st.antialias = true;
        } else if (val === 'medium') {
          st.shadowQuality = 'medium';
          st.textureQuality = 'medium';
          st.effectsQuality = 'medium';
          st.particleDensity = 'medium';
          st.resolutionScale = 1.0;
          st.antialias = true;
        } else {
          st.shadowQuality = 'off';
          st.textureQuality = 'low';
          st.effectsQuality = 'low';
          st.particleDensity = 'low';
          st.resolutionScale = 0.75;
          st.antialias = false;
        }
        this.storage.save();
        this.syncSettingsUI();
        this.game.handleResize();
      });
      if (this.el.settingCameraTilt) {
        this.el.settingCameraTilt.addEventListener('change', (e) => {
          this.storage.data.settings.cameraTilt = e.target.value;
          this.storage.save();
        });
      }
      if (this.el.settingShadowQuality) {
        this.el.settingShadowQuality.addEventListener('change', (e) => {
          this.storage.data.settings.shadowQuality = e.target.value;
          this.storage.save();
        });
      }
      if (this.el.settingTextureQuality) {
        this.el.settingTextureQuality.addEventListener('change', (e) => {
          this.storage.data.settings.textureQuality = e.target.value;
          this.storage.save();
        });
      }
      if (this.el.settingEffectsQuality) {
        this.el.settingEffectsQuality.addEventListener('change', (e) => {
          this.storage.data.settings.effectsQuality = e.target.value;
          this.storage.save();
        });
      }
      if (this.el.settingResolutionScale) {
        this.el.settingResolutionScale.addEventListener('change', (e) => {
          this.storage.data.settings.resolutionScale = Number(e.target.value);
          this.storage.save();
          this.game.handleResize();
        });
      }
      if (this.el.settingParticleDensity) {
        this.el.settingParticleDensity.addEventListener('change', (e) => {
          this.storage.data.settings.particleDensity = e.target.value;
          this.storage.save();
        });
      }
      if (this.el.settingAntialiasToggle) {
        this.el.settingAntialiasToggle.addEventListener('change', (e) => {
          this.storage.data.settings.antialias = e.target.checked;
          this.storage.save();
        });
      }
      if (this.el.settingAutoQualityToggle) {
        this.el.settingAutoQualityToggle.addEventListener('change', (e) => {
          this.storage.data.settings.autoQuality = e.target.checked;
          this.storage.save();
        });
      }
      if (this.el.settingAiDifficulty) {
        this.el.settingAiDifficulty.addEventListener('change', (e) => {
          this.storage.data.settings.aiDifficulty = e.target.value;
          this.storage.save();
        });
      }
      this.el.settingSoundToggle.addEventListener('change', (e) => {
        this.storage.data.settings.soundEnabled = e.target.checked;
        this.storage.save();
        this.audio.syncSettings();
        this.syncMainMenu();
      });
      this.el.settingSoundVolume.addEventListener('input', (e) => {
        this.storage.data.settings.soundVolume = Number(e.target.value);
        this.storage.save();
        this.audio.syncSettings();
      });
      this.el.settingMusicToggle.addEventListener('change', (e) => {
        this.storage.data.settings.musicEnabled = e.target.checked;
        this.storage.save();
        this.audio.syncSettings();
        this.syncMainMenu();
      });
      this.el.settingMusicVolume.addEventListener('input', (e) => {
        this.storage.data.settings.musicVolume = Number(e.target.value);
        this.storage.save();
        this.audio.syncSettings();
      });
      if (this.el.settingMusicTrackPreview) {
        this.el.settingMusicTrackPreview.addEventListener('change', (e) => {
          this.audio.init();
          this.audio.setTrack(e.target.value, true);
          this.showToast(`🎵 Playing ${this.audio.getCurrentTrackLabel()}`);
        });
      }
      if (this.el.settingVibrationToggle) {
        this.el.settingVibrationToggle.addEventListener('change', (e) => {
          this.storage.data.settings.vibrationEnabled = e.target.checked;
          this.storage.save();
        });
      }
      if (this.el.settingControlLayout) {
        this.el.settingControlLayout.addEventListener('change', (e) => {
          this.storage.data.settings.controlLayout = e.target.value;
          this.storage.save();
          if (this.el.hudBottomRow) {
            this.el.hudBottomRow.classList.toggle('layout-left-boost', e.target.value === 'left_boost');
          }
        });
      }
      if (this.el.settingLanguage) {
        this.el.settingLanguage.addEventListener('change', (e) => {
          this.storage.data.settings.language = e.target.value;
          this.storage.save();
          this.showToast(`🌐 Language preference saved (${e.target.value.toUpperCase()})`);
        });
      }
      this.el.settingSensitivity.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        this.storage.data.settings.sensitivity = val;
        this.el.settingSensitivityVal.textContent = val.toFixed(1) + 'x';
        this.storage.save();
      });
      this.el.settingPracticeSpeed.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        this.storage.data.settings.practiceSpeed = val;
        this.el.settingPracticeSpeedVal.textContent = Math.round(val * 100) + '%';
        this.storage.save();
      });
      this.el.settingPracticeAi.addEventListener('input', (e) => {
        const val = Number(e.target.value);
        this.storage.data.settings.practiceAiCount = val;
        this.el.settingPracticeAiVal.textContent = String(val);
        this.storage.save();
      });
      this.el.settingMinimapToggle.addEventListener('change', (e) => {
        this.storage.data.settings.showMinimap = e.target.checked;
        this.storage.save();
        this.el.minimapContainer.classList.toggle('hidden', !e.target.checked);
      });
      this.el.settingFpsToggle.addEventListener('change', (e) => {
        this.storage.data.settings.showFps = e.target.checked;
        this.storage.save();
        this.el.hudFps.classList.toggle('hidden', !e.target.checked);
      });
      this.el.btnToggleFullscreen.addEventListener('click', () => {
        this.requestLandscapeLock();
      });

      this.el.btnResetProgress.addEventListener('click', () => {
        if (!this.resetConfirmPending) {
          this.resetConfirmPending = true;
          this.el.btnResetProgress.textContent = '⚠️ Click Again to Confirm Reset';
          setTimeout(() => {
            this.resetConfirmPending = false;
            if (this.el.btnResetProgress) {
              this.el.btnResetProgress.textContent = 'Reset All Saved Progress';
            }
          }, 3500);
          return;
        }
        this.resetConfirmPending = false;
        this.el.btnResetProgress.textContent = 'Reset All Saved Progress';
        this.storage.resetAll();
        this.audio.syncSettings();
        this.syncSettingsUI();
        this.syncMainMenu();
        this.showToast('Saved progress has been reset to defaults.');
      });
    }

    checkOrientation() {
      if (!this.el.rotateOverlay) return;
      const isPortrait = window.innerHeight > window.innerWidth * 1.08 && window.innerWidth < 760;
      if (isPortrait && !this.rotateDismissed) {
        this.el.rotateOverlay.classList.remove('hidden');
      } else {
        this.el.rotateOverlay.classList.add('hidden');
      }
    }

    requestLandscapeLock() {
      try {
        if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
          document.documentElement.requestFullscreen().then(() => {
            if (screen.orientation && screen.orientation.lock) {
              screen.orientation.lock('landscape').catch(() => {});
            }
          }).catch(() => {});
        } else if (document.fullscreenElement && document.exitFullscreen) {
          document.exitFullscreen().catch(() => {});
        }
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } catch (e) {}
    }

    showToast(text) {
      const item = document.createElement('div');
      item.className = 'toast-item';
      item.textContent = text;
      this.el.toastContainer.appendChild(item);
      setTimeout(() => {
        item.remove();
      }, 3000);
    }

    startNewGame() {
      if (this.loadingActive && this.el.loadingOverlay) {
        this.loadingActive = false;
        this.el.loadingOverlay.classList.add('fade-out');
      }
      this.el.mainMenu.classList.add('hidden');
      this.el.pauseModal.classList.add('hidden');
      this.el.gameoverModal.classList.add('hidden');
      this.el.hudScreen.classList.remove('hidden');

      const s = this.storage.data.settings;
      this.el.minimapContainer.classList.toggle('hidden', !s.showMinimap);
      this.el.hudFps.classList.toggle('hidden', !s.showFps);
      if (this.el.hudBottomRow) {
        this.el.hudBottomRow.classList.toggle('layout-left-boost', s.controlLayout === 'left_boost');
      }

      this.applyAutoScreenFit();
      this.game.startMatch(this.selectedMode);
    }

    returnToMainMenu() {
      this.game.quitToMenu();
      this.el.hudScreen.classList.add('hidden');
      this.el.pauseModal.classList.add('hidden');
      this.el.gameoverModal.classList.add('hidden');
      this.el.mainMenu.classList.remove('hidden');
      this.applyAutoScreenFit();
      this.syncMainMenu();
    }

    syncMainMenu() {
      const d = this.storage.data;
      this.el.playerNameInput.value = d.playerName || 'NovaWorm';
      if (this.el.arenaMapSelect) {
        this.el.arenaMapSelect.value = d.selectedArena || 'classic';
      }
      this.el.menuLevelBadge.textContent = `LVL ${d.level}`;
      const nextXp = this.storage.getXpForNextLevel(d.level);
      this.el.menuXpText.textContent = `${d.xp} / ${nextXp} XP`;
      this.el.menuXpBar.style.width = `${Math.min(100, Math.round((d.xp / nextXp) * 100))}%`;
      this.el.menuCoinsDisplay.textContent = d.coins.toLocaleString();

      const modeBest = d.bestScores[this.selectedMode] || 0;
      this.el.menuBestScore.textContent = modeBest.toLocaleString();

      const skin = this.storage.getSkinById(d.selectedSkin);
      const eye = this.storage.getEyeById(d.selectedEyeStyle);
      const badge = d.selectedBadge || '🐍';
      this.el.menuSkinName.textContent = `${badge} ${skin.name} • ${eye.name}`;
      this.el.menuNetStatus.textContent = this.game.network.getStatusLabel();

      const audioOn = d.settings.soundEnabled || d.settings.musicEnabled;
      this.el.btnQuickAudio.textContent = audioOn ? '🔊' : '🔇';
    }

    syncSettingsUI() {
      const s = this.storage.data.settings;
      this.el.settingGraphics.value = s.graphicsQuality || 'high';
      if (this.el.settingCameraTilt) this.el.settingCameraTilt.value = s.cameraTilt || 'cinematic_55';
      if (this.el.settingShadowQuality) this.el.settingShadowQuality.value = s.shadowQuality || 'high';
      if (this.el.settingTextureQuality) this.el.settingTextureQuality.value = s.textureQuality || 'high';
      if (this.el.settingEffectsQuality) this.el.settingEffectsQuality.value = s.effectsQuality || 'high';
      if (this.el.settingResolutionScale) this.el.settingResolutionScale.value = String(s.resolutionScale ?? 1);
      if (this.el.settingParticleDensity) this.el.settingParticleDensity.value = s.particleDensity || 'high';
      if (this.el.settingAntialiasToggle) this.el.settingAntialiasToggle.checked = s.antialias !== false;
      if (this.el.settingAutoQualityToggle) this.el.settingAutoQualityToggle.checked = s.autoQuality !== false;
      if (this.el.settingAiDifficulty) this.el.settingAiDifficulty.value = s.aiDifficulty || 'normal';
      this.el.settingSoundToggle.checked = Boolean(s.soundEnabled);
      this.el.settingSoundVolume.value = s.soundVolume ?? 0.8;
      this.el.settingMusicToggle.checked = Boolean(s.musicEnabled);
      this.el.settingMusicVolume.value = s.musicVolume ?? 0.45;
      if (this.el.settingMusicTrackPreview) {
        this.el.settingMusicTrackPreview.value = this.audio.currentTrack || 'menu';
      }
      if (this.el.settingVibrationToggle) {
        this.el.settingVibrationToggle.checked = s.vibrationEnabled !== false;
      }
      if (this.el.settingControlLayout) {
        this.el.settingControlLayout.value = s.controlLayout || 'right_boost';
      }
      if (this.el.settingLanguage) {
        this.el.settingLanguage.value = s.language || 'en';
      }
      this.el.settingSensitivity.value = s.sensitivity ?? 1.0;
      this.el.settingSensitivityVal.textContent = Number(s.sensitivity ?? 1.0).toFixed(1) + 'x';
      this.el.settingPracticeSpeed.value = s.practiceSpeed ?? 1.0;
      this.el.settingPracticeSpeedVal.textContent = Math.round(Number(s.practiceSpeed ?? 1.0) * 100) + '%';
      this.el.settingPracticeAi.value = s.practiceAiCount ?? 14;
      this.el.settingPracticeAiVal.textContent = String(s.practiceAiCount ?? 14);
      this.el.settingMinimapToggle.checked = Boolean(s.showMinimap);
      this.el.settingFpsToggle.checked = Boolean(s.showFps);
    }

    formatTime(seconds) {
      const s = Math.max(0, Math.floor(seconds));
      const mins = Math.floor(s / 60);
      const rem = s % 60;
      return `${mins}:${rem < 10 ? '0' : ''}${rem}`;
    }

    updateHud(hud) {
      this.el.hudScore.textContent = hud.score.toLocaleString();
      this.el.hudLength.textContent = hud.length.toLocaleString();
      this.el.hudRank.textContent = `#${hud.rank} / ${hud.totalWorms}`;
      this.el.hudKills.textContent = String(hud.kills);
      this.el.hudModeBadge.textContent = hud.modeBadge;
      this.el.hudTimer.textContent = hud.remainingTime > 0
        ? this.formatTime(hud.remainingTime)
        : this.formatTime(hud.matchTime);
      this.el.hudFps.querySelector('.hud-pill-value').textContent = `${hud.fps} FPS`;
      if (this.el.hudMusicTrack) {
        this.el.hudMusicTrack.textContent = hud.musicTrack === 'intense' ? '🔥 INTENSE' : '🎵 NORMAL';
      }

      this.el.hudLeaderboardList.innerHTML = hud.topWorms.map(w => `
        <div class="hud-lb-row ${w.isPlayer ? 'is-player' : ''}">
          <span>#${w.rank} ${w.name}</span>
          <span>${w.length}</span>
        </div>
      `).join('');

      this.el.hudPowerupsList.innerHTML = hud.activePowerups.map(p => `
        <div class="powerup-active-bar">
          <div class="powerup-bar-header">
            <span>${p.icon} ${p.shortName}</span>
            <span>${p.remaining.toFixed(1)}s</span>
          </div>
          <div class="powerup-bar-track">
            <div class="powerup-bar-fill" style="width:${p.pct}%; background:${p.color};"></div>
          </div>
        </div>
      `).join('');
    }

    togglePauseModal(isPaused) {
      if (isPaused) {
        const hud = this.game.getHudState();
        this.el.pauseScore.textContent = hud.score.toLocaleString();
        this.el.pauseLength.textContent = hud.length.toLocaleString();
        this.el.pauseRank.textContent = `#${hud.rank}`;
        this.el.pauseModal.classList.remove('hidden');
      } else {
        this.el.pauseModal.classList.add('hidden');
      }
    }

    showGameOver(summary) {
      this.el.hudScreen.classList.add('hidden');
      this.el.goReason.textContent = summary.reason;
      this.el.goModeName.textContent = summary.modeName;
      this.el.goNewRecordBadge.classList.toggle('hidden', !summary.isNewRecord);

      this.el.goFinalScore.textContent = summary.score.toLocaleString();
      this.el.goBestScore.textContent = summary.bestScore.toLocaleString();
      this.el.goMaxLength.textContent = summary.maxLength.toLocaleString();
      this.el.goSurvivalTime.textContent = this.formatTime(summary.survivalTime);
      this.el.goFinalRank.textContent = `#${summary.rank} of ${summary.totalWorms}`;
      this.el.goKills.textContent = String(summary.kills);
      this.el.goCoinsEarned.textContent = `+${summary.coinsEarned}`;
      this.el.goXpEarned.textContent = `+${summary.xpEarned} XP`;

      if (summary.newAchievements && summary.newAchievements.length > 0) {
        this.el.goAchievementsBox.classList.remove('hidden');
        this.el.goAchievementsBox.innerHTML = summary.newAchievements.map(a => `
          <div style="padding:6px 10px; background:rgba(16,185,129,0.18); border:1px solid #10b981; border-radius:8px; font-size:0.8rem; font-weight:700; margin-top:5px;">
            🏆 Unlocked: ${a.icon} ${a.name} (+${a.rewardCoins} Coins)
          </div>
        `).join('');
      } else {
        this.el.goAchievementsBox.classList.add('hidden');
      }

      if (summary.leveledUp) {
        this.showToast(`🎉 LEVEL UP! You reached Level ${summary.newLevel}!`);
      }

      this.el.gameoverModal.classList.remove('hidden');
    }

    // 8-Player Public & Private Multiplayer Lobby
    openMultiplayerModal() {
      if (!this.game.network.roomCode) {
        this.game.network.joinPublicMatchmaking();
      }
      this.renderMultiplayerLobby(this.game.network.getLobbyState());
      this.el.multiplayerModal.classList.remove('hidden');
    }

    renderMultiplayerLobby(lobby) {
      if (!this.el.multiplayerModal) return;
      if (this.el.mpRoomBadge) {
        this.el.mpRoomBadge.textContent = lobby.roomCode
          ? `${lobby.roomType.toUpperCase()} ROOM: ${lobby.roomCode} (${lobby.players.length}/${lobby.maxPlayers})`
          : 'NO ACTIVE ROOM';
      }
      if (this.el.mpRoomCodeInput && lobby.roomCode && !this.el.mpRoomCodeInput.value) {
        this.el.mpRoomCodeInput.value = lobby.roomCode;
      }
      if (this.el.mpPlayersList) {
        this.el.mpPlayersList.innerHTML = lobby.players.map((p, idx) => `
          <div class="setting-row" style="padding:7px 12px;">
            <span style="font-weight:800; font-size:0.84rem;">#${idx + 1} ${p.name}</span>
            <span class="status-tag ${p.isHuman ? 'status-equipped' : 'status-owned'}">
              ${p.isHuman ? 'HUMAN READY' : 'AI BOT FILLER'}
            </span>
          </div>
        `).join('');
      }
    }

    // Customizer Studio (105 Skins + Eyes + Faces + Accessories + Patterns)
    openCustomizer() {
      this.previewSkinId = this.storage.data.selectedSkin;
      this.previewEyeId = this.storage.data.selectedEyeStyle;
      this.previewFaceId = this.storage.data.selectedFaceStyle || 'happy';
      this.previewAccessoryId = this.storage.data.selectedAccessory || 'none';
      this.previewPatternId = this.storage.data.selectedPattern || 'skin_default';
      this.previewGlowId = this.storage.data.selectedGlowTrail || 'glow_default';
      this.renderCustomizer();
      this.el.customizerModal.classList.remove('hidden');
    }

    renderSkinCard(skin, onSelectCallback) {
      const d = this.storage.data;
      const unlocked = d.unlockedSkins.includes(skin.id);
      const selected = d.selectedSkin === skin.id;
      const priceLabel = ns.SHOP_CONFIG ? ns.SHOP_CONFIG.getPriceBadge(skin) : '₹0 • FREE';

      const card = document.createElement('div');
      card.className = `item-card ${selected ? 'selected' : ''}`;
      const gradientCss = `linear-gradient(90deg, ${skin.colors.join(', ')})`;

      const statusBadge = selected
        ? '<span class="status-tag status-equipped">Equipped</span>'
        : unlocked
          ? '<span class="status-tag status-owned">Owned</span>'
          : '<span class="status-tag status-locked">₹0 Free</span>';

      card.innerHTML = `
        <div>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <span style="font-size:0.68rem; color:var(--text-muted); font-weight:700;">${skin.category}</span>
            ${statusBadge}
          </div>
          <div class="skin-swatch" style="background: ${gradientCss}; margin-bottom:6px;"></div>
          <div style="font-weight:800; font-size:0.84rem;">${skin.name}</div>
          <div style="font-size:0.7rem; color:var(--text-muted); margin-top:2px;">${skin.desc}</div>
        </div>
      `;

      card.addEventListener('mouseenter', () => {
        this.previewSkinId = skin.id;
      });

      const actionBtn = document.createElement('button');
      actionBtn.type = 'button';
      actionBtn.className = `btn ${selected ? 'btn-primary' : unlocked ? '' : 'btn-accent'}`;
      actionBtn.style.width = '100%';
      actionBtn.style.padding = '6px';
      actionBtn.textContent = selected ? '✓ Equipped' : unlocked ? 'Equip Skin' : `Unlock (${priceLabel})`;

      actionBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.previewSkinId = skin.id;
        const res = this.storage.unlockSkin(skin.id);
        if (!res.ok) {
          this.showToast(`⚠️ ${res.reason || 'Insufficient coins'}!`);
          return;
        }
        if (res.unlocked) {
          this.audio.playUnlock();
          this.showToast(`✅ Unlocked & Equipped ${skin.name} (${priceLabel})!`);
        } else {
          this.audio.playButton();
          this.showToast(`✓ Equipped ${skin.name}`);
        }
        if (onSelectCallback) onSelectCallback();
        this.syncMainMenu();
      });

      card.appendChild(actionBtn);
      return card;
    }

    renderCustomizer() {
      const d = this.storage.data;
      this.el.customizerCoins.textContent = d.coins.toLocaleString();

      const curSkin = this.storage.getSkinById(this.previewSkinId || d.selectedSkin);
      this.el.customizerSelectedTitle.textContent = `${curSkin.name} (${ns.SKINS.length} Skins Total)`;
      this.el.customizerSelectedDesc.textContent = curSkin.desc;

      const categories = ['All', 'Starter', 'Neon', 'Fire', 'Ice', 'Electric', 'Galaxy', 'Rainbow', 'Metallic', 'Gradient', 'Pattern', 'Animated'];
      this.el.skinFilterTabs.innerHTML = '';
      categories.forEach(cat => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `tab-btn ${this.skinFilter === cat ? 'active' : ''}`;
        btn.textContent = cat;
        btn.addEventListener('click', () => {
          this.audio.playButton();
          this.skinFilter = cat;
          this.renderCustomizer();
        });
        this.el.skinFilterTabs.appendChild(btn);
      });

      this.el.skinsGrid.innerHTML = '';
      const filteredSkins = ns.SKINS.filter(s => this.skinFilter === 'All' || s.category === this.skinFilter);
      filteredSkins.forEach(skin => {
        this.el.skinsGrid.appendChild(this.renderSkinCard(skin, () => this.renderCustomizer()));
      });

      const renderCosmeticSection = (container, catalog, unlockedList, selectedId, onAction) => {
        if (!container) return;
        container.innerHTML = '';
        catalog.forEach(item => {
          const unlocked = unlockedList.includes(item.id);
          const selected = selectedId === item.id;
          const priceLabel = ns.SHOP_CONFIG ? ns.SHOP_CONFIG.getPriceBadge(item) : '₹0 • FREE';

          const card = document.createElement('div');
          card.className = `item-card ${selected ? 'selected' : ''}`;
          card.innerHTML = `
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-weight:800; font-size:0.84rem;">${item.icon || '✨'} ${item.name}</span>
                <span class="status-tag ${selected ? 'status-equipped' : unlocked ? 'status-owned' : 'status-locked'}">
                  ${selected ? 'Equipped' : unlocked ? 'Owned' : '₹0 Free'}
                </span>
              </div>
              <div style="font-size:0.7rem; color:var(--text-muted); margin-top:3px;">${item.desc}</div>
            </div>
          `;

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn ${selected ? 'btn-primary' : unlocked ? '' : 'btn-accent'}`;
          btn.style.width = '100%';
          btn.style.padding = '6px';
          btn.textContent = selected ? '✓ Equipped' : unlocked ? 'Equip' : `Unlock (${priceLabel})`;

          btn.addEventListener('click', () => {
            const res = onAction(item);
            if (!res.ok) {
              this.showToast(`⚠️ ${res.reason}!`);
              return;
            }
            if (res.unlocked) {
              this.audio.playUnlock();
              this.showToast(`✅ Unlocked & Equipped ${item.name} (${priceLabel})!`);
            } else {
              this.audio.playButton();
            }
            this.renderCustomizer();
            this.syncMainMenu();
          });

          card.appendChild(btn);
          container.appendChild(card);
        });
      };

      renderCosmeticSection(this.el.eyesGrid, ns.EYE_STYLES, d.unlockedEyes, d.selectedEyeStyle, (item) => {
        this.previewEyeId = item.id;
        return this.storage.unlockEye(item.id);
      });
      renderCosmeticSection(this.el.facesGrid, ns.FACE_STYLES, d.unlockedFaces || ['happy'], d.selectedFaceStyle || 'happy', (item) => {
        this.previewFaceId = item.id;
        return this.storage.unlockFace(item.id);
      });
      renderCosmeticSection(this.el.accessoriesGrid, ns.HEAD_ACCESSORIES, d.unlockedAccessories, d.selectedAccessory || 'none', (item) => {
        this.previewAccessoryId = item.id;
        return this.storage.unlockAccessory(item.id);
      });
      renderCosmeticSection(this.el.patternsGrid, ns.BODY_PATTERNS, d.unlockedPatterns, d.selectedPattern || 'skin_default', (item) => {
        this.previewPatternId = item.id;
        return this.storage.unlockPattern(item.id);
      });
    }

    // Complete 10-Category ₹0 Free In-Game Shop
    openShop() {
      this.previewSkinId = this.storage.data.selectedSkin;
      this.previewEyeId = this.storage.data.selectedEyeStyle;
      this.previewFaceId = this.storage.data.selectedFaceStyle || 'happy';
      this.previewAccessoryId = this.storage.data.selectedAccessory || 'none';
      this.previewPatternId = this.storage.data.selectedPattern || 'skin_default';
      this.previewGlowId = this.storage.data.selectedGlowTrail || 'glow_default';
      this.renderShop();
      this.el.shopModal.classList.remove('hidden');
    }

    renderShop() {
      const d = this.storage.data;
      this.el.shopCoins.textContent = d.coins.toLocaleString();

      const curSkin = this.storage.getSkinById(this.previewSkinId || d.selectedSkin);
      const curAcc = this.storage.getAccessoryById(this.previewAccessoryId || d.selectedAccessory || 'none');
      if (this.el.shopSelectedTitle) {
        this.el.shopSelectedTitle.textContent = `${curSkin.name}${curAcc.id !== 'none' ? ' + ' + curAcc.name : ''}`;
      }
      if (this.el.shopSelectedDesc) {
        this.el.shopSelectedDesc.textContent = `${curSkin.desc} • All ${ns.SKINS.length} Skins & 10 Categories are ₹0 (FREE)!`;
      }

      if (this.el.shopCategoryTabs) {
        const catBtns = this.el.shopCategoryTabs.querySelectorAll('.shop-cat-btn');
        catBtns.forEach(btn => {
          btn.classList.toggle('active', btn.getAttribute('data-cat') === this.shopCategory);
        });
      }

      const sections = {
        skins: this.el.shopSectionSkins,
        customization: this.el.shopSectionCustom,
        powerups: this.el.shopSectionPowerups,
        specials: this.el.shopSectionSpecials,
        missions: this.el.shopSectionMissions
      };
      Object.keys(sections).forEach(k => {
        if (sections[k]) {
          sections[k].classList.toggle('hidden', k !== this.shopCategory);
        }
      });

      if (this.el.shopSkinsGrid) {
        this.el.shopSkinsGrid.innerHTML = '';
        ns.SKINS.forEach(skin => {
          this.el.shopSkinsGrid.appendChild(this.renderSkinCard(skin, () => this.renderShop()));
        });
      }

      // All Customization Categories (Eyes, Faces, Head Accessories, Body Patterns, Glowing Trails, Particle Trails, Food FX, Victory Animations, Titles, Badges)
      if (this.el.shopCustomGrid) {
        this.el.shopCustomGrid.innerHTML = '';
        const customItems = [
          ...ns.EYE_STYLES.map(e => ({ ...e, subType: 'Eye Style', icon: '👁️', action: () => this.storage.unlockEye(e.id), isUnlocked: d.unlockedEyes.includes(e.id), isSelected: d.selectedEyeStyle === e.id })),
          ...ns.FACE_STYLES.map(f => ({ ...f, subType: 'Face Expression', action: () => this.storage.unlockFace(f.id), isUnlocked: (d.unlockedFaces || []).includes(f.id), isSelected: (d.selectedFaceStyle || 'happy') === f.id })),
          ...ns.HEAD_ACCESSORIES.map(a => ({ ...a, subType: 'Head Accessory', action: () => this.storage.unlockAccessory(a.id), isUnlocked: d.unlockedAccessories.includes(a.id), isSelected: (d.selectedAccessory || 'none') === a.id })),
          ...ns.BODY_PATTERNS.map(p => ({ ...p, subType: 'Body Pattern', action: () => this.storage.unlockPattern(p.id), isUnlocked: d.unlockedPatterns.includes(p.id), isSelected: (d.selectedPattern || 'skin_default') === p.id })),
          ...ns.GLOW_TRAILS.map(g => ({ ...g, subType: 'Glowing Trail', action: () => this.storage.unlockGlowTrail(g.id), isUnlocked: (d.unlockedGlowTrails || []).includes(g.id), isSelected: (d.selectedGlowTrail || 'glow_default') === g.id })),
          ...ns.PARTICLE_TRAILS.map(pt => ({ ...pt, subType: 'Particle Trail', action: () => this.storage.unlockParticleTrail(pt.id), isUnlocked: pt.id === '' || d.unlockedSpecials.includes(pt.id), isSelected: (d.selectedSpecialFx || '') === pt.id })),
          ...ns.FOOD_EFFECTS.map(fx => ({ ...fx, subType: 'Food Effect', action: () => this.storage.unlockFoodEffect(fx.id), isUnlocked: (d.unlockedFoodFx || []).includes(fx.id), isSelected: (d.selectedFoodFx || 'pop_classic') === fx.id })),
          ...ns.VICTORY_ANIMATIONS.map(v => ({ ...v, subType: 'Victory Animation', action: () => this.storage.unlockVictoryAnimation(v.id), isUnlocked: (d.unlockedVictoryFx || []).includes(v.id), isSelected: (d.selectedVictoryFx || 'vic_fireworks') === v.id })),
          ...ns.PLAYER_TITLES.map(t => ({ ...t, subType: 'Player Title', action: () => this.storage.unlockTitle(t.id), isUnlocked: (d.unlockedTitles || []).includes(t.id), isSelected: (d.selectedTitle || 'Arena Challenger') === t.id })),
          ...ns.PLAYER_BADGES.map(b => ({ ...b, subType: 'Player Badge', action: () => this.storage.unlockBadge(b.id), isUnlocked: (d.unlockedBadges || []).includes(b.id), isSelected: (d.selectedBadge || '🐍') === b.id }))
        ];

        customItems.forEach(item => {
          const priceLabel = ns.SHOP_CONFIG ? ns.SHOP_CONFIG.getPriceBadge(item) : '₹0 • FREE';
          const card = document.createElement('div');
          card.className = `item-card ${item.isSelected ? 'selected' : ''}`;
          card.innerHTML = `
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:0.68rem; color:var(--text-muted); font-weight:700;">${item.subType}</span>
                <span class="status-tag ${item.isSelected ? 'status-equipped' : item.isUnlocked ? 'status-owned' : 'status-locked'}">
                  ${item.isSelected ? 'Equipped' : item.isUnlocked ? 'Owned' : '₹0 Free'}
                </span>
              </div>
              <div style="font-weight:800; font-size:0.86rem; margin-top:4px;">${item.icon} ${item.name}</div>
              <div style="font-size:0.7rem; color:var(--text-muted); margin-top:3px;">${item.desc}</div>
            </div>
          `;

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn ${item.isSelected ? 'btn-primary' : item.isUnlocked ? '' : 'btn-accent'}`;
          btn.style.width = '100%';
          btn.style.padding = '6px';
          btn.textContent = item.isSelected ? '✓ Equipped (Tap Unequip)' : item.isUnlocked ? 'Equip Item' : `Unlock (${priceLabel})`;

          btn.addEventListener('click', () => {
            const res = item.action();
            if (!res.ok) {
              this.showToast(`⚠️ ${res.reason}!`);
              return;
            }
            this.previewEyeId = this.storage.data.selectedEyeStyle;
            this.previewFaceId = this.storage.data.selectedFaceStyle || 'happy';
            this.previewAccessoryId = this.storage.data.selectedAccessory || 'none';
            this.previewPatternId = this.storage.data.selectedPattern || 'skin_default';
            this.previewGlowId = this.storage.data.selectedGlowTrail || 'glow_default';
            if (res.unlocked) {
              this.audio.playUnlock();
              this.showToast(`✅ Unlocked & Equipped ${item.name} (${priceLabel})!`);
            } else {
              this.audio.playButton();
              this.showToast(res.equipped ? `✓ Equipped ${item.name}` : `Unequipped ${item.name}`);
            }
            this.renderShop();
            this.syncMainMenu();
          });

          card.appendChild(btn);
          this.el.shopCustomGrid.appendChild(card);
        });
      }

      this.el.upgradesGrid.innerHTML = '';
      ns.SHOP_UPGRADES.forEach(up => {
        const lvl = d.upgrades[up.id] || 0;
        const price = this.storage.getUpgradePrice(up.id);
        const priceText = price === null ? 'MAX LEVEL' : price === 0 ? 'Unlock Tier (₹0 • FREE)' : `Upgrade (🪙 ${price})`;

        const card = document.createElement('div');
        card.className = `item-card ${lvl >= up.maxLevel ? 'selected' : ''}`;
        card.innerHTML = `
          <div>
            <div style="display:flex; justify-content:space-between; align-items:center;">
              <span style="font-weight:800; font-size:0.88rem;">${up.icon} ${up.name}</span>
              <span class="status-tag ${lvl >= up.maxLevel ? 'status-equipped' : lvl > 0 ? 'status-owned' : 'status-locked'}">
                Lv. ${lvl}/${up.maxLevel}
              </span>
            </div>
            <div style="font-size:0.72rem; color:var(--text-muted); margin:5px 0;">${up.desc}</div>
            <div class="xp-bar-bg" style="margin-top:5px;">
              <div class="xp-bar-fill" style="width:${(lvl / up.maxLevel) * 100}%; background:#10b981;"></div>
            </div>
          </div>
        `;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn ${price === null ? '' : 'btn-primary'}`;
        btn.style.width = '100%';
        btn.style.padding = '7px';
        btn.textContent = priceText;
        if (price === null) btn.disabled = true;

        btn.addEventListener('click', () => {
          const res = this.storage.buyUpgrade(up.id);
          if (!res.ok) {
            this.showToast(`⚠️ ${res.reason || 'Cannot upgrade'}!`);
            return;
          }
          this.audio.playUnlock();
          this.showToast(`⚡ Upgraded ${up.name} to Lv. ${res.level} (₹0 FREE)!`);
          this.renderShop();
          this.syncMainMenu();
        });

        card.appendChild(btn);
        this.el.upgradesGrid.appendChild(card);
      });

      if (this.el.shopSpecialsGrid) {
        this.el.shopSpecialsGrid.innerHTML = '';
        ns.SPECIAL_ITEMS.forEach(sp => {
          const owned = d.unlockedSpecials.includes(sp.id);
          const equipped = sp.type === 'trail_fx' ? d.selectedSpecialFx === sp.id : owned;
          const priceLabel = ns.SHOP_CONFIG ? ns.SHOP_CONFIG.getPriceBadge(sp) : '₹0 • FREE';

          const card = document.createElement('div');
          card.className = `item-card ${equipped ? 'selected' : ''}`;
          card.innerHTML = `
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-size:0.68rem; color:#fde047; font-weight:800; text-transform:uppercase;">${sp.type.replace('_', ' ')}</span>
                <span class="status-tag ${equipped ? 'status-equipped' : owned ? 'status-owned' : 'status-locked'}">
                  ${equipped ? 'Active' : owned ? 'Owned' : '₹0 Free'}
                </span>
              </div>
              <div style="font-weight:800; font-size:0.86rem; margin-top:4px;">${sp.icon} ${sp.name}</div>
              <div style="font-size:0.7rem; color:var(--text-muted); margin-top:3px;">${sp.desc}</div>
            </div>
          `;

          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `btn ${equipped ? 'btn-primary' : owned ? '' : 'btn-accent'}`;
          btn.style.width = '100%';
          btn.style.padding = '6px';
          btn.textContent = !owned
            ? `Unlock (${priceLabel})`
            : sp.type === 'trail_fx'
              ? (equipped ? '✓ FX Equipped' : 'Equip Trail FX')
              : '✓ Unlocked & Active';

          btn.addEventListener('click', () => {
            const res = this.storage.unlockSpecialItem(sp.id);
            if (!res.ok) {
              this.showToast(`⚠️ ${res.reason}!`);
              return;
            }
            if (res.unlocked) {
              this.audio.playUnlock();
              this.showToast(`🌟 Unlocked ${sp.name} (${priceLabel})!`);
            } else {
              this.audio.playButton();
              this.showToast(`${sp.name} updated!`);
            }
            this.renderShop();
            this.syncMainMenu();
          });

          card.appendChild(btn);
          this.el.shopSpecialsGrid.appendChild(card);
        });
      }

      // Daily + Weekly Missions
      this.el.missionsList.innerHTML = '';
      const allMissions = [...(d.dailyMissions || []), ...(d.weeklyMissions || [])];
      allMissions.forEach(m => {
        const pct = Math.min(100, Math.round((m.progress / m.target) * 100));
        const ready = m.progress >= m.target && !m.claimed;

        const row = document.createElement('div');
        row.className = 'setting-row';
        row.innerHTML = `
          <div style="flex:1;">
            <div style="font-weight:800; font-size:0.86rem;">${m.title}</div>
            <div style="font-size:0.72rem; color:var(--text-muted); margin:2px 0;">
              Progress: ${m.progress.toLocaleString()} / ${m.target.toLocaleString()} • Reward: 🪙 ${m.rewardCoins} + ${m.rewardXp} XP
            </div>
            <div class="xp-bar-bg">
              <div class="xp-bar-fill" style="width:${pct}%;"></div>
            </div>
          </div>
        `;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `btn ${ready ? 'btn-primary' : ''}`;
        btn.textContent = m.claimed ? '✓ Claimed' : ready ? 'Claim Reward' : `${pct}%`;
        if (!ready) btn.disabled = true;

        btn.addEventListener('click', () => {
          const reward = this.storage.claimMission(m.id);
          if (reward) {
            this.audio.playUnlock();
            this.showToast(`🎁 Claimed +${reward.coins} Coins & +${reward.xp} XP!`);
            this.renderShop();
            this.syncMainMenu();
          }
        });

        row.appendChild(btn);
        this.el.missionsList.appendChild(row);
      });

      if (this.el.shopHistoryList) {
        const txs = d.transactionHistory || [];
        if (txs.length === 0) {
          this.el.shopHistoryList.innerHTML = `<div style="font-size:0.78rem; color:var(--text-muted); padding:6px;">No shop transactions yet. Unlock any item above for ₹0 (FREE)!</div>`;
        } else {
          this.el.shopHistoryList.innerHTML = txs.slice(0, 8).map(tx => `
            <div class="setting-row" style="padding:6px 10px; font-size:0.76rem;">
              <span><strong>${tx.itemName}</strong> <span style="color:var(--text-muted);">(${tx.category})</span></span>
              <span style="color:#34d399; font-weight:800;">${tx.displayCost} • ${tx.timestamp}</span>
            </div>
          `).join('');
        }
      }
    }

    // Player Profile, Daily Login Streak, Leaderboards & Achievements Modal
    openStats() {
      const d = this.storage.data;
      const st = d.stats;

      if (this.el.profilePlayerId) {
        this.el.profilePlayerId.textContent = `ID: ${d.playerId || 'WA-001'}`;
      }
      if (this.el.profileTitleBadge) {
        this.el.profileTitleBadge.textContent = `${d.selectedBadge || '🐍'} ${d.playerName} • [${d.selectedTitle || 'Arena Challenger'}]`;
      }
      if (this.el.loginStreakText) {
        const dayIdx = ((d.loginStreak - 1) % ns.DAILY_LOGIN_REWARDS.length);
        const nextReward = ns.DAILY_LOGIN_REWARDS[dayIdx];
        this.el.loginStreakText.textContent = `🔥 Streak Day ${d.loginStreak} • ${nextReward.label}`;
      }
      if (this.el.btnClaimDailyLogin) {
        const canClaim = this.storage.canClaimDailyLogin();
        this.el.btnClaimDailyLogin.textContent = canClaim ? '🎁 Claim Daily Login Reward' : '✓ Daily Reward Claimed Today';
        this.el.btnClaimDailyLogin.disabled = !canClaim;
      }

      // Leaderboards (Global, Weekly, Friends)
      const lbs = this.storage.getLeaderboards();
      const activeLb = lbs[this.leaderboardTab] || lbs.global;
      if (this.el.leaderboardTabs) {
        const lbBtns = this.el.leaderboardTabs.querySelectorAll('.lb-tab-btn');
        lbBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-lb') === this.leaderboardTab));
      }
      if (this.el.leaderboardTableBody) {
        this.el.leaderboardTableBody.innerHTML = activeLb.map(row => `
          <div class="setting-row" style="padding:6px 12px; ${row.isPlayer ? 'border-color:#10b981; background:rgba(16,185,129,0.14);' : ''}">
            <span style="font-weight:800; font-size:0.82rem;">#${row.rank} ${row.badge} ${row.name} <span style="color:var(--text-muted); font-size:0.72rem;">• ${row.title}</span></span>
            <span style="font-weight:900; color:#fde047;">${row.score.toLocaleString()} pts</span>
          </div>
        `).join('');
      }

      const statItems = [
        { label: 'Matches Played', val: st.gamesPlayed.toLocaleString() },
        { label: 'Matches Won', val: (st.wins || 0).toLocaleString() },
        { label: 'Tournaments Won', val: (st.tournamentsWon || 0).toLocaleString() },
        { label: 'Bosses Defeated', val: (st.bossesDefeated || 0).toLocaleString() },
        { label: 'All-Time Record Score', val: (st.highestSingleScore || 0).toLocaleString() },
        { label: 'Largest Worm Length', val: st.maxLength.toLocaleString() },
        { label: 'Rivals Eliminated', val: st.wormsDefeated.toLocaleString() },
        { label: 'Food Consumed', val: st.foodCollected.toLocaleString() },
        { label: 'Power-Ups Activated', val: st.powerupsCollected.toLocaleString() },
        { label: 'Total Arena Survival', val: this.formatTime(st.totalPlayTime) },
        { label: 'Classic Mode Best', val: (d.bestScores.classic || 0).toLocaleString() },
        { label: 'Skins Unlocked', val: `${d.unlockedSkins.length} / ${ns.SKINS.length}` }
      ];

      this.el.statsGrid.innerHTML = statItems.map(item => `
        <div class="go-stat-box">
          <div class="go-stat-label">${item.label}</div>
          <div class="go-stat-val">${item.val}</div>
        </div>
      `).join('');

      this.el.achievementsGrid.innerHTML = ns.ACHIEVEMENTS.map(ach => {
        const unlocked = d.unlockedAchievements.includes(ach.id);
        const curVal = st[ach.stat] || 0;
        const pct = Math.min(100, Math.round((curVal / ach.target) * 100));
        return `
          <div class="item-card ${unlocked ? 'selected' : ''}">
            <div>
              <div style="display:flex; justify-content:space-between; align-items:center;">
                <span style="font-weight:800; font-size:0.86rem;">${ach.icon} ${ach.name}</span>
                <span style="font-size:0.7rem; font-weight:800; color:${unlocked ? '#34d399' : '#94a3b8'};">
                  ${unlocked ? 'UNLOCKED' : `${pct}%`}
                </span>
              </div>
              <div style="font-size:0.72rem; color:var(--text-muted); margin:4px 0;">${ach.desc}</div>
            </div>
            <div>
              <div class="xp-bar-bg" style="margin-bottom:4px;">
                <div class="xp-bar-fill" style="width:${pct}%; background:${unlocked ? '#10b981' : '#38bdf8'};"></div>
              </div>
              <div style="font-size:0.7rem; color:#fde047; font-weight:700;">
                Reward: 🪙 ${ach.rewardCoins} • +${ach.rewardXp} XP
              </div>
            </div>
          </div>
        `;
      }).join('');

      if (this.el.matchHistoryList) {
        const mh = d.matchHistory || [];
        if (mh.length === 0) {
          this.el.matchHistoryList.innerHTML = `<div style="font-size:0.78rem; color:var(--text-muted); padding:6px;">No matches recorded yet. Enter the arena to log your match history!</div>`;
        } else {
          this.el.matchHistoryList.innerHTML = mh.slice(0, 6).map(m => `
            <div class="setting-row" style="padding:6px 10px; font-size:0.76rem;">
              <span><strong>${m.mode}</strong> (${m.arena}) • Rank #${m.rank} • KOs: ${m.kills}</span>
              <span style="color:${m.victory ? '#34d399' : '#fde047'}; font-weight:800;">${m.score.toLocaleString()} pts • ${m.date}</span>
            </div>
          `).join('');
        }
      }

      this.el.statsModal.classList.remove('hidden');
    }

    animatePreviews(now) {
      this.previewTime = now / 1000;
      const d = this.storage.data;

      if (this.loadingActive) {
        this.renderLoadingCanvas(this.previewTime);
      }

      if (!this.el.mainMenu.classList.contains('hidden') && this.el.menuPreviewCanvas) {
        const skin = this.storage.getSkinById(d.selectedSkin);
        const ctx = this.el.menuPreviewCanvas.getContext('2d');
        ns.renderWormPreview(
          ctx,
          this.el.menuPreviewCanvas.width,
          this.el.menuPreviewCanvas.height,
          skin,
          d.selectedEyeStyle || 'classic',
          this.previewTime,
          d.selectedAccessory || 'none',
          d.selectedPattern || 'skin_default',
          d.selectedFaceStyle || 'happy',
          d.selectedGlowTrail || 'glow_default'
        );
      }

      if (!this.el.customizerModal.classList.contains('hidden') && this.el.customizerPreviewCanvas) {
        const skin = this.storage.getSkinById(this.previewSkinId || d.selectedSkin);
        const ctx = this.el.customizerPreviewCanvas.getContext('2d');
        ns.renderWormPreview(
          ctx,
          this.el.customizerPreviewCanvas.width,
          this.el.customizerPreviewCanvas.height,
          skin,
          this.previewEyeId || d.selectedEyeStyle,
          this.previewTime,
          this.previewAccessoryId || d.selectedAccessory || 'none',
          this.previewPatternId || d.selectedPattern || 'skin_default',
          this.previewFaceId || d.selectedFaceStyle || 'happy',
          this.previewGlowId || d.selectedGlowTrail || 'glow_default'
        );
      }

      if (!this.el.shopModal.classList.contains('hidden') && this.el.shopPreviewCanvas) {
        const skin = this.storage.getSkinById(this.previewSkinId || d.selectedSkin);
        const ctx = this.el.shopPreviewCanvas.getContext('2d');
        ns.renderWormPreview(
          ctx,
          this.el.shopPreviewCanvas.width,
          this.el.shopPreviewCanvas.height,
          skin,
          this.previewEyeId || d.selectedEyeStyle,
          this.previewTime,
          this.previewAccessoryId || d.selectedAccessory || 'none',
          this.previewPatternId || d.selectedPattern || 'skin_default',
          this.previewFaceId || d.selectedFaceStyle || 'happy',
          this.previewGlowId || d.selectedGlowTrail || 'glow_default'
        );
      }

      requestAnimationFrame(this.animatePreviews);
    }
  }

  ns.UIController = UIController;
})(window.WormArena);
