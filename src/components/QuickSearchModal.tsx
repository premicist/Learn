import '../styles/quick-search.css'
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router'
import { notes, quizzes, practiceSets, videos, blogPosts } from '../data/content'
import { subjects, getSubjectById } from '../data/levels'
import { ECONOMICS_GLOSSARY } from '../data/dictionary'
import {
  expandQueryTerms,
  loadSearchSections,
  scoreTextFields,
  searchSections,
  splitHighlightParts,
  type SearchSection,
} from '../utils/smartSearch'

type FilterTab = 'all' | 'sections' | 'notes' | 'quizzes' | 'glossary'

type SearchItem = {
  id: string
  type: 'Note' | 'Section' | 'Quiz' | 'Practice' | 'Video' | 'Blog' | 'Subject' | 'Glossary'
  title: string
  subtitle: string
  url?: string
  extra?: string
}

type QuickSearchModalProps = {
  isOpen: boolean
  onClose: () => void
}

const EXAMPLE_QUERIES = ['mc ac', 'price elasticity', 'अवसर लागत', 'maag', 'gdp inflation']

const FILTER_TABS: Array<{ key: FilterTab; label: string }> = [
  { key: 'all', label: 'All' },
  { key: 'sections', label: 'Sections' },
  { key: 'notes', label: 'Notes' },
  { key: 'quizzes', label: 'Quizzes' },
  { key: 'glossary', label: 'Glossary' },
]

function HighlightText({ text, query }: { text: string; query: string }) {
  const parts = splitHighlightParts(text, query)
  return (
    <>
      {parts.map((part, idx) =>
        part.match ? <mark key={idx}>{part.text}</mark> : <span key={idx}>{part.text}</span>
      )}
    </>
  )
}

export default function QuickSearchModal({ isOpen, onClose }: QuickSearchModalProps) {
  const [query, setQuery] = useState('')
  const [activeTab, setActiveTab] = useState<FilterTab>('all')
  const [sections, setSections] = useState<SearchSection[]>([])
  const [indexState, setIndexState] = useState<'idle' | 'loading' | 'ready' | 'error'>('idle')
  const inputRef = useRef<HTMLInputElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  const previousActiveElement = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      previousActiveElement.current = document.activeElement as HTMLElement | null
      setTimeout(() => inputRef.current?.focus(), 50)
      document.body.style.overflow = 'hidden'
      if (indexState === 'idle') {
        setIndexState('loading')
        loadSearchSections()
          .then((loaded) => {
            setSections(loaded)
            setIndexState(loaded.length > 0 ? 'ready' : 'error')
          })
          .catch(() => setIndexState('error'))
      }
    } else {
      document.body.style.overflow = ''
      setQuery('')
      setActiveTab('all')
      if (previousActiveElement.current && typeof previousActiveElement.current.focus === 'function') {
        previousActiveElement.current.focus()
      }
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen, indexState])

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose()
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        if (isOpen) {
          onClose()
        }
      }
      if (e.key === 'Tab' && isOpen && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        if (focusable.length > 0) {
          const first = focusable[0]
          const last = focusable[focusable.length - 1]
          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault()
            last.focus()
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault()
            first.focus()
          }
        }
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, onClose])

  const baseItems: SearchItem[] = useMemo(() => {
    const items: SearchItem[] = []

    subjects.forEach((s) => {
      items.push({
        id: `subject-${s.id}`,
        type: 'Subject',
        title: s.title,
        subtitle: s.description,
        url: `/subjects/${s.id}`,
      })
    })

    notes.forEach((n) => {
      const s = getSubjectById(n.subjectId)
      items.push({
        id: `note-${n.id}`,
        type: 'Note',
        title: n.title,
        subtitle: `${s?.title ? s.title + ' · ' : ''}${n.summary}`,
        url: `/notes/${n.id}`,
      })
    })

    quizzes.forEach((q) => {
      const s = getSubjectById(q.subjectId)
      items.push({
        id: `quiz-${q.id}`,
        type: 'Quiz',
        title: q.title,
        subtitle: `${s?.title ? s.title + ' · ' : ''}${q.questions.length} questions`,
        url: `/quizzes/${q.id}`,
      })
    })

    practiceSets.forEach((p) => {
      const s = getSubjectById(p.subjectId)
      items.push({
        id: `practice-${p.id}`,
        type: 'Practice',
        title: p.title,
        subtitle: `${s?.title ? s.title + ' · ' : ''}${p.questions.length} problems`,
        url: `/practice-sets/${p.id}`,
      })
    })

    videos.forEach((v) => {
      items.push({
        id: `video-${v.id}`,
        type: 'Video',
        title: v.title,
        subtitle: v.description,
        url: `/videos/${v.id}`,
      })
    })

    blogPosts.forEach((b) => {
      items.push({
        id: `blog-${b.id}`,
        type: 'Blog',
        title: b.title,
        subtitle: b.excerpt,
        url: `/blogs/${b.id}`,
      })
    })

    ECONOMICS_GLOSSARY.forEach((g) => {
      items.push({
        id: `glossary-${g.term}`,
        type: 'Glossary',
        title: g.nepali ? `${g.title} · ${g.nepali}` : g.title,
        subtitle: g.definition,
        extra: `${g.term} ${g.nepali || ''} ${g.category}`,
      })
    })

    return items
  }, [])

  const results = useMemo(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      if (activeTab === 'glossary') return baseItems.filter((i) => i.type === 'Glossary').slice(0, 10)
      if (activeTab === 'quizzes') return baseItems.filter((i) => i.type === 'Quiz').slice(0, 10)
      if (activeTab === 'notes') return baseItems.filter((i) => i.type === 'Note').slice(0, 10)
      if (activeTab === 'sections') {
        return sections.slice(0, 8).map((sec, idx): SearchItem => ({
          id: `sec-${sec.noteId}-${idx}`,
          type: 'Section',
          title: sec.heading || sec.noteTitle,
          subtitle: sec.heading ? `${sec.noteTitle} — ${sec.snippet}` : sec.snippet,
          url: sec.anchor ? `/notes/${sec.noteId}#${sec.anchor}` : `/notes/${sec.noteId}`,
        }))
      }
      return baseItems.filter((i) => i.type !== 'Glossary').slice(0, 8)
    }

    const queryInfo = expandQueryTerms(trimmed)
    const out: Array<{ item: SearchItem; score: number }> = []

    if (activeTab !== 'sections') {
      for (const item of baseItems) {
        if (activeTab === 'notes' && item.type !== 'Note') continue
        if (activeTab === 'quizzes' && item.type !== 'Quiz' && item.type !== 'Practice') continue
        if (activeTab === 'glossary' && item.type !== 'Glossary') continue
        const score = scoreTextFields(
          { title: item.title, snippet: item.subtitle, extra: item.extra },
          queryInfo,
        )
        if (score >= 2) {
          // Slightly favor exact glossary/note title matches
          const boost = item.type === 'Glossary' ? 2.5 : item.type === 'Note' ? 1.2 : 1
          out.push({ item, score: score * boost })
        }
      }
    }

    if ((activeTab === 'all' || activeTab === 'sections') && sections.length > 0) {
      const matchedSections = searchSections(sections, trimmed, activeTab === 'sections' ? 20 : 12)
      matchedSections.forEach((sec, rank) => {
        const subject = getSubjectById(sec.subjectId)
        out.push({
          item: {
            id: `sec-${sec.noteId}-${sec.anchor}-${rank}`,
            type: 'Section',
            title: sec.heading || sec.noteTitle,
            subtitle: `${subject ? subject.title + ' · ' : ''}${sec.noteTitle}${sec.snippet ? ' — ' + sec.snippet : ''}`,
            url: sec.anchor ? `/notes/${sec.noteId}#${sec.anchor}` : `/notes/${sec.noteId}`,
          },
          // Keep strong section matches woven high alongside title matches
          score: (activeTab === 'sections' ? 30 : 12) - rank * 0.4,
        })
      })
    }

    out.sort((a, b) => b.score - a.score)
    return out.slice(0, 22).map((entry) => entry.item)
  }, [activeTab, baseItems, query, sections])

  if (!isOpen) return null

  return (
    <div
      className="quick-search-modal"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose()
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Quick Search"
    >
      <div ref={dialogRef} className="quick-search-dialog">
        <div className="quick-search-header">
          <span aria-hidden="true">🔍</span>
          <input
            ref={inputRef}
            type="search"
            className="quick-search-input"
            placeholder="Search notes, topics, नेपाली terms, mc ac…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button
            type="button"
            className="quick-search-close"
            onClick={onClose}
            aria-label="Close search"
          >
            ✕
          </button>
        </div>

        <div className="quick-search-filters" role="tablist" aria-label="Filter search results">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.key}
              className={`quick-search-chip ${activeTab === tab.key ? 'is-active' : ''}`}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {!query.trim() && (
          <div className="quick-search-suggestions">
            <span className="quick-search-suggestions__label">Try:</span>
            {EXAMPLE_QUERIES.map((example) => (
              <button
                key={example}
                type="button"
                className="quick-search-chip"
                onClick={() => setQuery(example)}
              >
                {example}
              </button>
            ))}
          </div>
        )}

        {indexState === 'loading' && (
          <div className="quick-search-status" role="status">
            Loading section-level index for deep note search…
          </div>
        )}

        <div className="quick-search-results">
          {results.length > 0 ? (
            results.map((item) => {
              const badgeClass =
                item.type === 'Section'
                  ? 'quick-search-item__type quick-search-item__type--section'
                  : item.type === 'Glossary'
                    ? 'quick-search-item__type quick-search-item__type--glossary'
                    : 'quick-search-item__type'

              if (!item.url) {
                return (
                  <div key={item.id} className="quick-search-item quick-search-item--glossary">
                    <div>
                      <strong><HighlightText text={item.title} query={query} /></strong>
                      <small><HighlightText text={item.subtitle} query={query} /></small>
                    </div>
                    <span className={badgeClass}>{item.type}</span>
                  </div>
                )
              }

              return (
                <Link
                  key={item.id}
                  to={item.url}
                  className="quick-search-item"
                  onClick={onClose}
                >
                  <div>
                    <strong><HighlightText text={item.title} query={query} /></strong>
                    <small><HighlightText text={item.subtitle} query={query} /></small>
                  </div>
                  <span className={badgeClass}>{item.type}</span>
                </Link>
              )
            })
          ) : (
            <p className="quick-search-empty">
              No results found for &ldquo;{query}&rdquo;. Try abbreviations like <code>mc</code>, <code>ed</code>, or Nepali terms like <code>माग</code>.
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
