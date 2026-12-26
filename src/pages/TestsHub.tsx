import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { scheduledTests, type ScheduledTest } from '../data/content'
import { getSubjectById, subjects } from '../data/levels'
import { formatScheduledDate, getScheduledTestStatus } from '../lib/scheduledTests'
import Seo from '../components/Seo'

function TestsHub() {
  const [subjectFilter, setSubjectFilter] = useState('')
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const subjectsWithTests = useMemo(() => {
    const ids = new Set(scheduledTests.map((t) => t.subjectId))
    return subjects.filter((s) => ids.has(s.id))
  }, [])

  const grouped = useMemo(() => {
    const open: ScheduledTest[] = []
    const upcoming: ScheduledTest[] = []
    const closed: ScheduledTest[] = []

    for (const test of scheduledTests) {
      if (subjectFilter && test.subjectId !== subjectFilter) continue
      const status = getScheduledTestStatus(test, now)
      if (status === 'open') open.push(test)
      else if (status === 'upcoming') upcoming.push(test)
      else if (status === 'closed') closed.push(test)
    }

    open.sort((a, b) => Date.parse(a.closesAt) - Date.parse(b.closesAt))
    upcoming.sort((a, b) => Date.parse(a.opensAt) - Date.parse(b.opensAt))
    closed.sort((a, b) => Date.parse(b.closesAt) - Date.parse(a.closesAt))

    return { open, upcoming, closed }
  }, [now, subjectFilter])

  const renderTestCard = (test: ScheduledTest, status: 'open' | 'upcoming' | 'closed') => {
    const subject = getSubjectById(test.subjectId)
    const totalMarks = test.questions.reduce((sum, q) => sum + q.points, 0)
    const pillLabel = status === 'open' ? 'LIVE NOW' : status === 'upcoming' ? 'UPCOMING' : 'CLOSED'
    const ctaLabel =
      status === 'open' ? 'Open & Attempt Test →' : status === 'upcoming' ? 'View Schedule →' : 'View Summary & Results →'

    return (
      <article className="practice-card" key={test.id}>
        <div className="practice-card__top">
          <span className={`test-notice-bar__pill ${status === 'open' ? 'is-live' : status === 'upcoming' ? 'is-upcoming' : ''}`}>
            {pillLabel}
          </span>
          {subject && <span className="practice-card__subject">{subject.title}</span>}
        </div>
        <h3>{test.title}</h3>
        <p className="practice-card__meta">
          {totalMarks} Marks · {test.durationMinutes} Minutes ·{' '}
          {status === 'open'
            ? `Closes ${formatScheduledDate(test.closesAt)}`
            : status === 'upcoming'
              ? `Opens ${formatScheduledDate(test.opensAt)}`
              : `Closed ${formatScheduledDate(test.closesAt)}`}
        </p>
        {test.instructions && <p className="practice-card__desc">{test.instructions}</p>}
        <Link to={`/scheduled-tests/${test.id}`} className="practice-card__cta">
          {ctaLabel}
        </Link>
      </article>
    )
  }

  return (
    <section className="page-shell">
      <Seo
        title="Scheduled Tests & Results — Prem Pokhrel ECON"
        description="Live and upcoming scheduled economics tests, exam schedules, and published Top-10 leaderboards."
      />

      <header className="page-header">
        <span className="eyebrow">Exam Hub</span>
        <h1>Scheduled Tests &amp; Results</h1>
        <p className="page-header__lead">
          Attempt live timed tests, check upcoming schedules, and view published Top-10 leaderboards. Looking for self-paced practice?{' '}
          <Link to="/practice-sets">Open Practice Sets →</Link>
        </p>
      </header>

      {subjectsWithTests.length > 1 && (
        <div className="filter-pills" role="group" aria-label="Filter tests by subject" style={{ marginBottom: '1.5rem' }}>
          <button
            type="button"
            className={`filter-pill ${subjectFilter === '' ? 'is-active' : ''}`}
            onClick={() => setSubjectFilter('')}
          >
            All Classes
          </button>
          {subjectsWithTests.map((s) => (
            <button
              key={s.id}
              type="button"
              className={`filter-pill ${subjectFilter === s.id ? 'is-active' : ''}`}
              onClick={() => setSubjectFilter(s.id)}
            >
              {s.title}
            </button>
          ))}
        </div>
      )}

      {grouped.open.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <h2>Live Now</h2>
          <div className="practice-grid">
            {grouped.open.map((t) => renderTestCard(t, 'open'))}
          </div>
        </section>
      )}

      {grouped.upcoming.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <h2>Upcoming Tests</h2>
          <div className="practice-grid">
            {grouped.upcoming.map((t) => renderTestCard(t, 'upcoming'))}
          </div>
        </section>
      )}

      {grouped.closed.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <h2>Past Tests &amp; Published Results</h2>
          <div className="practice-grid">
            {grouped.closed.map((t) => renderTestCard(t, 'closed'))}
          </div>
        </section>
      )}

      {grouped.open.length === 0 && grouped.upcoming.length === 0 && grouped.closed.length === 0 && (
        <p className="empty-state">No scheduled tests match this filter yet.</p>
      )}
    </section>
  )
}

export default TestsHub
