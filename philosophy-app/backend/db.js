import Database from 'better-sqlite3';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
const db = new Database(join(__dirname, 'philosophy.db'));

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');

// Create schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    xp INTEGER DEFAULT 0,
    level INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS lessons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    school TEXT NOT NULL,
    title TEXT NOT NULL,
    sanskrit_term TEXT NOT NULL,
    english_meaning TEXT NOT NULL,
    quote TEXT NOT NULL,
    quote_attribution TEXT NOT NULL,
    life_lesson TEXT NOT NULL,
    xp_reward INTEGER DEFAULT 50,
    display_order INTEGER
  );

  CREATE TABLE IF NOT EXISTS questions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    lesson_id INTEGER NOT NULL REFERENCES lessons(id),
    question_text TEXT NOT NULL,
    option_a TEXT NOT NULL,
    option_b TEXT NOT NULL,
    option_c TEXT NOT NULL,
    correct_option TEXT NOT NULL,
    xp_reward INTEGER DEFAULT 20
  );

  CREATE TABLE IF NOT EXISTS user_lesson_progress (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    lesson_id INTEGER NOT NULL REFERENCES lessons(id),
    completed INTEGER DEFAULT 0,
    score INTEGER DEFAULT 0,
    completed_at DATETIME,
    UNIQUE(user_id, lesson_id)
  );
`);

// Seed lessons if empty
const lessonCount = db.prepare('SELECT COUNT(*) as count FROM lessons').get();
if (lessonCount.count === 0) {
  const insertLesson = db.prepare(`
    INSERT INTO lessons (school, title, sanskrit_term, english_meaning, quote, quote_attribution, life_lesson, xp_reward, display_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, 50, ?)
  `);

  const insertQuestion = db.prepare(`
    INSERT INTO questions (lesson_id, question_text, option_a, option_b, option_c, correct_option, xp_reward)
    VALUES (?, ?, ?, ?, ?, ?, 20)
  `);

  const seedAll = db.transaction(() => {
    // Lesson 1: Nishkama Karma
    const l1 = insertLesson.run(
      'Bhagavad Gita',
      'The Path of Selfless Action',
      'Nishkama Karma',
      'Desireless Action',
      'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
      'Bhagavad Gita 2.47',
      'Act with full effort in whatever you do, but release attachment to outcomes. Worry about the quality of your effort, not whether you win or lose. This frees you from anxiety and allows you to work with clarity and purpose.',
      1
    );
    insertQuestion.run(l1.lastInsertRowid,
      'According to Nishkama Karma, what should your primary focus be?',
      'The reward you will receive',
      'The quality of your effort and action',
      'How others will perceive your work',
      'b'
    );
    insertQuestion.run(l1.lastInsertRowid,
      'Which of these best reflects the teaching of Nishkama Karma in daily life?',
      'Avoid all actions that do not guarantee success',
      'Only act when you are sure of a good outcome',
      'Study hard for the love of learning, not just for grades',
      'c'
    );

    // Lesson 2: Tat Tvam Asi
    const l2 = insertLesson.run(
      'Advaita Vedanta',
      'You Are That',
      'Tat Tvam Asi',
      'That Thou Art',
      'Tat tvam asi — the individual self (Atman) is identical with the ultimate reality (Brahman).',
      'Chandogya Upanishad 6.8.7',
      'The sense of separation between you and others is an illusion (Maya). At the deepest level, the same consciousness underlies all beings. Practicing this insight cultivates empathy — when you hurt another, you hurt yourself.',
      2
    );
    insertQuestion.run(l2.lastInsertRowid,
      'What does "Tat Tvam Asi" literally mean?',
      'Truth is eternal',
      'That thou art',
      'Self is supreme',
      'b'
    );
    insertQuestion.run(l2.lastInsertRowid,
      'The practical life lesson of Advaita Vedanta is:',
      'Assert your individuality above all else',
      'Empathy flows naturally when you see yourself in others',
      'Detach from all relationships',
      'b'
    );

    // Lesson 3: Chitta Vritti Nirodha
    const l3 = insertLesson.run(
      'Yoga Sutras of Patanjali',
      'Stilling the Mind',
      'Chitta Vritti Nirodha',
      'Cessation of the Fluctuations of the Mind',
      'Yogas chitta vritti nirodhah — Yoga is the cessation of the fluctuations of the mind.',
      'Yoga Sutras 1.2',
      'The mind constantly churns with thoughts, worries, and desires. When you can quiet this noise through breath, meditation, or focused attention, your true self becomes clear — like seeing the bottom of a lake when the water is perfectly still.',
      3
    );
    insertQuestion.run(l3.lastInsertRowid,
      'According to Patanjali, what is Yoga fundamentally about?',
      'Physical flexibility and exercise',
      'Achieving spiritual enlightenment instantly',
      'Quieting the constant fluctuations of the mind',
      'c'
    );
    insertQuestion.run(l3.lastInsertRowid,
      'How can you apply Chitta Vritti Nirodha in a stressful moment?',
      'React immediately and forcefully to assert yourself',
      'Pause, take slow breaths, and observe your thoughts before responding',
      'Distract yourself with entertainment until the feeling passes',
      'b'
    );

    // Lesson 4: Pramana
    const l4 = insertLesson.run(
      'Nyaya Philosophy',
      'The Sources of Valid Knowledge',
      'Pramana',
      'Valid Source of Knowledge',
      'Pratyaksha, Anumana, Upamana, Shabda — perception, inference, comparison, and testimony are the four valid sources of knowledge.',
      'Nyaya Sutras 1.1.3',
      'Not all beliefs are equally valid. Before accepting something as true, examine how you know it: Did you directly observe it? Can you logically infer it? Is it from a reliable source? Applying Pramana helps you avoid misinformation and make wiser decisions.',
      4
    );
    insertQuestion.run(l4.lastInsertRowid,
      'Which of the four Pramanas involves drawing conclusions from evidence?',
      'Pratyaksha (perception)',
      'Anumana (inference)',
      'Shabda (testimony)',
      'b'
    );
    insertQuestion.run(l4.lastInsertRowid,
      'How does the Nyaya approach to Pramana help in everyday life?',
      'It teaches us to trust our gut feelings above all else',
      'It encourages blind faith in authorities and traditions',
      'It provides a framework to verify claims before believing them',
      'c'
    );

    // Lesson 5: Purusha-Prakriti
    const l5 = insertLesson.run(
      'Samkhya Philosophy',
      'Consciousness and Nature',
      'Purusha-Prakriti Viveka',
      'Discrimination between Consciousness and Matter',
      'Purusha is the eternal witness — pure consciousness. Prakriti is all of nature, including the body and mind.',
      'Samkhya Karika 19',
      'You are not your thoughts, emotions, or body — these belong to Prakriti (matter). You are the witnessing consciousness (Purusha) that observes them. This insight reduces suffering: when you feel angry, you can observe the anger rather than being consumed by it.',
      5
    );
    insertQuestion.run(l5.lastInsertRowid,
      'In Samkhya philosophy, what is Purusha?',
      'The physical body and its sensations',
      'The five elements of nature',
      'Pure, unchanging witnessing consciousness',
      'c'
    );
    insertQuestion.run(l5.lastInsertRowid,
      'How does the Samkhya distinction between Purusha and Prakriti help with emotions like anger?',
      'It tells you to suppress all emotions completely',
      'You can observe the emotion as belonging to Prakriti rather than identifying with it',
      'It teaches that emotions are divine and should be expressed freely',
      'b'
    );

    // Lesson 6: Aham Brahmasmi
    const l6 = insertLesson.run(
      'Upanishads',
      'I Am the Infinite',
      'Aham Brahmasmi',
      'I Am Brahman',
      'Aham Brahmasmi — This Self is Brahman. Knowing this, one goes beyond death.',
      'Brihadaranyaka Upanishad 1.4.10',
      'Your true nature is not limited to your name, your job, your fears, or your history. At the deepest level, you are connected to the infinite ground of being itself. This is not arrogance — it is the recognition that you are fundamentally worthy, whole, and unbroken regardless of circumstances.',
      6
    );
    insertQuestion.run(l6.lastInsertRowid,
      'What does "Aham Brahmasmi" express about the nature of the self?',
      'That the ego should be celebrated above all else',
      'That the individual self is identical with infinite consciousness',
      'That the self is an illusion to be destroyed',
      'b'
    );
    insertQuestion.run(l6.lastInsertRowid,
      'The practical insight of "Aham Brahmasmi" in daily life is:',
      'You are defined entirely by your achievements and failures',
      'Your worth depends on others\' approval and validation',
      'Your deepest nature is whole and worthy regardless of circumstances',
      'c'
    );
  });

  seedAll();
  console.log('Database seeded with 6 lessons and 12 questions.');
}

export default db;
