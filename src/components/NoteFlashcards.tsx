import '../styles/flashcards.css'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import {
  extractFlashcardsFromNote,
  loadFlashcardProgress,
  saveFlashcardReview,
  sortCardsForStudy,
  type CardConfidence,
  type FlashcardProgressMap,
} from '../utils/noteFlashcards'

const NoteMath = lazy(() => import('./NoteMath'))

type NoteFlashcardsProps = {
  isOpen: boolean
  onClose: () => void
  noteId: string
  noteTitle: string
  noteBody: string
}

export default function NoteFlashcards({
  isOpen,
  onClose,
  noteId,
  noteTitle,
  noteBody,
}: NoteFlashcardsProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [progress, setProgress] = useState<FlashcardProgressMap>(() => loadFlashcardProgress(noteId))
  const [index, setIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)

  const cards = useMemo(() => {
    const extracted = extractFlashcardsFromNote(noteBody)
    return sortCardsForStudy(extracted, progress)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [noteBody, isOpen])

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen) {
      setProgress(loadFlashcardProgress(noteId))
      setIndex(0)
      setFlipped(false)
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen, noteId])

  useEffect(() => {
    if (!isOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        setIndex((i) => Math.min(cards.length - 1, i + 1))
        setFlipped(false)
      } else if (e.key === 'ArrowLeft') {
        setIndex((i) => Math.max(0, i - 1))
        setFlipped(false)
      } else if (e.key === ' ' && (e.target as HTMLElement)?.tagName !== 'BUTTON') {
        e.preventDefault()
        setFlipped((f) => !f)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, cards.length])

  const current = cards[index]
  const reviewedCount = cards.filter((c) => progress[c.id]).length
  const percent = cards.length > 0 ? Math.round((reviewedCount / cards.length) * 100) : 0

  const handleRate = (confidence: CardConfidence) => {
    if (!current) return
    const next = saveFlashcardReview(noteId, current.id, confidence)
    setProgress(next)
    setFlipped(false)
    if (index < cards.length - 1) {
      setIndex(index + 1)
    }
  }

  return (
    <dialog
      ref={dialogRef}
      className="flashcards-dialog"
      aria-labelledby="flashcards-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        const dialog = dialogRef.current
        if (!dialog || e.target !== dialog) return
        const r = dialog.getBoundingClientRect()
        const outside =
          e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom
        if (outside) onClose()
      }}
    >
      <div className="flashcards-shell">
        <header className="flashcards-header">
          <div>
            <span className="flashcards-header__meta">Auto-generated flashcards · Local only</span>
            <h2 id="flashcards-modal-title">{noteTitle}</h2>
          </div>
          <button
            type="button"
            className="flashcards-close"
            onClick={onClose}
            aria-label="Close flashcards"
            autoFocus
          >
            ✕
          </button>
        </header>

        {cards.length === 0 ? (
          <div className="flashcards-empty">
            <p>Not enough structured definitions or headings in this note to build flashcards yet.</p>
          </div>
        ) : (
          <>
            <div className="flashcards-progress">
              <span>Card {index + 1} of {cards.length}</span>
              <div className="flashcards-progress__track" aria-hidden="true">
                <div className="flashcards-progress__fill" style={{ width: `${percent}%` }} />
              </div>
              <span>{reviewedCount}/{cards.length} rated</span>
            </div>

            <div className="flashcard-stage">
              <button
                type="button"
                className={`flashcard-face ${flipped ? 'is-flipped' : ''}`}
                onClick={() => setFlipped((f) => !f)}
                aria-pressed={flipped}
              >
                <span className="flashcard-kind">
                  {flipped ? 'Answer' : current.hint || current.kind}
                </span>
                {flipped && current.math && (
                  <div className="flashcard-math">
                    <Suspense fallback={<code>{current.math}</code>}>
                      <NoteMath expression={current.math} display />
                    </Suspense>
                  </div>
                )}
                <p className="flashcard-text">
                  {flipped ? current.back : current.front}
                </p>
                <span className="flashcard-tap-hint">
                  {flipped ? 'Tap to see question' : 'Tap or press Space to reveal answer'}
                </span>
              </button>
            </div>

            {flipped ? (
              <div className="flashcards-rating" role="group" aria-label="Rate how well you knew this card">
                <button
                  type="button"
                  className="flashcards-rate-btn flashcards-rate-btn--again"
                  onClick={() => handleRate('again')}
                >
                  Needs Review
                </button>
                <button
                  type="button"
                  className="flashcards-rate-btn flashcards-rate-btn--good"
                  onClick={() => handleRate('good')}
                >
                  Got It (1d)
                </button>
                <button
                  type="button"
                  className="flashcards-rate-btn flashcards-rate-btn--easy"
                  onClick={() => handleRate('easy')}
                >
                  Easy (3d)
                </button>
              </div>
            ) : (
              <div className="flashcards-nav">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    setIndex((i) => Math.max(0, i - 1))
                    setFlipped(false)
                  }}
                >
                  ← Prev
                </button>
                <button type="button" onClick={() => setFlipped(true)}>
                  Show Answer
                </button>
                <button
                  type="button"
                  disabled={index >= cards.length - 1}
                  onClick={() => {
                    setIndex((i) => Math.min(cards.length - 1, i + 1))
                    setFlipped(false)
                  }}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </dialog>
  )
}
