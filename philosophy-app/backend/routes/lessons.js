import { Router } from 'express';
import db from '../db.js';
import { getLevelForXP, LEVELS } from './users.js';

const router = Router();

// GET /api/lessons?userId=X — list all lessons with completion status
router.get('/', (req, res) => {
  const { userId } = req.query;

  const lessons = db.prepare(
    'SELECT id, school, title, sanskrit_term, english_meaning, xp_reward, display_order FROM lessons ORDER BY display_order'
  ).all();

  if (userId) {
    const progress = db.prepare(
      'SELECT lesson_id, completed, score FROM user_lesson_progress WHERE user_id = ?'
    ).all(userId);
    const progressMap = Object.fromEntries(progress.map(p => [p.lesson_id, p]));

    return res.json(lessons.map(l => ({
      ...l,
      completed: progressMap[l.id]?.completed === 1,
      score: progressMap[l.id]?.score ?? null,
    })));
  }

  res.json(lessons.map(l => ({ ...l, completed: false, score: null })));
});

// GET /api/lessons/:id — full lesson with questions (correct_option omitted)
router.get('/:id', (req, res) => {
  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  const questions = db.prepare(
    'SELECT id, question_text, option_a, option_b, option_c FROM questions WHERE lesson_id = ? ORDER BY id'
  ).all(lesson.id);

  res.json({ ...lesson, questions });
});

// POST /api/lessons/:id/complete — submit quiz answers and award XP
router.post('/:id/complete', (req, res) => {
  const { userId, answers } = req.body;
  if (!userId || !answers) {
    return res.status(400).json({ error: 'userId and answers are required' });
  }

  const lesson = db.prepare('SELECT * FROM lessons WHERE id = ?').get(req.params.id);
  if (!lesson) return res.status(404).json({ error: 'Lesson not found' });

  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
  if (!user) return res.status(404).json({ error: 'User not found' });

  // Check if already completed
  const existing = db.prepare(
    'SELECT * FROM user_lesson_progress WHERE user_id = ? AND lesson_id = ?'
  ).get(userId, lesson.id);

  if (existing?.completed) {
    const lvl = getLevelForXP(user.xp);
    return res.json({
      alreadyCompleted: true,
      xpEarned: 0,
      newXp: user.xp,
      newLevel: user.level,
      levelInfo: lvl,
      leveledUp: false,
      correctCount: existing.score,
    });
  }

  // Score the answers
  const questions = db.prepare(
    'SELECT id, correct_option, xp_reward FROM questions WHERE lesson_id = ?'
  ).all(lesson.id);

  let correctCount = 0;
  let xpFromAnswers = 0;
  for (const q of questions) {
    const submitted = answers[String(q.id)];
    if (submitted && submitted.toLowerCase() === q.correct_option.toLowerCase()) {
      correctCount++;
      xpFromAnswers += q.xp_reward;
    }
  }

  const xpEarned = lesson.xp_reward + xpFromAnswers;
  const newXp = user.xp + xpEarned;
  const oldLevel = getLevelForXP(user.xp);
  const newLvl = getLevelForXP(newXp);
  const leveledUp = newLvl.level > oldLevel.level;

  const complete = db.transaction(() => {
    db.prepare('UPDATE users SET xp = ?, level = ? WHERE id = ?').run(newXp, newLvl.level, userId);
    db.prepare(`
      INSERT INTO user_lesson_progress (user_id, lesson_id, completed, score, completed_at)
      VALUES (?, ?, 1, ?, CURRENT_TIMESTAMP)
      ON CONFLICT(user_id, lesson_id) DO UPDATE SET completed = 1, score = excluded.score, completed_at = excluded.completed_at
    `).run(userId, lesson.id, correctCount);
  });
  complete();

  res.json({
    alreadyCompleted: false,
    xpEarned,
    newXp,
    newLevel: newLvl.level,
    levelInfo: newLvl,
    leveledUp,
    correctCount,
    totalQuestions: questions.length,
    nextLevel: LEVELS.find(l => l.level === newLvl.level + 1) || null,
  });
});

export default router;
