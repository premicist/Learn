import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { levels, getSubjectsByLevel, getSubjectById, type Level, type Subject } from '../data/levels'
import { notes } from '../data/generated/content'
import LevelCard from './LevelCard'
import SubjectCard from './SubjectCard'
import ScheduledTestNotice from './ScheduledTestNotice'
import { formatDate } from './NoteCard'
import { useLessonProgress } from '../utils/useLessonProgress'
import { useBookmarks } from '../utils/useBookmarks'

const StudyRecommendations = lazy(() => import('./StudyRecommendations'))

type ResumeTab = 'continue' | 'completed' | 'bookmarked'

export type HomeHeroSummary = {
  subjectTotalNotes: number
  subjectCompletedCount: number
  nextNoteId: string | null
  nextNoteTitle: string | null
}

type HomeWorkspaceProps = {
  activeSubject: Subject | undefined
  activeLevel: Level | undefined
  isPersonalized: boolean
  streak: number
  onStreakChange: (nextStreak: number) => void
  onLastStudiedChange: (noteId: string) => void
  onOpenPersonalize: () => void
  onSummaryChange: (summary: HomeHeroSummary) => void
}

export default function HomeWorkspace({
  activeSubject,
  activeLevel,
  isPersonalized,
  streak,
  onStreakChange,
  onLastStudiedChange,
  onOpenPersonalize,
  onSummaryChange,
}: HomeWorkspaceProps) {
  const { completed: completedLessonIds, toggleLesson, isCompleted, getUnitProgress } = useLessonProgress()
  const { bookmarks: bookmarkedNoteIds, toggleBookmark, isBookmarked } = useBookmarks()

  const [activeTab, setActiveTab] = useState<ResumeTab>('continue')
  const [weeklyGoal, setWeeklyGoal] = useState(5)
  const [customGoalInput, setCustomGoalInput] = useState('5')
  const [showRecommendations, setShowRecommendations] = useState(false)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const savedGoal = localStorage.getItem('learn:weeklyGoal')
    if (savedGoal) {
      const parsed = parseInt(savedGoal, 10)
      if (!isNaN(parsed) && parsed > 0) {
        setWeeklyGoal(parsed)
        setCustomGoalInput(parsed.toString())
      }
    }
  }, [])

  // Defer StudyRecommendations so dictionary/curriculum chunks never compete with initial paint.
  useEffect(() => {
    const idle = (window as Window & { requestIdleCallback?: (cb: () => void) => number; cancelIdleCallback?: (id: number) => void }).requestIdleCallback
    if (typeof idle === 'function') {
      const id = idle(() => setShowRecommendations(true))
      return () => {
        const cancel = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback
        if (typeof cancel === 'function') cancel(id)
      }
    }
    const timer = window.setTimeout(() => setShowRecommendations(true), 250)
    return () => window.clearTimeout(timer)
  }, [])

  const activeSubjectNotes = useMemo(() => {
    if (!activeSubject) return []
    return notes.filter((n) => n.subjectId === activeSubject.id)
  }, [activeSubject])

  const uncompletedSubjectNotes = useMemo(
    () => activeSubjectNotes.filter((n) => !completedLessonIds.includes(n.id)),
    [activeSubjectNotes, completedLessonIds],
  )

  const upNextNotes = uncompletedSubjectNotes.length > 0 ? uncompletedSubjectNotes : activeSubjectNotes
  const subjectTotalNotes = activeSubjectNotes.length
  const subjectCompletedCount = completedLessonIds.filter((id) =>
    activeSubjectNotes.some((note) => note.id === id),
  ).length
  const nextNoteToStudy = upNextNotes[0] || activeSubjectNotes[0] || notes[0]

  useEffect(() => {
    onSummaryChange({
      subjectTotalNotes,
      subjectCompletedCount,
      nextNoteId: nextNoteToStudy?.id ?? null,
      nextNoteTitle: nextNoteToStudy?.title ?? null,
    })
  }, [subjectTotalNotes, subjectCompletedCount, nextNoteToStudy, onSummaryChange])

  const completedNotes = useMemo(
    () => activeSubjectNotes.filter((note) => completedLessonIds.includes(note.id)),
    [activeSubjectNotes, completedLessonIds],
  )
  const bookmarkedNotes = useMemo(
    () => activeSubjectNotes.filter((note) => bookmarkedNoteIds.includes(note.id)),
    [activeSubjectNotes, bookmarkedNoteIds],
  )

  const last7Days = useMemo(() => {
    const days: { dateStr: string; dayLabel: string; dayNum: number; isToday: boolean; isActive: boolean }[] = []
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    const today = new Date()
    const todayStr = today.toISOString().split('T')[0]

    let activeDates: string[] = []
    let lastActive: string | null = null
    if (typeof window !== 'undefined') {
      try {
        const stored = localStorage.getItem('learn:activeDates')
        if (stored) activeDates = JSON.parse(stored)
      } catch {
        activeDates = []
      }
      lastActive = localStorage.getItem('learn:lastActiveDate')
    }

    for (let i = 6; i >= 0; i--) {
      const d = new Date()
      d.setDate(today.getDate() - i)
      const dateStr = d.toISOString().split('T')[0]
      const isToday = i === 0

      const isActive =
        activeDates.includes(dateStr) ||
        lastActive === dateStr ||
        (streak > 0 && lastActive === todayStr && i < streak)

      days.push({
        dateStr,
        dayLabel: dayNames[d.getDay()],
        dayNum: d.getDate(),
        isToday,
        isActive,
      })
    }
    return days
  }, [streak])

  const recordActivity = () => {
    if (typeof window === 'undefined') return
    const today = new Date().toISOString().split('T')[0]
    const lastDate = localStorage.getItem('learn:lastActiveDate')
    const savedStreak = parseInt(localStorage.getItem('learn:streak') || '0', 10)

    try {
      const storedDates = localStorage.getItem('learn:activeDates')
      let dates = storedDates ? JSON.parse(storedDates) : []
      if (!dates.includes(today)) {
        dates.push(today)
        if (dates.length > 30) dates = dates.slice(dates.length - 30)
        localStorage.setItem('learn:activeDates', JSON.stringify(dates))
      }
    } catch {
      // ignore
    }

    if (!lastDate) {
      localStorage.setItem('learn:streak', '1')
      localStorage.setItem('learn:lastActiveDate', today)
      onStreakChange(1)
    } else if (lastDate === today) {
      if (savedStreak === 0) {
        localStorage.setItem('learn:streak', '1')
        onStreakChange(1)
      }
    } else {
      const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0]
      if (lastDate === yesterday) {
        const newStreak = savedStreak + 1
        localStorage.setItem('learn:streak', newStreak.toString())
        localStorage.setItem('learn:lastActiveDate', today)
        onStreakChange(newStreak)
      } else {
        localStorage.setItem('learn:streak', '1')
        localStorage.setItem('learn:lastActiveDate', today)
        onStreakChange(1)
      }
    }
  }

  const handleToggleLesson = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    toggleLesson(id)
    onLastStudiedChange(id)
    recordActivity()
  }

  const handleToggleBookmark = (id: string, e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault()
      e.stopPropagation()
    }
    toggleBookmark(id)
    onLastStudiedChange(id)
    recordActivity()
  }

  const handleSetWeeklyGoal = (goal: number) => {
    if (goal > 0) {
      setWeeklyGoal(goal)
      setCustomGoalInput(goal.toString())
      if (typeof window !== 'undefined') {
        localStorage.setItem('learn:weeklyGoal', goal.toString())
      }
    }
  }

  const handleCustomGoalSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const parsed = parseInt(customGoalInput, 10)
    if (!isNaN(parsed) && parsed > 0) {
      handleSetWeeklyGoal(parsed)
    }
  }

  const getLevelProgress = (levelId: string) => {
    const levelSubjects = getSubjectsByLevel(levelId)
    const levelSubjectIds = levelSubjects.map((s) => s.id)
    const levelNoteIds = notes.filter((n) => levelSubjectIds.includes(n.subjectId)).map((n) => n.id)
    return getUnitProgress(levelNoteIds)
  }

  const getSubjectProgress = (subjectId: string) => {
    const subjNoteIds = notes.filter((n) => n.subjectId === subjectId).map((n) => n.id)
    return getUnitProgress(subjNoteIds)
  }

  const displayNotes = activeTab === 'completed'
    ? completedNotes
    : activeTab === 'bookmarked'
    ? bookmarkedNotes
    : upNextNotes.slice(0, 3)

  return (
    <>
      <ScheduledTestNotice />

      {/* Resume Your Learning */}
      <section className="resume-section">
        <span className="eyebrow">Study Workspace</span>
        <h2>Resume Your Learning</h2>
        <div className="resume-tabs">
          <button
            type="button"
            className={`resume-tab-btn ${activeTab === 'continue' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('continue')}
          >
            Up Next <span className="resume-tab-badge">{subjectTotalNotes}</span>
          </button>
          <button
            type="button"
            className={`resume-tab-btn ${activeTab === 'completed' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('completed')}
          >
            Completed <span className="resume-tab-badge">{completedNotes.length}</span>
          </button>
          <button
            type="button"
            className={`resume-tab-btn ${activeTab === 'bookmarked' ? 'is-active' : ''}`}
            onClick={() => setActiveTab('bookmarked')}
          >
            Bookmarked <span className="resume-tab-badge">{bookmarkedNotes.length}</span>
          </button>
        </div>

        <div className="home-note-grid">
          {displayNotes.map((note) => {
            const subject = getSubjectById(note.subjectId)
            const bookmarked = isBookmarked(note.id)
            const completed = isCompleted(note.id)

            return (
              <article key={note.id} className="home-note-card">
                <div className="home-note-card__top">
                  {subject ? (
                    <Link to={`/subjects/${subject.id}`} className="home-note-card__tag">
                      {subject.title}
                    </Link>
                  ) : (
                    <span className="home-note-card__tag">Economics</span>
                  )}

                  <div className="home-note-card__actions">
                    <button
                      type="button"
                      className={`home-note-card__btn ${bookmarked ? 'is-active home-note-card__btn--bookmark' : ''}`}
                      onClick={(e) => handleToggleBookmark(note.id, e)}
                      title={bookmarked ? 'Remove Bookmark' : 'Bookmark Note'}
                      aria-label={bookmarked ? 'Remove Bookmark' : 'Bookmark Note'}
                      aria-pressed={bookmarked}
                    >
                      ★
                    </button>
                    <button
                      type="button"
                      className={`home-note-card__btn ${completed ? 'is-active home-note-card__btn--complete' : ''}`}
                      onClick={(e) => handleToggleLesson(note.id, e)}
                      title={completed ? 'Mark as Incomplete' : 'Mark as Complete'}
                      aria-label={completed ? 'Mark as Incomplete' : 'Mark as Complete'}
                      aria-pressed={completed}
                    >
                      ✓
                    </button>
                  </div>
                </div>

                <h3 className="home-note-card__title">
                  <Link to={`/notes/${note.id}`}>{note.title}</Link>
                </h3>
                <p className="home-note-card__summary">{note.summary}</p>

                <div className="home-note-card__footer">
                  <time dateTime={note.date}>{formatDate(note.date)}</time>
                  <Link
                    to={`/notes/${note.id}`}
                    className="home-note-card__link"
                    aria-label={`Read note: ${note.title}`}
                  >
                    Read Note →
                  </Link>
                </div>
              </article>
            )
          })}
        </div>

        {activeTab === 'continue' && activeSubject && activeSubjectNotes.length > 0 && (
          <div className="home-view-more-wrap">
            <Link
              to={`/subjects/${activeSubject.id}`}
              className="home-view-more-btn"
            >
              View all {activeSubject.title} notes ({subjectTotalNotes}) →
            </Link>
          </div>
        )}

        {displayNotes.length === 0 && (
          <div className="resume-empty">
            {activeTab === 'completed' && (
              <p>You haven’t marked any notes as completed yet. Read any note and click "Mark Complete" to track your progress!</p>
            )}
            {activeTab === 'bookmarked' && (
              <p>You haven’t saved any bookmarks yet. Click the star icon on any note to pin it here for quick review!</p>
            )}
            {activeTab === 'continue' && (
              <p>All notes completed in {activeSubject?.title}! Excellent achievement.</p>
            )}
            <Link to="/notes" className="hero-cta" style={{ marginTop: '1rem' }}>
              Explore All Notes →
            </Link>
          </div>
        )}

        {showRecommendations && (
          <Suspense fallback={null}>
            <StudyRecommendations
              completedIds={completedLessonIds}
              bookmarkedIds={bookmarkedNoteIds}
              subjectId={activeSubject?.id}
              title="Recommended Next Steps"
              limit={3}
            />
          </Suspense>
        )}
      </section>

      {/* Stay Motivated */}
      <section className="motivation-section">
        <span className="eyebrow">Stay motivated</span>
        <h2>Keep up your momentum</h2>
        <div className="motivation-grid">
          <div className="motivation-card motivation-card--streak">
            <div className="motivation-card__header">
              <h3>🔥 Study Streak</h3>
              <span className="home-note-card__tag">Consistency</span>
            </div>
            <div className="streak-display">
              <span className="streak-number">{streak}</span>
              <span className="streak-label">{streak === 1 ? 'Day Active' : 'Days Streak'}</span>
            </div>

            <div className="activity-matrix" aria-label="7-day study activity history">
              <div className="activity-matrix__header">
                <span className="activity-matrix__title">Weekly Momentum</span>
                <span className="activity-matrix__subtitle">Last 7 Days</span>
              </div>
              <div className="activity-matrix__dots">
                {last7Days.map((day) => (
                  <div
                    key={day.dateStr}
                    className={`activity-dot-col ${day.isToday ? 'is-today' : ''} ${day.isActive ? 'is-active' : ''}`}
                    title={`${day.dayLabel} (${day.dateStr}): ${day.isActive ? 'Studied' : 'Rest day'}`}
                  >
                    <span className="activity-dot-col__label">{day.dayLabel}</span>
                    <div className="activity-dot">
                      {day.isActive ? (
                        <span className="activity-dot__check" aria-hidden="true">✓</span>
                      ) : (
                        <span className="activity-dot__ring" aria-hidden="true" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <p className="streak-hint">
              {streak > 0
                ? 'Great consistency! Study or mark notes completed daily to keep your streak alive.'
                : 'Complete or bookmark a note today to start your study streak!'}
            </p>
          </div>

          <div className="motivation-card">
            <div className="motivation-card__header">
              <h3>🎯 Weekly Goal</h3>
              <span className="home-note-card__tag">Target</span>
            </div>
            <div className="goal-progress-wrap">
              <div className="goal-progress-text">
                <span>{subjectCompletedCount} of {weeklyGoal} target</span>
                <span>{Math.min(100, Math.round((subjectCompletedCount / weeklyGoal) * 100))}%</span>
              </div>
              <div className="progress-bar-container">
                <div
                  className="progress-bar-fill"
                  style={{ width: `${Math.min(100, (subjectCompletedCount / weeklyGoal) * 100)}%` }}
                />
              </div>
            </div>

            <div className="goal-presets">
              <span>Presets:</span>
              {[3, 5, 10, 15].map((g) => (
                <button
                  key={g}
                  type="button"
                  className={`goal-preset-btn ${weeklyGoal === g ? 'is-active' : ''}`}
                  onClick={() => handleSetWeeklyGoal(g)}
                >
                  {g} notes
                </button>
              ))}
            </div>

            <form onSubmit={handleCustomGoalSubmit} className="goal-form">
              <input
                type="number"
                min="1"
                max="100"
                value={customGoalInput}
                onChange={(e) => setCustomGoalInput(e.target.value)}
                placeholder="Custom goal"
                aria-label="Set custom weekly goal"
              />
              <button type="submit">Set Goal</button>
            </form>
          </div>
        </div>
      </section>

      {/* Curriculum & Subjects Section */}
      <section>
        {isPersonalized && activeLevel ? (
          <>
            <div className="discovery-section-heading">
              <div>
                <span className="eyebrow">Your Syllabus · {activeLevel.title}</span>
                <h2>Subjects in {activeLevel.shortTitle || activeLevel.title}</h2>
                <p>Follow your coursework with real-time completion tracking.</p>
              </div>
              <button
                type="button"
                onClick={onOpenPersonalize}
                className="study-track-banner__btn"
              >
                ⚙️ Switch Level
              </button>
            </div>
            <div className="subjects-grid">
              {getSubjectsByLevel(activeLevel.id).map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  progress={getSubjectProgress(subject.id)}
                />
              ))}
            </div>
            <div style={{ marginTop: '1.5rem', textAlign: 'center' }}>
              <Link to="/levels" className="back-link">
                Want to explore other academic levels? Browse all levels →
              </Link>
            </div>
          </>
        ) : (
          <>
            <span className="eyebrow">Your curriculum, in order</span>
            <h2>Choose your level</h2>
            <p>Pick where you are in your studies to see relevant subjects and track syllabus progress.</p>
            <div className="levels-grid">
              {levels.map((level, index) => (
                <LevelCard
                  key={level.id}
                  level={level}
                  subjectCount={getSubjectsByLevel(level.id).length}
                  progress={getLevelProgress(level.id)}
                  index={index}
                />
              ))}
            </div>
          </>
        )}
      </section>
    </>
  )
}
