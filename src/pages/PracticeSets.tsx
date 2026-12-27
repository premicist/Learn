import '../styles/curriculum.css'
import '../styles/scheduled-tests.css'
import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink } from 'react-router'
import { practiceSets as allPracticeSets, scheduledTests } from '../data/content'
import ScheduledTestSummary from '../components/ScheduledTestSummary'
import { getScheduledTestStatus } from '../lib/scheduledTests'
import { levels, subjects, getSubjectById, getSubjectsByLevel } from '../data/levels'
import Seo from '../components/Seo'

type ScheduledStatusFilter = 'all' | 'open' | 'upcoming' | 'closed'

function hasSavedPracticeDraft(practiceSetId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(`learn:practice-draft:${practiceSetId}`)
    if (!raw) return false
    const parsed = JSON.parse(raw) as {
      numericalAnswers?: Record<string, string>
      writingDrafts?: Record<string, { text?: string }>
    }
    const hasNumerical = Object.values(parsed.numericalAnswers || {}).some((v) => String(v || '').trim() !== '')
    const hasWriting = Object.values(parsed.writingDrafts || {}).some((v) => String(v?.text || '').trim() !== '')
    return hasNumerical || hasWriting
  } catch {
    return false
  }
}

type PracticeSection = 'all' | 'scheduled' | 'practice'

function PracticeSets({ section = 'all' }: { section?: PracticeSection }) {
  const [levelId, setLevelId] = useState('')
  const [subjectId, setSubjectId] = useState('')
  const [statusFilter, setStatusFilter] = useState<ScheduledStatusFilter>('all')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const availableSubjects = levelId ? getSubjectsByLevel(levelId) : subjects

  const statusCounts = useMemo(() => {
    let open = 0
    let upcoming = 0
    let closed = 0
    for (const test of scheduledTests) {
      const status = getScheduledTestStatus(test, now)
      if (status === 'open') open += 1
      else if (status === 'upcoming') upcoming += 1
      else if (status === 'closed') closed += 1
    }
    return {
      all: scheduledTests.length,
      open,
      upcoming,
      closed,
    }
  }, [now])

  // Only show subjects that actually have scheduled tests matching the active status filter
  const subjectsWithTests = useMemo(() => {
    return subjects
      .map((subject) => ({
        subject,
        tests: scheduledTests.filter((test) => {
          if (test.subjectId !== subject.id) return false
          if (statusFilter === 'all') return true
          return getScheduledTestStatus(test, now) === statusFilter
        }),
      }))
      .filter((entry) => entry.tests.length > 0)
  }, [now, statusFilter])

  const statusSummaryText = [
    statusCounts.open > 0 ? `${statusCounts.open} live` : null,
    statusCounts.upcoming > 0 ? `${statusCounts.upcoming} upcoming` : null,
    statusCounts.closed > 0 ? `${statusCounts.closed} closed` : null,
  ]
    .filter(Boolean)
    .join(' · ')

  const filterOptions: Array<{ key: ScheduledStatusFilter; label: string; count: number }> = [
    { key: 'all', label: 'All', count: statusCounts.all },
    { key: 'open', label: 'Open now', count: statusCounts.open },
    { key: 'upcoming', label: 'Upcoming', count: statusCounts.upcoming },
    { key: 'closed', label: 'Closed', count: statusCounts.closed },
  ]

  const results = useMemo(() => {
    return allPracticeSets.filter((practiceSet) => {
      const subject = getSubjectById(practiceSet.subjectId)
      if (subjectId && practiceSet.subjectId !== subjectId) return false
      if (levelId && subject?.levelId !== levelId) return false
      return true
    })
  }, [levelId, subjectId])

  const pageTitle =
    section === 'scheduled'
      ? 'Scheduled Tests | Practice | Prem Pokhrel'
      : section === 'practice'
        ? 'Practice Tests | Practice | Prem Pokhrel'
        : 'Practice | Prem Pokhrel'

  return (
    <section>
      <Seo
        title={pageTitle}
        description="Self-paced Practice Tests and Scheduled Tests for economics students."
      />
      <span className="eyebrow">Self-paced practice and scheduled exams</span>
      <h2>
        {section === 'scheduled'
          ? 'Scheduled Tests'
          : section === 'practice'
            ? 'Practice Tests'
            : 'Practice'}
      </h2>
      <p>Practice Tests are always available and untimed. Scheduled Tests open during published exam windows.</p>

      <nav className="practice-subnav" aria-label="Practice sections">
        <NavLink to="/practice-sets" end className={({ isActive }) => `practice-subnav__link ${isActive ? 'is-active' : ''}`}>
          All Practice
        </NavLink>
        <NavLink to="/practice-sets/scheduled" className={({ isActive }) => `practice-subnav__link ${isActive ? 'is-active' : ''}`}>
          Scheduled Tests ({scheduledTests.length})
        </NavLink>
        <NavLink to="/practice-sets/tests" className={({ isActive }) => `practice-subnav__link ${isActive ? 'is-active' : ''}`}>
          Practice Tests ({allPracticeSets.length})
        </NavLink>
      </nav>

      {(section === 'all' || section === 'scheduled') && (
      <section className="scheduled-directory" aria-labelledby="scheduled-tests-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Exam-style assessment</p>
            <h3 id="scheduled-tests-heading">Scheduled Tests</h3>
          </div>
          <span className="section-heading__note">
            {statusSummaryText ? `${statusSummaryText} · ` : ''}One attempt per student · Top 10 numerical leaderboard
          </span>
        </div>

        {scheduledTests.length > 0 && (
          <div className="scheduled-status-filters" role="group" aria-label="Filter scheduled tests by status">
            {filterOptions.map((option) => (
              <button
                key={option.key}
                type="button"
                className={`scheduled-filter-pill ${statusFilter === option.key ? 'is-active' : ''} ${
                  option.key === 'open' && option.count > 0 ? 'has-live' : ''
                }`}
                aria-pressed={statusFilter === option.key}
                onClick={() => setStatusFilter(option.key)}
              >
                {option.key === 'open' && option.count > 0 && (
                  <span className="scheduled-summary__live-dot" aria-hidden="true" />
                )}
                <span>{option.label}</span>
                <span className="scheduled-filter-pill__count">{option.count}</span>
              </button>
            ))}
          </div>
        )}

        {scheduledTests.length === 0 ? (
          <div className="no-results">
            <p className="empty-state">No scheduled tests are published right now.</p>
          </div>
        ) : subjectsWithTests.length === 0 ? (
          <div className="no-results scheduled-directory__empty">
            <p className="empty-state">
              {statusFilter === 'open'
                ? 'No tests are currently live right now.'
                : statusFilter === 'upcoming'
                  ? 'No upcoming tests are scheduled yet.'
                  : 'No closed tests found.'}
            </p>
            <button
              type="button"
              className="scheduled-summary__archive-action"
              onClick={() => setStatusFilter('all')}
            >
              Show all tests
            </button>
          </div>
        ) : (
          <div className="scheduled-directory__grid">
            {subjectsWithTests.map(({ subject, tests }) => (
              <ScheduledTestSummary
                key={subject.id}
                subjectTitle={subject.title}
                tests={tests}
              />
            ))}
          </div>
        )}
      </section>
      )}

      {(section === 'all' || section === 'practice') && (
      <section className="practice-sets-directory" aria-labelledby="practice-sets-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Always available</p>
            <h3 id="practice-sets-heading">Practice Sets</h3>
          </div>
          <span className="section-heading__note">No timer · drafts auto-saved · photo/PDF upload</span>
        </div>

        <div className="content-filters" aria-label="Filter practice sets">
          <label>
            <span>Level</span>
            <select value={levelId} onChange={(event) => { setLevelId(event.target.value); setSubjectId('') }}>
              <option value="">All levels</option>
              {levels.map((level) => <option key={level.id} value={level.id}>{level.shortTitle}</option>)}
            </select>
          </label>
          <label>
            <span>Subject</span>
            <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
              <option value="">All subjects</option>
              {availableSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.title}</option>)}
            </select>
          </label>
        </div>

        {results.length === 0 ? (
          <div className="no-results"><p className="empty-state">No Practice Sets match those filters yet.</p></div>
        ) : (
          <div className="quizzes-list">
            {results.map((practiceSet) => {
              const subject = getSubjectById(practiceSet.subjectId)
              const numericalCount = practiceSet.questions.filter((q) => q.type === 'numerical').length
              const writingCount = practiceSet.questions.length - numericalCount
              const totalMarks = practiceSet.questions.reduce((sum, q) => sum + q.points, 0)
              const hasDraft = hasSavedPracticeDraft(practiceSet.id)
              const breakdown = [
                numericalCount > 0 ? `${numericalCount} numerical` : null,
                writingCount > 0 ? `${writingCount} written` : null,
              ].filter(Boolean).join(' · ')

              return (
                <div className="resource-card" key={practiceSet.id}>
                  <div className="resource-card__body">
                    <span className="resource-card__label">
                      {hasDraft ? 'Draft Saved · Practice Set' : 'Practice Set'}
                    </span>
                    <h3><Link to={`/practice-sets/${practiceSet.id}`}>{practiceSet.title}</Link></h3>
                    <p>
                      {totalMarks} marks · {breakdown || `${practiceSet.questions.length} questions`}
                      {subject ? ` · ${subject.title}` : ''}
                    </p>
                    <Link to={`/practice-sets/${practiceSet.id}`} className="resource-card__action">
                      {hasDraft ? 'Resume Draft →' : 'Start →'}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
      )}
    </section>
  )
}

export default PracticeSets
