const LEVELS = [
  { level: 1, title: 'Shishya',     meaning: 'Student',      xpRequired: 0    },
  { level: 2, title: 'Brahmachari', meaning: 'Seeker',       xpRequired: 150  },
  { level: 3, title: 'Sadhaka',     meaning: 'Practitioner', xpRequired: 400  },
  { level: 4, title: 'Yogi',        meaning: 'Adept',        xpRequired: 750  },
  { level: 5, title: 'Guru',        meaning: 'Teacher',      xpRequired: 1200 },
  { level: 6, title: 'Acharya',     meaning: 'Master',       xpRequired: 2000 },
];

export default function XPBar({ xp, level }) {
  const currentLevel = LEVELS.find(l => l.level === level) || LEVELS[0];
  const nextLevel = LEVELS.find(l => l.level === level + 1);

  const xpIntoLevel = xp - currentLevel.xpRequired;
  const xpNeeded = nextLevel ? nextLevel.xpRequired - currentLevel.xpRequired : 1;
  const progress = nextLevel ? Math.min(100, (xpIntoLevel / xpNeeded) * 100) : 100;

  return (
    <div className="xp-bar-container">
      <div className="xp-bar-header">
        <span className="xp-level-badge">
          Lv.{level} — {currentLevel.title}
          <span className="xp-level-meaning">({currentLevel.meaning})</span>
        </span>
        <span className="xp-count">
          {xp} XP
          {nextLevel && <span className="xp-next"> · {nextLevel.xpRequired - xp} to {nextLevel.title}</span>}
          {!nextLevel && <span className="xp-next"> · Max level!</span>}
        </span>
      </div>
      <div className="xp-bar-track">
        <div
          className="xp-bar-fill"
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
