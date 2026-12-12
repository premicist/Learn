import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { scheduledTests, type ScheduledTest } from '../data/content'
import { getSubjectById } from '../data/levels'
import { formatScheduledDate, getScheduledTestStatus } from '../lib/scheduledTests'

function pickActiveNoticeTest(tests: ScheduledTest[], now: number): { test: ScheduledTest; status: 'open' | 'upcoming' } | null {
  const open = tests
    .filter((test) => getScheduledTestStatus(test, now) === 'open')
    .sort((a, b) => Date.parse(a.closesAt) - Date.parse(b.closesAt))[0]
  if (open) return { test: open, status: 'open' }

  const upcoming = tests
    .filter((test) => getScheduledTestStatus(test, now) === 'upcoming')
    .sort((a, b) => Date.parse(a.opensAt) - Date.parse(b.opensAt))[0]
  if (upcoming) return { test: upcoming, status: 'upcoming' }

  return null
}

function ScheduledTestNotice() {
  const [now, setNow] = useState(Date.now())
  const active = useMemo(() => pickActiveNoticeTest(scheduledTests, now), [now])
  const [popupOpen, setPopupOpen] = useState(false)

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!active) {
      setPopupOpen(false)
      return
    }
    const key = `learn:notice-dismissed:${active.test.id}:${active.status}`
    try {
      if (window.sessionStorage.getItem(key) !== '1') {
        setPopupOpen(true)
      }
    } catch {
      setPopupOpen(true)
    }
  }, [active?.test.id, active?.status])

  useEffect(() => {
    if (!popupOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissPopup()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (!active) return null

  const { test, status } = active
  const subject = getSubjectById(test.subjectId)
  const totalMarks = test.questions.reduce((sum, q) => sum + q.points, 0)
  const testHref = `/scheduled-tests/${test.id}`

  function dismissPopup() {
    setPopupOpen(false)
    try {
      window.sessionStorage.setItem(`learn:notice-dismissed:${test.id}:${status}`, '1')
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <>
      {/* Top Notice Bar on Landing Page */}
      <div
        className={`test-notice-bar ${status === 'open' ? 'test-notice-bar--live' : 'test-notice-bar--upcoming'}`}
        role="region"
        aria-label="Scheduled test announcement"
      >
        <div className="test-notice-bar__content">
          <span className="test-notice-bar__pill">
            {status === 'open' ? 'LIVE NOW' : 'UPCOMING TEST'}
          </span>
          <span className="test-notice-bar__text">
            <strong>{test.title}</strong>
            {subject ? ` · ${subject.title}` : ''}
            {` · ${status === 'open' ? `Closes ${formatScheduledDate(test.closesAt)}` : `Opens ${formatScheduledDate(test.opensAt)}`}`}
          </span>
        </div>
        <Link to={testHref} className="test-notice-bar__cta">
          Click Here →
        </Link>
      </div>

      {/* Pop-up Notice Modal (once per session per test status) */}
      {popupOpen && (
        <div
          className="test-notice-modal-backdrop"
          onClick={dismissPopup}
          role="dialog"
          aria-modal="true"
          aria-labelledby="test-notice-modal-title"
        >
          <div className="test-notice-modal" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="test-notice-modal__close"
              onClick={dismissPopup}
              aria-label="Close notice"
            >
              ✕
            </button>
            <span className={`test-notice-bar__pill ${status === 'open' ? 'is-live' : 'is-upcoming'}`}>
              {status === 'open' ? 'TEST IS LIVE NOW' : 'SCHEDULED TEST NOTICE'}
            </span>
            <h2 id="test-notice-modal-title">{test.title}</h2>
            <p className="test-notice-modal__meta">
              {subject ? `${subject.title} · ` : ''}
              {totalMarks} Marks · {test.durationMinutes} Minutes
            </p>
            <div className="test-notice-modal__schedule">
              <div>
                <span>Opens:</span> <strong>{formatScheduledDate(test.opensAt)}</strong>
              </div>
              <div>
                <span>Closes:</span> <strong>{formatScheduledDate(test.closesAt)}</strong>
              </div>
            </div>
            {test.instructions && <p className="test-notice-modal__instructions">{test.instructions}</p>}
            <p className="test-notice-modal__tip">
              Enter your exact <strong>Full Name</strong> (as in class register), <strong>Class</strong>,{' '}
              <strong>Section</strong>, and <strong>Roll No.</strong> Only one attempt is allowed.
            </p>
            <div className="test-notice-modal__actions">
              <Link to={testHref} className="test-notice-modal__primary" onClick={dismissPopup}>
                Click Here to Open Test →
              </Link>
              <button type="button" className="test-notice-modal__secondary" onClick={dismissPopup}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default ScheduledTestNotice
