// Local client-side study recommender using existing localStorage signals:
// - Quiz best scores (`learn.quiz.<quizId>`)
// - Due/weak auto-generated flashcards (`learn:flashcards:<noteId>`)
// - Completed lessons (`learn:completed-lessons`)
// - Bookmarked notes (`learn:bookmarks`)
import { notes, quizzes } from '../data/content'
import { getCurriculumBySubject } from '../data/curriculum'
import { getSubjectById } from '../data/levels'
import { getNotesWithDueFlashcards } from './noteFlashcards'

export type StudyRecommendation = {
  id: string
  kind: 'quiz' | 'flashcards' | 'bookmark' | 'next'
  badge: string
  title: string
  reason: string
  url: string
  cta: string
}

export function getStudyRecommendations(options: {
  completedIds: string[]
  bookmarkedIds: string[]
  subjectId?: string
  limit?: number
}): StudyRecommendation[] {
  const { completedIds, bookmarkedIds, subjectId, limit = 3 } = options
  const completedSet = new Set(completedIds)
  const recs: StudyRecommendation[] = []
  const usedUrls = new Set<string>()

  const push = (rec: StudyRecommendation) => {
    if (recs.length >= limit || usedUrls.has(rec.url)) return
    usedUrls.add(rec.url)
    recs.push(rec)
  }

  // 1. Weak quiz scores (< 65%)
  if (typeof window !== 'undefined') {
    const weakQuizzes: Array<{ quiz: (typeof quizzes)[number]; pct: number; best: number }> = []
    for (const quiz of quizzes) {
      if (subjectId && quiz.subjectId !== subjectId) continue
      if (!quiz.questions || quiz.questions.length === 0) continue
      const raw = localStorage.getItem(`learn.quiz.${quiz.id}`)
      const best = raw !== null ? Number.parseInt(raw, 10) : -1
      if (best >= 0) {
        const pct = Math.round((best / quiz.questions.length) * 100)
        if (pct < 65) {
          weakQuizzes.push({ quiz, pct, best })
        }
      }
    }
    weakQuizzes.sort((a, b) => a.pct - b.pct)
    for (const { quiz, pct, best } of weakQuizzes) {
      const subj = getSubjectById(quiz.subjectId)
      push({
        id: `rec-quiz-${quiz.id}`,
        kind: 'quiz',
        badge: 'Revise',
        title: quiz.title,
        reason: `Best score ${best}/${quiz.questions.length} (${pct}%)${subj ? ` · ${subj.title}` : ''}`,
        url: `/quizzes/${quiz.id}`,
        cta: 'Retry Quiz →',
      })
    }
  }

  // 2. Due / weak flashcards
  const dueNotes = getNotesWithDueFlashcards()
  for (const item of dueNotes) {
    const note = notes.find((n) => n.id === item.noteId)
    if (!note) continue
    if (subjectId && note.subjectId !== subjectId) continue
    const label =
      item.weakCount > 0
        ? `${item.weakCount} card${item.weakCount === 1 ? '' : 's'} marked "Needs Review"`
        : `${item.dueCount} flashcard${item.dueCount === 1 ? '' : 's'} due`
    push({
      id: `rec-fc-${note.id}`,
      kind: 'flashcards',
      badge: 'Flashcards',
      title: note.title,
      reason: label,
      url: `/notes/${note.id}`,
      cta: 'Review Note →',
    })
  }

  // 3. Unfinished bookmarked notes
  for (const id of bookmarkedIds) {
    if (completedSet.has(id)) continue
    const note = notes.find((n) => n.id === id)
    if (!note) continue
    if (subjectId && note.subjectId !== subjectId) continue
    const subj = getSubjectById(note.subjectId)
    push({
      id: `rec-bm-${note.id}`,
      kind: 'bookmark',
      badge: 'Saved',
      title: note.title,
      reason: `Bookmarked and not yet completed${subj ? ` · ${subj.title}` : ''}`,
      url: `/notes/${note.id}`,
      cta: 'Open Note →',
    })
  }

  // 4. Next uncompleted lesson in active/selected subject curriculum
  if (subjectId) {
    const curriculum = getCurriculumBySubject(subjectId)
    if (curriculum) {
      for (const unit of curriculum.units) {
        for (const lesson of unit.lessons) {
          if (!lesson.resourceType || !lesson.resourceId) continue
          if (completedSet.has(lesson.resourceId) || completedSet.has(lesson.id)) continue
          const routePrefix =
            lesson.resourceType === 'note'
              ? '/notes/'
              : lesson.resourceType === 'blog'
                ? '/blogs/'
                : lesson.resourceType === 'quiz'
                  ? '/quizzes/'
                  : '/videos/'
          push({
            id: `rec-next-${lesson.id}`,
            kind: 'next',
            badge: `Unit ${unit.order}`,
            title: lesson.title,
            reason: `Next uncompleted lesson · ~${lesson.estimatedMinutes} min`,
            url: `${routePrefix}${lesson.resourceId}`,
            cta: 'Start Lesson →',
          })
          if (recs.length >= limit) break
        }
        if (recs.length >= limit) break
      }
    }
  }

  return recs
}
