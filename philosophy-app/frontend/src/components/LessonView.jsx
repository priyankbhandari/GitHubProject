export default function LessonView({ lesson, onStartQuiz, onBack }) {
  return (
    <div className="lesson-view">
      <div className="lesson-container">
        <button className="back-btn" onClick={onBack}>← Back</button>

        <div className="lesson-school-tag">{lesson.school}</div>
        <h1 className="lesson-title">{lesson.title}</h1>

        <div className="lesson-term-block">
          <span className="lesson-sanskrit">{lesson.sanskrit_term}</span>
          <span className="lesson-meaning">— {lesson.english_meaning}</span>
        </div>

        <blockquote className="lesson-quote">
          <p>"{lesson.quote}"</p>
          <cite>— {lesson.quote_attribution}</cite>
        </blockquote>

        <div className="lesson-divider" />

        <h2 className="lesson-life-heading">Life Lesson</h2>
        <p className="lesson-life-text">{lesson.life_lesson}</p>

        <div className="lesson-actions">
          <div className="lesson-xp-note">
            Complete the quiz to earn <strong>up to {lesson.xp_reward + lesson.questions.length * 20} XP</strong>
          </div>
          <button className="btn btn-primary" onClick={onStartQuiz}>
            Take the Quiz →
          </button>
        </div>
      </div>
    </div>
  );
}
