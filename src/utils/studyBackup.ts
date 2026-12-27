// Zero-cost export/import for student study progress stored in localStorage.
// Explicitly excludes sensitive teacher/CMS auth keys.
const EXCLUDED_KEYS = new Set([
  'learn:cms-token',
  'learn:github-token',
  'learn:teacher-key',
])

export type BackupPayload = {
  v: 1
  exportedAt: string
  data: Record<string, string>
}

export function collectStudyProgress(): BackupPayload {
  const data: Record<string, string> = {}
  if (typeof window !== 'undefined') {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key) continue
      if (EXCLUDED_KEYS.has(key)) continue
      if (key.startsWith('learn:') || key.startsWith('learn.')) {
        // Never export any token-like key
        if (/token|secret|key/i.test(key)) continue
        const val = localStorage.getItem(key)
        if (val !== null) data[key] = val
      }
    }
  }
  return {
    v: 1,
    exportedAt: new Date().toISOString(),
    data,
  }
}

export function encodeBackupCode(payload: BackupPayload): string {
  const json = JSON.stringify(payload)
  const bytes = new TextEncoder().encode(json)
  let binary = ''
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i])
  return btoa(binary)
}

export function parseBackupInput(raw: string): BackupPayload {
  const trimmed = raw.trim()
  if (!trimmed) throw new Error('Backup input is empty.')

  let jsonText = trimmed
  if (!trimmed.startsWith('{')) {
    const binary = atob(trimmed)
    const bytes = new Uint8Array(binary.length)
    for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
    jsonText = new TextDecoder().decode(bytes)
  }

  const parsed = JSON.parse(jsonText) as Partial<BackupPayload>
  if (!parsed || typeof parsed !== 'object' || !parsed.data || typeof parsed.data !== 'object') {
    throw new Error('Invalid backup format.')
  }

  const safeData: Record<string, string> = {}
  for (const [k, v] of Object.entries(parsed.data)) {
    if (EXCLUDED_KEYS.has(k) || /token|secret|key/i.test(k)) continue
    if ((k.startsWith('learn:') || k.startsWith('learn.')) && typeof v === 'string') {
      safeData[k] = v
    }
  }
  return {
    v: 1,
    exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : new Date().toISOString(),
    data: safeData,
  }
}

export function restoreStudyProgress(payload: BackupPayload): number {
  let count = 0
  if (typeof window === 'undefined') return count
  for (const [k, v] of Object.entries(payload.data)) {
    localStorage.setItem(k, v)
    count++
  }
  return count
}

export function downloadBackupJson(payload: BackupPayload): void {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `econ-study-backup-${new Date().toISOString().slice(0, 10)}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}
