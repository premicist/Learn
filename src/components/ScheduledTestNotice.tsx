import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { scheduledTests, type ScheduledTest } from '../data/content'
import { getSubjectById } from '../data/levels'
import { formatScheduledDate, getScheduledTestStatus } from '../lib/scheduledTests'

type ActiveNoticeItem = { test: ScheduledTest; status: 'open' | 'upcoming' }

function pickActiveNoticeTests(tests: ScheduledTest[], now: number): ActiveNoticeItem[] {
  const open = tests
    .filter((test) => getScheduledTestStatus(test, now) === 'open')
    .sort((a, b) => Date.parse(a.closesAt) - Date.parse(b.closesAt))
    .map((test) => ({ test, status: 'open' as const }))

  const upcoming = tests
    .filter((test) => getScheduledTestStatus(test, now) === 'upcoming')
    .sort((a, b) => Date.parse(a.opensAt) - Date.parse(b.opensAt))
    .map((test) => ({ test, status: 'upcoming' as const }))

  return [...open, ...upcoming]
}

function ScheduledTestNotice() {
  const [now, setNow] = useState(Date.now())
  const activeItems = useMemo(() => pickActiveNoticeTests(scheduledTests, now), [now])
  const primary = activeItems[0] ?? null
  const [popupOpen, setPopupOpen] = useState(false)

  const sessionKey = useMemo(
    () =>
      activeItems.length > 0
        ? `learn:notice-dismissed:${activeItems.map((i) => `${i.test.id}:${i.status}`).join('|')}`
        : '',
    [activeItems]
  )

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!sessionKey) {
      setPopupOpen(false)
      return
    }
    try {
      if (window.sessionStorage.getItem(sessionKey) !== '1') {
        setPopupOpen(true)
      }
    } catch {
      setPopupOpen(true)
    }
  }, [sessionKey])

  useEffect(() => {
    if (!popupOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') dismissPopup()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  })

  if (!primary) return null

  const { test, status } = primary
  const subject = getSubjectById(test.subjectId)
  const totalMarks = test.questions.reduce((sum, q) => sum + q.points, 0)
  const testHref = `/scheduled-tests/${test.id}`

  function dismissPopup() {
    setPopupOpen(false)
    if (!sessionKey) return
    try {
      window.sessionStorage.setItem(sessionKey, '1')
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <>
      {/* Top Notice Bars on Landing Page */}
      {activeItems.map((item) => {
        const itemSubject = getSubjectById(item.test.subjectId)
        return (
          <div
            key={item.test.id}
            className={`test-notice-bar ${item.status === 'open' ? 'test-notice-bar--live' : 'test-notice-bar--upcoming'}`}
            role="region"
            aria-label="Scheduled test announcement"
          >
            <div className="test-notice-bar__content">
              <span className="test-notice-bar__pill">
                {item.status === 'open' ? 'LIVE NOW' : 'UPCOMING TEST'}
              </span>
              <span className="test-notice-bar__text">
                <strong>{item.test.title}</strong>
                {itemSubject ? ` · ${itemSubject.title}` : ''}
                {` · ${item.status === 'open' ? `Closes ${formatScheduledDate(item.test.closesAt)}` : `Opens ${formatScheduledDate(item.test.opensAt)}`}`}
              </span>
            </div>
            <Link to={`/scheduled-tests/${item.test.id}`} className="test-notice-bar__cta">
              Click Here →
            </Link>
          </div>
        )
      })}

      {/* Pop-up Notice Modal (once per session for the active test set) */}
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

            {activeItems.length > 1 && (
              <div className="test-notice-modal__schedule" style={{ marginTop: '0.9rem' }}>
                {activeItems.slice(1).map((extra) => {
                  const extraSub = getSubjectById(extra.test.subjectId)
                  const extraMarks = extra.test.questions.reduce((s, q) => s + q.points, 0)
                  return (
                    <div key={extra.test.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                      <span>
                        <strong>{extra.test.title}</strong> ({extraSub?.title || extra.test.subjectId} · {extraMarks} Marks · Opens {formatScheduledDate(extra.test.opensAt)})
                      </span>
                      <Link to={`/scheduled-tests/${extra.test.id}`} className="test-notice-bar__cta" onClick={dismissPopup}>
                        Open Test →
                      </Link>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}

export default ScheduledTestNotice
