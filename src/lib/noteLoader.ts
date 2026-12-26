const noteBodyCache = new Map<string, string>()

export async function loadNoteBody(noteId: string): Promise<string> {
  const cached = noteBodyCache.get(noteId)
  if (cached !== undefined) return cached

  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base
  const res = await fetch(`${cleanBase}/content/notes/${encodeURIComponent(noteId)}.json`)
  if (!res.ok) {
    throw new Error(`Failed to load note content (${res.status})`)
  }
  const data = (await res.json()) as { body?: string }
  const body = typeof data.body === 'string' ? data.body : ''
  noteBodyCache.set(noteId, body)
  return body
}
