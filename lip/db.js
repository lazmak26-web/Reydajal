'use strict';
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

const file = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'vault.db');
fs.mkdirSync(path.dirname(file), { recursive: true });

const db = new Database(file);
db.pragma('journal_mode = WAL');
db.pragma('busy_timeout = 5000');

db.exec(`
  CREATE TABLE IF NOT EXISTS wallets (
    wallet TEXT PRIMARY KEY,
    left INTEGER NOT NULL,
    reset_at INTEGER,
    drained INTEGER NOT NULL DEFAULT 0,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS plans (
    nonce TEXT PRIMARY KEY,
    wallet TEXT NOT NULL,
    kind TEXT NOT NULL,
    steps TEXT NOT NULL,
    cursor INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS tickets (
    token TEXT PRIMARY KEY,
    wallet TEXT NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS paid (
    wallet TEXT PRIMARY KEY,
    cycle INTEGER NOT NULL DEFAULT 0,
    at INTEGER NOT NULL
  );
`);

module.exports = {
  db,
  getWallet: (w) => db.prepare('SELECT * FROM wallets WHERE wallet = ?').get(w),
  upsertWallet: db.prepare(`
    INSERT INTO wallets (wallet, left, reset_at, updated_at) VALUES (?, ?, ?, ?)
    ON CONFLICT(wallet) DO UPDATE SET
      left = excluded.left, reset_at = excluded.reset_at, updated_at = excluded.updated_at
  `),
  markDrained: db.prepare('UPDATE wallets SET drained = 1, updated_at = ? WHERE wallet = ?'),

  putPlan: db.prepare('INSERT INTO plans (nonce, wallet, kind, steps, created_at) VALUES (?, ?, ?, ?, ?)'),
  getPlan: db.prepare('SELECT * FROM plans WHERE nonce = ?'),
  bumpPlan: db.prepare('UPDATE plans SET cursor = cursor + 1 WHERE nonce = ?'),
  prunePlans: db.prepare('DELETE FROM plans WHERE created_at < ?'),

  putTicket: db.prepare('INSERT INTO tickets (token, wallet, expires_at) VALUES (?, ?, ?)'),
  takeTicket: db.prepare('SELECT * FROM tickets WHERE token = ?'),
  useTicket: db.prepare('UPDATE tickets SET used = 1 WHERE token = ?'),
  pruneTickets: db.prepare('DELETE FROM tickets WHERE expires_at < ?'),

  getPaid: db.prepare('SELECT * FROM paid WHERE wallet = ?'),
  setPaid: db.prepare(`
    INSERT INTO paid (wallet, cycle, at) VALUES (?, ?, ?)
    ON CONFLICT(wallet) DO UPDATE SET cycle = excluded.cycle, at = excluded.at
  `),
  clearPaid: db.prepare('DELETE FROM paid WHERE wallet = ?'),
};