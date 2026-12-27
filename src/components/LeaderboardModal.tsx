import '../styles/scheduled-tests.css'
import { useEffect, useRef } from 'react'
import type { ScheduledLeaderboardRow } from '../lib/scheduledTests'

type LeaderboardModalProps = {
  title: string
  closedAt: string
  rows: ScheduledLeaderboardRow[]
  loading?: boolean
  error?: string
  onClose: () => void
}

function rankClass(position: number) {
  if (position === 1) return 'scheduled-leaderboard__row--gold'
  if (position === 2) return 'scheduled-leaderboard__row--silver'
  if (position === 3) return 'scheduled-leaderboard__row--bronze'
  return ''
}

function rankBadge(position: number) {
  if (position === 1) return '🥇 1st'
  if (position === 2) return '🥈 2nd'
  if (position === 3) return '🥉 3rd'
  return `#${position}`
}

function LeaderboardModal({ title, closedAt, rows, loading = false, error, onClose }: LeaderboardModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    closeButtonRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
      document.body.style.overflow = previousOverflow
    }
  }, [onClose])

  const podium = rows.filter((row) => row.position <= 3)
  const rest = rows.filter((row) => row.position > 3)

  return (
    <div
      className="leaderboard-modal"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        className="leaderboard-modal__dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="leaderboard-modal-title"
      >
        <div className="leaderboard-modal__header">
          <div>
            <p className="eyebrow">Top 10 Results Dashboard</p>
            <h2 id="leaderboard-modal-title">{title}</h2>
            <p className="leaderboard-modal__meta">Closed {closedAt}</p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="leaderboard-modal__close"
            onClick={onClose}
            aria-label="Close leaderboard"
          >
            ×
          </button>
        </div>
        {loading && (
          <p className="empty-state" role="status">Loading Top 10 results…</p>
        )}
        {!loading && error && <p className="scheduled-summary__error">{error}</p>}
        {!loading && !error && rows.length === 0 && (
          <p className="empty-state">Results have not been published yet. Please check back soon!</p>
        )}

        {podium.length > 0 && (
          <div className="leaderboard-podium" aria-label="Top 3 winners">
            {podium.map((row) => (
              <div
                key={`podium-${row.position}-${row.roll_no}`}
                className={`leaderboard-podium__card leaderboard-podium__card--${row.position}`}
              >
                <span className="leaderboard-podium__rank">{rankBadge(row.position)}</span>
                <strong className="leaderboard-podium__roll">Roll {row.roll_no}</strong>
                <span className="leaderboard-podium__class">
                  Class {row.class} · Sec {row.section}
                </span>
                <span className="leaderboard-podium__score">{row.score} marks</span>
              </div>
            ))}
          </div>
        )}

        {rest.length > 0 && (
          <div className="scheduled-leaderboard-wrap scheduled-leaderboard-wrap--modal">
            <table className="scheduled-leaderboard">
              <caption className="visually-hidden">Ranks 4 to 10 results for {title}</caption>
              <thead>
                <tr>
                  <th>Rank</th>
                  <th>Roll No.</th>
                  <th>Class</th>
                  <th>Section</th>
                  <th>Score</th>
                </tr>
              </thead>
              <tbody>
                {rest.map((row) => (
                  <tr key={`${row.position}-${row.roll_no}`} className={rankClass(row.position)}>
                    <td>#{row.position}</td>
                    <td>{row.roll_no}</td>
                    <td>{row.class}</td>
                    <td>{row.section}</td>
                    <td><strong>{row.score}</strong></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default LeaderboardModal
