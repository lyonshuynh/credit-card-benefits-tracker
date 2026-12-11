import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  name TEXT NOT NULL DEFAULT '',
  password_hash TEXT NOT NULL,
  goal TEXT NOT NULL DEFAULT 'economy_travel',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_cards (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id TEXT NOT NULL,
  nickname TEXT NOT NULL DEFAULT '',
  custom_name TEXT,
  fee_override REAL,
  program_override TEXT,
  points_balance INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_user_cards_user ON user_cards(user_id);

CREATE TABLE IF NOT EXISTS benefit_settings (
  user_card_id INTEGER NOT NULL REFERENCES user_cards(id) ON DELETE CASCADE,
  benefit_key TEXT NOT NULL,
  included INTEGER,
  amount_override REAL,
  PRIMARY KEY (user_card_id, benefit_key)
);

CREATE TABLE IF NOT EXISTS custom_benefits (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_card_id INTEGER NOT NULL REFERENCES user_cards(id) ON DELETE CASCADE,
  benefit_key TEXT NOT NULL,
  name TEXT NOT NULL,
  amount REAL NOT NULL,
  frequency TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'other',
  description TEXT,
  UNIQUE (user_card_id, benefit_key)
);

CREATE TABLE IF NOT EXISTS benefit_usage (
  user_card_id INTEGER NOT NULL REFERENCES user_cards(id) ON DELETE CASCADE,
  benefit_key TEXT NOT NULL,
  year INTEGER NOT NULL,
  period INTEGER NOT NULL,
  amount REAL NOT NULL,
  note TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_card_id, benefit_key, year, period)
);

CREATE TABLE IF NOT EXISTS program_settings (
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  program_id TEXT NOT NULL,
  cpp REAL,
  PRIMARY KEY (user_id, program_id)
);
`;

declare global {
  // eslint-disable-next-line no-var
  var __db: Database.Database | undefined;
}

export function db(): Database.Database {
  if (!globalThis.__db) {
    const file = process.env.DATABASE_PATH || path.join(process.cwd(), "data", "app.db");
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const conn = new Database(file);
    conn.pragma("journal_mode = WAL");
    conn.pragma("foreign_keys = ON");
    conn.exec(SCHEMA);
    globalThis.__db = conn;
  }
  return globalThis.__db;
}
