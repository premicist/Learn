import '../styles/scheduled-tests.css'
import '../styles/practice-upload.css'
import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router'
import { getScheduledTestById } from '../data/content'
import { getSubjectById } from '../data/levels'
import ScheduledTestSummary from '../components/ScheduledTestSummary'
import ScheduledTestReview, { type ActiveModalImage, type FileAttachment } from '../components/ScheduledTestReview'
import NoteMarkdown from '../components/NoteMarkdown'
import {
  formatRemainingTime,
  formatScheduledDate,
  getScheduledTestDeadline,
  getScheduledTestStatus,
  hasScheduledTestSubmission,
  isOnClassRoster,
  reportScheduledTestSession,
  submitScheduledTest,
} from '../lib/scheduledTests'
import {
  googleDriveEnabled,
  uploadPracticeFile,
  type PracticeAnswerValue,
  type WritingAnswerData,
} from '../lib/googleDriveSubmission'
import { isSupportedSubmissionFile } from '../utils/imageCompression'
import Seo from '../components/Seo'

type StudentInfo = { name: string; studentClass: string; section: string; rollNo: string }
const EMPTY_STUDENT: StudentInfo = { name: '', studentClass: '', section: '', rollNo: '' }
type SaveState = 'idle' | 'saving' | 'saved' | 'failed' | 'duplicate' | 'not_on_roster'

type StoredAttempt = {
  student: StudentInfo
  startedAt: number
  answers: string[]
  submitted: boolean
}

function attemptStorageKey(testId: string) {
  return `learn:scheduled-test:${testId}`
}

function readAttempt(testId: string): StoredAttempt | null {
  try {
    const raw = window.localStorage.getItem(attemptStorageKey(testId))
    if (!raw) return null
    const parsed = JSON.parse(raw) as StoredAttempt
    if (!parsed?.student || !parsed.startedAt || !Array.isArray(parsed.answers)) return null
    return parsed
  } catch {
    return null
  }
}

function writeAttempt(testId: string, attempt: StoredAttempt) {
  try {
    window.localStorage.setItem(attemptStorageKey(testId), JSON.stringify(attempt))
  } catch {
    // Ignore quota / private-mode failures; the server still enforces one attempt.
  }
}

function isClose(given: number, answer: number, tolerance: number) {
  return Number.isFinite(given) && Math.abs(given - answer) <= tolerance
}

function ScheduledTestPage() {
  const { scheduledTestId } = useParams<{ scheduledTestId: string }>()
  const test = scheduledTestId ? getScheduledTestById(scheduledTestId) : undefined
  const [student, setStudent] = useState<StudentInfo>(EMPTY_STUDENT)
  const [confirmed, setConfirmed] = useState(false)
  const [started, setStarted] = useState(false)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [now, setNow] = useState(Date.now())
  const [answers, setAnswers] = useState<string[]>(() => test?.questions.map(() => '') || [])
  const [attachments, setAttachments] = useState<Record<number, FileAttachment[]>>({})
  const [submitted, setSubmitted] = useState(false)
  const [reviewing, setReviewing] = useState(false)
  const [activeModalImage, setActiveModalImage] = useState<ActiveModalImage | null>(null)
  const [autoSubmitted, setAutoSubmitted] = useState(false)
  const [saveState, setSaveState] = useState<SaveState>('idle')
  const [uploadStatus, setUploadStatus] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [checking, setChecking] = useState(false)
  const [identityError, setIdentityError] = useState('')
  const [restored, setRestored] = useState(false)
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({})
  const cameraInputRefs = useRef<Record<number, HTMLInputElement | null>>({})
  const sessionRef = useRef<{ testId: string; student: StudentInfo } | null>(null)
  const attachmentsRef = useRef(attachments)

  useEffect(() => {
    attachmentsRef.current = attachments
  }, [attachments])

  const status = test ? getScheduledTestStatus(test, now) : 'invalid'
  const deadline = test && startedAt ? getScheduledTestDeadline(test, startedAt) : null
  const remaining = deadline ? Math.max(0, deadline - now) : 0
  const studentReady = Boolean(student.name.trim() && student.studentClass.trim() && student.section.trim() && student.rollNo.trim() && confirmed)
  const revealAnswers = submitted && status === 'closed'

  const numericalTotal = useMemo(
    () =>
      test?.questions.reduce(
        (total, question) => total + (question.type === 'numerical' ? question.points : 0),
        0,
      ) || 0,
    [test],
  )
  const numericalScore = useMemo(
    () =>
      test?.questions.reduce((total, question, index) => {
        if (question.type !== 'numerical') return total
        const given = Number.parseFloat(answers[index] || '')
        return total + (isClose(given, question.answer, question.tolerance) ? question.points : 0)
      }, 0) || 0,
    [answers, test],
  )
  const totalPoints = useMemo(
    () => test?.questions.reduce((total, question) => total + question.points, 0) || 0,
    [test],
  )
  const hasWritingQuestions = useMemo(
    () => Boolean(test?.questions.some((q) => q.type === 'writing')),
    [test],
  )

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), submitted ? 15_000 : 1000)
    return () => window.clearInterval(timer)
  }, [submitted])

  useEffect(() => {
    return () => {
      Object.values(attachmentsRef.current).forEach((list) => {
        list.forEach((att) => {
          if (att.previewUrl) URL.revokeObjectURL(att.previewUrl)
        })
      })
    }
  }, [])

  useEffect(() => {
    if (!activeModalImage) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setActiveModalImage(null)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKeyDown)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [activeModalImage])

  useEffect(() => {
    if (!test || restored) return
    const stored = readAttempt(test.id)
    if (!stored) {
      setRestored(true)
      return
    }
    let active = true
    void hasScheduledTestSubmission(test.id, stored.student.studentClass, stored.student.section, stored.student.rollNo).then((check) => {
      if (!active) return
      setStudent(stored.student)
      setAnswers(stored.answers.length === test.questions.length ? stored.answers : test.questions.map(() => ''))
      setStartedAt(stored.startedAt)
      setStarted(true)
      setConfirmed(true)
      if (stored.submitted || check === 'taken') {
        setSubmitted(true)
        setSaveState(stored.submitted ? 'saved' : 'duplicate')
      }
      setRestored(true)
    })
    return () => { active = false }
  }, [restored, test])

  useEffect(() => {
    if (!test || !started || !startedAt) return
    writeAttempt(test.id, {
      student,
      startedAt,
      answers,
      submitted: saveState === 'saved' || saveState === 'duplicate',
    })
  }, [answers, saveState, started, startedAt, student, test])

  useEffect(() => {
    if (!started || submitted || !deadline || remaining > 0) return
    void handleSubmit(true)
  }, [deadline, remaining, started, submitted])

  // Live presence heartbeat: report the student as "appearing" while the test is in progress,
  // so the teacher dashboard can show a live count of active test-takers.
  useEffect(() => {
    if (!test || !started) return
    sessionRef.current = { testId: test.id, student }

    const toPayload = () => ({
      student_name: student.name.trim(),
      class: student.studentClass.trim(),
      section: student.section.trim(),
      roll_no: student.rollNo.trim(),
    })

    // Report the moment the student starts (or restores) the test
    void reportScheduledTestSession('start_session', test.id, toPayload(), Boolean(test.skipRosterCheck))

    // Periodic heartbeat while the test is in progress and not yet submitted
    const interval = window.setInterval(() => {
      void reportScheduledTestSession('ping_session', test.id, toPayload(), Boolean(test.skipRosterCheck))
    }, 20_000)

    // Report leaving the page (tab close / refresh / navigation) while still in progress
    const handleBeforeUnload = () => {
      if (saveState !== 'saved' && saveState !== 'duplicate') {
        void reportScheduledTestSession('end_session', test.id, toPayload(), Boolean(test.skipRosterCheck))
      }
    }
    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [test, started, saveState, student])

  function handleAnswerChange(index: number, value: string) {
    setAnswers((current) => current.map((answer, answerIndex) => (answerIndex === index ? value : answer)))
  }

  function handleFilesSelect(index: number, fileList: FileList | null) {
    if (!fileList || fileList.length === 0) return
    const MAX_PAGES = 5
    const added: FileAttachment[] = []
    for (let i = 0; i < fileList.length; i++) {
      const file = fileList[i]
      const check = isSupportedSubmissionFile(file)
      if (!check.ok) {
        alert(`${file.name}: ${check.error}`)
        continue
      }
      const previewUrl = check.kind === 'image' ? URL.createObjectURL(file) : null
      const uid = `${Date.now()}-${i}-${Math.random().toString(36).slice(2, 8)}`
      added.push({ uid, file, kind: check.kind, previewUrl })
    }
    if (added.length === 0) return
    setAttachments((prev) => {
      const existing = prev[index] || []
      const available = Math.max(0, MAX_PAGES - existing.length)
      if (added.length > available) {
        added.slice(available).forEach((extra) => {
          if (extra.previewUrl) URL.revokeObjectURL(extra.previewUrl)
        })
        alert(`Maximum ${MAX_PAGES} files/pages allowed per question.`)
      }
      if (available === 0) return prev
      return { ...prev, [index]: [...existing, ...added.slice(0, available)] }
    })
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index]!.value = ''
    }
  }

  function removeAttachment(index: number, fileIndex: number) {
    setAttachments((prev) => {
      const existing = prev[index] || []
      const target = existing[fileIndex]
      if (target?.previewUrl) URL.revokeObjectURL(target.previewUrl)
      const nextList = existing.filter((_, i) => i !== fileIndex)
      if (nextList.length === 0) {
        const next = { ...prev }
        delete next[index]
        return next
      }
      return { ...prev, [index]: nextList }
    })
  }

  const isQuestionAnswered = (index: number) => {
    if (!test) return false
    const q = test.questions[index]
    if (q.type === 'numerical') return Boolean((answers[index] || '').trim())
    return Boolean((answers[index] || '').trim() || (attachments[index]?.length || 0) > 0)
  }

  const answeredCount = test ? test.questions.filter((_, idx) => isQuestionAnswered(idx)).length : 0

  function handleEnterReview() {
    if (!test || submitting || submitted || answeredCount === 0) return
    setReviewing(true)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function handleExitReview() {
    if (submitting) return
    setReviewing(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  async function handleStart(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!test || !studentReady) return
    const startTime = Date.now()
    if (getScheduledTestStatus(test, startTime) !== 'open') return
    setChecking(true)
    setIdentityError('')

    const [roster, attempt] = await Promise.all([
      test.skipRosterCheck
        ? Promise.resolve('allowed' as const)
        : isOnClassRoster(student.studentClass, student.section, student.rollNo, student.name),
      hasScheduledTestSubmission(test.id, student.studentClass, student.section, student.rollNo),
    ])
    setChecking(false)

    if (roster === 'not_listed') {
      setIdentityError('These details do not match the class roster. Check your name, class, section, and roll number.')
      return
    }
    if (attempt === 'taken') {
      setIdentityError('This class, section, and roll number already submitted this test. Only one attempt is allowed.')
      return
    }

    setStartedAt(startTime)
    setNow(startTime)
    setStarted(true)
  }

  async function handleSubmit(isAutomatic = false, isRetry = false) {
    if (!test || submitting || (submitted && !isRetry)) return
    if (!isAutomatic && !isRetry && answeredCount === 0) return
    setReviewing(false)
    setSubmitting(true)
    setSubmitted(true)
    setAutoSubmitted(isAutomatic)
    setSaveState('saving')

    // Spread simultaneous auto-submits across 0–6s to stay well under Apps Script concurrency limits
    if (isAutomatic && !isRetry) {
      const jitterMs = Math.floor(Math.random() * 6000)
      await new Promise((resolve) => setTimeout(resolve, jitterMs))
    }

    const answersById: Record<string, PracticeAnswerValue | null> = {}
    const totalPendingFiles = Object.values(attachments).reduce(
      (sum, list) => sum + list.filter((att) => !att.uploadedUrl).length,
      0,
    )
    let uploadedCount = 0

    for (let index = 0; index < test.questions.length; index++) {
      const q = test.questions[index]
      const qKey = `q${index + 1}`
      const rawText = (answers[index] || '').trim()

      if (q.type === 'numerical') {
        answersById[qKey] = rawText ? Number.parseFloat(rawText) : null
      } else {
        const list = attachments[index] || []
        const fileUrls: string[] = []

        for (let fi = 0; fi < list.length; fi++) {
          const att = list[fi]
          let fileUrl = att.uploadedUrl
          if (!fileUrl && googleDriveEnabled) {
            uploadedCount++
            setUploadStatus(`Uploading page (${uploadedCount}/${totalPendingFiles})…`)
            const uploadRes = await uploadPracticeFile(
              att.file,
              test.id,
              list.length > 1 ? `${qKey}_p${fi + 1}` : qKey,
              student.rollNo.trim(),
              student.name.trim(),
            )
            if (!uploadRes.ok) {
              setUploadStatus('')
              setSaveState('failed')
              setSubmitting(false)
              return
            }
            fileUrl = uploadRes.url
            const savedUrl = fileUrl
            const savedName = uploadRes.fileName
            setAttachments((prev) => ({
              ...prev,
              [index]: (prev[index] || []).map((item, idx) =>
                idx === fi ? { ...item, uploadedUrl: savedUrl, uploadedFileName: savedName } : item,
              ),
            }))
          }
          if (fileUrl) fileUrls.push(fileUrl)
        }

        const writingData: WritingAnswerData = {}
        if (rawText) writingData.text = rawText
        if (fileUrls.length > 0) {
          writingData.file_url = fileUrls[0]
          if (fileUrls.length > 1) writingData.file_urls = fileUrls
        }
        answersById[qKey] = Object.keys(writingData).length > 0 ? writingData : null
      }
    }

    setUploadStatus('Saving your test submission…')
    const result = await submitScheduledTest({
      scheduled_test_id: test.id,
      subject_id: test.subjectId,
      student_name: student.name.trim(),
      class: student.studentClass.trim(),
      section: student.section.trim(),
      roll_no: student.rollNo.trim(),
      answers: answersById,
      numerical_score: numericalScore,
      numerical_total: numericalTotal,
      skip_roster_check: Boolean(test.skipRosterCheck),
    })

    setUploadStatus('')
    if (result.ok) {
      setSaveState('saved')
    } else if (result.reason === 'duplicate') {
      setSaveState('duplicate')
    } else if (result.reason === 'not_on_roster') {
      setSaveState('not_on_roster')
    } else {
      setSaveState('failed')
    }
    setSubmitting(false)
  }

  if (!test) {
    return (
      <section>
        <Seo title="Scheduled test not found | Prem Pokhrel" description="The requested scheduled test could not be found." />
        <h2>Scheduled test not found</h2>
        <p>This test may have been unpublished or the link may be incorrect.</p>
        <Link to="/practice-sets">Back to Practice</Link>
      </section>
    )
  }

  if (status === 'upcoming') {
    return (
      <section>
        <Seo title={`${test.title} | Prem Pokhrel`} description={test.instructions || 'Scheduled test.'} />
        <span className="eyebrow">Scheduled Test</span>
        <h2>{test.title}</h2>
        <div className="scheduled-state scheduled-state--upcoming">
          <h3>Test scheduled</h3>
          <p>This test opens on <strong>{formatScheduledDate(test.opensAt)}</strong>.</p>
          <p>It closes on {formatScheduledDate(test.closesAt)} and allows {test.durationMinutes} minutes once started.</p>
        </div>
        <Link to="/practice-sets">Back to Practice</Link>
      </section>
    )
  }

  if (status === 'closed' && restored && !started) {
    const subject = getSubjectById(test.subjectId)
    return (
      <section>
        <Seo title={`${test.title} | Prem Pokhrel`} description="This scheduled test has closed." />
        <span className="eyebrow">Scheduled Test</span>
        <h1>{test.title}</h1>
        <div className="scheduled-state scheduled-state--closed">
          <h3>Test closed</h3>
          <p>This test closed on {formatScheduledDate(test.closesAt)}.</p>
        </div>
        <ScheduledTestSummary subjectTitle={subject?.title || test.subjectId} tests={[test]} />
        <Link to="/practice-sets" className="back-link scheduled-test-back-link">← Back to Practice</Link>
      </section>
    )
  }

  if (status === 'invalid') {
    return (
      <section>
        <Seo title={`${test.title} | Prem Pokhrel`} description="This scheduled test has invalid timing." />
        <span className="eyebrow">Scheduled Test</span>
        <h2>{test.title}</h2>
        <div className="scheduled-state scheduled-state--closed">
          <h3>Test unavailable</h3>
          <p>The availability window needs to be corrected by the teacher.</p>
        </div>
      </section>
    )
  }

  if (!started) {
    if (!restored) {
      return (
        <section>
          <Seo title={`${test.title} | Prem Pokhrel`} description={test.instructions || 'Scheduled test.'} />
          <span className="eyebrow">Scheduled Test</span>
          <h2>{test.title}</h2>
          <p className="empty-state">Checking for an existing attempt…</p>
        </section>
      )
    }
    return (
      <section>
        <Seo title={`${test.title} | Prem Pokhrel`} description={test.instructions || 'Scheduled test.'} />
        <span className="eyebrow">Scheduled Test · {test.durationMinutes} minutes · {totalPoints} marks</span>
        <h2>{test.title}</h2>
        {test.instructions && <p className="scheduled-test__instructions">{test.instructions}</p>}
        <div className="scheduled-test__notice">
          <strong>Important:</strong> the test timer begins when you start. Your personal timer and the closing time are both enforced; the earlier limit ends the attempt. Each class + section + roll number may submit <strong>once</strong>. If a class roster is active, only listed students can start.
        </div>
        <form className="scheduled-test__student-form" onSubmit={handleStart}>
          <h3>Student details</h3>
          <p>Enter these exactly as your teacher records them on the class roster. Class, section, and roll number are checked before the test starts.</p>
          <label>Name<input value={student.name} onChange={(event) => setStudent((current) => ({ ...current, name: event.target.value }))} required autoComplete="name" /></label>
          <label>Class<input value={student.studentClass} onChange={(event) => setStudent((current) => ({ ...current, studentClass: event.target.value }))} required /></label>
          <label>Section<input value={student.section} onChange={(event) => setStudent((current) => ({ ...current, section: event.target.value }))} required /></label>
          <label>Roll No.<input value={student.rollNo} inputMode="numeric" onChange={(event) => setStudent((current) => ({ ...current, rollNo: event.target.value }))} required /></label>
          <label className="scheduled-test__confirm">
            <input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
            <span>I confirm these details are mine, and I have not already taken this test.</span>
          </label>
          {identityError && <p className="scheduled-summary__error" role="alert">{identityError}</p>}
          <button className="scheduled-test__start" type="submit" disabled={!studentReady || checking}>
            {checking ? 'Checking…' : 'Start test'}
          </button>
        </form>
      </section>
    )
  }

  return (
    <section>
      <Seo title={`${test.title} | Prem Pokhrel`} description="Scheduled test attempt." />
      <div className="scheduled-test__header">
        <div>
          <span className="eyebrow">Scheduled Test · {totalPoints} marks</span>
          <h2>{test.title}</h2>
          <p className="scheduled-summary__detail">{student.name} · Class {student.studentClass} · Section {student.section} · Roll {student.rollNo}</p>
        </div>
        <div className={`scheduled-test__timer${remaining <= 60_000 && !submitted ? ' scheduled-test__timer--urgent' : ''}`} role="timer" aria-live="polite">
          <span>{submitted ? 'Time' : 'Time remaining'}</span>
          <strong>{formatRemainingTime(remaining)}</strong>
        </div>
      </div>
      {test.instructions && !reviewing && <p className="scheduled-test__instructions">{test.instructions}</p>}
      {autoSubmitted && (
        <div className="scheduled-state scheduled-state--upcoming">
          <strong>Time ended.</strong> Your answers were submitted automatically.
        </div>
      )}

      {reviewing && !submitted ? (
        <ScheduledTestReview
          test={test}
          answers={answers}
          attachments={attachments}
          totalPoints={totalPoints}
          answeredCount={answeredCount}
          submitting={submitting}
          uploadStatus={uploadStatus}
          onAnswerChange={handleAnswerChange}
          onFilesSelect={handleFilesSelect}
          onRemoveAttachment={removeAttachment}
          onOpenImage={setActiveModalImage}
          onBackToTest={handleExitReview}
          onSubmitNow={() => void handleSubmit(false)}
        />
      ) : (
        <>
          <div className="scheduled-test__questions">
            {test.questions.map((question, index) => {
              const isNumerical = question.type === 'numerical'
              const attList = attachments[index] || []

              return (
                <fieldset className="scheduled-test__question" key={index}>
                  <legend>Q{index + 1}. <span>({question.points} {question.points === 1 ? 'mark' : 'marks'})</span></legend>
                  <div className="scheduled-test__question-body note-body" style={{ marginBottom: '0.75rem' }}>
                    <NoteMarkdown content={question.question} />
                  </div>

                  {isNumerical ? (
                    <>
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={answers[index] || ''}
                        disabled={submitted}
                        onChange={(event) => handleAnswerChange(index, event.target.value)}
                        aria-label={`Answer to question ${index + 1}`}
                      />
                      {revealAnswers && (() => {
                        const given = Number.parseFloat(answers[index] || '')
                        const answered = Boolean((answers[index] || '').trim())
                        const correct = isClose(given, question.answer, question.tolerance)
                        return (
                          <p className={`scheduled-feedback ${correct ? 'scheduled-feedback--correct' : 'scheduled-feedback--incorrect'}`}>
                            {answered && correct ? 'Correct.' : `Not quite — the correct answer was ${question.answer}.`}
                          </p>
                        )
                      })()}
                    </>
                  ) : (
                    <div className="practice-writing-block">
                      {(question.inputMode === 'text' || question.inputMode === 'hybrid' || (submitted && (answers[index] || '').trim())) && (
                        <textarea
                          className="practice-question__text-input"
                          rows={question.inputMode === 'text' ? 3 : 2}
                          value={answers[index] || ''}
                          disabled={submitted}
                          placeholder={question.inputMode === 'text' ? 'Type your answer here…' : 'Optional: add notes or final answer here…'}
                          onChange={(event) => handleAnswerChange(index, event.target.value)}
                          aria-label={`Answer to question ${index + 1}`}
                        />
                      )}

                      {(question.inputMode === 'upload' || question.inputMode === 'hybrid' || (submitted && attList.length > 0)) && (
                        <div className="practice-upload-section">
                          <input
                            type="file"
                            multiple
                            accept="image/*,application/pdf"
                            className="visually-hidden"
                            ref={(el) => { fileInputRefs.current[index] = el }}
                            onChange={(e) => {
                              handleFilesSelect(index, e.target.files)
                              e.target.value = ''
                            }}
                            disabled={submitted}
                            id={`scheduled-upload-q${index}`}
                          />
                          <input
                            type="file"
                            accept="image/*"
                            capture="environment"
                            className="visually-hidden"
                            ref={(el) => { cameraInputRefs.current[index] = el }}
                            onChange={(e) => {
                              handleFilesSelect(index, e.target.files)
                              e.target.value = ''
                            }}
                            disabled={submitted}
                            id={`scheduled-camera-q${index}`}
                          />
                          {!submitted && attList.length === 0 && (
                            <div className="practice-upload-dropzone">
                              <span className="practice-upload-dropzone__icon" aria-hidden="true">📎</span>
                              <div>
                                <strong>Upload handwritten photo(s) or PDF</strong>
                                <small>Supports multiple pages (up to 5 photos/PDFs per question)</small>
                              </div>
                              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                                <button
                                  type="button"
                                  className="practice-upload-dropzone__btn"
                                  onClick={() => cameraInputRefs.current[index]?.click()}
                                >
                                  📷 Take Photo
                                </button>
                                <button
                                  type="button"
                                  className="practice-upload-dropzone__btn"
                                  onClick={() => fileInputRefs.current[index]?.click()}
                                >
                                  📁 Choose Files / PDF
                                </button>
                              </div>
                            </div>
                          )}
                          {attList.map((att, fi) => (
                            <div className="practice-image-card" key={att.uid} style={{ marginBottom: '0.5rem' }}>
                              {att.previewUrl ? (
                                <button
                                  type="button"
                                  className="practice-image-card__thumb-wrap scheduled-review__thumb-btn"
                                  onClick={() =>
                                    setActiveModalImage({
                                      url: att.previewUrl!,
                                      title: `Q${index + 1} — Page ${fi + 1} (${att.file.name})`,
                                    })
                                  }
                                  aria-label={`Zoom into page ${fi + 1} for question ${index + 1}`}
                                >
                                  <img src={att.previewUrl} alt={`Page ${fi + 1} for Q${index + 1}`} className="practice-image-card__thumb" />
                                  <span className="practice-image-card__zoom-badge" aria-hidden="true">🔍 Zoom</span>
                                </button>
                              ) : (
                                <div className="practice-image-card__thumb-wrap" aria-hidden="true">
                                  <span style={{ fontSize: '2rem' }}>📄</span>
                                </div>
                              )}
                              <div className="practice-image-card__info">
                                <strong>{att.kind === 'pdf' ? `PDF Page/File ${fi + 1}` : `Photo Page ${fi + 1}`}</strong>
                                <small>{att.file.name} ({(att.file.size / 1024).toFixed(0)} KB)</small>
                                {!submitted && (
                                  <div className="practice-image-card__actions">
                                    <button type="button" className="practice-image-action-btn practice-image-action-btn--delete" onClick={() => removeAttachment(index, fi)}>
                                      Remove
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                          {!submitted && attList.length > 0 && attList.length < 5 && (
                            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginTop: '0.25rem' }}>
                              <button
                                type="button"
                                className="practice-image-action-btn practice-image-action-btn--change"
                                onClick={() => cameraInputRefs.current[index]?.click()}
                              >
                                📷 Snap Next Page ({attList.length}/5)
                              </button>
                              <button
                                type="button"
                                className="practice-image-action-btn practice-image-action-btn--change"
                                onClick={() => fileInputRefs.current[index]?.click()}
                              >
                                + Add Files / PDF ({attList.length}/5)
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </fieldset>
              )
            })}
          </div>
          {!submitted ? (
            <button
              className="scheduled-test__submit"
              type="button"
              onClick={handleEnterReview}
              disabled={answeredCount === 0 || submitting}
            >
              {`Submit and review (${answeredCount}/${test.questions.length} answered)`}
            </button>
          ) : (
            <div className="scheduled-test__result" role="status" aria-live="polite">
              {numericalTotal > 0 && <strong>Auto-graded numerical score: {numericalScore} / {numericalTotal}</strong>}
              {hasWritingQuestions && <p>Written &amp; uploaded answers will be graded by your teacher.</p>}
              {saveState === 'saving' && <p>{uploadStatus || 'Saving your submission…'}</p>}
              {saveState === 'saved' && <p>Submission saved. This roll number cannot submit again.</p>}
              {saveState === 'duplicate' && <p>This class, section, and roll number already submitted. The new attempt was not saved.</p>}
              {saveState === 'not_on_roster' && <p>These details are not on the active class roster. Please check with your teacher.</p>}
              {saveState === 'failed' && (
                <div>
                  <p>The submission could not be saved due to a connection issue.</p>
                  <button type="button" className="scheduled-test__submit" onClick={() => void handleSubmit(autoSubmitted, true)} disabled={submitting}>
                    {submitting ? 'Retrying…' : 'Retry Submit'}
                  </button>
                </div>
              )}
              {!revealAnswers && numericalTotal > 0 && <p className="scheduled-summary__detail">Answer key is hidden until {formatScheduledDate(test.closesAt)}.</p>}
            </div>
          )}
        </>
      )}

      {activeModalImage && (
        <div
          className="practice-image-modal"
          role="dialog"
          aria-modal="true"
          aria-label={activeModalImage.title}
          onClick={() => setActiveModalImage(null)}
        >
          <div className="practice-image-modal__content" onClick={(event) => event.stopPropagation()}>
            <div className="practice-image-modal__header">
              <h3>{activeModalImage.title}</h3>
              <button
                type="button"
                className="practice-image-modal__close"
                onClick={() => setActiveModalImage(null)}
                aria-label="Close image viewer"
              >
                ✕
              </button>
            </div>
            <div className="practice-image-modal__body">
              <img src={activeModalImage.url} alt={activeModalImage.title} className="practice-image-modal__img" />
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default ScheduledTestPage
