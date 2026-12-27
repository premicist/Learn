// Deterministic flashcard generator from a note's already-loaded Markdown body.
// Zero API calls, zero hallucination, zero bundle bloat on the homepage.
import { ECONOMICS_GLOSSARY } from '../data/dictionary'

export type FlashcardKind = 'definition' | 'formula' | 'glossary' | 'concept'

export type Flashcard = {
  id: string
  kind: FlashcardKind
  front: string
  back: string
  hint?: string
  math?: string
}

export type CardConfidence = 'again' | 'good' | 'easy'

export type CardProgressEntry = {
  status: CardConfidence
  reviews: number
  nextDue: number
}

export type FlashcardProgressMap = Record<string, CardProgressEntry>

const STORAGE_PREFIX = 'learn:flashcards:'
const ONE_DAY_MS = 24 * 60 * 60 * 1000

function hashId(prefix: string, text: string): string {
  let h = 2166136261
  const s = `${prefix}:${text}`
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return `${prefix}-${(h >>> 0).toString(36)}`
}

function stripInlineMd(text: string): string {
  return text
    .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function firstSentence(text: string, maxLen = 220): string {
  const clean = stripInlineMd(text).replace(/\$\$[\s\S]*?\$\$/g, '').trim()
  if (!clean) return ''
  const match = /^(.{24,220}?[.?!।])(?:\s|$)/.exec(clean)
  if (match?.[1]) return match[1].trim()
  return clean.length > maxLen ? `${clean.slice(0, maxLen - 1).trimEnd()}…` : clean
}

export function extractFlashcardsFromNote(noteBody: string, maxCards = 14): Flashcard[] {
  if (!noteBody) return []

  const cards: Flashcard[] = []
  const seenFronts = new Set<string>()
  const addCard = (card: Flashcard) => {
    const key = card.front.toLowerCase().replace(/[^a-z0-9\p{Script=Devanagari}]+/gu, '')
    if (!key || seenFronts.has(key) || cards.length >= maxCards) return
    seenFronts.add(key)
    cards.push(card)
  }

  // Strip fenced blocks (mermaid, charts, visual blocks) before scanning
  const cleanBody = noteBody.replace(/```[\s\S]*?```/g, '\n')
  const lines = cleanBody.split(/\r?\n/)

  let currentHeading = ''
  let pendingHeadingSentence = ''
  const headingCandidates: Array<{ heading: string; sentence: string }> = []
  let inDisplayMath = false
  let mathBuffer: string[] = []
  let lastTextLine = ''

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i]
    const trimmed = raw.trim()

    // Display math blocks
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4 && !trimmed.slice(2, -2).includes('$$')) {
      const expr = trimmed.slice(2, -2).trim()
      if (expr && currentHeading && expr.length <= 180) {
        addCard({
          id: hashId('math', `${currentHeading}:${expr}`),
          kind: 'formula',
          front: `Write the formula for: ${currentHeading}`,
          back: lastTextLine && lastTextLine.length <= 140 ? stripInlineMd(lastTextLine) : currentHeading,
          math: expr,
          hint: 'Formula',
        })
      }
      continue
    }

    if (trimmed === '$$') {
      if (!inDisplayMath) {
        inDisplayMath = true
        mathBuffer = []
      } else {
        inDisplayMath = false
        const expr = mathBuffer.join(' ').trim()
        if (expr && currentHeading && expr.length <= 180) {
          addCard({
            id: hashId('math', `${currentHeading}:${expr}`),
            kind: 'formula',
            front: `Write the formula for: ${currentHeading}`,
            back: lastTextLine && lastTextLine.length <= 140 ? stripInlineMd(lastTextLine) : currentHeading,
            math: expr,
            hint: 'Formula',
          })
        }
      }
      continue
    }

    if (inDisplayMath) {
      mathBuffer.push(trimmed)
      continue
    }

    const hMatch = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(trimmed)
    if (hMatch) {
      if (currentHeading && pendingHeadingSentence) {
        headingCandidates.push({ heading: currentHeading, sentence: pendingHeadingSentence })
      }
      currentHeading = stripInlineMd(hMatch[2])
      pendingHeadingSentence = ''
      lastTextLine = ''
      continue
    }

    if (!trimmed || trimmed.startsWith('|') || trimmed.startsWith('<!--') || trimmed.startsWith('---')) continue

    // 1. Bold term definitions: "- **Term:** definition" or "**Term** — definition"
    const defMatch = /^(?:[-*+]\s+|\d+\.\s+)?\*\*([^*\n]{2,56}?)\*\*\s*(?:[:—–-]\s+|\s+is\s+|\s+refers to\s+)(.{20,260})$/i.exec(trimmed)
    if (defMatch) {
      const term = stripInlineMd(defMatch[1]).replace(/[:—–-]+$/, '').trim()
      const defRaw = defMatch[2].trim()
      const defText = firstSentence(defRaw, 220)
      if (term && defText && !/^example|note|tip|remember|key/i.test(term)) {
        addCard({
          id: hashId('def', term),
          kind: 'definition',
          front: term,
          back: defText,
          hint: currentHeading || 'Definition',
        })
      }
    }

    if (!pendingHeadingSentence && !trimmed.startsWith('#') && !trimmed.startsWith('>')) {
      const candidate = firstSentence(trimmed, 220)
      if (candidate.length >= 30) {
        pendingHeadingSentence = candidate
      }
    }

    lastTextLine = trimmed
  }

  if (currentHeading && pendingHeadingSentence) {
    headingCandidates.push({ heading: currentHeading, sentence: pendingHeadingSentence })
  }

  // 2. Match glossary terms appearing inside this note (adds Nepali term + crisp example)
  const lowerBody = cleanBody.toLowerCase()
  for (const entry of ECONOMICS_GLOSSARY) {
    if (cards.length >= maxCards) break
    const term = entry.term.toLowerCase()
    if (term.length < 4) continue
    if (lowerBody.includes(term)) {
      addCard({
        id: hashId('gloss', term),
        kind: 'glossary',
        front: entry.nepali ? `${entry.title}\n(${entry.nepali})` : entry.title,
        back: entry.example ? `${entry.definition}\n\nExample: ${entry.example}` : entry.definition,
        hint: entry.category,
      })
    }
  }

  // 3. Heading summary fallbacks so every note produces useful revision cards
  for (const item of headingCandidates) {
    if (cards.length >= maxCards) break
    if (/^(summary|conclusion|references|exercises?|questions?|further reading|key takeaways)$/i.test(item.heading)) {
      continue
    }
    addCard({
      id: hashId('sec', item.heading),
      kind: 'concept',
      front: `Explain: ${item.heading}`,
      back: item.sentence,
      hint: 'Concept',
    })
  }

  return cards
}

export function loadFlashcardProgress(noteId: string): FlashcardProgressMap {
  if (typeof window === 'undefined') return {}
  try {
    const raw = localStorage.getItem(`${STORAGE_PREFIX}${noteId}`)
    return raw ? (JSON.parse(raw) as FlashcardProgressMap) : {}
  } catch {
    return {}
  }
}

export function saveFlashcardReview(
  noteId: string,
  cardId: string,
  confidence: CardConfidence,
): FlashcardProgressMap {
  const map = loadFlashcardProgress(noteId)
  const prev = map[cardId]
  const delayMs =
    confidence === 'again'
      ? 5 * 60 * 1000
      : confidence === 'good'
        ? ONE_DAY_MS
        : 3 * ONE_DAY_MS
  const next: FlashcardProgressMap = {
    ...map,
    [cardId]: {
      status: confidence,
      reviews: (prev?.reviews || 0) + 1,
      nextDue: Date.now() + delayMs,
    },
  }
  try {
    localStorage.setItem(`${STORAGE_PREFIX}${noteId}`, JSON.stringify(next))
  } catch {
    // ignore storage errors
  }
  return next
}

export function getNotesWithDueFlashcards(): Array<{ noteId: string; dueCount: number; weakCount: number }> {
  if (typeof window === 'undefined') return []
  const now = Date.now()
  const out: Array<{ noteId: string; dueCount: number; weakCount: number }> = []
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i)
      if (!key || !key.startsWith(STORAGE_PREFIX)) continue
      const noteId = key.slice(STORAGE_PREFIX.length)
      const map = JSON.parse(localStorage.getItem(key) || '{}') as FlashcardProgressMap
      let dueCount = 0
      let weakCount = 0
      for (const entry of Object.values(map)) {
        if (entry && entry.nextDue <= now) dueCount++
        if (entry && entry.status === 'again') weakCount++
      }
      if (dueCount > 0 || weakCount > 0) {
        out.push({ noteId, dueCount, weakCount })
      }
    }
  } catch {
    return []
  }
  return out.sort((a, b) => b.weakCount - a.weakCount || b.dueCount - a.dueCount)
}

export function sortCardsForStudy(cards: Flashcard[], progress: FlashcardProgressMap): Flashcard[] {
  const now = Date.now()
  return [...cards].sort((a, b) => {
    const pa = progress[a.id]
    const pb = progress[b.id]
    const score = (p?: CardProgressEntry) => {
      if (!p) return 1 // unreviewed next
      if (p.status === 'again') return 0 // weak cards always first
      if (p.nextDue <= now) return 0.5 // due cards
      return p.status === 'good' ? 2 : 3
    }
    return score(pa) - score(pb)
  })
}
