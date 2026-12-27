// Lightweight client-side smart search engine:
// - Lazy-loads public/search-index.json (2,700+ note sections) only when Search opens
// - Expands economics abbreviations, synonyms, Nepali Devanagari, and Romanized Nepali
// - Scores with BM25-style field weights + exact phrase boost + edit-distance-1 typo tolerance
import { ECONOMICS_GLOSSARY } from '../data/dictionary'

export type SearchSection = {
  noteId: string
  subjectId: string
  noteTitle: string
  heading: string
  anchor: string
  snippet: string
  extraKeywords: string
}

type RawSearchIndex = {
  v: number
  notes: [string, string, string][]
  sections: [number, string, string, string, string][]
}

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'that', 'with', 'this', 'from', 'are', 'was', 'were',
  'what', 'why', 'how', 'does', 'when', 'where', 'which', 'is', 'in', 'of',
  'to', 'at', 'on', 'by', 'or', 'an', 'a', 'as', 'be', 'it', 'if',
])

// Economics abbreviations + English/Romanized-Nepali/Devanagari concept groups
const CONCEPT_GROUPS: string[][] = [
  ['mc', 'marginal cost', 'सीमान्त लागत'],
  ['ac', 'atc', 'average cost', 'average total cost', 'औसत लागत'],
  ['vc', 'avc', 'variable cost', 'परिवर्तनशील लागत'],
  ['fc', 'afc', 'fixed cost', 'स्थिर लागत'],
  ['tc', 'total cost', 'कुल लागत', 'laagat', 'cost'],
  ['mr', 'marginal revenue', 'सीमान्त आय'],
  ['ar', 'average revenue', 'औसत आय'],
  ['tr', 'total revenue', 'कुल आय'],
  ['ed', 'ped', 'price elasticity', 'elasticity of demand', 'मागको लोच'],
  ['es', 'pes', 'price elasticity of supply', 'पूर्तिको लोच'],
  ['yed', 'income elasticity', 'आय लोच'],
  ['xed', 'cross elasticity', 'प्रतिच्छेद लोच'],
  ['demand', 'maag', 'mag', 'माग'],
  ['supply', 'purti', 'पूर्ति'],
  ['price', 'mulya', 'मूल्य'],
  ['equilibrium', 'santulan', 'सन्तुलन', 'market equilibrium'],
  ['ppc', 'ppf', 'production possibility curve', 'production possibility frontier', 'उत्पादन सम्भावना वक्र'],
  ['opportunity cost', 'awsar laagat', 'avsar lagat', 'अवसर लागत'],
  ['scarcity', 'durlabhta', 'दुर्लभता'],
  ['utility', 'upayogita', 'उपयोगिता'],
  ['dmu', 'diminishing marginal utility', 'ह्रासमान सीमान्त उपयोगिता'],
  ['mu', 'marginal utility', 'सीमान्त उपयोगिता'],
  ['tu', 'total utility', 'कुल उपयोगिता'],
  ['ic', 'indifference curve', 'तटस्थता वक्र'],
  ['mrs', 'marginal rate of substitution'],
  ['production', 'utpadan', 'उत्पादन'],
  ['mp', 'marginal product'],
  ['ap', 'average product'],
  ['tp', 'total product'],
  ['gdp', 'gross domestic product', 'कुल गार्हस्थ्य उत्पादन', 'national income'],
  ['gnp', 'gross national product', 'कुल राष्ट्रिय उत्पादन'],
  ['inflation', 'mudrasfiti', 'मुद्रास्फीति'],
  ['unemployment', 'berojgari', 'बेरोजगारी'],
  ['saving', 'bachat', 'बचत'],
  ['investment', 'lagani', 'लगानी'],
  ['income', 'aaya', 'आय'],
  ['tax', 'kar', 'कर'],
  ['budget', 'bajet', 'बजेट'],
  ['market', 'bazar', 'बजार'],
  ['monopoly', 'ekadhikar', 'एकाधिकार'],
  ['oligopoly', 'अल्पाधिकार'],
  ['perfect competition', 'पूर्ण प्रतिस्पर्धा'],
  ['ad', 'aggregate demand', 'समग्र माग'],
  ['as', 'aggregate supply', 'समग्र पूर्ति'],
  ['mpc', 'marginal propensity to consume'],
  ['mps', 'marginal propensity to save'],
  ['cpi', 'consumer price index'],
  ['nrb', 'nepal rastra bank', 'monetary policy'],
]

// Build bidirectional lookup map from CONCEPT_GROUPS + ECONOMICS_GLOSSARY
const SYNONYM_MAP = new Map<string, Set<string>>()

function linkTerms(group: string[]) {
  const normalized = group.map((t) => t.trim().toLowerCase()).filter(Boolean)
  for (const term of normalized) {
    let bucket = SYNONYM_MAP.get(term)
    if (!bucket) {
      bucket = new Set<string>()
      SYNONYM_MAP.set(term, bucket)
    }
    for (const peer of normalized) {
      if (peer !== term) bucket.add(peer)
    }
  }
}

for (const group of CONCEPT_GROUPS) linkTerms(group)
for (const entry of ECONOMICS_GLOSSARY) {
  if (entry.nepali) {
    const nepaliClean = entry.nepali.replace(/\([^)]*\)/g, '').trim()
    linkTerms([entry.term, nepaliClean])
  }
}

let cachedSectionsPromise: Promise<SearchSection[]> | null = null

export function loadSearchSections(): Promise<SearchSection[]> {
  if (cachedSectionsPromise) return cachedSectionsPromise
  const baseUrl = import.meta.env.BASE_URL || '/'
  cachedSectionsPromise = fetch(`${baseUrl}search-index.json`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      return res.json() as Promise<RawSearchIndex>
    })
    .then((data) => {
      if (!data || !Array.isArray(data.notes) || !Array.isArray(data.sections)) {
        return []
      }
      return data.sections.map(([noteIdx, heading, anchor, snippet, extraKeywords]) => {
        const note = data.notes[noteIdx] || ['', '', '']
        return {
          noteId: note[0],
          subjectId: note[1],
          noteTitle: note[2],
          heading,
          anchor,
          snippet,
          extraKeywords,
        }
      })
    })
    .catch(() => {
      // Allow retry if offline fetch temporarily failed
      cachedSectionsPromise = null
      return []
    })
  return cachedSectionsPromise
}

export function tokenizeQuery(rawQuery: string): string[] {
  const tokens = rawQuery
    .toLowerCase()
    .match(/[\p{Script=Devanagari}\p{M}]+|[a-z0-9][a-z0-9-]*/gu) || []
  return tokens.filter((t) => t.length >= 2 && !STOP_WORDS.has(t))
}

export function expandQueryTerms(rawQuery: string): {
  coreTokens: string[]
  expandedPhrases: string[]
  phrase: string
} {
  const phrase = rawQuery.trim().toLowerCase().replace(/\s+/g, ' ')
  const coreTokens = tokenizeQuery(phrase)
  const expanded = new Set<string>()

  // Check whole-phrase and single-token synonyms
  const candidates = new Set<string>([phrase, ...coreTokens])
  for (let i = 0; i < coreTokens.length - 1; i++) {
    candidates.add(`${coreTokens[i]} ${coreTokens[i + 1]}`)
  }

  for (const cand of candidates) {
    const peers = SYNONYM_MAP.get(cand)
    if (peers) {
      for (const p of peers) expanded.add(p)
    }
  }

  return {
    coreTokens,
    expandedPhrases: Array.from(expanded),
    phrase,
  }
}

// Fast edit-distance <= 1 check for single typo tolerance
function isEditDistanceOne(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false
  let i = 0
  let j = 0
  let edits = 0
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++
      j++
    } else {
      edits++
      if (edits > 1) return false
      if (a.length > b.length) i++
      else if (b.length > a.length) j++
      else {
        i++
        j++
      }
    }
  }
  if (i < a.length || j < b.length) edits++
  return edits <= 1
}

function hasFuzzyTokenMatch(haystackWords: string[], token: string): boolean {
  if (token.length < 5) return false
  // Only apply fuzzy check to ASCII words to avoid false hits on Devanagari
  if (!/^[a-z]+$/.test(token)) return false
  for (const word of haystackWords) {
    if (word.length < 4 || Math.abs(word.length - token.length) > 1) continue
    if (word[0] !== token[0] && word[1] !== token[1]) continue
    if (isEditDistanceOne(token, word)) return true
  }
  return false
}

export function scoreTextFields(
  fields: {
    title: string
    heading?: string
    snippet?: string
    extra?: string
  },
  queryInfo: ReturnType<typeof expandQueryTerms>,
): number {
  const titleL = fields.title.toLowerCase()
  const headingL = (fields.heading || '').toLowerCase()
  const snippetL = (fields.snippet || '').toLowerCase()
  const extraL = (fields.extra || '').toLowerCase()
  const combined = `${titleL} ${headingL} ${snippetL} ${extraL}`

  let score = 0
  let matchedCore = 0

  if (queryInfo.phrase.length >= 3) {
    if (headingL.includes(queryInfo.phrase)) score += 16
    if (titleL.includes(queryInfo.phrase)) score += 12
    else if (snippetL.includes(queryInfo.phrase)) score += 6
  }

  let lazyWords: string[] | null = null

  for (const token of queryInfo.coreTokens) {
    let hit = false
    if (headingL.includes(token)) {
      score += 7
      hit = true
    }
    if (titleL.includes(token)) {
      score += 5
      hit = true
    }
    if (snippetL.includes(token)) {
      score += 2.2
      hit = true
    } else if (extraL.includes(token)) {
      score += 1.6
      hit = true
    }
    if (!hit && token.length >= 5) {
      if (!lazyWords) {
        lazyWords = (combined.match(/[a-z0-9]{4,}/g) || []).slice(0, 40)
      }
      if (hasFuzzyTokenMatch(lazyWords, token)) {
        score += 1.5
        hit = true
      }
    }
    if (hit) matchedCore++
  }

  // Reward expanded synonyms / EN-NE-Romanized aliases
  for (const alt of queryInfo.expandedPhrases) {
    if (headingL.includes(alt)) score += 5.5
    else if (titleL.includes(alt)) score += 4
    else if (snippetL.includes(alt) || extraL.includes(alt)) score += 2
  }

  // Coverage bonus when every query word matches
  if (queryInfo.coreTokens.length > 1 && matchedCore === queryInfo.coreTokens.length) {
    score += 5
  }

  return score
}

export function searchSections(
  sections: SearchSection[],
  rawQuery: string,
  limit = 16,
): SearchSection[] {
  const queryInfo = expandQueryTerms(rawQuery)
  if (!queryInfo.phrase || (queryInfo.coreTokens.length === 0 && queryInfo.expandedPhrases.length === 0)) {
    return []
  }

  const scored: Array<{ sec: SearchSection; score: number }> = []
  const perNoteCounts = new Map<string, number>()

  for (const sec of sections) {
    const score = scoreTextFields(
      {
        title: sec.noteTitle,
        heading: sec.heading,
        snippet: sec.snippet,
        extra: sec.extraKeywords,
      },
      queryInfo,
    )
    if (score >= 2) {
      scored.push({ sec, score })
    }
  }

  scored.sort((a, b) => b.score - a.score)

  // Diversify: at most 2 sections per note so results cover broader topics
  const out: SearchSection[] = []
  for (const { sec } of scored) {
    const count = perNoteCounts.get(sec.noteId) || 0
    if (count >= 2) continue
    perNoteCounts.set(sec.noteId, count + 1)
    out.push(sec)
    if (out.length >= limit) break
  }
  return out
}

export function splitHighlightParts(
  text: string,
  rawQuery: string,
): Array<{ text: string; match: boolean }> {
  const terms = tokenizeQuery(rawQuery)
  if (!text || terms.length === 0) return [{ text, match: false }]
  const escaped = terms
    .slice(0, 5)
    .map((t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
  const regex = new RegExp(`(${escaped.join('|')})`, 'gi')
  const parts = text.split(regex)
  return parts
    .filter(Boolean)
    .map((part, idx) => ({ text: part, match: idx % 2 === 1 }))
}
