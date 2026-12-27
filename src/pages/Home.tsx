import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { levels, getSubjectById, subjects } from '../data/levels'
import Seo from '../components/Seo'
import InteractiveMarketCurve from '../components/InteractiveMarketCurve'
import { useStudentProfile } from '../utils/useStudentProfile'
import type { HomeHeroSummary } from '../components/HomeWorkspace'

const HomeWorkspace = lazy(() => import('../components/HomeWorkspace'))
const PersonalizationModal = lazy(() => import('../components/PersonalizationModal'))

const INITIAL_SUMMARY: HomeHeroSummary = {
  subjectTotalNotes: 0,
  subjectCompletedCount: 0,
  nextNoteId: null,
  nextNoteTitle: null,
}

function Home() {
  const { profile, saveProfile, isPersonalized } = useStudentProfile()
  const navigate = useNavigate()

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [streak, setStreak] = useState(0)
  const [summary, setSummary] = useState<HomeHeroSummary>(INITIAL_SUMMARY)
  const [selectedSubjectId, setSelectedSubjectId] = useState<string | null>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('learn:lastStudiedSubjectId')
    }
    return null
  })

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const savedStreak = localStorage.getItem('learn:streak')
      if (savedStreak) setStreak(parseInt(savedStreak, 10))
    }
  }, [])

  // Resolve active subject from lightweight levels data so the hero paints without waiting for content.js.
  const activeSubject = useMemo(() => {
    if (profile?.subjectId) {
      const found = getSubjectById(profile.subjectId)
      if (found) return found
    }
    if (selectedSubjectId) {
      const found = getSubjectById(selectedSubjectId)
      if (found) return found
    }
    return subjects.find((s) => s.id === 'class-11') || subjects[0]
  }, [profile, selectedSubjectId])

  const activeLevel = useMemo(
    () => levels.find((l) => l.id === activeSubject?.levelId),
    [activeSubject],
  )

  const handleSummaryChange = useCallback((next: HomeHeroSummary) => {
    setSummary((prev) =>
      prev.subjectTotalNotes === next.subjectTotalNotes &&
      prev.subjectCompletedCount === next.subjectCompletedCount &&
      prev.nextNoteId === next.nextNoteId &&
      prev.nextNoteTitle === next.nextNoteTitle
        ? prev
        : next,
    )
  }, [])

  const handleLastStudiedChange = useCallback((noteId: string) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('learn:lastStudiedNoteId', noteId)
    }
  }, [])

  const subjectProgressPercent = summary.subjectTotalNotes > 0
    ? Math.round((summary.subjectCompletedCount / summary.subjectTotalNotes) * 100)
    : 0

  const handleContinueLearning = () => {
    if (summary.nextNoteId) {
      navigate(`/notes/${summary.nextNoteId}`)
    } else if (activeSubject) {
      navigate(`/subjects/${activeSubject.id}`)
    } else {
      navigate('/subjects')
    }
  }

  return (
    <>
      <Seo
        title="Economics, explained | Prem Pokhrel"
        description="Notes, articles, quizzes, and videos in economics for school, bachelor’s, and master’s level learners."
      />

      {isModalOpen && (
        <Suspense fallback={null}>
          <PersonalizationModal
            isOpen={isModalOpen}
            initialProfile={profile}
            onSave={(newProfile) => {
              saveProfile(newProfile)
              if (newProfile.subjectId) {
                setSelectedSubjectId(newProfile.subjectId)
              }
              setIsModalOpen(false)
            }}
            onClose={() => setIsModalOpen(false)}
          />
        </Suspense>
      )}

      <section className="hero-section">
        <div className="hero-copy">
          <span className="eyebrow">
            {profile?.firstName
              ? `Welcome, ${profile.firstName}! · ${activeSubject?.title}`
              : 'Class 11 & 12 · Bachelor’s · Master’s'}
          </span>
          <h1>
            Where supply meets <em>understanding</em>.
          </h1>
          <p>
            Notes, articles, quizzes, and videos in economics — built for students pursuing class 11-12,
            bachelor’s and master’s level coursework.
          </p>

          {/* Active Study Track Personalization Bar */}
          <div className={`study-track-banner ${!isPersonalized ? 'study-track-banner--unconfigured' : ''}`}>
            <div className="study-track-banner__info">
              <span className="study-track-banner__icon">{isPersonalized ? '🎯' : '✨'}</span>
              <div>
                <span className="study-track-banner__label">
                  {isPersonalized ? 'Active Track:' : 'Personalize your curriculum:'}
                </span>
                <strong>{activeSubject?.title}</strong>
                {activeLevel && (
                  <span className="study-track-banner__level">
                    &nbsp;({activeLevel.shortTitle || activeLevel.title})
                  </span>
                )}
              </div>
            </div>
            {streak > 0 && (
              <span className="study-track-banner__streak-pill" title={`${streak} day study streak`}>
                🔥 {streak} {streak === 1 ? 'day' : 'days'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="study-track-banner__btn"
              title="Change your target level or subject"
            >
              {isPersonalized ? '⚙️ Change Track' : 'Personalize Now →'}
            </button>
          </div>

          {/* Progress Dashboard */}
          <div className="progress-dashboard">
            <div className="progress-dashboard__header">
              <span className="progress-dashboard__label">
                {activeSubject ? `Subject Progress · ${activeSubject.title}` : 'Subject Progress'}
              </span>
              <span className="progress-dashboard__value">{subjectProgressPercent}%</span>
            </div>
            <div className="progress-bar-container">
              <div
                className="progress-bar-fill"
                style={{ width: `${subjectProgressPercent}%` }}
              />
            </div>
            <div className="progress-dashboard__footer">
              <span>
                {summary.subjectTotalNotes > 0
                  ? `${summary.subjectCompletedCount} of ${summary.subjectTotalNotes} notes completed`
                  : 'Loading subject progress…'}
              </span>
              {summary.nextNoteTitle && (
                <button
                  type="button"
                  onClick={handleContinueLearning}
                  className="progress-dashboard__cta"
                >
                  Resume: {summary.nextNoteTitle.slice(0, 24)}... →
                </button>
              )}
            </div>
          </div>

          <div className="hero-actions">
            <button type="button" onClick={handleContinueLearning} className="hero-cta">
              Continue Learning →
            </button>
            {isPersonalized && activeSubject ? (
              <Link to={`/subjects/${activeSubject.id}`} className="hero-secondary">
                View {activeSubject.title} Syllabus →
              </Link>
            ) : isPersonalized && activeLevel ? (
              <Link to={`/levels/${activeLevel.id}`} className="hero-secondary">
                Browse {activeLevel.shortTitle || activeLevel.title} Subjects →
              </Link>
            ) : (
              <Link to="/subjects" className="hero-secondary">
                Browse all subjects
              </Link>
            )}
          </div>
        </div>

        <div className="hero-graphic-wrap">
          <InteractiveMarketCurve />
        </div>
      </section>

      <Suspense fallback={<div style={{ minHeight: '640px' }} aria-hidden="true" />}>
        <HomeWorkspace
          activeSubject={activeSubject}
          activeLevel={activeLevel}
          isPersonalized={isPersonalized}
          streak={streak}
          onStreakChange={setStreak}
          onLastStudiedChange={handleLastStudiedChange}
          onOpenPersonalize={() => setIsModalOpen(true)}
          onSummaryChange={handleSummaryChange}
        />
      </Suspense>
    </>
  )
}

export default Home
