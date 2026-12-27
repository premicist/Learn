import '../styles/note-page.css'
import '../styles/print.css'
import '../styles/reader-tools.css'
import { lazy, Suspense, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router'
import { notes } from '../data/content'
import type { Note } from '../data/content'
import { getSubjectById } from '../data/levels'
import NoteMarkdown from '../components/NoteMarkdown'
import Seo from '../components/Seo'
import { getCurriculumBySubject } from '../data/curriculum'
import UnitContext from '../components/UnitContext'
import NoteUnitNavigator from '../components/NoteUnitNavigator'
import NoteSlideViewer from '../components/NoteSlideViewer'
import ErrorBoundary from '../components/ErrorBoundary'
import DictionaryPopover from '../components/DictionaryPopover'
import AccessibilityMenu from '../components/AccessibilityMenu'
import NoteEndActions from '../components/NoteEndActions'
import PrintNoteModal from '../components/PrintNoteModal'
import ReadingProgressBar from '../components/ReadingProgressBar'
import { loadNoteBody } from '../lib/noteLoader'

const NoteFlashcards = lazy(() => import('../components/NoteFlashcards'))

function formatDate(dateStr: string) {
  const date = new Date(dateStr)
  if (Number.isNaN(date.getTime())) return dateStr
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })
}

function readingTime(content: string, wordCount?: number) {
  const words = typeof wordCount === 'number' && wordCount > 0
    ? wordCount
    : content.trim().split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.ceil(words / 220))} min read`
}

function legacyVisualBlockMarkdown(block: Note['visualBlocks'][number]) {
  return ['', '```learn-' + block.type, JSON.stringify(block), '```', ''].join('\n')
}

function getNoteBody(note: Note) {
  const legacyBlocks = note.visualBlocks || []
  if (legacyBlocks.length === 0) return note.body
  return `${legacyBlocks.map(legacyVisualBlockMarkdown).join('\n')}\n${note.body}`
}

function getHeadings(content: string, selectedTitles: string[] = []) {
  const headings = content
    .split('\n')
    .map((line) => line.match(/^#{1,2}\s+(.+)$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map((match) => ({ title: match[1].replace(/[*_`]/g, '').trim(), id: match[1].toLowerCase().replace(/[^a-z0-9\s-]/g, '').trim().replace(/\s+/g, '-') }))
  if (selectedTitles.length === 0) return headings
  return selectedTitles
    .map((title) => headings.find((heading) => heading.title.toLowerCase() === title.trim().toLowerCase()))
    .filter((heading): heading is typeof headings[number] => Boolean(heading))
}

function NotePage() {
  const { noteId } = useParams()
  const note = notes.find((item) => item.id === noteId)
  const [isDictOpen, setIsDictOpen] = useState(false)
  const [dictQuery, setDictQuery] = useState('')
  const [dictPos, setDictPos] = useState<{ x: number; y: number } | null>(null)
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false)
  const [isFlashcardsOpen, setIsFlashcardsOpen] = useState(false)
  const [loadedBody, setLoadedBody] = useState(note?.body || '')
  const [bodyLoading, setBodyLoading] = useState(Boolean(note && !note.body))
  const [bodyError, setBodyError] = useState('')

  useEffect(() => {
    if (!note) return
    if (note.body) {
      setLoadedBody(note.body)
      setBodyLoading(false)
      setBodyError('')
      return
    }
    let active = true
    setBodyLoading(true)
    setBodyError('')
    void loadNoteBody(note.id)
      .then((text) => {
        if (!active) return
        setLoadedBody(text)
        setBodyLoading(false)
      })
      .catch((err) => {
        if (!active) return
        setBodyError(err instanceof Error ? err.message : 'Failed to load note content')
        setBodyLoading(false)
      })
    return () => {
      active = false
    }
  }, [note?.id, note?.body])

  useEffect(() => {
    if (typeof window !== 'undefined' && note) {
      try {
        localStorage.setItem('learn:lastStudiedNoteId', note.id)
        localStorage.setItem('learn:lastStudiedSubjectId', note.subjectId)
      } catch {
        // ignore localStorage errors
      }
    }
  }, [note])

  const handleTextSelection = () => {
    if (typeof window === 'undefined') return
    const selection = window.getSelection()
    const selectedText = selection ? selection.toString().trim() : ''
    if (selectedText && selectedText.length >= 2 && selectedText.length <= 50) {
      const range = selection?.rangeCount ? selection.getRangeAt(0) : null
      const rect = range?.getBoundingClientRect()
      if (rect) {
        setDictPos({ x: rect.left + rect.width / 2, y: rect.bottom })
      } else {
        setDictPos(null)
      }
      setDictQuery(selectedText)
      setIsDictOpen(true)
    }
  }

  if (!note) {
    return (
      <section>
        <Seo title="Note not found | Prem Pokhrel" description="The requested economics note could not be found." />
        <p className="empty-state">This note couldn’t be found.</p>
        <Link to="/notes" className="back-link">← Back to notes</Link>
      </section>
    )
  }

  const hydratedNote: Note = { ...note, body: loadedBody }
  const subject = getSubjectById(note.subjectId)
  const curriculum = getCurriculumBySubject(note.subjectId)
  const noteBody = getNoteBody(hydratedNote)
  const headings = getHeadings(loadedBody, note.toc)
  const noteUnit = curriculum?.units.find(
    (unit) => (note.unitId && unit.id === note.unitId) || unit.lessons.some((lesson) => lesson.resourceType === 'note' && lesson.resourceId === note.id)
  )
  const noteLesson = noteUnit?.lessons.find(
    (lesson) => lesson.resourceType === 'note' && lesson.resourceId === note.id
  )
  const unitNotes = noteUnit
    ? noteUnit.lessons
        .filter((l) => l.resourceType === 'note' && l.resourceId)
        .map((l) => notes.find((n) => n.id === l.resourceId))
        .filter((n): n is Note => Boolean(n))
    : []
  const relatedNotes = notes
    .filter((item) => item.subjectId === note.subjectId && item.id !== note.id)
    .slice(0, 3)

  return (
    <article className="note-page">
      <ReadingProgressBar targetSelector=".note-page__body" />
      <Seo title={`${note.title} | Prem Pokhrel`} description={note.summary} type="article" image={note.image || undefined} />

      {/* ── Diagonal Print Watermark: (c) prempokhrel.com.np ── */}
      <div className="note-print-watermark" aria-hidden="true">
        <div className="note-print-watermark__layer">
          <span className="note-print-watermark__text">© prempokhrel.com.np</span>
          <span className="note-print-watermark__text">© prempokhrel.com.np</span>
          <span className="note-print-watermark__text">© prempokhrel.com.np</span>
        </div>
      </div>
      {note.image && <img className="note-page__image" src={note.image} alt={note.imageAlt || ''} loading="lazy" decoding="async" />}

      <section className="note-page__content">
        {/* ── Dedicated Academic Print Header (Only visible on print / PDF export) ── */}
        <header className="note-print-header" aria-hidden="true">
          <div className="note-print-header__top">
            <div className="note-print-header__brand">
              <span className="note-print-header__author">Prem Pokhrel</span>
              <span className="note-print-header__domain">• prempokhrel.com.np</span>
            </div>
            <span className="note-print-header__badge">ECONOMICS STUDY MATERIAL</span>
          </div>

          <div className="note-print-header__hierarchy">
            <div className="note-print-header__hierarchy-item">
              <span className="note-print-header__hierarchy-label">Subject:</span>
              <span className="note-print-header__hierarchy-val">{subject?.title || 'Economics'}</span>
            </div>
            {noteUnit && (
              <div className="note-print-header__hierarchy-item">
                <span className="note-print-header__hierarchy-label">Unit:</span>
                <span className="note-print-header__hierarchy-val">{noteUnit.title}</span>
              </div>
            )}
            {noteLesson && (
              <div className="note-print-header__hierarchy-item">
                <span className="note-print-header__hierarchy-label">Sub-Unit:</span>
                <span className="note-print-header__hierarchy-val">{noteLesson.title}</span>
              </div>
            )}
          </div>

          <h1 className="note-print-header__title">{note.title}</h1>
          {note.summary && <p className="note-print-header__summary">{note.summary}</p>}

          <div className="note-print-header__meta">
            <span>Date: {formatDate(note.date)}</span>
            <span>•</span>
            <span>Reading Time: {readingTime(loadedBody, note.wordCount)}</span>
            <span>•</span>
            <span>Source: https://prempokhrel.com.np/notes/{note.id}</span>
          </div>
        </header>

        <div className="note-page__meta">
          <time className="note-page__date" dateTime={note.date}>{formatDate(note.date)}</time>
          <span aria-hidden="true">·</span>
          <span>{readingTime(loadedBody, note.wordCount)}</span>
          {subject && (
            <>
              <span aria-hidden="true">·</span>
              <Link to={`/subjects/${subject.id}`} className="note-page__subject">{subject.title}</Link>
            </>
          )}
          {noteUnit && (
            <>
              <span aria-hidden="true">·</span>
              <span className="note-page__unit-tag">{noteUnit.title}</span>
            </>
          )}
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setIsPrintModalOpen(true)}
            className="note-page__print-pill"
            title="Print or export clean academic PDF"
            aria-label="Print Note"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <polyline points="6 9 6 2 18 2 18 9" />
              <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
              <rect x="6" y="14" width="12" height="8" />
            </svg>
            <span>Print Note</span>
          </button>
          <span aria-hidden="true">·</span>
          <button
            type="button"
            onClick={() => setIsFlashcardsOpen(true)}
            className="note-page__print-pill"
            disabled={bodyLoading || !noteBody}
            title="Practice auto-generated flashcards from this note"
            aria-label="Practice flashcards for this note"
          >
            <svg
              width="13"
              height="13"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="2" y="6" width="16" height="14" rx="2" />
              <path d="M6 6V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-2" />
            </svg>
            <span>Flashcards</span>
          </button>
          {(() => {
            const explicitPairs: Record<string, string> = {
              'class11-nepali-production': 'class11-production-theory',
              'class11-production-theory': 'class11-nepali-production',
            }
            const candidateId =
              explicitPairs[note.id] ||
              (note.id.includes('-nepali-')
                ? note.id.replace('-nepali-', '-')
                : note.id.startsWith('class11-')
                  ? note.id.replace(/^class11-/, 'class11-nepali-')
                  : '')
            const pairedNote = candidateId ? notes.find((item) => item.id === candidateId) : undefined
            if (!pairedNote) return null
            const isCurrentlyNepali = note.id.includes('-nepali-')
            return (
              <>
                <span aria-hidden="true">·</span>
                <Link
                  to={`/notes/${pairedNote.id}`}
                  className="note-page__print-pill"
                  title={isCurrentlyNepali ? 'Read English version of this note' : 'यो नोट नेपालीमा पढ्नुहोस्'}
                >
                  {isCurrentlyNepali ? 'Read in English' : 'नेपालीमा पढ्नुहोस्'}
                </Link>
              </>
            )
          })()}
        </div>
        <h1>{note.title}</h1>
        <p className="note-page__summary">{note.summary}</p>
        <ErrorBoundary
          fallbackTitle="Slide Viewer could not be loaded"
          fallbackMessage="The presentation view could not be generated for this note, but full note content is available below."
        >
          <NoteSlideViewer note={hydratedNote} />
        </ErrorBoundary>

        {noteUnit && headings.length > 0 && <NoteUnitNavigator unit={noteUnit} headings={headings} />}

        {!noteUnit && headings.length > 0 && (
          <nav className="table-of-contents" aria-label="On this page">
            <strong>On this page</strong>
            <ol>
              {headings.map((heading) => <li key={heading.id}><a href={`#${heading.id}`}>{heading.title}</a></li>)}
            </ol>
          </nav>
        )}

        <div
          className="note-page__body"
          onMouseUp={handleTextSelection}
        >
          {bodyLoading ? (
            <p className="route-loading" role="status">Loading lesson notes…</p>
          ) : bodyError ? (
            <p className="empty-state" role="alert">{bodyError}</p>
          ) : (
            <NoteMarkdown content={noteBody} />
          )}
        </div>

        {/* ── Dedicated Print Footer (Only visible on print / PDF export) ── */}
        <footer className="note-print-footer" aria-hidden="true">
          <span>© Prem Pokhrel • Economics Learning Platform • All Rights Reserved</span>
          <span>https://prempokhrel.com.np</span>
        </footer>

        <NoteEndActions
          noteId={note.id}
          title={note.title}
          summary={note.summary}
          onPrint={() => setIsPrintModalOpen(true)}
        />

        <DictionaryPopover
          isOpen={isDictOpen}
          initialQuery={dictQuery}
          position={dictPos}
          onClose={() => {
            setIsDictOpen(false)
            setDictQuery('')
            setDictPos(null)
          }}
        />

        {curriculum ? (
          <UnitContext curriculum={curriculum} currentResourceType="note" currentResourceId={note.id} subjectTitle={subject?.title || 'this subject'} />
        ) : relatedNotes.length > 0 && (
          <aside className="related-content" aria-labelledby="related-notes-heading">
            <h2 id="related-notes-heading">More in {subject?.title || 'this subject'}</h2>
            <div className="related-content__grid">
              {relatedNotes.map((related) => (
                <Link to={`/notes/${related.id}`} className="related-content__card" key={related.id}>
                  <strong>{related.title}</strong>
                  <span>{related.summary}</span>
                </Link>
              ))}
            </div>
          </aside>
        )}

        <Link to="/notes" className="back-link">← Back to all notes</Link>
      </section>

      <AccessibilityMenu
        contentSelector=".note-page__body"
        contentTitle={note.title}
        noteId={note.id}
        onOpenDictionary={() => {
          setDictQuery('')
          setDictPos(null)
          setIsDictOpen(true)
        }}
        onOpenPrint={() => setIsPrintModalOpen(true)}
      />
      <PrintNoteModal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        note={hydratedNote}
        subjectTitle={subject?.title}
        unitTitle={noteUnit?.title}
        subUnitTitle={noteLesson?.title}
        noteBody={noteBody}
        headings={headings}
        unitNotes={unitNotes}
        formattedDate={formatDate(note.date)}
        readingTimeStr={readingTime(loadedBody, note.wordCount)}
      />
      {isFlashcardsOpen && (
        <Suspense fallback={null}>
          <NoteFlashcards
            isOpen={isFlashcardsOpen}
            onClose={() => setIsFlashcardsOpen(false)}
            noteId={note.id}
            noteTitle={note.title}
            noteBody={noteBody}
          />
        </Suspense>
      )}
    </article>
  )
}

export default NotePage
