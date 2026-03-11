import { Router } from 'express';
import db from '../db.js';

const router = Router();

const LEVELS = [
  { level: 1, title: 'Shishya',     meaning: 'Student',      xpRequired: 0    },
  { level: 2, title: 'Brahmachari', meaning: 'Seeker',       xpRequired: 150  },
  { level: 3, title: 'Sadhaka',     meaning: 'Practitioner', xpRequired: 400  },
  { level: 4, title: 'Yogi',        meaning: 'Adept',        xpRequired: 750  },
  { level: 5, title: 'Guru',        meaning: 'Teacher',      xpRequired: 1200 },
  { level: 6, title: 'Acharya',     meaning: 'Master',       xpRequired: 2000 },
];

export function getLevelForXP(xp) {
  let current = LEVELS[0];
  for (const lvl of LEVELS) {
    if (xp >= lvl.xpRequired) current = lvl;
    else break;
  }
  return current;
}

// POST /api/users — create or retrieve user by username
router.post('/', (req, res) => {
  const { username } = req.body;
  if (!username || typeof username !== 'string' || !username.trim()) {
    return res.status(400).json({ error: 'username is required' });
  }
  const name = username.trim();

  const existing = db.prepare('SELECT * FROM users WHERE username = ?').get(name);
  if (existing) {
    const lvl = getLevelForXP(existing.xp);
    return res.json({ ...existing, levelInfo: lvl });
  }

  const result = db.prepare('INSERT INTO users (username) VALUES (?)').run(name);
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(result.lastInsertRowid);
  const lvl = getLevelForXP(user.xp);
  res.status(201).json({ ...user, levelInfo: lvl });
});

// GET /api/users/:id — get user profile with progress
router.get('/:id', (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const progress = db.prepare(
    'SELECT lesson_id, completed, score, completed_at FROM user_lesson_progress WHERE user_id = ?'
  ).all(user.id);

  const lvl = getLevelForXP(user.xp);
  res.json({ ...user, levelInfo: lvl, levels: LEVELS, progress });
});

export { LEVELS };
export default router;
