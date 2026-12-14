/**
 * WORM ARENA – CINEMATIC 3D ULTIMATE EDITION
 * 8-Player Public & Private Multiplayer Network Engine
 *
 * Supports:
 * - Public Matchmaking (up to 8 real players per room)
 * - Private Room Creation & Joining with unique 6-character Room Codes
 * - Host Controls, Player Ready List, Reconnection Tokens & Rate Limiting
 * - Client-Side Interpolation, Ping/Pong Latency Measurement & Server-Authoritative Reconciliation
 */
window.WormArena = window.WormArena || {};

(function(ns) {
  'use strict';

  class NetworkAdapter {
    constructor(storage = null) {
      this.storage = storage;
      this.mode = 'local_ai'; // 'local_ai' | 'websocket'
      this.roomType = 'public'; // 'public' | 'private'
      this.roomCode = '';
      this.maxPlayersPerRoom = 8;
      this.isHost = false;
      this.connected = false;
      this.localPlayerId = null;
      this.socket = null;
      this.serverUrl = (typeof window !== 'undefined' && window.WORM_ARENA_SERVER_URL) || 'ws://localhost:8080';
      this.latencyMs = 0;
      this.pingIntervalId = null;
      this.reconnectToken = 'rc_' + Math.random().toString(36).slice(2, 10);
      this.lastInputSentAt = 0;
      this.roomPlayers = [];
      this.remoteSnapshots = new Map();
      this.onLobbyUpdate = null;
    }

    getStatusLabel() {
      if (this.connected && this.mode === 'websocket') {
        return `Online 3D ${this.roomType.toUpperCase()} Room [${this.roomCode}] (${this.roomPlayers.length}/${this.maxPlayersPerRoom} Players • ${this.latencyMs}ms)`;
      }
      if (this.roomCode) {
        return `3D Lobby [${this.roomCode}] (${this.roomPlayers.length}/${this.maxPlayersPerRoom} Slots • AI Fillers Labeled [AI])`;
      }
      return 'Cinematic 3D Landscape Arena • 8-Player Multiplayer Ready (Offline AI Fallback Active)';
    }

    generateRoomCode() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 6; i++) {
        code += chars.charAt(Math.floor(Math.random() * chars.length));
      }
      return code;
    }

    getSyncedCosmeticPayload() {
      if (!this.storage) {
        return {
          skin: 'emerald_viper',
          eyeStyle: 'classic',
          faceStyle: 'happy',
          accessory: 'none',
          pattern: 'skin_default',
          glowTrail: 'glow_default',
          specialFx: '',
          badge: '🐍',
          title: 'Arena Challenger'
        };
      }
      return this.storage.getValidatedLoadout();
    }

    /**
     * Creates a Private 8-Player Room and generates a unique 6-character code.
     */
    createPrivateRoom() {
      this.roomType = 'private';
      this.roomCode = this.generateRoomCode();
      this.isHost = true;
      const pName = (this.storage && this.storage.data.playerName) || 'NovaWorm';
      const pBadge = (this.storage && this.storage.data.selectedBadge) || '🐍';

      this.roomPlayers = [
        { id: 'host_player', name: `${pBadge} ${pName} (Host)`, isHuman: true, isHost: true, ready: true }
      ];
      this.tryConnectBackend();
      if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
      return this.roomCode;
    }

    /**
     * Joins an existing Private Room by 6-character code.
     */
    joinPrivateRoom(code) {
      const clean = String(code || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 6);
      if (clean.length < 4) {
        return { ok: false, reason: 'Enter a valid 4–6 character Room Code.' };
      }
      this.roomType = 'private';
      this.roomCode = clean;
      this.isHost = false;
      const pName = (this.storage && this.storage.data.playerName) || 'NovaWorm';
      const pBadge = (this.storage && this.storage.data.selectedBadge) || '🐍';

      this.roomPlayers = [
        { id: 'player_self', name: `${pBadge} ${pName} (You)`, isHuman: true, isHost: false, ready: true }
      ];
      this.tryConnectBackend();
      if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
      return { ok: true, roomCode: this.roomCode };
    }

    /**
     * Enters Public 8-Player Matchmaking queue.
     */
    joinPublicMatchmaking() {
      this.roomType = 'public';
      this.roomCode = 'PUB-' + Math.floor(100 + Math.random() * 899);
      this.isHost = true;
      const pName = (this.storage && this.storage.data.playerName) || 'NovaWorm';
      const pBadge = (this.storage && this.storage.data.selectedBadge) || '🐍';

      this.roomPlayers = [
        { id: 'player_self', name: `${pBadge} ${pName} (You)`, isHuman: true, isHost: true, ready: true }
      ];
      // Fill remaining slots up to 8 with clearly-labeled [AI] bots until real players join via WebSocket
      const aiFillNames = ['VortexByte [AI]', 'PyroViper [AI]', 'NebulaFang [AI]', 'JadeCoil [AI]', 'HyperNova [AI]', 'FrostBite [AI]', 'VoltSerpent [AI]'];
      for (let i = 0; i < 7; i++) {
        this.roomPlayers.push({
          id: 'ai_slot_' + i,
          name: `🤖 ${aiFillNames[i]}`,
          isHuman: false,
          isAi: true,
          ready: true
        });
      }
      this.tryConnectBackend();
      if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
      return this.roomCode;
    }

    leaveRoom() {
      this.roomCode = '';
      this.roomPlayers = [];
      this.remoteSnapshots.clear();
      if (this.pingIntervalId) {
        clearInterval(this.pingIntervalId);
        this.pingIntervalId = null;
      }
      if (this.socket) {
        try { this.socket.close(); } catch (e) {}
        this.socket = null;
      }
      this.connected = false;
      this.mode = 'local_ai';
      if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
    }

    getLobbyState() {
      return {
        roomType: this.roomType,
        roomCode: this.roomCode,
        isHost: this.isHost,
        connected: this.connected,
        latencyMs: this.latencyMs,
        maxPlayers: this.maxPlayersPerRoom,
        players: this.roomPlayers
      };
    }

    /**
     * Server URL tharvto. Priority: argument > window.WORM_ARENA_SERVER_URL > this.serverUrl.
     * Page https:// varun aali tar ws:// chalta nahi (mixed content block hoto),
     * mhanun tithun wss:// madhe badalun ghetla jato.
     */
    getServerUrl(override) {
      const candidate = override || this.serverUrl;
      if (!candidate) {
        return '';
      }
      const loc = (typeof window !== 'undefined' && window.location) ? window.location : null;
      if (!loc || !loc.protocol) {
        return candidate;
      }
      if (loc.protocol === 'https:' && /^ws:\/\//i.test(candidate)) {
        return 'wss://' + candidate.slice(5);
      }
      return candidate;
    }

    tryConnectBackend(url) {
      const target = this.getServerUrl(url);
      this.serverUrl = target;
      if (!target) {
        this.connected = false;
        this.mode = 'local_ai';
        return;
      }
      const proto = (typeof window !== 'undefined' && window.location && window.location.protocol) ? window.location.protocol : '';
      if (proto !== 'http:' && proto !== 'https:' && !window.WORM_ARENA_WS_ENABLED) {
        this.connected = false;
        this.mode = 'local_ai';
        return;
      }
      try {
        if (this.socket) {
          try { this.socket.close(); } catch (e) {}
        }
        this.socket = new WebSocket(target);
        this.socket.onopen = () => {
          this.connected = true;
          this.mode = 'websocket';
          this.socket.send(JSON.stringify({
            type: 'join_room',
            roomType: this.roomType,
            roomCode: this.roomCode,
            reconnectToken: this.reconnectToken,
            playerName: this.storage ? this.storage.data.playerName : 'NovaWorm',
            loadout: this.getSyncedCosmeticPayload(),
            ownedSkins: this.storage ? this.storage.data.unlockedSkins : ['emerald_viper']
          }));

          if (this.pingIntervalId) clearInterval(this.pingIntervalId);
          this.pingIntervalId = setInterval(() => {
            if (this.socket && this.socket.readyState === 1) {
              this.socket.send(JSON.stringify({ type: 'ping', ts: Date.now() }));
            }
          }, 2000);

          if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
        };
        this.socket.onmessage = (event) => {
          try {
            const packet = JSON.parse(event.data);
            if (packet.type === 'welcome') {
              this.localPlayerId = packet.playerId;
            } else if (packet.type === 'pong') {
              this.latencyMs = Math.max(1, Date.now() - Number(packet.clientTs || Date.now()));
              if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
            } else if (packet.type === 'room_state' && Array.isArray(packet.players)) {
              this.roomCode = packet.roomCode || this.roomCode;
              this.roomPlayers = packet.players;
              const selfEntry = packet.players.find(p => p.id === this.localPlayerId);
              if (selfEntry) this.isHost = Boolean(selfEntry.isHost);
              if (this.onLobbyUpdate) this.onLobbyUpdate(this.getLobbyState());
            } else if (packet.type === 'state_snapshot' && Array.isArray(packet.payload)) {
              const activeIds = new Set();
              packet.payload.forEach(p => {
                if (p.id === this.localPlayerId) return;
                activeIds.add(p.id);
                this.remoteSnapshots.set(p.id, {
                  ...p,
                  receivedAt: performance.now()
                });
              });
              for (const existingId of this.remoteSnapshots.keys()) {
                if (!activeIds.has(existingId)) {
                  this.remoteSnapshots.delete(existingId);
                }
              }
            }
          } catch (e) {}
        };
        this.socket.onerror = () => {
          this.connected = false;
          this.mode = 'local_ai';
        };
        this.socket.onclose = () => {
          this.connected = false;
          this.mode = 'local_ai';
          if (this.pingIntervalId) {
            clearInterval(this.pingIntervalId);
            this.pingIntervalId = null;
          }
        };
      } catch (e) {
        this.connected = false;
        this.mode = 'local_ai';
      }
    }

    sendPlayerInput(angle, isBoosting, player = null) {
      const now = performance.now();
      // Rate limit network input packets to 20Hz (every 50ms)
      if (now - this.lastInputSentAt < 50) return;
      this.lastInputSentAt = now;

      if (this.mode === 'websocket' && this.connected && this.socket && this.socket.readyState === 1) {
        this.socket.send(JSON.stringify({
          type: 'input',
          angle: Number(angle.toFixed(4)),
          boost: Boolean(isBoosting),
          x: player ? Math.round(player.x) : undefined,
          y: player ? Math.round(player.y) : undefined,
          score: player ? Math.floor(player.score) : undefined,
          length: player ? Math.floor(player.length) : undefined,
          loadout: this.getSyncedCosmeticPayload(),
          ts: Date.now()
        }));
      }
    }

    sendFoodEaten(points = 15) {
      if (this.mode === 'websocket' && this.connected && this.socket && this.socket.readyState === 1) {
        this.socket.send(JSON.stringify({
          type: 'eat_food',
          points: Number(points)
        }));
      }
    }
  }

  ns.NetworkAdapter = NetworkAdapter;
})(window.WormArena);
