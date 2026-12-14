/**
 * WORM ARENA - 5-Track Original Web Audio Synthesizer & Dynamic Adaptive Music System
 *
 * Tracks:
 * 1. 'menu'     - TRACK 1: MAIN MENU MUSIC (112 BPM Atmospheric Synthwave)
 * 2. 'normal'   - TRACK 2: NORMAL GAMEPLAY (128 BPM Energetic Arcade Electronic)
 * 3. 'intense'  - TRACK 3: INTENSE GAMEPLAY (142 BPM High-Octane Percussion & Dual Lead)
 * 4. 'gameover' - TRACK 4: GAME OVER (Cinematic Electronic Resolution)
 * 5. 'victory'  - TRACK 5: VICTORY (Celebratory Synthwave Fanfare)
 *
 * Features smooth gain crossfades between tracks, automatic volume ducking when paused,
 * zero duplicate timers, and full browser autoplay gesture compliance.
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  const TRACK_INFO = {
    menu: { id: 'menu', name: 'Track 1: Neon Horizon (Menu)', bpm: 112, stepMs: 134, loop: true },
    normal: { id: 'normal', name: 'Track 2: Cyber Grid (Normal)', bpm: 128, stepMs: 117, loop: true },
    intense: { id: 'intense', name: 'Track 3: Overdrive (Intense)', bpm: 142, stepMs: 105, loop: true },
    gameover: { id: 'gameover', name: 'Track 4: Starfall (Game Over)', bpm: 100, stepMs: 160, loop: false },
    victory: { id: 'victory', name: 'Track 5: Apex Crown (Victory)', bpm: 132, stepMs: 114, loop: false }
  };

  class AudioSystem {
    constructor(storage) {
      this.storage = storage;
      this.ctx = null;
      this.masterGain = null;
      this.sfxGain = null;
      this.musicGain = null;
      this.trackGains = {};

      this.isInitialized = false;
      this.musicPlaying = false;
      this.isPausedDucked = false;
      this.currentTrack = 'menu';
      this.musicStep = 0;
      this.musicTimeout = null;
      this.lastBoostSoundTime = 0;

      // Unlock audio context on first permitted user interaction
      const unlock = () => {
        this.init();
        if (this.ctx && this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
      };
      window.addEventListener('pointerdown', unlock, { passive: true });
      window.addEventListener('keydown', unlock, { passive: true });
      window.addEventListener('touchstart', unlock, { passive: true });
    }

    init() {
      if (this.isInitialized) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.sfxGain = this.ctx.createGain();
        this.musicGain = this.ctx.createGain();

        this.sfxGain.connect(this.masterGain);
        this.musicGain.connect(this.masterGain);
        this.masterGain.connect(this.ctx.destination);

        // Create dedicated gain buses for each track to allow smooth crossfading
        Object.keys(TRACK_INFO).forEach(tKey => {
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(tKey === this.currentTrack ? 1.0 : 0.0001, this.ctx.currentTime);
          g.connect(this.musicGain);
          this.trackGains[tKey] = g;
        });

        this.isInitialized = true;
        this.syncSettings();
        if (this.storage.data.settings.musicEnabled) {
          this.startMusic(this.currentTrack);
        }
      } catch (e) {
        this.isInitialized = false;
      }
    }

    getCurrentTrackLabel() {
      const info = TRACK_INFO[this.currentTrack] || TRACK_INFO.menu;
      return info.name;
    }

    syncSettings() {
      if (!this.isInitialized || !this.ctx) return;
      const s = this.storage.data.settings;
      const now = this.ctx.currentTime;
      const sfxVol = s.soundEnabled ? Math.max(0, Math.min(1, s.soundVolume)) : 0;
      const duckFactor = this.isPausedDucked ? 0.28 : 1.0;
      const musVol = s.musicEnabled ? Math.max(0, Math.min(1, s.musicVolume)) * 0.42 * duckFactor : 0;

      this.sfxGain.gain.setTargetAtTime(sfxVol, now, 0.02);
      this.musicGain.gain.setTargetAtTime(musVol, now, 0.06);

      if (s.musicEnabled && !this.musicPlaying) {
        this.startMusic(this.currentTrack);
      } else if (!s.musicEnabled && this.musicPlaying) {
        this.stopMusic();
      }
    }

    setPaused(isPaused) {
      this.isPausedDucked = Boolean(isPaused);
      this.syncSettings();
    }

    /**
     * Smoothly crossfades to the target track without duplicate playback.
     */
    setTrack(trackId, restartStep = false) {
      if (!TRACK_INFO[trackId]) return;
      const changed = this.currentTrack !== trackId;
      this.currentTrack = trackId;
      if (restartStep || !TRACK_INFO[trackId].loop) {
        this.musicStep = 0;
      }

      if (this.isInitialized && this.ctx) {
        const now = this.ctx.currentTime;
        Object.keys(this.trackGains).forEach(tKey => {
          const g = this.trackGains[tKey];
          if (!g) return;
          const target = tKey === trackId ? 1.0 : 0.0001;
          g.gain.setTargetAtTime(target, now, 0.18);
        });
      }

      if (this.storage.data.settings.musicEnabled) {
        if (!this.musicPlaying || !TRACK_INFO[trackId].loop || changed) {
          this.startMusic(trackId);
        }
      }
    }

    startMusic(trackId = null) {
      if (trackId && TRACK_INFO[trackId]) {
        this.currentTrack = trackId;
      }
      if (!this.isInitialized || !this.storage.data.settings.musicEnabled) return;

      // Always clear any existing timer so duplicate playback can never occur
      if (this.musicTimeout) {
        clearTimeout(this.musicTimeout);
        this.musicTimeout = null;
      }
      this.musicPlaying = true;
      this.scheduleNextTick();
    }

    stopMusic() {
      this.musicPlaying = false;
      if (this.musicTimeout) {
        clearTimeout(this.musicTimeout);
        this.musicTimeout = null;
      }
    }

    scheduleNextTick() {
      if (!this.musicPlaying || !this.storage.data.settings.musicEnabled) return;
      const cfg = TRACK_INFO[this.currentTrack] || TRACK_INFO.menu;

      if (this.ctx && this.ctx.state === 'running') {
        this.playStepForTrack(this.currentTrack, this.musicStep);
        this.musicStep++;

        if (!cfg.loop && this.musicStep >= 16) {
          // One-shot cinematic track finished
          this.musicPlaying = false;
          return;
        }
        this.musicStep = this.musicStep % 32;
      }

      this.musicTimeout = window.setTimeout(() => this.scheduleNextTick(), cfg.stepMs);
    }

    playStepForTrack(trackId, step) {
      const now = this.ctx.currentTime;
      const bus = this.trackGains[trackId] || this.musicGain;
      const bar = Math.floor(step / 8) % 4;
      const sub = step % 8;

      if (trackId === 'menu') {
        // TRACK 1: MAIN MENU - Smooth atmospheric synthwave (Am7 - Fmaj7 - Cmaj7 - G6)
        const bassProg = [110.0, 87.31, 130.81, 98.0];
        const arpChords = [
          [220.0, 261.63, 329.63, 392.0, 440.0, 392.0, 329.63, 261.63],
          [174.61, 220.0, 261.63, 329.63, 349.23, 329.63, 261.63, 220.0],
          [261.63, 329.63, 392.0, 493.88, 523.25, 493.88, 392.0, 329.63],
          [196.0, 246.94, 293.66, 329.63, 392.0, 329.63, 293.66, 246.94]
        ];
        const leadMelody = [659.25, 0, 587.33, 523.25, 0, 493.88, 440.0, 523.25];

        if (sub === 0 || sub === 4) {
          this.scheduleBusNote(bus, bassProg[bar], 'triangle', 0.36, 0.24, now);
        }
        this.scheduleBusNote(bus, arpChords[bar][sub], 'sine', 0.2, 0.14, now);
        if (bar % 2 === 1 && leadMelody[sub] > 0) {
          this.scheduleBusNote(bus, leadMelody[sub], 'triangle', 0.26, 0.12, now);
        }
        return;
      }

      if (trackId === 'normal') {
        // TRACK 2: NORMAL GAMEPLAY - Upbeat driving electronic rhythm (128 BPM)
        const bassProg = [130.81, 146.83, 164.81, 110.0]; // C - D - Em - A
        const arpNotes = [
          [261.63, 329.63, 392.0, 523.25],
          [293.66, 369.99, 440.0, 587.33],
          [329.63, 392.0, 493.88, 659.25],
          [220.0, 277.18, 329.63, 440.0]
        ];
        // Electronic kick on 0, 4
        if (sub % 4 === 0) {
          this.scheduleBusNote(bus, 125, 'sine', 0.11, 0.34, now, 38);
        }
        // Driving 8th-note bass
        if (sub % 2 === 0) {
          this.scheduleBusNote(bus, bassProg[bar], 'sawtooth', 0.16, 0.16, now);
        }
        // Melodic synth pluck
        const note = arpNotes[bar][sub % 4] * (sub === 7 ? 1.5 : 1);
        this.scheduleBusNote(bus, note, 'triangle', 0.15, 0.16, now);
        return;
      }

      if (trackId === 'intense') {
        // TRACK 3: INTENSE GAMEPLAY - High-energy percussion, octave bass & dual synth leads (142 BPM)
        const bassProg = [146.83, 174.61, 130.81, 164.81]; // Dm - F - C - E7
        const leadHooks = [
          [587.33, 659.25, 698.46, 880.0, 698.46, 659.25, 587.33, 523.25],
          [698.46, 783.99, 880.0, 1046.5, 880.0, 783.99, 698.46, 659.25],
          [523.25, 659.25, 783.99, 1046.5, 783.99, 659.25, 587.33, 523.25],
          [659.25, 783.99, 987.77, 1174.66, 987.77, 880.0, 783.99, 659.25]
        ];

        // Punchy four-on-the-floor kick + snare accent
        if (sub % 2 === 0) {
          this.scheduleBusNote(bus, 145, 'sine', 0.1, 0.38, now, 40);
        } else {
          // Offbeat hi-hat tick
          this.scheduleBusNote(bus, 1800, 'triangle', 0.035, 0.08, now, 900);
        }

        // Octave jumping synth bass
        const bFreq = bassProg[bar] * (sub % 2 === 1 ? 2 : 1);
        this.scheduleBusNote(bus, bFreq, 'sawtooth', 0.12, 0.2, now);

        // Exciting high-energy lead melody
        const lFreq = leadHooks[bar][sub];
        this.scheduleBusNote(bus, lFreq, 'triangle', 0.14, 0.2, now);
        this.scheduleBusNote(bus, lFreq * 0.5, 'sine', 0.14, 0.14, now);
        return;
      }

      if (trackId === 'gameover') {
        // TRACK 4: GAME OVER - Short cinematic descending progression
        const notes = [440.0, 392.0, 349.23, 329.63, 293.66, 261.63, 220.0, 196.0];
        if (step < notes.length) {
          const f = notes[step];
          this.scheduleBusNote(bus, f, 'triangle', 0.38, 0.26, now);
          this.scheduleBusNote(bus, f * 0.5, 'sine', 0.45, 0.22, now);
        }
        return;
      }

      if (trackId === 'victory') {
        // TRACK 5: VICTORY - Celebratory positive electronic fanfare
        const fanfare = [523.25, 659.25, 783.99, 1046.5, 880.0, 1046.5, 1318.5, 1567.98];
        if (step < fanfare.length) {
          const f = fanfare[step];
          this.scheduleBusNote(bus, f, 'triangle', 0.28, 0.28, now);
          this.scheduleBusNote(bus, f * 0.5, 'sawtooth', 0.28, 0.16, now);
        } else if (step === 8) {
          // Final triumphant major chord
          [523.25, 659.25, 783.99, 1046.5].forEach(c => {
            this.scheduleBusNote(bus, c, 'triangle', 0.75, 0.18, now);
          });
        }
      }
    }

    scheduleBusNote(bus, freq, type, duration, vol, time, slideFreq = null) {
      try {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, time);
        if (slideFreq) {
          osc.frequency.exponentialRampToValueAtTime(Math.max(25, slideFreq), time + duration);
        }
        gain.gain.setValueAtTime(0.001, time);
        gain.gain.linearRampToValueAtTime(vol, time + 0.012);
        gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

        osc.connect(gain);
        gain.connect(bus);
        osc.start(time);
        osc.stop(time + duration + 0.02);
      } catch (e) {}
    }

    playTone(freq, type, duration, vol = 0.3, slideFreq = null, delay = 0) {
      if (!this.isInitialized || !this.storage.data.settings.soundEnabled) return;
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      try {
        const now = this.ctx.currentTime + delay;
        this.scheduleBusNote(this.sfxGain, freq, type, duration, vol, now, slideFreq);
      } catch (e) {}
    }

    playFood(foodType = 'candy', combo = 1) {
      const pitchShift = Math.min(1.6, 1 + (combo - 1) * 0.04);
      if (foodType === 'rare') {
        this.playTone(587.33 * pitchShift, 'sine', 0.14, 0.35, 880 * pitchShift, 0);
        this.playTone(880 * pitchShift, 'triangle', 0.18, 0.35, 1174.66 * pitchShift, 0.07);
        this.playTone(1174.66 * pitchShift, 'sine', 0.25, 0.3, 1567.98 * pitchShift, 0.14);
      } else if (foodType === 'energy' || foodType === 'loot') {
        this.playTone(440 * pitchShift, 'sine', 0.11, 0.26, 659.25 * pitchShift, 0);
        this.playTone(659.25 * pitchShift, 'triangle', 0.14, 0.22, 880 * pitchShift, 0.04);
      } else {
        const baseFreq = foodType === 'donut' ? 520 : foodType === 'apple' ? 480 : 420;
        this.playTone(baseFreq * pitchShift, 'sine', 0.09, 0.22, baseFreq * 1.35 * pitchShift, 0);
      }
    }

    playBoostTick() {
      if (!this.isInitialized || !this.storage.data.settings.soundEnabled) return;
      const nowMs = performance.now();
      if (nowMs - this.lastBoostSoundTime < 110) return;
      this.lastBoostSoundTime = nowMs;
      this.playTone(115, 'triangle', 0.09, 0.1, 165, 0);
    }

    playPowerup() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, 'triangle', 0.16, 0.3, n * 1.05, idx * 0.055);
      });
    }

    playShieldBreak() {
      this.playTone(720, 'sawtooth', 0.18, 0.35, 180, 0);
      this.playTone(540, 'triangle', 0.25, 0.3, 120, 0.05);
    }

    playElimination(isPlayer = false) {
      if (isPlayer) {
        const freqs = [392.0, 349.23, 311.13, 261.63, 196.0];
        freqs.forEach((f, idx) => {
          this.playTone(f, 'sawtooth', 0.24, 0.32, f * 0.7, idx * 0.08);
        });
      } else {
        this.playTone(160, 'sine', 0.18, 0.38, 55, 0);
        this.playTone(587.33, 'triangle', 0.15, 0.28, 880, 0.04);
        this.playTone(880, 'sine', 0.22, 0.28, 1174.66, 0.1);
      }
    }

    playButton() {
      this.playTone(620, 'sine', 0.06, 0.18, 780, 0);
    }

    playUnlock() {
      const chord = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      chord.forEach((n, idx) => {
        this.playTone(n, 'triangle', 0.18, 0.28, null, idx * 0.05);
      });
    }
  }

  ns.TRACK_INFO = TRACK_INFO;
  ns.AudioSystem = AudioSystem;
})(window.WormArena);
