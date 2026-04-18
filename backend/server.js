import express from 'express';
import cors from 'cors';
import * as db from './db.js';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('frontend'));

app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

app.post('/api/sessions', (req, res) => {
  try {
    const { duration_seconds } = req.body;
    if (!duration_seconds || typeof duration_seconds !== 'number' || duration_seconds <= 0) {
      return res.status(400).json({ success: false, error: 'Invalid duration. Must be a positive number.' });
    }
    const session = db.createSession(duration_seconds);
    res.status(201).json({ success: true, data: session });
  } catch (err) {
    console.error('Error creating session:', err);
    res.status(500).json({ success: false, error: 'Failed to create session' });
  }
});

app.get('/api/sessions', (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 50;
    const offset = (page - 1) * limit;
    
    if (limit < 1 || limit > 100) {
      return res.status(400).json({ success: false, error: 'Limit must be between 1 and 100' });
    }
    if (page < 1) {
      return res.status(400).json({ success: false, error: 'Page must be at least 1' });
    }
    
    const sessions = db.getSessionHistory(limit, offset);
    res.json({ success: true, data: sessions, meta: { page, limit, offset } });
  } catch (err) {
    console.error('Error fetching sessions:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch sessions' });
  }
});

app.get('/api/sessions/stats', (req, res) => {
  try {
    const stats = db.getSessionStats();
    res.json({ success: true, data: stats });
  } catch (err) {
    console.error('Error fetching stats:', err);
    res.status(500).json({ success: false, error: 'Failed to fetch statistics' });
  }
});

app.put('/api/sessions/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    if (isNaN(id)) {
      return res.status(400).json({ success: false, error: 'Invalid session ID' });
    }
    
    const data = {};
    if (req.body.is_completed !== undefined) {
      data.is_completed = Boolean(req.body.is_completed);
    }
    if (data.is_completed === true) {
      data.completed_at = new Date().toISOString();
    }
    
    const session = db.updateSession(id, data);
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }
    res.json({ success: true, data: session });
  } catch (err) {
    console.error('Error updating session:', err);
    res.status(500).json({ success: false, error: 'Failed to update session' });
  }
});

app.delete('/api/sessions', (req, res) => {
  try {
    db.clearHistory();
    res.json({ success: true, message: 'History cleared' });
  } catch (err) {
    console.error('Error clearing history:', err);
    res.status(500).json({ success: false, error: 'Failed to clear history' });
  }
});

app.use((req, res) => {
  res.status(404).json({ success: false, error: 'Route not found' });
});

app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ success: false, error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`ZenTimer server running on http://localhost:${PORT}`);
});