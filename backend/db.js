import Database from 'better-sqlite3';
import fs from 'node:fs';
import path from 'node:path';

const dbDir = path.join(process.cwd(), 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'app.db');
const db = new Database(dbPath);
db.pragma('journal_mode = WAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS sessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    duration_seconds INTEGER NOT NULL,
    started_at TEXT,
    completed_at TEXT,
    is_completed INTEGER DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions(started_at);
`);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_sessions_is_completed ON sessions(is_completed);
`);

export function createSession(durationSeconds) {
  const stmt = db.prepare(`
    INSERT INTO sessions (duration_seconds, started_at, is_completed)
    VALUES (?, datetime('now'), 0)
  `);
  const info = stmt.run(durationSeconds);
  return getSessionById(info.lastInsertRowid);
}

export function getSessionById(id) {
  const stmt = db.prepare('SELECT * FROM sessions WHERE id = ?');
  return stmt.get(id);
}

export function updateSession(id, data) {
  const fields = [];
  const values = [];
  
  if (data.is_completed !== undefined) {
    fields.push('is_completed = ?');
    values.push(data.is_completed ? 1 : 0);
  }
  if (data.completed_at !== undefined) {
    fields.push('completed_at = ?');
    values.push(data.completed_at);
  }
  
  if (fields.length === 0) return null;
  
  fields.push("updated_at = datetime('now')");
  values.push(id);
  
  const stmt = db.prepare(`UPDATE sessions SET ${fields.join(', ')} WHERE id = ?`);
  stmt.run(...values);
  return getSessionById(id);
}

export function getSessionHistory(limit = 50, offset = 0) {
  const stmt = db.prepare(`
    SELECT * FROM sessions 
    ORDER BY started_at DESC 
    LIMIT ? OFFSET ?
  `);
  return stmt.all(limit, offset);
}

export function getSessionStats() {
  const completed = db.prepare(`
    SELECT COUNT(*) as count, SUM(duration_seconds) as total_seconds 
    FROM sessions 
    WHERE is_completed = 1
  `).get();
  
  const today = db.prepare(`
    SELECT COUNT(*) as count 
    FROM sessions 
    WHERE is_completed = 1 
    AND date(started_at) = date('now')
  `).get();

  const week = db.prepare(`
    SELECT COUNT(*) as count 
    FROM sessions 
    WHERE is_completed = 1 
    AND date(started_at) >= date('now', '-7 days')
  `).get();

  return {
    totalCompleted: completed.count || 0,
    totalSeconds: completed.total_seconds || 0,
    todayCompleted: today.count || 0,
    weekCompleted: week.count || 0
  };
}

export function clearHistory() {
  const stmt = db.prepare('DELETE FROM sessions');
  return stmt.run();
}

export default db;