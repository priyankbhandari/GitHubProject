import XPBar from './XPBar.jsx';

const SCHOOL_COLORS = {
  'Bhagavad Gita':          '#c0392b',
  'Advaita Vedanta':        '#8e44ad',
  'Yoga Sutras of Patanjali': '#27ae60',
  'Nyaya Philosophy':       '#2980b9',
  'Samkhya Philosophy':     '#e67e22',
  'Upanishads':             '#16a085',
};

export default function Dashboard({ user, lessons, onSelectLesson }) {
  const levelInfo = user.levelInfo || { title: 'Shishya', meaning: 'Student' };
  const completedCount = lessons.filter(l => l.completed).length;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-brand">
          <span className="header-logo">🪔</span>
          <span className="header-title">Jnana Path</span>
        </div>
        <div className="header-user">
          <span className="header-username">{user.username}</span>
        </div>
      </header>

      <main className="dashboard-main">
        <section className="profile-section">
          <div className="profile-level-badge">
            <span className="badge-level">Level {user.level}</span>
            <span className="badge-title">{levelInfo.title}</span>
            <span className="badge-meaning">{levelInfo.meaning}</span>
          </div>
          <XPBar xp={user.xp} level={user.level} />
          <p className="progress-summary">
            {completedCount} of {lessons.length} lessons completed
          </p>
        </section>

        <section className="lessons-section">
          <h2 className="section-heading">Lessons</h2>
          <div className="lessons-grid">
            {lessons.map(lesson => {
              const color = SCHOOL_COLORS[lesson.school] || '#555';
              return (
                <button
                  key={lesson.id}
                  className={`lesson-card ${lesson.completed ? 'lesson-card--completed' : ''}`}
                  onClick={() => onSelectLesson(lesson)}
                >
                  <div className="lesson-card-school" style={{ color }}>
                    {lesson.school}
                  </div>
                  <div className="lesson-card-title">{lesson.title}</div>
                  <div className="lesson-card-term">{lesson.sanskrit_term}</div>
                  <div className="lesson-card-footer">
                    <span className="lesson-card-xp">+{lesson.xp_reward} XP</span>
                    {lesson.completed && (
                      <span className="lesson-card-done">
                        ✓ {lesson.score !== null ? `${lesson.score}/2` : 'done'}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
