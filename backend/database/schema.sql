-- WORM ARENA - Relational Database Schema (PostgreSQL / SQLite Compatible)
-- Used for persistent online player profiles, server-verified leaderboards,
-- daily reward anti-cheat tracking, and cosmetic inventory synchronization.

CREATE TABLE IF NOT EXISTS players (
  player_id VARCHAR(32) PRIMARY KEY,
  username VARCHAR(32) NOT NULL,
  avatar VARCHAR(16) DEFAULT '🐉',
  title VARCHAR(64) DEFAULT 'Arena Challenger',
  badge VARCHAR(16) DEFAULT '🐍',
  coins INTEGER DEFAULT 500 CHECK (coins >= 0),
  xp INTEGER DEFAULT 0 CHECK (xp >= 0),
  level INTEGER DEFAULT 1 CHECK (level >= 1),
  login_streak INTEGER DEFAULT 1,
  last_login_claim_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS unlocked_cosmetics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id VARCHAR(32) NOT NULL,
  category VARCHAR(32) NOT NULL,
  item_id VARCHAR(64) NOT NULL,
  price_paid INTEGER DEFAULT 0,
  unlocked_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(player_id, category, item_id),
  FOREIGN KEY (player_id) REFERENCES players(player_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS leaderboard_scores (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id VARCHAR(32) NOT NULL,
  username VARCHAR(32) NOT NULL,
  game_mode VARCHAR(32) NOT NULL,
  arena_map VARCHAR(32) NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0),
  max_length INTEGER NOT NULL CHECK (max_length >= 10),
  kills INTEGER DEFAULT 0,
  survival_seconds INTEGER DEFAULT 0,
  server_verified BOOLEAN DEFAULT TRUE,
  recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (player_id) REFERENCES players(player_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_leaderboard_mode_score ON leaderboard_scores(game_mode, score DESC);
