// Generates public/search-index.json from content/notes/*.md at build time.
// Deduplicates note metadata into a compact table so the lazy index stays small
// on mobile connections (fetched only when QuickSearchModal opens).
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'have', 'has', 'had', 'not', 'but', 'what', 'all', 'can', 'when', 'where',
  'which', 'while', 'will', 'would', 'there', 'their', 'they', 'them', 'then',
  'than', 'into', 'also', 'more', 'some', 'such', 'only', 'other', 'over',
  'both', 'each', 'most', 'very', 'because', 'between', 'under', 'after',
  'before', 'during', 'about', 'through', 'does', 'done', 'being', 'used',
  'using', 'given', 'shows', 'shown', 'means', 'called', 'known', 'note',
  'unit', 'class', 'chapter', 'figure', 'table', 'example', 'thus', 'hence',
  'therefore', 'following', 'below', 'above',
])

// Matches src/components/NoteMarkdown.tsx slugify() verbatim
function slugifyHeading(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

function cleanMarkdown(text) {
  return String(text || '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\$\$([\s\S]*?)\$\$/g, ' $1 ')
    .replace(/\$([^$]+)\$/g, ' $1 ')
    .replace(/\\(?:text|mathrm|mathbf|frac|left|right|cdot|times|Delta|partial|sum|int)\b/g, ' ')
    .replace(/[\\{}*_`~>#|]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
}

function extractExtraKeywords(text, alreadyVisibleText, limit = 8) {
  const visible = alreadyVisibleText.toLowerCase()
  const tokens = text
    .toLowerCase()
    .match(/[\p{Script=Devanagari}\p{M}]+|[a-z0-9][a-z0-9-]{1,}/gu) || []

  const counts = new Map()
  for (const token of tokens) {
    if (token.length < 3) continue
    if (/^\d+$/.test(token)) continue
    if (STOP_WORDS.has(token)) continue
    if (visible.includes(token)) continue
    counts.set(token, (counts.get(token) || 0) + 1)
  }

  return Array.from(counts.entries())
    .sort((a, b) => b[1] - a[1] || b[0].length - a[0].length)
    .slice(0, limit)
    .map(([word]) => word)
}

function splitNoteSections(markdownBody) {
  const lines = String(markdownBody || '').split(/\r?\n/)
  const sections = []
  let inFence = false
  let currentHeading = ''
  let buffer = []

  const flush = () => {
    const cleaned = cleanMarkdown(buffer.join(' '))
    if (!currentHeading && cleaned.length < 40) {
      buffer = []
      return
    }
    sections.push({
      heading: currentHeading,
      anchor: currentHeading ? slugifyHeading(currentHeading) : '',
      body: cleaned,
    })
    buffer = []
  }

  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('```')) {
      inFence = !inFence
      continue
    }
    if (inFence) continue

    const headingMatch = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(trimmed)
    if (headingMatch) {
      flush()
      currentHeading = cleanMarkdown(headingMatch[2])
      continue
    }

    if (/^\|[\s:|-]+\|$/.test(trimmed)) continue
    buffer.push(line)
  }
  flush()

  return sections
}

export function buildSearchIndex(rootDir = path.resolve(import.meta.dirname, '..')) {
  const notesDir = path.join(rootDir, 'content', 'notes')
  const publicDir = path.join(rootDir, 'public')
  mkdirSync(publicDir, { recursive: true })

  let files = []
  try {
    files = readdirSync(notesDir).filter((f) => f.endsWith('.md')).sort()
  } catch {
    files = []
  }

  // Tuple format keeps the index compact:
  // notes: [noteId, subjectId, noteTitle][]
  // sections: [noteIndex, heading, anchor, snippet, extraKeywordsString][]
  const notes = []
  const sections = []

  for (const file of files) {
    const raw = readFileSync(path.join(notesDir, file), 'utf8')
    const { data, content } = matter(raw)
    if (data.draft === true || data.published === false) continue

    const noteId = file.replace(/\.md$/, '')
    const noteTitle = String(data.title || noteId)
    const subjectId = String(data.subjectId || '')
    const parsedSections = splitNoteSections(content)

    const noteIdx = notes.length
    notes.push([noteId, subjectId, noteTitle])

    if (parsedSections.length === 0) {
      const summary = cleanMarkdown(data.summary || '').slice(0, 115)
      if (summary) {
        sections.push([noteIdx, '', '', summary, ''])
      }
      continue
    }

    for (const sec of parsedSections) {
      const snippet = sec.body.length > 115 ? `${sec.body.slice(0, 112).trimEnd()}…` : sec.body
      const extraKw = extractExtraKeywords(sec.body, `${noteTitle} ${sec.heading} ${snippet}`, 8).join(' ')
      if (!sec.heading && !snippet) continue
      sections.push([noteIdx, sec.heading, sec.anchor, snippet, extraKw])
    }
  }

  const outPath = path.join(publicDir, 'search-index.json')
  writeFileSync(outPath, JSON.stringify({ v: 2, notes, sections }), 'utf8')
  return { noteCount: notes.length, sectionCount: sections.length, outPath }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { noteCount, sectionCount, outPath } = buildSearchIndex()
  console.log(`Generated ${outPath}: ${sectionCount} searchable sections across ${noteCount} notes.`)
}
