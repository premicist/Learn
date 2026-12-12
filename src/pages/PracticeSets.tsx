import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { practiceSets as allPracticeSets, scheduledTests } from '../data/content'
import ScheduledTestSummary from '../components/ScheduledTestSummary'
import { levels, subjects, getSubjectById, getSubjectsByLevel } from '../data/levels'
import Seo from '../components/Seo'

function hasSavedPracticeDraft(practiceSetId: string): boolean {
  if (typeof window === 'undefined') return false
  try {
    const raw = window.localStorage.getItem(`learn:practice-draft:${practiceSetId}`)
    if (!raw) return false
    const parsed = JSON.parse(raw) as {
      numericalAnswers?: Record<string, string>
      writingDrafts?: Record<string, { text?: string }>
    }
    const hasNumerical = Object.values(parsed.numericalAnswers || {}).some((v) => String(v || '').trim() !== '')
    const hasWriting = Object.values(parsed.writingDrafts || {}).some((v) => String(v?.text || '').trim() !== '')
    return hasNumerical || hasWriting
  } catch {
    return false
  }
}

function PracticeSets() {
  const [levelId, setLevelId] = useState('')
  const [subjectId, setSubjectId] = useState('')

  const availableSubjects = levelId ? getSubjectsByLevel(levelId) : subjects

  // Only show subjects that actually have scheduled tests (removes empty placeholder wall)
  const subjectsWithTests = useMemo(() => {
    return subjects
      .map((subject) => ({
        subject,
        tests: scheduledTests.filter((test) => test.subjectId === subject.id),
      }))
      .filter((entry) => entry.tests.length > 0)
  }, [])

  const results = useMemo(() => {
    return allPracticeSets.filter((practiceSet) => {
      const subject = getSubjectById(practiceSet.subjectId)
      if (subjectId && practiceSet.subjectId !== subjectId) return false
      if (levelId && subject?.levelId !== levelId) return false
      return true
    })
  }, [levelId, subjectId])

  return (
    <section>
      <Seo
        title="Practice | Prem Pokhrel"
        description="Self-paced Practice Sets and Scheduled Tests for economics students."
      />
      <span className="eyebrow">Self-paced practice and scheduled exams</span>
      <h2>Practice</h2>
      <p>Practice Sets are always available and untimed. Scheduled Tests appear below when an exam window is published.</p>

      <section className="scheduled-directory" aria-labelledby="scheduled-tests-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Exam-style assessment</p>
            <h3 id="scheduled-tests-heading">Scheduled Tests</h3>
          </div>
          <span className="section-heading__note">One attempt per student · Top 10 numerical leaderboard</span>
        </div>

        {subjectsWithTests.length === 0 ? (
          <div className="no-results">
            <p className="empty-state">No scheduled tests are published right now.</p>
          </div>
        ) : (
          <div className="scheduled-directory__grid">
            {subjectsWithTests.map(({ subject, tests }) => (
              <ScheduledTestSummary
                key={subject.id}
                subjectTitle={subject.title}
                tests={tests}
              />
            ))}
          </div>
        )}
      </section>

      <section className="practice-sets-directory" aria-labelledby="practice-sets-heading">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Always available</p>
            <h3 id="practice-sets-heading">Practice Sets</h3>
          </div>
          <span className="section-heading__note">No timer · drafts auto-saved · photo/PDF upload</span>
        </div>

        <div className="content-filters" aria-label="Filter practice sets">
          <label>
            <span>Level</span>
            <select value={levelId} onChange={(event) => { setLevelId(event.target.value); setSubjectId('') }}>
              <option value="">All levels</option>
              {levels.map((level) => <option key={level.id} value={level.id}>{level.shortTitle}</option>)}
            </select>
          </label>
          <label>
            <span>Subject</span>
            <select value={subjectId} onChange={(event) => setSubjectId(event.target.value)}>
              <option value="">All subjects</option>
              {availableSubjects.map((subject) => <option key={subject.id} value={subject.id}>{subject.title}</option>)}
            </select>
          </label>
        </div>

        {results.length === 0 ? (
          <div className="no-results"><p className="empty-state">No Practice Sets match those filters yet.</p></div>
        ) : (
          <div className="quizzes-list">
            {results.map((practiceSet) => {
              const subject = getSubjectById(practiceSet.subjectId)
              const numericalCount = practiceSet.questions.filter((q) => q.type === 'numerical').length
              const writingCount = practiceSet.questions.length - numericalCount
              const totalMarks = practiceSet.questions.reduce((sum, q) => sum + q.points, 0)
              const hasDraft = hasSavedPracticeDraft(practiceSet.id)
              const breakdown = [
                numericalCount > 0 ? `${numericalCount} numerical` : null,
                writingCount > 0 ? `${writingCount} written` : null,
              ].filter(Boolean).join(' · ')

              return (
                <div className="resource-card" key={practiceSet.id}>
                  <div className="resource-card__body">
                    <span className="resource-card__label">
                      {hasDraft ? 'Draft Saved · Practice Set' : 'Practice Set'}
                    </span>
                    <h3><Link to={`/practice-sets/${practiceSet.id}`}>{practiceSet.title}</Link></h3>
                    <p>
                      {totalMarks} marks · {breakdown || `${practiceSet.questions.length} questions`}
                      {subject ? ` · ${subject.title}` : ''}
                    </p>
                    <Link to={`/practice-sets/${practiceSet.id}`} className="resource-card__action">
                      {hasDraft ? 'Resume Draft →' : 'Start →'}
                    </Link>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </section>
  )
}

export default PracticeSets
