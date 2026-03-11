import { useState } from 'react';
import Dashboard from './components/Dashboard.jsx';
import LessonView from './components/LessonView.jsx';
import Quiz from './components/Quiz.jsx';

// Views: 'login' | 'dashboard' | 'lesson' | 'quiz' | 'result'

export default function App() {
  const [view, setView] = useState('login');
  const [user, setUser] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [currentLesson, setCurrentLesson] = useState(null);
  const [quizResult, setQuizResult] = useState(null);
  const [loginInput, setLoginInput] = useState('');
  const [loginError, setLoginError] = useState('');
  const [loading, setLoading] = useState(false);

  async function fetchLessons(userId) {
    const res = await fetch(`/api/lessons?userId=${userId}`);
    const data = await res.json();
    setLessons(data);
  }

  async function handleLogin(e) {
    e.preventDefault();
    const name = loginInput.trim();
    if (!name) { setLoginError('Please enter a name.'); return; }
    setLoading(true);
    setLoginError('');
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: name }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to login');
      setUser(data);
      await fetchLessons(data.id);
      setView('dashboard');
    } catch (err) {
      setLoginError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSelectLesson(lesson) {
    setLoading(true);
    try {
      const res = await fetch(`/api/lessons/${lesson.id}`);
      const full = await res.json();
      setCurrentLesson(full);
      setView('lesson');
    } finally {
      setLoading(false);
    }
  }

  function handleStartQuiz() {
    setView('quiz');
  }

  async function handleQuizComplete(result) {
    setQuizResult(result);
    // Refresh user data and lessons
    const [userRes] = await Promise.all([
      fetch(`/api/users/${user.id}`),
    ]);
    const updatedUser = await userRes.json();
    setUser(updatedUser);
    await fetchLessons(user.id);
    setView('result');
  }

  function handleBackToDashboard() {
    setCurrentLesson(null);
    setQuizResult(null);
    setView('dashboard');
  }

  // LOGIN SCREEN
  if (view === 'login') {
    return (
      <div className="login-screen">
        <div className="login-card">
          <div className="login-logo">🪔</div>
          <h1 className="login-title">Jnana Path</h1>
          <p className="login-subtitle">Learn life lessons through Indian philosophy</p>
          <form onSubmit={handleLogin} className="login-form">
            <input
              className="login-input"
              type="text"
              placeholder="Enter your name to begin..."
              value={loginInput}
              onChange={e => setLoginInput(e.target.value)}
              autoFocus
            />
            {loginError && <p className="login-error">{loginError}</p>}
            <button className="btn btn-primary" type="submit" disabled={loading}>
              {loading ? 'Entering...' : 'Begin Your Journey'}
            </button>
          </form>
          <p className="login-note">Your progress is saved automatically.</p>
        </div>
      </div>
    );
  }

  // RESULT SCREEN
  if (view === 'result' && quizResult) {
    const isMax = !quizResult.nextLevel;
    return (
      <div className="result-screen">
        <div className="result-card">
          <div className="result-icon">{quizResult.alreadyCompleted ? '📚' : '✨'}</div>
          <h2 className="result-title">
            {quizResult.alreadyCompleted ? 'Already Mastered' : 'Lesson Complete!'}
          </h2>

          {quizResult.alreadyCompleted ? (
            <p className="result-message">You have already completed this lesson. Reflect further on its teachings.</p>
          ) : (
            <>
              <div className="result-xp">+{quizResult.xpEarned} XP earned</div>
              <div className="result-score">
                {quizResult.correctCount} / {quizResult.totalQuestions} correct
              </div>

              {quizResult.leveledUp && (
                <div className="result-levelup">
                  <span>Level Up!</span>
                  <strong>{quizResult.levelInfo.title}</strong>
                  <em>{quizResult.levelInfo.meaning}</em>
                </div>
              )}

              <div className="result-xp-status">
                <span>Total XP: {quizResult.newXp}</span>
                {!isMax && quizResult.nextLevel && (
                  <span>{quizResult.nextLevel.xpRequired - quizResult.newXp} XP until {quizResult.nextLevel.title}</span>
                )}
                {isMax && <span>Maximum level reached!</span>}
              </div>
            </>
          )}

          <button className="btn btn-primary" onClick={handleBackToDashboard}>
            Back to Dashboard
          </button>
        </div>
      </div>
    );
  }

  // DASHBOARD
  if (view === 'dashboard') {
    return (
      <Dashboard
        user={user}
        lessons={lessons}
        onSelectLesson={handleSelectLesson}
      />
    );
  }

  // LESSON VIEW
  if (view === 'lesson' && currentLesson) {
    return (
      <LessonView
        lesson={currentLesson}
        onStartQuiz={handleStartQuiz}
        onBack={handleBackToDashboard}
      />
    );
  }

  // QUIZ
  if (view === 'quiz' && currentLesson) {
    return (
      <Quiz
        lesson={currentLesson}
        userId={user.id}
        onComplete={handleQuizComplete}
        onBack={() => setView('lesson')}
      />
    );
  }

  return null;
}
