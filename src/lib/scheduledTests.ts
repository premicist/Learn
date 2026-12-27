import type { ScheduledTest } from '../data/content'
import { fetchAppsScriptJson, type PracticeAnswerValue } from './googleDriveSubmission'

const scheduledScriptUrl = (
  import.meta.env.VITE_GOOGLE_SCHEDULED_SCRIPT_URL ||
  import.meta.env.VITE_GOOGLE_SCRIPT_URL ||
  ''
).trim()

export const scheduledTestsEnabled = Boolean(scheduledScriptUrl)

export type ScheduledTestStatus = 'upcoming' | 'open' | 'closed' | 'invalid'

export type ScheduledLeaderboardRow = {
  position: number
  roll_no: string
  class: string
  section: string
  score: number
}

export type ScheduledTestSubmission = {
  scheduled_test_id: string
  subject_id: string
  student_name: string
  class: string
  section: string
  roll_no: string
  answers: Record<string, PracticeAnswerValue | null>
  numerical_score: number
  numerical_total: number
  skip_roster_check?: boolean
}

export type SubmitResult =
  | { ok: true; numerical_score?: number; numerical_total?: number }
  | { ok: false; reason: 'not-configured' | 'error' | 'duplicate' | 'not_on_roster'; message?: string }

export type LiveActiveStudent = {
  session_id: string
  roll_no: string
  student_class: string
  section: string
  student_name: string
  started_at: number
  last_ping: number
}

export type ScheduledTestLiveStats = {
  active_count: number
  active_students: LiveActiveStudent[]
  submissions_count: number
  roster_size: number
  timestamp: string
}

export type AttemptCheck = 'available' | 'taken' | 'unknown'
export type RosterCheck = 'allowed' | 'not_listed' | 'unknown'

export function getScheduledTestStatus(test: ScheduledTest, now = Date.now()): ScheduledTestStatus {
  const opensAt = Date.parse(test.opensAt)
  const closesAt = Date.parse(test.closesAt)
  if (!Number.isFinite(opensAt) || !Number.isFinite(closesAt) || closesAt <= opensAt) return 'invalid'
  if (now < opensAt) return 'upcoming'
  if (now >= closesAt) return 'closed'
  return 'open'
}

export function getScheduledTestDeadline(test: ScheduledTest, startedAt: number) {
  const windowClose = Date.parse(test.closesAt)
  const personalClose = startedAt + test.durationMinutes * 60_000
  return Math.min(windowClose, personalClose)
}

export function formatScheduledDate(value: string) {
  const timestamp = Date.parse(value)
  if (!Number.isFinite(timestamp)) return 'a date to be confirmed'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(timestamp)
}

export function formatRemainingTime(milliseconds: number) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000))
  const minutes = Math.floor(seconds / 60)
  const remainder = seconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`
}

export type ScheduledTestMeta = {
  totalMarks: number
  questionCount: number
  numericalCount: number
  writingCount: number
  numericalMarks: number
}

export function getScheduledTestMeta(test: ScheduledTest): ScheduledTestMeta {
  let totalMarks = 0
  let numericalCount = 0
  let writingCount = 0
  let numericalMarks = 0

  for (const question of test.questions) {
    totalMarks += question.points
    if (question.type === 'numerical') {
      numericalCount += 1
      numericalMarks += question.points
    } else {
      writingCount += 1
    }
  }

  return {
    totalMarks,
    questionCount: test.questions.length,
    numericalCount,
    writingCount,
    numericalMarks,
  }
}

export function formatDuration(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return 'TBD'
  const hours = Math.floor(minutes / 60)
  const mins = minutes % 60
  if (hours === 0) return `${mins} min`
  if (mins === 0) return `${hours} hr`
  return `${hours} hr ${mins} min`
}

export function formatCountdown(milliseconds: number): string {
  if (milliseconds <= 0) return '<1 min'
  const totalMinutes = Math.ceil(milliseconds / 60_000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) {
    return hours > 0 ? `${days}d ${hours}h` : `${days}d`
  }
  if (hours > 0) {
    return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
  }
  return `${minutes}m`
}

export function formatDateShort(value: string): string {
  const timestamp = Date.parse(value)
  if (!Number.isFinite(timestamp)) return 'TBD'
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(timestamp)
}

export function sortScheduledTestsByRelevance(tests: ScheduledTest[], now = Date.now()): ScheduledTest[] {
  const rank: Record<ScheduledTestStatus, number> = {
    open: 0,
    upcoming: 1,
    closed: 2,
    invalid: 3,
  }

  return [...tests].sort((left, right) => {
    const leftStatus = getScheduledTestStatus(left, now)
    const rightStatus = getScheduledTestStatus(right, now)
    if (rank[leftStatus] !== rank[rightStatus]) {
      return rank[leftStatus] - rank[rightStatus]
    }
    if (leftStatus === 'open') {
      return Date.parse(left.closesAt) - Date.parse(right.closesAt)
    }
    if (leftStatus === 'upcoming') {
      return Date.parse(left.opensAt) - Date.parse(right.opensAt)
    }
    if (leftStatus === 'closed') {
      return Date.parse(right.closesAt) - Date.parse(left.closesAt)
    }
    return left.title.localeCompare(right.title)
  })
}

export async function isOnClassRoster(
  studentClass: string,
  section: string,
  rollNo: string,
  studentName = '',
): Promise<RosterCheck> {
  if (!scheduledScriptUrl) return 'unknown'

  const params = new URLSearchParams({
    action: 'check_roster',
    class: studentClass,
    section,
    roll_no: rollNo,
    name: studentName,
  })
  const res = await fetchAppsScriptJson<{ ok: boolean; allowed?: boolean }>(
    `${scheduledScriptUrl}?${params.toString()}`,
  )
  if (!res.ok) return 'unknown'
  return res.data.allowed === true ? 'allowed' : 'not_listed'
}

export async function hasScheduledTestSubmission(
  testId: string,
  studentClass: string,
  section: string,
  rollNo: string,
): Promise<AttemptCheck> {
  if (!scheduledScriptUrl) return 'unknown'

  const params = new URLSearchParams({
    action: 'check_attempt',
    testId,
    class: studentClass,
    section,
    roll_no: rollNo,
  })
  const res = await fetchAppsScriptJson<{ ok: boolean; taken?: boolean }>(
    `${scheduledScriptUrl}?${params.toString()}`,
  )
  if (!res.ok) return 'unknown'
  return res.data.taken === true ? 'taken' : 'available'
}

export async function submitScheduledTest(submission: ScheduledTestSubmission): Promise<SubmitResult> {
  if (!scheduledScriptUrl) {
    console.warn('VITE_GOOGLE_SCHEDULED_SCRIPT_URL is not configured — this scheduled-test submission was NOT saved.')
    return { ok: false, reason: 'not-configured' }
  }

  const res = await fetchAppsScriptJson<{
    ok: boolean
    reason?: string
    message?: string
    numerical_score?: number
    numerical_total?: number
  }>(scheduledScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'submit_test',
      ...submission,
    }),
  })

  if (!res.ok) {
    return { ok: false, reason: 'error', message: res.error }
  }

  if (res.data.reason === 'duplicate') return { ok: false, reason: 'duplicate' }
  if (res.data.reason === 'not_on_roster') return { ok: false, reason: 'not_on_roster' }
  if (res.data.reason) return { ok: false, reason: 'error', message: res.data.message || res.data.reason }

  return {
    ok: true,
    numerical_score: res.data.numerical_score,
    numerical_total: res.data.numerical_total,
  }
}

export async function getScheduledTestLeaderboard(
  testId: string,
): Promise<{ rows: ScheduledLeaderboardRow[]; error?: string }> {
  if (!scheduledScriptUrl) return { rows: [] }

  const params = new URLSearchParams({
    action: 'leaderboard',
    testId,
  })
  const res = await fetchAppsScriptJson<{ ok: boolean; rows?: ScheduledLeaderboardRow[] }>(
    `${scheduledScriptUrl}?${params.toString()}`,
  )

  if (!res.ok) return { rows: [], error: res.error }
  return {
    rows: (Array.isArray(res.data.rows) ? res.data.rows : []).map((row) => ({
      position: Number(row.position),
      roll_no: String(row.roll_no || ''),
      class: String(row.class || ''),
      section: String(row.section || ''),
      score: Number(row.score || 0),
    })),
  }
}

export type SessionReport = {
  ok: boolean
  active_count?: number
  reason?: string
}

export type SessionStudent = {
  student_name: string
  class: string
  section: string
  roll_no: string
}

/**
 * Report live presence for a scheduled test (start / heartbeat ping / end).
 * Fire-and-forget: safe to call on `beforeunload` thanks to `keepalive`.
 */
export async function reportScheduledTestSession(
  action: 'start_session' | 'ping_session' | 'end_session',
  testId: string,
  student: SessionStudent,
  skipRosterCheck = false,
): Promise<SessionReport> {
  if (!scheduledScriptUrl) return { ok: false, reason: 'not-configured' }

  try {
    const res = await fetch(scheduledScriptUrl, {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action,
        scheduled_test_id: testId,
        skip_roster_check: skipRosterCheck,
        ...student,
      }),
    })
    if (!res.ok) return { ok: false, reason: `Server returned ${res.status}` }

    const data = (await res.json().catch(() => null)) as
      | { ok?: boolean; active_count?: number; reason?: string }
      | null
    if (!data || data.ok !== true) {
      return { ok: false, reason: data?.reason || 'unknown' }
    }
    return { ok: true, active_count: data.active_count }
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : 'Network error' }
  }
}

export async function fetchScheduledTestLiveStats(
  testId: string,
  teacherToken: string,
): Promise<{ ok: true; stats: ScheduledTestLiveStats } | { ok: false; error: string }> {
  if (!scheduledScriptUrl) return { ok: false, error: 'not-configured' }

  const res = await fetchAppsScriptJson<{
    ok: boolean
    active_count?: number
    active_students?: Array<Partial<LiveActiveStudent>>
    submissions_count?: number
    roster_size?: number
    timestamp?: string
    error?: string
  }>(scheduledScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'live_activity',
      testId,
      token: teacherToken.trim(),
    }),
  })

  if (!res.ok) return { ok: false, error: res.error }

  const d = res.data
  return {
    ok: true,
    stats: {
      active_count: Number(d.active_count ?? 0),
      active_students: (Array.isArray(d.active_students) ? d.active_students : []).map((s) => ({
        session_id: String(s.session_id || ''),
        roll_no: String(s.roll_no || ''),
        student_class: String(s.student_class || ''),
        section: String(s.section || ''),
        student_name: String(s.student_name || ''),
        started_at: Number(s.started_at ?? 0),
        last_ping: Number(s.last_ping ?? 0),
      })),
      submissions_count: Number(d.submissions_count ?? 0),
      roster_size: Number(d.roster_size ?? 0),
      timestamp: String(d.timestamp || ''),
    },
  }
}

export async function syncScheduledTestConfig(
  testId: string,
  teacherToken: string,
  keys: Array<{ question_index: number; answer: number; tolerance: number; points: number }>,
  skipRosterCheck: boolean,
  opensAt?: string,
  closesAt?: string,
): Promise<{ ok: true; keysCount: number } | { ok: false; error: string }> {
  if (!scheduledScriptUrl) return { ok: false, error: 'Scheduled Script URL not configured' }
  const res = await fetchAppsScriptJson<{ ok: boolean; keysCount?: number; error?: string }>(
    scheduledScriptUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'sync_test_config',
        test_id: testId,
        token: teacherToken.trim(),
        keys,
        skip_roster_check: skipRosterCheck,
        ...(opensAt ? { opens_at: opensAt } : {}),
        ...(closesAt ? { closes_at: closesAt } : {}),
      }),
    },
  )
  if (!res.ok) return { ok: false, error: res.error }
  return { ok: true, keysCount: Number(res.data.keysCount ?? keys.length) }
}

export type ScheduledSubmissionRow = {
  row_number: number
  submitted_at: string
  scheduled_test_id: string
  subject_id: string
  student_name: string
  class: string
  section: string
  roll_no: string
  numerical_score: number
  numerical_total: number
  answers: Record<string, PracticeAnswerValue>
  teacher_grade: string
  teacher_remarks: string
}

export async function fetchScheduledSubmissions(
  testId: string,
  teacherToken: string,
): Promise<{ ok: true; rows: ScheduledSubmissionRow[] } | { ok: false; error: string }> {
  if (!scheduledScriptUrl) return { ok: false, error: 'not-configured' }
  const res = await fetchAppsScriptJson<{ ok: boolean; rows?: ScheduledSubmissionRow[]; error?: string }>(
    scheduledScriptUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'list_submissions',
        testId,
        token: teacherToken.trim(),
      }),
    },
  )
  if (!res.ok) return { ok: false, error: res.error }
  return { ok: true, rows: Array.isArray(res.data.rows) ? res.data.rows : [] }
}

export async function gradeScheduledSubmission(
  teacherToken: string,
  rowNumber: number,
  grade: string,
  remarks: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!scheduledScriptUrl) return { ok: false, error: 'not-configured' }
  const res = await fetchAppsScriptJson<{ ok: boolean; error?: string }>(scheduledScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'grade_test',
      token: teacherToken.trim(),
      row_number: rowNumber,
      teacher_grade: grade,
      teacher_remarks: remarks,
    }),
  })
  if (!res.ok) return { ok: false, error: res.error }
  return { ok: true }
}

export async function publishScheduledResults(
  testId: string,
  teacherToken: string,
  published = true,
): Promise<{ ok: true; published: boolean } | { ok: false; error: string }> {
  if (!scheduledScriptUrl) return { ok: false, error: 'not-configured' }
  const res = await fetchAppsScriptJson<{ ok: boolean; published?: boolean; error?: string }>(
    scheduledScriptUrl,
    {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({
        action: 'publish_results',
        token: teacherToken.trim(),
        test_id: testId,
        published,
      }),
    },
  )
  if (!res.ok) return { ok: false, error: res.error }
  return { ok: true, published: res.data.published !== false }
}

export async function fetchScheduledPublishStatus(testId: string): Promise<boolean> {
  if (!scheduledScriptUrl || !testId) return false
  const params = new URLSearchParams({ action: 'leaderboard', testId })
  const res = await fetchAppsScriptJson<{ ok: boolean; published?: boolean }>(
    `${scheduledScriptUrl}?${params.toString()}`,
  )
  return res.ok ? res.data.published === true : false
}
