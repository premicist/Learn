import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import Seo from '../components/Seo'
import {
  fetchTeacherSubmissions,
  googleDriveEnabled,
  saveTeacherGrade,
  type TeacherSubmissionRow,
  type WritingAnswerData,
} from '../lib/googleDriveSubmission'
import {
  fetchScheduledPublishStatus,
  fetchScheduledSubmissions,
  fetchScheduledTestLiveStats,
  formatScheduledDate,
  getScheduledTestStatus,
  gradeScheduledSubmission,
  publishScheduledResults,
  scheduledTestsEnabled,
  type ScheduledSubmissionRow,
  type ScheduledTestLiveStats,
} from '../lib/scheduledTests'
import { getPracticeSetById, scheduledTests } from '../data/content'
import NoteMarkdown from '../components/NoteMarkdown'

const DEMO_SUBMISSIONS: TeacherSubmissionRow[] = [
  {
    id: 'demo-1',
    practice_set_id: 'class11-demand-elasticity-practice',
    subject_id: 'class-11',
    student_name: 'Aayush Sharma',
    class: '11',
    section: 'A',
    roll_no: '12',
    answers: {
      'q1': 1.5,
      'q2': 0.8,
      'q3': { text: 'Demand is price elastic (Ed = 1.5) because percentage change in quantity demanded exceeds percentage change in price.' },
    },
    numerical_score: 18,
    numerical_total: 20,
    submitted_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'demo-2',
    practice_set_id: 'class11-demand-elasticity-practice',
    subject_id: 'class-11',
    student_name: 'Pratima Thapa',
    class: '11',
    section: 'A',
    roll_no: '04',
    answers: {
      'q1': 1.5,
      'q2': 0.8,
      'q3': { text: 'Inelastic demand because cross price elasticity is positive for substitute goods.' },
    },
    numerical_score: 20,
    numerical_total: 20,
    submitted_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'demo-3',
    practice_set_id: 'class12-cost-numericals',
    subject_id: 'class-12',
    student_name: 'Bibek Karki',
    class: '12',
    section: 'B',
    roll_no: '21',
    answers: {
      'q1': 45.2,
      'q2': 120,
      'q3': { text: 'Marginal cost curve cuts average cost curve at its minimum point.' },
    },
    numerical_score: 14,
    numerical_total: 20,
    submitted_at: new Date(Date.now() - 3600000 * 24).toISOString(),
  },
]

function extractDriveFileId(url: string): string | null {
  const pathMatch = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/)
  if (pathMatch?.[1]) return pathMatch[1]
  const queryMatch = url.match(/[?&]id=([a-zA-Z0-9_-]+)/)
  return queryMatch?.[1] || null
}

function formatElapsedMs(milliseconds: number): string {
  const totalSeconds = Math.max(0, Math.floor(milliseconds / 1000))
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export default function TeacherDashboard() {
  const [accessKey, setAccessKey] = useState(() => {
    return sessionStorage.getItem('learn:teacher-key') || ''
  })
  const [keyInput, setKeyInput] = useState(accessKey)
  const [submissions, setSubmissions] = useState<TeacherSubmissionRow[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [isDemoMode, setIsDemoMode] = useState(false)
  const [gradeInput, setGradeInput] = useState('')
  const [remarksInput, setRemarksInput] = useState('')
  const [gradingState, setGradingState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [openPreviews, setOpenPreviews] = useState<Record<string, boolean>>({})

  // Filters
  const [filterPracticeSet, setFilterPracticeSet] = useState('all')
  const [filterClass, setFilterClass] = useState('all')
  const [filterSection, setFilterSection] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  // Live scheduled-test monitor
  const monitorTests = useMemo(() => {
    return scheduledTests
      .filter((t) => t.published)
      .sort((a, b) => Date.parse(a.opensAt) - Date.parse(b.opensAt))
  }, [])
  const [monitorTestId, setMonitorTestId] = useState('')
  const [liveStats, setLiveStats] = useState<ScheduledTestLiveStats | null>(null)
  const [liveError, setLiveError] = useState('')
  const [liveRefreshing, setLiveRefreshing] = useState(false)
  const [liveNow, setLiveNow] = useState(Date.now())
  const [scheduledSubs, setScheduledSubs] = useState<ScheduledSubmissionRow[]>([])
  const [scheduledSubsLoading, setScheduledSubsLoading] = useState(false)
  const [scheduledSubsError, setScheduledSubsError] = useState('')
  const [resultsPublished, setResultsPublished] = useState(false)
  const [publishingResults, setPublishingResults] = useState(false)
  const [reviewingScheduled, setReviewingScheduled] = useState<ScheduledSubmissionRow | null>(null)
  const [schedQMarks, setSchedQMarks] = useState<Record<number, string>>({})
  const [schedGradeInput, setSchedGradeInput] = useState('')
  const [schedRemarksInput, setSchedRemarksInput] = useState('')
  const [schedGradingState, setSchedGradingState] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const schedModalRef = useRef<HTMLDivElement | null>(null)

  const monitorTest = monitorTests.find((t) => t.id === monitorTestId)
  const monitorStatus = monitorTest ? getScheduledTestStatus(monitorTest, liveNow) : null

  useEffect(() => {
    if (!monitorTestId && monitorTests.length > 0) {
      const open = monitorTests.find((t) => getScheduledTestStatus(t) === 'open')
      setMonitorTestId((open || monitorTests[0]).id)
    }
  }, [monitorTestId, monitorTests])

  useEffect(() => {
    const timer = window.setInterval(() => setLiveNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const loadLiveStats = useCallback(async () => {
    if (!monitorTestId || !accessKey || isDemoMode || !scheduledTestsEnabled) return
    setLiveRefreshing(true)
    setLiveError('')
    const res = await fetchScheduledTestLiveStats(monitorTestId, accessKey)
    if (res.ok) {
      setLiveStats(res.stats)
    } else if (res.error !== 'not-configured') {
      setLiveError(res.error)
    }
    setLiveRefreshing(false)
  }, [monitorTestId, accessKey, isDemoMode])

  const loadScheduledSubs = useCallback(async () => {
    if (!monitorTestId || !accessKey || isDemoMode || !scheduledTestsEnabled) return
    setScheduledSubsLoading(true)
    setScheduledSubsError('')
    const [subsRes, pubStatus] = await Promise.all([
      fetchScheduledSubmissions(monitorTestId, accessKey),
      fetchScheduledPublishStatus(monitorTestId),
    ])
    if (subsRes.ok) {
      setScheduledSubs(subsRes.rows)
    } else if (subsRes.error !== 'not-configured') {
      setScheduledSubsError(subsRes.error)
    }
    setResultsPublished(pubStatus)
    setScheduledSubsLoading(false)
  }, [monitorTestId, accessKey, isDemoMode])

  useEffect(() => {
    if (!monitorTestId || !accessKey || isDemoMode || !scheduledTestsEnabled) return
    void loadLiveStats()
    void loadScheduledSubs()
    const timer = window.setInterval(() => {
      void loadLiveStats()
    }, 15_000)
    return () => window.clearInterval(timer)
  }, [loadLiveStats, loadScheduledSubs, monitorTestId, accessKey, isDemoMode])

  const openScheduledReview = (row: ScheduledSubmissionRow) => {
    setReviewingScheduled(row)
    setSchedQMarks({})
    setSchedGradeInput(row.teacher_grade || (row.numerical_total > 0 ? String(row.numerical_score) : ''))
    setSchedRemarksInput(row.teacher_remarks || '')
    setSchedGradingState('idle')
    requestAnimationFrame(() => {
      schedModalRef.current?.scrollTo({ top: 0 })
    })
  }

  const reviewingIndex = reviewingScheduled
    ? scheduledSubs.findIndex((s) => s.row_number === reviewingScheduled.row_number)
    : -1
  const prevScheduledSub = reviewingIndex > 0 ? scheduledSubs[reviewingIndex - 1] : null
  const nextScheduledSub =
    reviewingIndex >= 0 && reviewingIndex < scheduledSubs.length - 1
      ? scheduledSubs[reviewingIndex + 1]
      : null

  const handleTogglePublish = async () => {
    if (!monitorTestId || !accessKey) return
    setPublishingResults(true)
    const res = await publishScheduledResults(monitorTestId, accessKey, !resultsPublished)
    if (res.ok) {
      setResultsPublished(res.published)
    } else {
      setLiveError(res.error)
    }
    setPublishingResults(false)
  }

  const loadSubmissions = async (key: string) => {
    const trimmed = key.trim()
    if (!trimmed) return
    setLoading(true)
    setError(null)
    setLiveError('')
    setIsDemoMode(false)

    try {
      const targetTestId = monitorTestId || monitorTests[0]?.id || 'health-check'
      const [practiceRes, scheduledRes] = await Promise.all([
        fetchTeacherSubmissions(trimmed),
        scheduledTestsEnabled
          ? fetchScheduledTestLiveStats(targetTestId, trimmed)
          : Promise.resolve({ ok: false as const, error: 'not-configured' }),
      ])

      if (practiceRes.ok || scheduledRes.ok) {
        if (practiceRes.ok) {
          setSubmissions(practiceRes.rows)
        } else {
          setSubmissions([])
          setError(`Practice Sheet: ${practiceRes.error}`)
        }
        if (scheduledRes.ok) {
          setLiveStats(scheduledRes.stats)
        } else if (scheduledRes.error !== 'not-configured') {
          setLiveError(scheduledRes.error)
        }
        sessionStorage.setItem('learn:teacher-key', trimmed)
        setAccessKey(trimmed)
      } else {
        setError(practiceRes.error || scheduledRes.error || 'Failed to authenticate. Check your access token.')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection error')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (accessKey) {
      void loadSubmissions(accessKey)
    }
  }, [])

  const handleKeySubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (keyInput.trim()) {
      void loadSubmissions(keyInput)
    }
  }

  const handleLogout = () => {
    sessionStorage.removeItem('learn:teacher-key')
    setAccessKey('')
    setKeyInput('')
    setSubmissions([])
    setIsDemoMode(false)
    setError(null)
  }

  const handleLoadDemo = () => {
    setSubmissions(DEMO_SUBMISSIONS)
    setIsDemoMode(true)
    setError(null)
    setAccessKey('demo')
  }

  // Derive filter choices
  const practiceSetOptions = useMemo(() => {
    const set = new Set<string>()
    submissions.forEach((s) => s.practice_set_id && set.add(s.practice_set_id))
    return Array.from(set).sort()
  }, [submissions])

  const classOptions = useMemo(() => {
    const set = new Set<string>()
    submissions.forEach((s) => s.class && set.add(s.class.trim()))
    return Array.from(set).sort()
  }, [submissions])

  const sectionOptions = useMemo(() => {
    const set = new Set<string>()
    submissions.forEach((s) => s.section && set.add(s.section.trim()))
    return Array.from(set).sort()
  }, [submissions])

  // Filtered rows
  const filteredRows = useMemo(() => {
    const query = searchQuery.trim().toLowerCase()
    return submissions.filter((row) => {
      if (filterPracticeSet !== 'all' && row.practice_set_id !== filterPracticeSet) return false
      if (filterClass !== 'all' && row.class.trim() !== filterClass) return false
      if (filterSection !== 'all' && row.section.trim() !== filterSection) return false
      if (query) {
        const matchesName = row.student_name.toLowerCase().includes(query)
        const matchesRoll = row.roll_no.toLowerCase().includes(query)
        if (!matchesName && !matchesRoll) return false
      }
      return true
    })
  }, [submissions, filterPracticeSet, filterClass, filterSection, searchQuery])

  // Metrics
  const stats = useMemo(() => {
    const total = filteredRows.length
    if (total === 0) return { total: 0, avgScore: 0, highScorers: 0 }
    let scoreSum = 0
    let scoreCount = 0
    let high = 0
    filteredRows.forEach((r) => {
      if (typeof r.numerical_score === 'number' && typeof r.numerical_total === 'number' && r.numerical_total > 0) {
        const pct = (r.numerical_score / r.numerical_total) * 100
        scoreSum += pct
        scoreCount++
        if (pct >= 75) high++
      }
    })
    return {
      total,
      avgScore: scoreCount > 0 ? Math.round(scoreSum / scoreCount) : 0,
      highScorers: high,
    }
  }, [filteredRows])

  // Export to CSV
  const handleExportCsv = () => {
    if (filteredRows.length === 0) return
    const headers = [
      'Student Name',
      'Class',
      'Section',
      'Roll No',
      'Practice Set ID',
      'Numerical Score',
      'Numerical Total',
      'Percentage (%)',
      'Submitted At',
      'Writing Responses',
    ]

    const escapeCsv = (val: unknown) => {
      const str = String(val ?? '')
      return `"${str.replace(/"/g, '""')}"`
    }

    const rows = filteredRows.map((row) => {
      const pct =
        typeof row.numerical_score === 'number' && typeof row.numerical_total === 'number' && row.numerical_total > 0
          ? Math.round((row.numerical_score / row.numerical_total) * 100)
          : ''
      const writingNotes = Object.entries(row.answers || {})
        .map(([k, v]) => {
          if (v && typeof v === 'object' && 'text' in (v as WritingAnswerData)) {
            return `${k}: ${(v as WritingAnswerData).text || ''}`
          }
          return null
        })
        .filter(Boolean)
        .join(' | ')

      return [
        escapeCsv(row.student_name),
        escapeCsv(row.class),
        escapeCsv(row.section),
        escapeCsv(row.roll_no),
        escapeCsv(row.practice_set_id),
        row.numerical_score ?? '',
        row.numerical_total ?? '',
        pct,
        escapeCsv(row.submitted_at),
        escapeCsv(writingNotes),
      ].join(',')
    })

    const csvContent = [headers.join(','), ...rows].join('\r\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `practice_submissions_${new Date().toISOString().slice(0, 10)}.csv`)
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="teacher-dashboard-page">
      <Seo
        title="Teacher Dashboard Lite — Prem Pokhrel ECON"
        description="Filter and export student practice set submissions and scores for classroom evaluation."
      />

      <div className="teacher-dashboard-container">
        <header className="teacher-dashboard-header">
          <div>
            <nav className="teacher-breadcrumb" aria-label="Breadcrumb">
              <Link to="/">Home</Link> / <span>Teacher Dashboard</span>
            </nav>
            <h1>Classroom Practice Submissions</h1>
            <p className="teacher-subtitle">
              Review, filter, and export student submissions for homework grading and classroom records.
            </p>
          </div>

          {accessKey && (
            <div className="teacher-auth-status">
              {isDemoMode ? (
                <span className="teacher-badge teacher-badge--demo">Demo Data Active</span>
              ) : (
                <span className="teacher-badge teacher-badge--connected">Connected to Google Sheets</span>
              )}
              {!isDemoMode && (
                <button
                  type="button"
                  className="teacher-btn-secondary"
                  onClick={() => void loadSubmissions(accessKey)}
                  disabled={loading}
                >
                  {loading ? 'Refreshing…' : '↻ Refresh'}
                </button>
              )}
              <button type="button" className="teacher-btn-secondary" onClick={handleLogout}>
                Sign Out
              </button>
            </div>
          )}
        </header>

        {/* Access PIN Form */}
        {!accessKey && (
          <div className="teacher-auth-card">
            <div className="teacher-auth-icon" aria-hidden="true">🔒</div>
            <h2>Teacher Authentication</h2>
            <p>
              Enter the <code>TEACHER_API_TOKEN</code> configured in your Google Apps Script properties to unlock classroom submissions.
            </p>
            <form onSubmit={handleKeySubmit} className="teacher-auth-form">
              <input
                type="password"
                placeholder="Enter Teacher API Token"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                autoComplete="current-password"
                required
              />
              <button type="submit" disabled={loading} className="teacher-btn-primary">
                {loading ? 'Verifying…' : 'Access Submissions'}
              </button>
            </form>

            {error && <p className="teacher-error-banner" role="alert">{error}</p>}

            {!googleDriveEnabled && (
              <p className="teacher-setup-note">
                💡 Google Apps Script URL is not configured in this environment. You can test the dashboard by clicking below:
              </p>
            )}

            <div className="teacher-demo-action">
              <button type="button" className="teacher-btn-outline" onClick={handleLoadDemo}>
                📂 Preview with Sample Classroom Data
              </button>
            </div>
          </div>
        )}

        {/* Dashboard Content */}
        {accessKey && (
          <>
            {/* KPI Cards */}
            <div className="teacher-kpi-grid">
              <div className="teacher-kpi-card">
                <span className="teacher-kpi-label">Filtered Submissions</span>
                <strong className="teacher-kpi-val">{stats.total}</strong>
              </div>
              <div className="teacher-kpi-card">
                <span className="teacher-kpi-label">Class Average Score</span>
                <strong className="teacher-kpi-val">{stats.avgScore}%</strong>
              </div>
              <div className="teacher-kpi-card">
                <span className="teacher-kpi-label">Scoring ≥ 75%</span>
                <strong className="teacher-kpi-val">{stats.highScorers}</strong>
              </div>
            </div>

            {/* Live Scheduled-Test Monitor */}
            {!isDemoMode && scheduledTestsEnabled && monitorTests.length > 0 && (
              <div className="teacher-live-card">
                <div className="teacher-live-header">
                  <div className="teacher-live-title-wrap">
                    <span className={`teacher-live-pulse ${monitorStatus === 'open' ? 'on' : ''}`} aria-hidden="true" />
                    <h3>Live Test Monitor</h3>
                    <span className="teacher-live-sub">Students appearing right now · auto-refreshes every 15s</span>
                  </div>
                  <div className="teacher-live-controls">
                    <select
                      value={monitorTestId}
                      onChange={(e) => setMonitorTestId(e.target.value)}
                      aria-label="Monitor scheduled test"
                    >
                      {monitorTests.map((t) => (
                        <option key={t.id} value={t.id}>
                          {t.title}
                          {getScheduledTestStatus(t, liveNow) === 'open' ? ' (open now)' : ''}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      className="teacher-btn-secondary"
                      onClick={() => {
                        void loadLiveStats()
                        void loadScheduledSubs()
                      }}
                      disabled={liveRefreshing || scheduledSubsLoading}
                    >
                      {liveRefreshing || scheduledSubsLoading ? 'Refreshing…' : '↻ Refresh'}
                    </button>
                    <button
                      type="button"
                      className={resultsPublished ? 'teacher-btn-secondary' : 'teacher-btn-primary'}
                      onClick={() => void handleTogglePublish()}
                      disabled={publishingResults}
                    >
                      {publishingResults
                        ? 'Updating…'
                        : resultsPublished
                          ? '✓ Results Published (Unpublish)'
                          : '📢 Publish Results'}
                    </button>
                  </div>
                </div>

                {monitorTest && (
                  <div className="teacher-live-stats">
                    <div className="teacher-live-stat teacher-live-stat--live">
                      <strong>{liveStats ? liveStats.active_count : '—'}</strong>
                      <span>Currently appearing</span>
                    </div>
                    <div className="teacher-live-stat">
                      <strong>{liveStats ? liveStats.submissions_count : '—'}</strong>
                      <span>Submissions received</span>
                    </div>
                    <div className="teacher-live-stat">
                      <strong>{liveStats ? liveStats.roster_size : '—'}</strong>
                      <span>Active roster students</span>
                    </div>
                    <div className="teacher-live-stat">
                      <strong>
                        {
                          monitorStatus === 'open'
                            ? 'Open now'
                            : monitorStatus === 'upcoming'
                              ? `Opens ${formatScheduledDate(monitorTest.opensAt)}`
                              : `Closed ${formatScheduledDate(monitorTest.closesAt)}`
                        }
                      </strong>
                      <span>Test window</span>
                    </div>
                  </div>
                )}

                {liveError && <p className="teacher-error-banner" role="alert">Live monitor: {liveError}</p>}

                {monitorStatus === 'open' && liveStats && (
                  liveStats.active_students.length > 0 ? (
                    <table className="teacher-live-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Class & Section</th>
                          <th>Roll No</th>
                          <th>Started</th>
                          <th>Elapsed</th>
                        </tr>
                      </thead>
                      <tbody>
                        {liveStats.active_students.map((s) => (
                          <tr key={s.session_id}>
                            <td><strong>{s.student_name || '—'}</strong></td>
                            <td>Class {s.student_class} - {s.section}</td>
                            <td>{s.roll_no}</td>
                            <td>
                              {s.started_at
                                ? new Date(s.started_at).toLocaleTimeString(undefined, {
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  })
                                : '—'}
                            </td>
                            <td>
                              <span className="teacher-live-elapsed">
                                {formatElapsedMs(liveNow - s.started_at)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : (
                    <p className="teacher-live-empty">No students have started this test yet.</p>
                  )
                )}
                {monitorStatus === 'closed' && liveStats && (
                  <p className="teacher-live-empty">
                    This test is closed. {liveStats.submissions_count} submission{liveStats.submissions_count === 1 ? '' : 's'} received in total.
                  </p>
                )}
                {monitorStatus === 'upcoming' && (
                  <p className="teacher-live-empty">
                    Live activity will appear as soon as students start the test.
                  </p>
                )}

                {/* Scheduled Test Submissions & Grading Table */}
                <div style={{ marginTop: '1.15rem', paddingTop: '1rem', borderTop: '1px solid var(--line)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.6rem', flexWrap: 'wrap', gap: '0.5rem' }}>
                    <strong>Submitted Answer Sheets ({scheduledSubs.length})</strong>
                    {scheduledSubsError && <span className="teacher-error-banner">{scheduledSubsError}</span>}
                  </div>
                  {scheduledSubs.length === 0 ? (
                    <p className="teacher-live-empty">
                      {scheduledSubsLoading ? 'Loading submitted answers…' : 'No submitted answer sheets for this test yet.'}
                    </p>
                  ) : (
                    <table className="teacher-live-table">
                      <thead>
                        <tr>
                          <th>Student</th>
                          <th>Class &amp; Section</th>
                          <th>Roll No</th>
                          <th>Submitted</th>
                          <th>Marks</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {scheduledSubs.map((sub) => (
                          <tr key={`${sub.row_number}-${sub.roll_no}`}>
                            <td><strong>{sub.student_name}</strong></td>
                            <td>Class {sub.class} - {sub.section}</td>
                            <td>{sub.roll_no}</td>
                            <td>{sub.submitted_at ? new Date(sub.submitted_at).toLocaleString() : '—'}</td>
                            <td>
                              {sub.teacher_grade
                                ? <strong>{sub.teacher_grade}</strong>
                                : sub.numerical_total > 0
                                  ? `${sub.numerical_score}/${sub.numerical_total} (auto)`
                                  : 'Ungraded'}
                            </td>
                            <td>
                              <button
                                type="button"
                                className="teacher-btn-primary"
                                onClick={() => openScheduledReview(sub)}
                              >
                                Review &amp; Grade
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            )}

            {/* Filter Bar & Export */}
            <div className="teacher-filter-bar">
              <div className="teacher-filter-inputs">
                {/* Search */}
                <input
                  type="search"
                  placeholder="Search student or roll no…"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="teacher-filter-search"
                />

                {/* Practice Set */}
                <select
                  value={filterPracticeSet}
                  onChange={(e) => setFilterPracticeSet(e.target.value)}
                  aria-label="Filter by practice set"
                >
                  <option value="all">All Practice Sets ({practiceSetOptions.length})</option>
                  {practiceSetOptions.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>

                {/* Class */}
                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  aria-label="Filter by class"
                >
                  <option value="all">All Classes</option>
                  {classOptions.map((c) => (
                    <option key={c} value={c}>
                      Class {c}
                    </option>
                  ))}
                </select>

                {/* Section */}
                <select
                  value={filterSection}
                  onChange={(e) => setFilterSection(e.target.value)}
                  aria-label="Filter by section"
                >
                  <option value="all">All Sections</option>
                  {sectionOptions.map((s) => (
                    <option key={s} value={s}>
                      Section {s}
                    </option>
                  ))}
                </select>
              </div>

              <div className="teacher-export-wrap">
                <button
                  type="button"
                  className="teacher-btn-export"
                  onClick={handleExportCsv}
                  disabled={filteredRows.length === 0}
                  title="Export filtered records to an Excel-compatible CSV file"
                >
                  📥 Export to CSV ({filteredRows.length})
                </button>
              </div>
            </div>

            {/* Table */}
            <div className="teacher-table-wrap">
              {filteredRows.length > 0 ? (
                <table className="teacher-table">
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Class & Section</th>
                      <th>Roll No</th>
                      <th>Practice Set</th>
                      <th>Score</th>
                      <th>Grade</th>
                      <th>Submitted Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredRows.map((row) => {
                      const pct =
                        typeof row.numerical_score === 'number' &&
                        typeof row.numerical_total === 'number' &&
                        row.numerical_total > 0
                          ? Math.round((row.numerical_score / row.numerical_total) * 100)
                          : null
                      const isExpanded = expandedId === row.id

                      return (
                        <tr key={row.id}>
                          <td>
                            <strong>{row.student_name}</strong>
                          </td>
                          <td>
                            Class {row.class} - {row.section}
                          </td>
                          <td>{row.roll_no}</td>
                          <td>
                            <code>{row.practice_set_id}</code>
                          </td>
                          <td>
                            {pct !== null ? (
                              <span
                                className={`teacher-score-badge ${
                                  pct >= 75
                                    ? 'score-high'
                                    : pct >= 50
                                      ? 'score-med'
                                      : 'score-low'
                                }`}
                              >
                                {row.numerical_score}/{row.numerical_total} ({pct}%)
                              </span>
                            ) : (
                              <span className="teacher-score-badge score-na">N/A</span>
                            )}
                          </td>
                          <td>
                            {row.teacher_grade ? (
                              <span className="teacher-score-badge score-high">{row.teacher_grade}</span>
                            ) : (
                              <span className="teacher-score-badge score-na">Pending</span>
                            )}
                          </td>
                          <td>
                            <small>
                              {new Date(row.submitted_at).toLocaleDateString(undefined, {
                                month: 'short',
                                day: 'numeric',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </small>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="teacher-btn-expand"
                              onClick={() => {
                                if (isExpanded) {
                                  setExpandedId(null)
                                } else {
                                  setExpandedId(row.id)
                                  setGradeInput(row.teacher_grade || '')
                                  setRemarksInput(row.teacher_remarks || '')
                                  setGradingState('idle')
                                }
                              }}
                            >
                              {isExpanded ? 'Hide' : 'Review Work'}
                            </button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              ) : (
                <div className="teacher-empty-state">
                  <p>No student submissions match the selected filters.</p>
                </div>
              )}
            </div>

            {/* Expanded Submission Detail Drawer / Box */}
            {expandedId && (
              <div className="teacher-detail-box">
                {(() => {
                  const targetRow = submissions.find((s) => s.id === expandedId)
                  if (!targetRow) return null
                  return (
                    <div>
                      <div className="teacher-detail-header">
                        <h3>
                          Reviewing: {targetRow.student_name} (Roll {targetRow.roll_no}, Class{' '}
                          {targetRow.class}-{targetRow.section})
                        </h3>
                        <button
                          type="button"
                          className="teacher-btn-secondary"
                          onClick={() => setExpandedId(null)}
                        >
                          ✕ Close Review
                        </button>
                      </div>

                      <div className="teacher-answers-list">
                        {(() => {
                          const practiceSet = getPracticeSetById(targetRow.practice_set_id)
                          return Object.entries(targetRow.answers || {}).map(([key, value]) => {
                            const qIdx = Number.parseInt(key.replace(/[^0-9]/g, ''), 10) - 1
                            const qMeta = practiceSet?.questions?.[qIdx]
                            return (
                              <div key={key} className="teacher-answer-card">
                                <span className="teacher-answer-key">
                                  Question {key.toUpperCase()}
                                  {qMeta ? ` (${qMeta.points} pts)` : ''}:
                                </span>
                                {qMeta && (
                                  <div className="note-body" style={{ fontSize: '0.92em', margin: '0.25rem 0 0.5rem' }}>
                                    <NoteMarkdown content={qMeta.question} />
                                  </div>
                                )}
                                {value && typeof value === 'object' ? (
                                  <div className="teacher-writing-answer">
                                    {'text' in (value as WritingAnswerData) && (value as WritingAnswerData).text && (
                                      <p>{(value as WritingAnswerData).text}</p>
                                    )}
                                    {(() => {
                                      const data = value as WritingAnswerData
                                      const urls =
                                        Array.isArray(data.file_urls) && data.file_urls.length > 0
                                          ? data.file_urls
                                          : [data.file_url || data.image_url || ''].filter(Boolean)
                                      if (urls.length === 0) return null
                                      return urls.map((fileUrl, urlIdx) => {
                                        const driveId = extractDriveFileId(fileUrl)
                                        const previewKey = `${targetRow.id}-${key}-${urlIdx}`
                                        const isPreviewOpen = openPreviews[previewKey] !== false
                                        return (
                                          <div className="teacher-image-attachment" key={previewKey}>
                                            <div className="teacher-attachment-bar">
                                              <small>
                                                {urls.length > 1
                                                  ? `Uploaded Page ${urlIdx + 1} of ${urls.length}`
                                                  : 'Uploaded Answer Sheet (Image / PDF)'}
                                              </small>
                                              <div className="teacher-attachment-actions">
                                                {driveId && (
                                                  <button
                                                    type="button"
                                                    className="teacher-btn-secondary"
                                                    onClick={() =>
                                                      setOpenPreviews((prev) => ({
                                                        ...prev,
                                                        [previewKey]: !isPreviewOpen,
                                                      }))
                                                    }
                                                  >
                                                    {isPreviewOpen ? 'Hide Preview' : 'Show Preview'}
                                                  </button>
                                                )}
                                                <a
                                                  href={fileUrl}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  className="teacher-btn-link"
                                                >
                                                  ↗ Open in Drive
                                                </a>
                                              </div>
                                            </div>
                                            {driveId && isPreviewOpen && (
                                              <iframe
                                                src={`https://drive.google.com/file/d/${driveId}/preview`}
                                                title={`Submission preview for ${key} page ${urlIdx + 1}`}
                                                className="teacher-drive-preview"
                                                allow="autoplay"
                                              />
                                            )}
                                          </div>
                                        )
                                      })
                                    })()}
                                  </div>
                                ) : (
                                  <strong>{String(value)}</strong>
                                )}
                              </div>
                            )
                          })
                        })()}
                      </div>

                      {!isDemoMode && targetRow.row_number && (
                        <form
                          className="teacher-grade-form"
                          style={{ marginTop: '1rem', display: 'flex', gap: '0.75rem', flexWrap: 'wrap', alignItems: 'flex-end' }}
                          onSubmit={async (e) => {
                            e.preventDefault()
                            if (!targetRow.row_number) return
                            setGradingState('saving')
                            const res = await saveTeacherGrade(
                              accessKey,
                              targetRow.practice_set_id,
                              targetRow.row_number,
                              gradeInput,
                              remarksInput,
                            )
                            if (res.ok) {
                              setGradingState('saved')
                              setSubmissions((prev) =>
                                prev.map((r) =>
                                  r.id === targetRow.id
                                    ? { ...r, teacher_grade: gradeInput, teacher_remarks: remarksInput }
                                    : r,
                                ),
                              )
                            } else {
                              setGradingState('error')
                            }
                          }}
                        >
                          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                            <span>Teacher Grade / Total</span>
                            <input
                              value={gradeInput}
                              onChange={(e) => setGradeInput(e.target.value)}
                              placeholder="e.g. 24/30"
                            />
                          </label>
                          <label style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem', flex: 1, minWidth: '200px' }}>
                            <span>Remarks</span>
                            <input
                              value={remarksInput}
                              onChange={(e) => setRemarksInput(e.target.value)}
                              placeholder="Feedback for student..."
                            />
                          </label>
                          <button type="submit" className="teacher-btn-primary" disabled={gradingState === 'saving'}>
                            {gradingState === 'saving' ? 'Saving…' : 'Save Grade to Sheet'}
                          </button>
                          {gradingState === 'saved' && <span>✓ Saved</span>}
                          {gradingState === 'error' && <span>✗ Failed to save</span>}
                        </form>
                      )}
                    </div>
                  )
                })()}
              </div>
            )}

            {/* Scheduled Test Review & Per-Question Grading Modal */}
            {reviewingScheduled && (
              <div
                className="test-notice-modal-backdrop"
                onClick={() => setReviewingScheduled(null)}
                role="dialog"
                aria-modal="true"
                aria-label="Review scheduled test submission"
              >
                <div
                  ref={schedModalRef}
                  className="test-notice-modal"
                  style={{ maxWidth: '860px', width: '95vw', maxHeight: '88vh', overflowY: 'auto', paddingTop: 0 }}
                  onClick={(e) => e.stopPropagation()}
                >
                  <div
                    style={{
                      position: 'sticky',
                      top: 0,
                      zIndex: 10,
                      background: 'var(--paper)',
                      borderBottom: '1px solid var(--line)',
                      padding: '0.85rem 0 0.7rem',
                      marginBottom: '0.85rem',
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: '0.6rem',
                    }}
                  >
                    <div>
                      <span className="test-notice-bar__pill is-live">
                        Student {reviewingIndex >= 0 ? reviewingIndex + 1 : 1} of {scheduledSubs.length}
                      </span>
                      <h2 style={{ margin: '0.25rem 0 0.1rem' }}>{reviewingScheduled.student_name}</h2>
                      <p className="test-notice-modal__meta" style={{ margin: 0 }}>
                        Class {reviewingScheduled.class} · Section {reviewingScheduled.section} · Roll No {reviewingScheduled.roll_no}
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="teacher-btn-secondary"
                        disabled={!prevScheduledSub}
                        onClick={() => prevScheduledSub && openScheduledReview(prevScheduledSub)}
                      >
                        ← Prev
                      </button>
                      <button
                        type="button"
                        className="teacher-btn-secondary"
                        disabled={!nextScheduledSub}
                        onClick={() => nextScheduledSub && openScheduledReview(nextScheduledSub)}
                      >
                        Next →
                      </button>
                      <button
                        type="button"
                        className="teacher-btn-secondary"
                        onClick={() => setReviewingScheduled(null)}
                        aria-label="Close review"
                        style={{ fontWeight: 700 }}
                      >
                        ✕ Close
                      </button>
                    </div>
                  </div>

                  <div style={{ display: 'grid', gap: '1rem', margin: '1rem 0' }}>
                    {(monitorTest?.questions || []).map((q, qIdx) => {
                      type SchedAnsObj = {
                        text?: string
                        file_url?: string
                        file_urls?: string[]
                        image_url?: string
                        attachments?: Array<{ url: string; kind?: string; fileName?: string }>
                      }
                      const ans = reviewingScheduled.answers[`q${qIdx + 1}`]
                      const ansObj = (ans && typeof ans === 'object' ? ans : null) as SchedAnsObj | null
                      const typedText =
                        typeof ans === 'string' || typeof ans === 'number'
                          ? String(ans)
                          : ansObj?.text || ''
                      const urls: string[] = Array.isArray(ansObj?.file_urls) && ansObj.file_urls.length > 0
                        ? ansObj.file_urls
                        : Array.isArray(ansObj?.attachments) && ansObj.attachments.length > 0
                          ? ansObj.attachments.map((a) => a.url).filter(Boolean)
                          : [ansObj?.file_url || ansObj?.image_url || ''].filter(Boolean)

                      return (
                        <div key={qIdx} style={{ border: '1px solid var(--line)', borderRadius: '10px', padding: '0.85rem' }}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.4rem' }}>
                            <strong>Q{qIdx + 1} ({q.points} {q.points === 1 ? 'mark' : 'marks'})</strong>
                            <label style={{ display: 'flex', alignItems: 'center', gap: '0.35rem', fontSize: '0.85rem' }}>
                              <span>Mark:</span>
                              <input
                                type="number"
                                step="0.5"
                                min={0}
                                max={q.points}
                                style={{ width: '72px', padding: '0.25rem 0.4rem' }}
                                value={schedQMarks[qIdx] ?? ''}
                                onChange={(e) => {
                                  const next = { ...schedQMarks, [qIdx]: e.target.value }
                                  setSchedQMarks(next)
                                  const sum = Object.values(next).reduce((acc, v) => {
                                    const n = Number.parseFloat(v)
                                    return acc + (Number.isFinite(n) ? n : 0)
                                  }, 0)
                                  setSchedGradeInput(String(sum))
                                }}
                                placeholder={`/${q.points}`}
                              />
                            </label>
                          </div>
                          <div className="note-body" style={{ fontSize: '0.92rem', margin: '0 0 0.65rem' }}>
                            <NoteMarkdown content={q.question} />
                          </div>

                          {typedText && (
                            <div style={{ background: 'var(--paper-soft, #f8fafc)', padding: '0.6rem', borderRadius: '8px', whiteSpace: 'pre-wrap', marginBottom: '0.5rem' }}>
                              {typedText}
                            </div>
                          )}

                          {urls.length > 0 && (
                            <div style={{ display: 'grid', gap: '0.65rem' }}>
                              {urls.map((fileUrl, urlIdx) => {
                                const driveId = extractDriveFileId(fileUrl)
                                const previewKey = `sched-${reviewingScheduled.row_number}-${qIdx}-${urlIdx}`
                                const isPreviewOpen = openPreviews[previewKey] !== false
                                return (
                                  <div className="teacher-image-attachment" key={previewKey}>
                                    <div className="teacher-attachment-bar">
                                      <small>
                                        {urls.length > 1
                                          ? `Uploaded Page ${urlIdx + 1} of ${urls.length}`
                                          : 'Uploaded Answer Sheet (Image / PDF)'}
                                      </small>
                                      <div className="teacher-attachment-actions">
                                        {driveId && (
                                          <button
                                            type="button"
                                            className="teacher-btn-secondary"
                                            onClick={() =>
                                              setOpenPreviews((prev) => ({
                                                ...prev,
                                                [previewKey]: !isPreviewOpen,
                                              }))
                                            }
                                          >
                                            {isPreviewOpen ? 'Hide Preview' : 'Show Preview'}
                                          </button>
                                        )}
                                        <a
                                          href={fileUrl}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="teacher-btn-link"
                                        >
                                          ↗ Open in Drive
                                        </a>
                                      </div>
                                    </div>
                                    {driveId && isPreviewOpen && (
                                      <iframe
                                        src={`https://drive.google.com/file/d/${driveId}/preview`}
                                        title={`Submission preview for Q${qIdx + 1} page ${urlIdx + 1}`}
                                        className="teacher-drive-preview"
                                        allow="autoplay"
                                      />
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          )}

                          {!typedText && urls.length === 0 && (
                            <p style={{ fontSize: '0.82rem', color: 'var(--ink-soft)', margin: 0 }}>No answer submitted.</p>
                          )}
                        </div>
                      )
                    })}
                  </div>

                  <form
                    style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'flex-end', borderTop: '1px solid var(--line)', paddingTop: '0.9rem' }}
                    onSubmit={async (e) => {
                      e.preventDefault()
                      if (!accessKey || !reviewingScheduled.row_number) return
                      setSchedGradingState('saving')
                      const res = await gradeScheduledSubmission(
                        accessKey,
                        reviewingScheduled.row_number,
                        schedGradeInput.trim(),
                        schedRemarksInput.trim(),
                      )
                      if (res.ok) {
                        setSchedGradingState('saved')
                        setScheduledSubs((prev) =>
                          prev.map((r) =>
                            r.row_number === reviewingScheduled.row_number
                              ? { ...r, teacher_grade: schedGradeInput.trim(), teacher_remarks: schedRemarksInput.trim() }
                              : r,
                          ),
                        )
                      } else {
                        setSchedGradingState('error')
                      }
                    }}
                  >
                    <label style={{ display: 'grid', gap: '0.25rem' }}>
                      <span>Total Marks</span>
                      <input
                        value={schedGradeInput}
                        onChange={(e) => setSchedGradeInput(e.target.value)}
                        placeholder="e.g. 34"
                        style={{ width: '110px', padding: '0.45rem' }}
                      />
                    </label>
                    <label style={{ display: 'grid', gap: '0.25rem', flex: 1, minWidth: '200px' }}>
                      <span>Remarks</span>
                      <input
                        value={schedRemarksInput}
                        onChange={(e) => setSchedRemarksInput(e.target.value)}
                        placeholder="Feedback for student..."
                        style={{ padding: '0.45rem' }}
                      />
                    </label>
                    <button type="submit" className="teacher-btn-primary" disabled={schedGradingState === 'saving'}>
                      {schedGradingState === 'saving' ? 'Saving…' : 'Save Marks to Sheet 2'}
                    </button>
                    {nextScheduledSub && (
                      <button
                        type="button"
                        className="teacher-btn-secondary"
                        disabled={schedGradingState === 'saving'}
                        onClick={async () => {
                          if (!accessKey || !reviewingScheduled.row_number) return
                          setSchedGradingState('saving')
                          const res = await gradeScheduledSubmission(
                            accessKey,
                            reviewingScheduled.row_number,
                            schedGradeInput.trim(),
                            schedRemarksInput.trim(),
                          )
                          if (res.ok) {
                            setScheduledSubs((prev) =>
                              prev.map((r) =>
                                r.row_number === reviewingScheduled.row_number
                                  ? { ...r, teacher_grade: schedGradeInput.trim(), teacher_remarks: schedRemarksInput.trim() }
                                  : r,
                              ),
                            )
                            openScheduledReview(nextScheduledSub)
                          } else {
                            setSchedGradingState('error')
                          }
                        }}
                      >
                        Save &amp; Next →
                      </button>
                    )}
                    <button
                      type="button"
                      className="teacher-btn-secondary"
                      onClick={() => setReviewingScheduled(null)}
                    >
                      ✕ Close
                    </button>
                    {schedGradingState === 'saved' && <span>✓ Saved</span>}
                    {schedGradingState === 'error' && <span>✗ Failed to save</span>}
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

