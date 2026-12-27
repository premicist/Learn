import '../styles/scheduled-tests.css'
import { useCallback, useEffect, useId, useMemo, useState } from 'react'
import { Link } from 'react-router'
import type { ScheduledTest } from '../data/content'
import {
  formatCountdown,
  formatDateShort,
  formatDuration,
  formatScheduledDate,
  getScheduledTestLeaderboard,
  getScheduledTestMeta,
  getScheduledTestStatus,
  scheduledTestsEnabled,
  sortScheduledTestsByRelevance,
  type ScheduledLeaderboardRow,
  type ScheduledTestStatus,
} from '../lib/scheduledTests'
import LeaderboardModal from './LeaderboardModal'

type ScheduledTestSummaryProps = {
  subjectTitle: string
  tests: ScheduledTest[]
}

type LeaderboardEntry = {
  status: 'loading' | 'ready' | 'error'
  rows: ScheduledLeaderboardRow[]
  error?: string
}

function statusLabel(status: ScheduledTestStatus) {
  if (status === 'open') return 'Open now'
  if (status === 'upcoming') return 'Upcoming'
  if (status === 'closed') return 'Closed'
  return 'Schedule TBD'
}

function ScheduledTestSummary({ subjectTitle, tests }: ScheduledTestSummaryProps) {
  const [now, setNow] = useState(() => Date.now())
  const [leaderboards, setLeaderboards] = useState<Record<string, LeaderboardEntry>>({})
  const [activeLeaderboardTest, setActiveLeaderboardTest] = useState<ScheduledTest | null>(null)
  const [archiveOpen, setArchiveOpen] = useState(false)
  const archiveListId = useId()

  const sortedTests = useMemo(() => sortScheduledTestsByRelevance(tests, now), [now, tests])
  const primaryTest = sortedTests[0] ?? null
  const primaryStatus = primaryTest ? getScheduledTestStatus(primaryTest, now) : null
  const secondaryTests = sortedTests.slice(1)

  const secondaryActiveTests = useMemo(
    () =>
      secondaryTests.filter((item) => {
        const s = getScheduledTestStatus(item, now)
        return s === 'open' || s === 'upcoming'
      }),
    [now, secondaryTests],
  )
  const secondaryClosedTests = useMemo(
    () =>
      secondaryTests.filter((item) => {
        const s = getScheduledTestStatus(item, now)
        return s === 'closed' || s === 'invalid'
      }),
    [now, secondaryTests],
  )

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000)
    return () => window.clearInterval(timer)
  }, [])

  const loadLeaderboard = useCallback(async (testId: string) => {
    if (!scheduledTestsEnabled) return
    setLeaderboards((prev) => {
      if (prev[testId]?.status === 'loading' || prev[testId]?.status === 'ready') {
        return prev
      }
      return {
        ...prev,
        [testId]: { status: 'loading', rows: [] },
      }
    })

    const result = await getScheduledTestLeaderboard(testId)
    setLeaderboards((prev) => ({
      ...prev,
      [testId]: result.error
        ? { status: 'error', rows: [], error: result.error }
        : { status: 'ready', rows: result.rows },
    }))
  }, [])

  useEffect(() => {
    if (!primaryTest || primaryStatus !== 'closed' || !scheduledTestsEnabled) return
    void loadLeaderboard(primaryTest.id)
  }, [loadLeaderboard, primaryStatus, primaryTest])

  function handleOpenLeaderboard(test: ScheduledTest) {
    setActiveLeaderboardTest(test)
    if (scheduledTestsEnabled) {
      const existing = leaderboards[test.id]
      if (!existing || existing.status === 'error') {
        void loadLeaderboard(test.id)
      }
    }
  }

  const cardStatusClass = primaryStatus ? `scheduled-summary--${primaryStatus}` : 'scheduled-summary--empty'
  const primaryMeta = primaryTest ? getScheduledTestMeta(primaryTest) : null
  const primaryLeaderboard = primaryTest ? leaderboards[primaryTest.id] : undefined
  const activeModalEntry = activeLeaderboardTest ? leaderboards[activeLeaderboardTest.id] : undefined

  const primaryOpensAt = primaryTest ? Date.parse(primaryTest.opensAt) : NaN
  const primaryClosesAt = primaryTest ? Date.parse(primaryTest.closesAt) : NaN

  return (
    <article className={`scheduled-summary ${cardStatusClass}`}>
      <div className="scheduled-summary__header">
        <div className="scheduled-summary__heading">
          <p className="eyebrow">Scheduled Test{tests.length > 1 ? `s · ${tests.length}` : ''}</p>
          <h3>{subjectTitle}</h3>
        </div>
        {primaryTest && primaryStatus && (
          <span
            className={`scheduled-summary__status scheduled-summary__status--${primaryStatus}`}
            role="status"
          >
            {primaryStatus === 'open' && <span className="scheduled-summary__live-dot" aria-hidden="true" />}
            {statusLabel(primaryStatus)}
          </span>
        )}
      </div>

      {!primaryTest && (
        <p className="empty-state">No test or exam scheduled for this subject yet.</p>
      )}

      {primaryTest && primaryMeta && primaryStatus && (
        <div className="scheduled-summary__body">
          <h4 className="scheduled-summary__title">{primaryTest.title}</h4>

          <div className="scheduled-summary__meta" aria-label="Test details">
            <span className="scheduled-summary__chip">{primaryMeta.totalMarks} marks</span>
            <span className="scheduled-summary__chip">{formatDuration(primaryTest.durationMinutes)}</span>
            <span className="scheduled-summary__chip">
              {primaryMeta.questionCount} question{primaryMeta.questionCount === 1 ? '' : 's'}
              {primaryMeta.numericalCount > 0 && primaryMeta.writingCount > 0
                ? ` (${primaryMeta.numericalCount} num · ${primaryMeta.writingCount} written)`
                : ''}
            </span>
            {primaryTest.skipRosterCheck && (
              <span className="scheduled-summary__chip scheduled-summary__chip--accent">Open access</span>
            )}
          </div>

          {primaryStatus === 'upcoming' && (
            <div className="scheduled-summary__window">
              <p className="scheduled-summary__countdown">
                Opens in <strong>{formatCountdown(primaryOpensAt - now)}</strong>
              </p>
              <p className="scheduled-summary__detail">
                {formatScheduledDate(primaryTest.opensAt)} – {formatScheduledDate(primaryTest.closesAt)}
              </p>
              <div className="scheduled-summary__actions">
                <Link className="scheduled-summary__action scheduled-summary__action--secondary" to={`/scheduled-tests/${primaryTest.id}`}>
                  View details →
                </Link>
              </div>
            </div>
          )}

          {primaryStatus === 'open' && (
            <div className="scheduled-summary__window">
              <p className="scheduled-summary__countdown scheduled-summary__countdown--live">
                Closes in <strong>{formatCountdown(primaryClosesAt - now)}</strong>
              </p>
              <p className="scheduled-summary__detail">
                Window closes {formatScheduledDate(primaryTest.closesAt)} · One attempt per student
              </p>
              <div className="scheduled-summary__actions">
                <Link className="scheduled-summary__action" to={`/scheduled-tests/${primaryTest.id}`}>
                  Enter test →
                </Link>
              </div>
            </div>
          )}

          {primaryStatus === 'closed' && (
            <div className="scheduled-summary__window">
              <p className="scheduled-summary__detail">
                Closed {formatScheduledDate(primaryTest.closesAt)}
              </p>

              {!scheduledTestsEnabled && (
                <p className="scheduled-summary__muted">
                  Leaderboard results are unavailable in this preview environment.
                </p>
              )}

              {scheduledTestsEnabled && (!primaryLeaderboard || primaryLeaderboard.status === 'loading') && (
                <p className="scheduled-summary__muted" role="status">
                  Checking Top 10 leaderboard…
                </p>
              )}

              {scheduledTestsEnabled && primaryLeaderboard?.status === 'error' && (
                <div className="scheduled-summary__results-row">
                  <p className="scheduled-summary__error">Leaderboard is temporarily unavailable.</p>
                  <button
                    type="button"
                    className="scheduled-summary__results-btn"
                    onClick={() => void loadLeaderboard(primaryTest.id)}
                  >
                    Retry
                  </button>
                </div>
              )}

              {scheduledTestsEnabled && primaryLeaderboard?.status === 'ready' && primaryLeaderboard.rows.length > 0 && (
                <div className="scheduled-summary__results-row">
                  <button
                    type="button"
                    className="scheduled-summary__results-btn"
                    onClick={() => handleOpenLeaderboard(primaryTest)}
                  >
                    <span aria-hidden="true">🏆</span> View Top {Math.min(10, primaryLeaderboard.rows.length)} Results
                  </button>
                  <span className="scheduled-summary__detail">Numerical leaderboard</span>
                </div>
              )}

              {scheduledTestsEnabled && primaryLeaderboard?.status === 'ready' && primaryLeaderboard.rows.length === 0 && (
                <p className="scheduled-summary__muted">No leaderboard results published yet.</p>
              )}
            </div>
          )}

          {primaryStatus === 'invalid' && (
            <p className="scheduled-summary__muted">
              Availability window is being updated by the teacher.
            </p>
          )}
        </div>
      )}

      {secondaryActiveTests.length > 0 && (
        <div className="scheduled-summary__extra-active">
          <p className="scheduled-summary__sublabel">Also scheduled</p>
          <ul className="scheduled-summary__archive-list">
            {secondaryActiveTests.map((extra) => {
              const extraStatus = getScheduledTestStatus(extra, now)
              const extraMeta = getScheduledTestMeta(extra)
              return (
                <li key={extra.id} className="scheduled-summary__archive-item">
                  <div className="scheduled-summary__archive-info">
                    <span className={`scheduled-summary__status scheduled-summary__status--compact scheduled-summary__status--${extraStatus}`}>
                      {extraStatus === 'open' && <span className="scheduled-summary__live-dot" aria-hidden="true" />}
                      {statusLabel(extraStatus)}
                    </span>
                    <strong>{extra.title}</strong>
                    <span className="scheduled-summary__detail">
                      {extraMeta.totalMarks} marks · {formatDuration(extra.durationMinutes)} ·{' '}
                      {extraStatus === 'open'
                        ? `Closes ${formatScheduledDate(extra.closesAt)}`
                        : `Opens ${formatScheduledDate(extra.opensAt)}`}
                    </span>
                  </div>
                  <Link
                    to={`/scheduled-tests/${extra.id}`}
                    className="scheduled-summary__archive-action"
                  >
                    {extraStatus === 'open' ? 'Enter →' : 'Details →'}
                  </Link>
                </li>
              )
            })}
          </ul>
        </div>
      )}

      {secondaryClosedTests.length > 0 && (
        <div className="scheduled-summary__archive">
          <button
            type="button"
            className="scheduled-summary__archive-toggle"
            aria-expanded={archiveOpen}
            aria-controls={archiveListId}
            onClick={() => setArchiveOpen((prev) => !prev)}
          >
            <span>
              {archiveOpen ? 'Hide' : 'View'} {secondaryClosedTests.length} earlier test
              {secondaryClosedTests.length === 1 ? '' : 's'}
            </span>
            <span className="scheduled-summary__archive-chevron" aria-hidden="true">
              {archiveOpen ? '▴' : '▾'}
            </span>
          </button>

          {archiveOpen && (
            <ul id={archiveListId} className="scheduled-summary__archive-list">
              {secondaryClosedTests.map((pastTest) => {
                const pastStatus = getScheduledTestStatus(pastTest, now)
                const pastMeta = getScheduledTestMeta(pastTest)
                return (
                  <li key={pastTest.id} className="scheduled-summary__archive-item">
                    <div className="scheduled-summary__archive-info">
                      <strong>{pastTest.title}</strong>
                      <span className="scheduled-summary__detail">
                        {pastMeta.totalMarks} marks · {formatDuration(pastTest.durationMinutes)} ·{' '}
                        {pastStatus === 'closed' ? `Closed ${formatDateShort(pastTest.closesAt)}` : 'Schedule TBD'}
                      </span>
                    </div>
                    {pastStatus === 'closed' && scheduledTestsEnabled && (
                      <button
                        type="button"
                        className="scheduled-summary__archive-action"
                        onClick={() => handleOpenLeaderboard(pastTest)}
                      >
                        Results
                      </button>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}

      {activeLeaderboardTest && (
        <LeaderboardModal
          title={activeLeaderboardTest.title}
          closedAt={formatScheduledDate(activeLeaderboardTest.closesAt)}
          rows={activeModalEntry?.rows || []}
          loading={scheduledTestsEnabled && activeModalEntry?.status === 'loading'}
          error={
            !scheduledTestsEnabled
              ? 'Leaderboard results are unavailable in this preview environment.'
              : activeModalEntry?.status === 'error'
                ? activeModalEntry.error || 'Leaderboard is temporarily unavailable.'
                : ''
          }
          onClose={() => setActiveLeaderboardTest(null)}
        />
      )}
    </article>
  )
}

export default ScheduledTestSummary
