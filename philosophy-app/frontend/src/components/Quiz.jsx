import { useState } from 'react';

export default function Quiz({ lesson, userId, onComplete, onBack }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [selected, setSelected] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const questions = lesson.questions;
  const current = questions[currentIndex];
  const isLast = currentIndex === questions.length - 1;

  const OPTIONS = [
    { key: 'a', label: 'A', text: current.option_a },
    { key: 'b', label: 'B', text: current.option_b },
    { key: 'c', label: 'C', text: current.option_c },
  ];

  function handleSelect(key) {
    setSelected(key);
  }

  function handleNext() {
    if (!selected) return;
    const updatedAnswers = { ...answers, [current.id]: selected };
    setAnswers(updatedAnswers);
    setSelected(null);

    if (isLast) {
      submitQuiz(updatedAnswers);
    } else {
      setCurrentIndex(i => i + 1);
    }
  }

  async function submitQuiz(finalAnswers) {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, answers: finalAnswers }),
      });
      const result = await res.json();
      onComplete(result);
    } catch (err) {
      console.error('Quiz submission error:', err);
    } finally {
      setSubmitting(false);
    }
  }

  if (submitting) {
    return (
      <div className="quiz-view">
        <div className="quiz-container">
          <div className="quiz-submitting">Calculating your wisdom... ✨</div>
        </div>
      </div>
    );
  }

  return (
    <div className="quiz-view">
      <div className="quiz-container">
        <button className="back-btn" onClick={onBack}>← Back to Lesson</button>

        <div className="quiz-progress">
          <span className="quiz-progress-text">
            Question {currentIndex + 1} of {questions.length}
          </span>
          <div className="quiz-progress-bar">
            {questions.map((_, i) => (
              <div
                key={i}
                className={`quiz-progress-dot ${i < currentIndex ? 'done' : i === currentIndex ? 'active' : ''}`}
              />
            ))}
          </div>
        </div>

        <div className="quiz-school-tag">{lesson.school}</div>
        <h2 className="quiz-question">{current.question_text}</h2>

        <div className="quiz-options">
          {OPTIONS.map(opt => (
            <button
              key={opt.key}
              className={`quiz-option ${selected === opt.key ? 'quiz-option--selected' : ''}`}
              onClick={() => handleSelect(opt.key)}
            >
              <span className="quiz-option-label">{opt.label}</span>
              <span className="quiz-option-text">{opt.text}</span>
            </button>
          ))}
        </div>

        <div className="quiz-actions">
          <button
            className="btn btn-primary"
            onClick={handleNext}
            disabled={!selected}
          >
            {isLast ? 'Submit Answers' : 'Next Question →'}
          </button>
        </div>
      </div>
    </div>
  );
}
