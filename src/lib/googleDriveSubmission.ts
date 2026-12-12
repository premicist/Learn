import { fileToBase64 } from '../utils/imageCompression'

const googleScriptUrl = (import.meta.env.VITE_GOOGLE_SCRIPT_URL || '').trim()

export const googleDriveEnabled = Boolean(googleScriptUrl)

export type WritingAnswerData = {
  text?: string
  image_url?: string
  file_url?: string
  file_urls?: string[]
  file_name?: string
}

export type PracticeAnswerValue = number | string | WritingAnswerData

export type GoogleSubmissionAnswer = {
  text?: string
  image_url?: string
  file_url?: string
  file_name?: string
}

export type GooglePracticeSubmission = {
  action?: 'submit_practice'
  practice_set_id: string
  subject_id: string
  student_name: string
  class: string
  section: string
  roll_no: string
  answers: Record<string, GoogleSubmissionAnswer | number | string>
  numerical_score: number | null
  numerical_total: number | null
}

export type TeacherSubmissionRow = {
  id: string
  row_number?: number
  practice_set_id: string
  subject_id: string
  student_name: string
  class: string
  section: string
  roll_no: string
  answers: Record<string, PracticeAnswerValue>
  numerical_score: number | null
  numerical_total: number | null
  teacher_grade?: string
  teacher_remarks?: string
  submitted_at: string
}

const RETRY_DELAYS_MS = [1200, 2600, 5000]

export async function fetchAppsScriptJson<T>(
  url: string,
  options?: RequestInit,
): Promise<{ ok: true; data: T } | { ok: false; error: string }> {
  let lastError = 'Network error'

  for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt++) {
    try {
      const response = await fetch(url, options)
      if (!response.ok) {
        lastError = `Server returned ${response.status}`
        if (response.status >= 500 && attempt < RETRY_DELAYS_MS.length) {
          await sleepWithJitter(RETRY_DELAYS_MS[attempt])
          continue
        }
        return { ok: false, error: lastError }
      }

      const text = await response.text()
      let parsed: T & { ok?: boolean; error?: string }
      try {
        parsed = JSON.parse(text) as T & { ok?: boolean; error?: string }
      } catch {
        return { ok: false, error: 'Invalid JSON response from Google Apps Script' }
      }

      if (parsed && parsed.ok === false) {
        const errMsg = parsed.error || 'Apps Script returned an error'
        // Retry if ScriptLock was busy
        if (/lock|timeout|busy/i.test(errMsg) && attempt < RETRY_DELAYS_MS.length) {
          lastError = errMsg
          await sleepWithJitter(RETRY_DELAYS_MS[attempt])
          continue
        }
        return { ok: false, error: errMsg }
      }

      return { ok: true, data: parsed }
    } catch (err) {
      lastError = err instanceof Error ? err.message : 'Network error'
      if (attempt < RETRY_DELAYS_MS.length) {
        await sleepWithJitter(RETRY_DELAYS_MS[attempt])
        continue
      }
    }
  }

  return { ok: false, error: lastError }
}

function sleepWithJitter(baseMs: number) {
  const jitter = Math.floor(Math.random() * 600)
  return new Promise((resolve) => setTimeout(resolve, baseMs + jitter))
}

export async function uploadPracticeFile(
  file: File,
  practiceSetId: string,
  questionKey: string,
  rollNo: string,
  studentName: string,
): Promise<{ ok: true; url: string; fileName: string } | { ok: false; error: string }> {
  if (!googleScriptUrl) {
    return { ok: false, error: 'Google Script URL is not configured in .env' }
  }

  const encoded = await fileToBase64(file)
  const res = await fetchAppsScriptJson<{ ok: boolean; url?: string; fileName?: string }>(googleScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'upload_file',
      practice_set_id: practiceSetId,
      question_key: questionKey,
      roll_no: rollNo,
      student_name: studentName,
      file_base64: encoded.base64,
      file_mime: encoded.mimeType,
      file_name: encoded.fileName,
    }),
  })

  if (!res.ok) return res
  if (!res.data.url) return { ok: false, error: 'Upload succeeded but no file URL was returned' }
  return { ok: true, url: res.data.url, fileName: res.data.fileName || encoded.fileName }
}

export async function submitToGoogleDrive(
  payload: GooglePracticeSubmission,
): Promise<{ ok: true; row?: number } | { ok: false; error: string }> {
  if (!googleScriptUrl) {
    return { ok: false, error: 'Google Script URL is not configured in .env' }
  }

  const res = await fetchAppsScriptJson<{ ok: boolean; sheetRow?: number }>(googleScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      ...payload,
      action: 'submit_practice',
    }),
  })

  if (!res.ok) return res
  return { ok: true, row: res.data.sheetRow }
}

export async function fetchTeacherSubmissions(
  token: string,
  filter?: { practiceSetId?: string; studentClass?: string; section?: string },
): Promise<{ ok: true; rows: TeacherSubmissionRow[] } | { ok: false; error: string }> {
  if (!googleScriptUrl) {
    return { ok: false, error: 'Google Script URL is not configured in .env' }
  }

  const res = await fetchAppsScriptJson<{ ok: boolean; rows?: TeacherSubmissionRow[] }>(googleScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'list',
      token: token.trim(),
      practiceSetId: filter?.practiceSetId || '',
      class: filter?.studentClass || '',
      section: filter?.section || '',
    }),
  })

  if (!res.ok) return res
  return { ok: true, rows: Array.isArray(res.data.rows) ? res.data.rows : [] }
}

export async function saveTeacherGrade(
  token: string,
  practiceSetId: string,
  rowNumber: number,
  grade: string,
  remarks: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!googleScriptUrl) {
    return { ok: false, error: 'Google Script URL is not configured in .env' }
  }

  const res = await fetchAppsScriptJson<{ ok: boolean }>(googleScriptUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'text/plain;charset=utf-8' },
    body: JSON.stringify({
      action: 'grade_practice',
      token: token.trim(),
      practice_set_id: practiceSetId,
      row_number: rowNumber,
      teacher_grade: grade,
      teacher_remarks: remarks,
    }),
  })

  if (!res.ok) return res
  return { ok: true }
}
