import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbDir = path.join(__dirname, 'data');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const dbPath = path.join(dbDir, 'app.db');
const db = new Database(dbPath);

// Check if data already exists
const count = db.prepare('SELECT COUNT(*) as count FROM sessions').get();
if (count.count > 0) {
  console.log('Data already seeded, skipping...');
  db.close();
  process.exit(0);
}

// Helper function to generate ISO datetime string
function daysAgo(days, hours = 0, minutes = 0) {
  const date = new Date();
  date.setDate(date.getDate() - days);
  date.setHours(hours, minutes, 0, 0);
  return date.toISOString().slice(0, 19).replace('T', ' ');
}

// Sample session data - realistic productivity/focus sessions
const sessions = [
  // Today's sessions
  { duration_seconds: 1500, started_at: daysAgo(0, 9, 15), completed_at: daysAgo(0, 9, 40), is_completed: 1 },
  { duration_seconds: 300, started_at: daysAgo(0, 10, 0), completed_at: daysAgo(0, 10, 5), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(0, 11, 30), completed_at: daysAgo(0, 11, 55), is_completed: 1 },
  { duration_seconds: 600, started_at: daysAgo(0, 14, 0), completed_at: null, is_completed: 0 },
  
  // Yesterday
  { duration_seconds: 1500, started_at: daysAgo(1, 8, 30), completed_at: daysAgo(1, 8, 55), is_completed: 1 },
  { duration_seconds: 600, started_at: daysAgo(1, 10, 15), completed_at: daysAgo(1, 10, 25), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(1, 13, 0), completed_at: daysAgo(1, 13, 25), is_completed: 1 },
  { duration_seconds: 300, started_at: daysAgo(1, 15, 45), completed_at: null, is_completed: 0 },
  
  // 2 days ago
  { duration_seconds: 900, started_at: daysAgo(2, 9, 0), completed_at: daysAgo(2, 9, 15), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(2, 11, 0), completed_at: daysAgo(2, 11, 25), is_completed: 1 },
  
  // 3 days ago
  { duration_seconds: 300, started_at: daysAgo(3, 8, 0), completed_at: daysAgo(3, 8, 5), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(3, 9, 30), completed_at: daysAgo(3, 9, 55), is_completed: 1 },
  { duration_seconds: 600, started_at: daysAgo(3, 14, 0), completed_at: daysAgo(3, 14, 10), is_completed: 1 },
  
  // 4 days ago
  { duration_seconds: 1500, started_at: daysAgo(4, 10, 0), completed_at: daysAgo(4, 10, 25), is_completed: 1 },
  
  // 5 days ago
  { duration_seconds: 900, started_at: daysAgo(5, 9, 15), completed_at: daysAgo(5, 9, 30), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(5, 13, 0), completed_at: null, is_completed: 0 },
  
  // 7 days ago
  { duration_seconds: 600, started_at: daysAgo(7, 8, 30), completed_at: daysAgo(7, 8, 40), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(7, 10, 0), completed_at: daysAgo(7, 10, 25), is_completed: 1 },
  
  // 10 days ago
  { duration_seconds: 300, started_at: daysAgo(10, 14, 0), completed_at: daysAgo(10, 14, 5), is_completed: 1 },
  { duration_seconds: 1500, started_at: daysAgo(10, 15, 30), completed_at: daysAgo(10, 15, 55), is_completed: 1 },
  
  // 12 days ago
  { duration_seconds: 900, started_at: daysAgo(12, 9, 0), completed_at: daysAgo(12, 9, 15), is_completed: 1 },
  
  // 14 days ago
  { duration_seconds: 1500, started_at: daysAgo(14, 11, 0), completed_at: daysAgo(14, 11, 25), is_completed: 1 },
  { duration_seconds: 600, started_at: daysAgo(14, 14, 30), completed_at: null, is_completed: 0 },
  
  // 18 days ago
  { duration_seconds: 300, started_at: daysAgo(18, 10, 0), completed_at: daysAgo(18, 10, 5), is_completed: 1 },
  
  // 21 days ago
  { duration_seconds: 1500, started_at: daysAgo(21, 9, 0), completed_at: daysAgo(21, 9, 25), is_completed: 1 },
  { duration_seconds: 900, started_at: daysAgo(21, 13, 0), completed_at: daysAgo(21, 13, 15), is_completed: 1 },
  
  // 25 days ago
  { duration_seconds: 600, started_at: daysAgo(25, 11, 30), completed_at: daysAgo(25, 11, 40), is_completed: 1 },
  
  // 28 days ago
  { duration_seconds: 1500, started_at: daysAgo(28, 8, 0), completed_at: daysAgo(28, 8, 25), is_completed: 1 },
  
  // 30 days ago
  { duration_seconds: 300, started_at: daysAgo(30, 15, 0), completed_at: daysAgo(30, 15, 5), is_completed: 1 },
];

const insertAll = db.transaction(() => {
  const stmt = db.prepare(`
    INSERT INTO sessions (duration_seconds, started_at, completed_at, is_completed, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  for (const session of sessions) {
    const createdAt = session.started_at;
    const updatedAt = session.is_completed && session.completed_at 
      ? session.completed_at 
      : createdAt;
    
    stmt.run(
      session.duration_seconds,
      session.started_at,
      session.completed_at,
      session.is_completed,
      createdAt,
      updatedAt
    );
  }
});

insertAll();

const finalCount = db.prepare('SELECT COUNT(*) as count FROM sessions').get();
const completedCount = db.prepare('SELECT COUNT(*) as count FROM sessions WHERE is_completed = 1').get();
const totalSeconds = db.prepare('SELECT SUM(duration_seconds) as total FROM sessions WHERE is_completed = 1').get();

console.log(`Seeded: ${finalCount.count} sessions (${completedCount.count} completed)`);
console.log(`Total focus time: ${Math.round(totalSeconds.total / 60)} minutes`);

db.close();