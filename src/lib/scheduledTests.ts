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
}

export type SubmitResult =
  | { ok: true; numerical_score?: number; numerical_total?: number }
  | { ok: false; reason: 'not-configured' | 'error' | 'duplicate' | 'not_on_roster'; message?: string }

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
