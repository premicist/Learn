import '../styles/practice-upload.css'
import { useEffect, useRef, useState } from 'react'
import type { PracticeSet } from '../data/content'
import {
  googleDriveEnabled,
  submitToGoogleDrive,
  uploadPracticeFile,
  type GooglePracticeSubmission,
  type GoogleSubmissionAnswer,
} from '../lib/googleDriveSubmission'
import { isSupportedSubmissionFile } from '../utils/imageCompression'
import { getStoredProfile } from '../utils/useStudentProfile'

type PracticeSetCardProps = {
  practiceSet: PracticeSet
  hideTitle?: boolean
}

type StudentInfo = {
  name: string
  studentClass: string
  section: string
  rollNo: string
}

type WritingMode = 'type' | 'upload' | 'both'

type WritingState = {
  text: string
  file: File | null
  fileKind: 'image' | 'pdf' | null
  previewUrl: string | null
  uploadedUrl?: string
  uploadedFileName?: string
  mode: WritingMode
}

type StoredPracticeDraft = {
  student: StudentInfo
  numericalAnswers: Record<number, string>
  writingDrafts: Record<number, { text: string; mode: WritingMode }>
}

const EMPTY_STUDENT: StudentInfo = { name: '', studentClass: '', section: '', rollNo: '' }

function draftStorageKey(practiceSetId: string) {
  return `learn:practice-draft:${practiceSetId}`
}

function readDraft(practiceSetId: string): StoredPracticeDraft | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = window.localStorage.getItem(draftStorageKey(practiceSetId))
    return raw ? (JSON.parse(raw) as StoredPracticeDraft) : null
  } catch {
    return null
  }
}

function writeDraft(practiceSetId: string, draft: StoredPracticeDraft) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.setItem(draftStorageKey(practiceSetId), JSON.stringify(draft))
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function clearDraft(practiceSetId: string) {
  if (typeof window === 'undefined') return
  try {
    window.localStorage.removeItem(draftStorageKey(practiceSetId))
  } catch {
    // Ignore
  }
}

function isNumericallyClose(given: number, answer: number, tolerance: number) {
  return Math.abs(given - answer) <= tolerance
}

function PracticeSetCard({ practiceSet, hideTitle = false }: PracticeSetCardProps) {
  const [student, setStudent] = useState<StudentInfo>(() => {
    const draft = readDraft(practiceSet.id)
    if (draft?.student?.name) return draft.student
    const profile = getStoredProfile()
    if (profile?.firstName) {
      return {
        ...EMPTY_STUDENT,
        name: [profile.firstName, profile.lastName].filter(Boolean).join(' ').trim(),
      }
    }
    return EMPTY_STUDENT
  })

  const [started, setStarted] = useState(false)
  const [numericalAnswers, setNumericalAnswers] = useState<Record<number, string>>(() => {
    return readDraft(practiceSet.id)?.numericalAnswers || {}
  })
  const [writingAnswers, setWritingAnswers] = useState<Record<number, WritingState>>(() => {
    const draft = readDraft(practiceSet.id)?.writingDrafts
    const initial: Record<number, WritingState> = {}
    practiceSet.questions.forEach((q, index) => {
      if (q.type === 'writing') {
        initial[index] = {
          text: draft?.[index]?.text || '',
          file: null,
          fileKind: null,
          previewUrl: null,
          mode: draft?.[index]?.mode || 'type',
        }
      }
    })
    return initial
  })

  const [submitted, setSubmitted] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  const mountedAtRef = useRef(Date.now())
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved' | 'failed'>('idle')
  const [uploadStatus, setUploadStatus] = useState('')
  const [submitError, setSubmitError] = useState('')
  const [activeModalImage, setActiveModalImage] = useState<{ url: string; title: string } | null>(null)
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  // Persist text & numerical answers as a local draft until submitted
  useEffect(() => {
    if (submitted) return
    const writingDrafts: Record<number, { text: string; mode: WritingMode }> = {}
    Object.entries(writingAnswers).forEach(([idx, state]) => {
      writingDrafts[Number(idx)] = { text: state.text, mode: state.mode }
    })
    writeDraft(practiceSet.id, { student, numericalAnswers, writingDrafts })
  }, [numericalAnswers, practiceSet.id, student, submitted, writingAnswers])

  // Clean up object URLs on unmount
  useEffect(() => {
    return () => {
      Object.values(writingAnswers).forEach((state) => {
        if (state.previewUrl) URL.revokeObjectURL(state.previewUrl)
      })
    }
  }, [writingAnswers])

  const studentReady =
    student.name.trim() !== '' &&
    student.studentClass.trim() !== '' &&
    student.section.trim() !== '' &&
    student.rollNo.trim() !== ''

  const isQuestionAnswered = (index: number) => {
    const question = practiceSet.questions[index]
    if (question.type === 'numerical') {
      const val = numericalAnswers[index]
      return val !== undefined && val.trim() !== '' && !Number.isNaN(Number.parseFloat(val))
    }
    const writing = writingAnswers[index]
    if (!writing) return false
    return writing.text.trim() !== '' || writing.file !== null || Boolean(writing.uploadedUrl)
  }

  const answeredCount = practiceSet.questions.filter((_, idx) => isQuestionAnswered(idx)).length
  const hasAnyAnswer = answeredCount > 0

  const numericalQuestions = practiceSet.questions.filter((q) => q.type === 'numerical')
  const numericalTotal = numericalQuestions.reduce((sum, q) => sum + q.points, 0)
  const numericalScore = practiceSet.questions.reduce((sum, question, index) => {
    if (question.type !== 'numerical') return sum
    const val = numericalAnswers[index]
    if (!val) return sum
    const given = Number.parseFloat(val)
    if (Number.isNaN(given)) return sum
    return isNumericallyClose(given, question.answer, question.tolerance) ? sum + question.points : sum
  }, 0)

  function updateWritingText(index: number, text: string) {
    setWritingAnswers((prev) => ({
      ...prev,
      [index]: { ...prev[index], text },
    }))
  }

  function updateWritingMode(index: number, mode: WritingMode) {
    setWritingAnswers((prev) => ({
      ...prev,
      [index]: { ...prev[index], mode },
    }))
  }

  function handleFileSelect(index: number, file: File | null) {
    if (!file) return
    const check = isSupportedSubmissionFile(file)
    if (!check.ok) {
      alert(check.error)
      return
    }

    const previewUrl = check.kind === 'image' ? URL.createObjectURL(file) : null
    setWritingAnswers((prev) => {
      if (prev[index]?.previewUrl) URL.revokeObjectURL(prev[index].previewUrl!)
      return {
        ...prev,
        [index]: {
          ...prev[index],
          file,
          fileKind: check.kind,
          previewUrl,
          uploadedUrl: undefined,
          uploadedFileName: undefined,
        },
      }
    })
  }

  function removeFile(index: number) {
    setWritingAnswers((prev) => {
      if (prev[index]?.previewUrl) URL.revokeObjectURL(prev[index].previewUrl!)
      return {
        ...prev,
        [index]: {
          ...prev[index],
          file: null,
          fileKind: null,
          previewUrl: null,
          uploadedUrl: undefined,
          uploadedFileName: undefined,
        },
      }
    })
    if (fileInputRefs.current[index]) {
      fileInputRefs.current[index]!.value = ''
    }
  }

  async function handleSubmit() {
    if (honeypot.trim() !== '') return
    if (Date.now() - mountedAtRef.current < 10_000) {
      setSubmitError('Please review the questions for a few seconds before submitting.')
      return
    }
    if (!hasAnyAnswer) return
    setSubmitError('')
    setSaveState('saving')
    setUploadStatus('Preparing submission…')

    try {
      const googleAnswers: Record<string, GoogleSubmissionAnswer | number | string> = {}
      const writingIndices = practiceSet.questions
        .map((q, idx) => (q.type === 'writing' ? idx : -1))
        .filter((idx) => idx !== -1)

      // Step 1: Upload each attached image/PDF individually to Google Drive
      const filesToUpload = writingIndices.filter((idx) => writingAnswers[idx]?.file && !writingAnswers[idx]?.uploadedUrl)
      let uploadedCount = 0

      for (const idx of writingIndices) {
        const writing = writingAnswers[idx]
        const qKey = `q${idx + 1}`
        let fileUrl = writing.uploadedUrl
        let fileName = writing.uploadedFileName

        if (writing.file && !fileUrl && googleDriveEnabled) {
          uploadedCount++
          setUploadStatus(`Uploading attachment (${uploadedCount}/${filesToUpload.length})…`)
          const uploadRes = await uploadPracticeFile(
            writing.file,
            practiceSet.id,
            qKey,
            student.rollNo.trim(),
            student.name.trim(),
          )
          if (!uploadRes.ok) {
            setSaveState('failed')
            setSubmitError(`Could not upload attachment for Q${idx + 1}: ${uploadRes.error}`)
            setUploadStatus('')
            return
          }
          fileUrl = uploadRes.url
          fileName = uploadRes.fileName
          // Cache uploaded URL so a retry won't re-upload already-succeeded files
          setWritingAnswers((prev) => ({
            ...prev,
            [idx]: { ...prev[idx], uploadedUrl: fileUrl, uploadedFileName: fileName },
          }))
        }

        const gAns: GoogleSubmissionAnswer = {}
        if (writing.text.trim()) gAns.text = writing.text.trim()
        if (fileUrl) {
          gAns.file_url = fileUrl
          gAns.file_name = fileName
        }
        googleAnswers[qKey] = Object.keys(gAns).length > 0 ? gAns : '(No response provided)'
      }

      // Step 2: Add numerical answers
      practiceSet.questions.forEach((q, idx) => {
        if (q.type === 'numerical') {
          const qKey = `q${idx + 1}`
          const raw = (numericalAnswers[idx] || '').trim()
          const numVal = raw ? Number.parseFloat(raw) : Number.NaN
          googleAnswers[qKey] = Number.isNaN(numVal) ? '(No response provided)' : numVal
        }
      })

      // Step 3: Submit to Google Sheets + Drive
      if (googleDriveEnabled) {
        setUploadStatus('Saving answers to Google Sheets…')
        const gPayload: GooglePracticeSubmission = {
          practice_set_id: practiceSet.id,
          subject_id: practiceSet.subjectId,
          student_name: student.name.trim(),
          class: student.studentClass.trim(),
          section: student.section.trim(),
          roll_no: student.rollNo.trim(),
          answers: googleAnswers,
          numerical_score: numericalTotal > 0 ? numericalScore : null,
          numerical_total: numericalTotal > 0 ? numericalTotal : null,
        }
        const gResult = await submitToGoogleDrive(gPayload)
        if (!gResult.ok) {
          setSaveState('failed')
          setSubmitError(gResult.error)
          setUploadStatus('')
          return
        }
      }

      clearDraft(practiceSet.id)
      setSubmitted(true)
      setSaveState('saved')
    } catch (err) {
      setSaveState('failed')
      setSubmitError(err instanceof Error ? err.message : 'Submission failed')
    } finally {
      setUploadStatus('')
    }
  }

  if (!started) {
    return (
      <article className="practice-card">
        {!hideTitle && <h3>{practiceSet.title}</h3>}
        {practiceSet.instructions && <p className="practice-card__instructions">{practiceSet.instructions}</p>}
        <form
          className="practice-card__student-form"
          onSubmit={(event) => {
            event.preventDefault()
            if (studentReady) setStarted(true)
          }}
        >
          <label>
            Name
            <input
              value={student.name}
              placeholder="e.g. Aayush Sharma"
              onChange={(e) => setStudent((s) => ({ ...s, name: e.target.value }))}
              required
            />
          </label>
          <label>
            Class / Program
            <input
              value={student.studentClass}
              placeholder="e.g. BBA 1st Sem / Class 11"
              onChange={(e) => setStudent((s) => ({ ...s, studentClass: e.target.value }))}
              required
            />
          </label>
          <label>
            Section
            <input
              value={student.section}
              placeholder="e.g. A"
              onChange={(e) => setStudent((s) => ({ ...s, section: e.target.value }))}
              required
            />
          </label>
          <label>
            Roll No.
            <input
              value={student.rollNo}
              placeholder="e.g. 15"
              inputMode="numeric"
              onChange={(e) => setStudent((s) => ({ ...s, rollNo: e.target.value }))}
              required
            />
          </label>
          <input
            type="text"
            name="website"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            tabIndex={-1}
            autoComplete="off"
            aria-hidden="true"
            style={{ position: 'absolute', left: '-9999px', width: '1px', height: '1px', opacity: 0 }}
          />
          <button type="submit" className="practice-card__start" disabled={!studentReady}>
            Start practice set →
          </button>
        </form>
      </article>
    )
  }

  return (
    <article className="practice-card">
      <div className="practice-card__header-bar">
        {!hideTitle && <h3>{practiceSet.title}</h3>}
        <span className="practice-card__student-badge">
          {student.name} ({student.studentClass} - {student.section}, Roll #{student.rollNo})
        </span>
      </div>

      <div className="practice-progress-wrap">
        <span className="practice-progress">
          {answeredCount} of {practiceSet.questions.length} answered (draft auto-saved)
        </span>
        <div className="practice-progress-bar">
          <div
            className="practice-progress-bar__fill"
            style={{ width: `${(answeredCount / practiceSet.questions.length) * 100}%` }}
          />
        </div>
      </div>

      {practiceSet.questions.map((question, index) => {
        const isNumerical = question.type === 'numerical'
        const writing = writingAnswers[index]

        return (
          <fieldset className="practice-question" key={index}>
            <legend className="practice-question__text">
              <span className="practice-question__num">Q{index + 1}.</span>{' '}
              <span className="practice-question__points">({question.points} pts)</span>
            </legend>
            <div style={{ whiteSpace: 'pre-line', marginBottom: '0.75rem' }}>{question.question}</div>

            {/* Numerical Question Input */}
            {isNumerical && (
              <div className="practice-question__numerical-wrap">
                <label className="practice-question__input-label">
                  Your Numeric Answer:
                  <input
                    type="number"
                    step="any"
                    inputMode="decimal"
                    className="practice-question__numeric-input"
                    value={numericalAnswers[index] || ''}
                    placeholder="Enter final number"
                    onChange={(e) => setNumericalAnswers((prev) => ({ ...prev, [index]: e.target.value }))}
                    disabled={submitted}
                    aria-label={`Answer to question ${index + 1}`}
                  />
                </label>
              </div>
            )}

            {/* Writing / Hybrid Answer Input */}
            {!isNumerical && writing && (
              <div className="practice-writing-block">
                {!submitted && (
                  <div className="practice-writing-modes" role="group" aria-label="Choose submission mode">
                    <button
                      type="button"
                      className={`practice-mode-btn ${writing.mode === 'type' ? 'is-active' : ''}`}
                      onClick={() => updateWritingMode(index, 'type')}
                    >
                      ✍️ Type Text
                    </button>
                    <button
                      type="button"
                      className={`practice-mode-btn ${writing.mode === 'upload' ? 'is-active' : ''}`}
                      onClick={() => updateWritingMode(index, 'upload')}
                    >
                      📎 Upload Photo / PDF
                    </button>
                    <button
                      type="button"
                      className={`practice-mode-btn ${writing.mode === 'both' ? 'is-active' : ''}`}
                      onClick={() => updateWritingMode(index, 'both')}
                    >
                      📝 Text + File
                    </button>
                  </div>
                )}

                {/* Text Area Input */}
                {(writing.mode === 'type' || writing.mode === 'both' || (submitted && writing.text.trim())) && (
                  <div className="practice-writing-text-wrap">
                    <textarea
                      className="practice-question__text-input"
                      value={writing.text}
                      onChange={(e) => updateWritingText(index, e.target.value)}
                      disabled={submitted}
                      rows={writing.mode === 'both' ? 3 : 5}
                      placeholder="Type your explanation, formula derivations, and answers here..."
                      aria-label={`Written answer to question ${index + 1}`}
                    />
                  </div>
                )}

                {/* Image / PDF Upload Dropzone */}
                {(writing.mode === 'upload' || writing.mode === 'both' || (submitted && writing.file)) && (
                  <div className="practice-upload-section">
                    <input
                      type="file"
                      accept="image/*,application/pdf"
                      className="visually-hidden"
                      ref={(el) => {
                        fileInputRefs.current[index] = el
                      }}
                      onChange={(e) => handleFileSelect(index, e.target.files?.[0] || null)}
                      disabled={submitted}
                      id={`file-upload-q${index}`}
                    />

                    {!submitted && !writing.file && (
                      <div
                        className="practice-upload-dropzone"
                        onClick={() => fileInputRefs.current[index]?.click()}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') fileInputRefs.current[index]?.click()
                        }}
                      >
                        <span className="practice-upload-dropzone__icon" aria-hidden="true">
                          📸
                        </span>
                        <div>
                          <strong>Take photo or select handwritten paper / PDF</strong>
                          <small>Supports camera photos (JPG, PNG, WebP) and PDFs (max 10 MB)</small>
                        </div>
                        <span className="practice-upload-dropzone__btn">Browse / Snap</span>
                      </div>
                    )}

                    {writing.file && (
                      <div className="practice-image-card">
                        {writing.previewUrl ? (
                          <div
                            className="practice-image-card__thumb-wrap"
                            onClick={() =>
                              setActiveModalImage({
                                url: writing.previewUrl!,
                                title: `Question ${index + 1} Handwritten Sheet`,
                              })
                            }
                            title="Click to view full image"
                          >
                            <img
                              src={writing.previewUrl}
                              alt={`Handwritten answer for Question ${index + 1}`}
                              className="practice-image-card__thumb"
                            />
                            <span className="practice-image-card__zoom-badge">🔍 Zoom</span>
                          </div>
                        ) : (
                          <div className="practice-image-card__thumb-wrap" aria-hidden="true">
                            <span style={{ fontSize: '2rem' }}>📄</span>
                          </div>
                        )}
                        <div className="practice-image-card__info">
                          <strong>{writing.fileKind === 'pdf' ? 'PDF Answer Attached' : 'Handwritten Answer Attached'}</strong>
                          <small>
                            {writing.file.name} ({(writing.file.size / 1024).toFixed(0)} KB)
                          </small>
                          {!submitted && (
                            <div className="practice-image-card__actions">
                              <button
                                type="button"
                                className="practice-image-action-btn practice-image-action-btn--change"
                                onClick={() => fileInputRefs.current[index]?.click()}
                              >
                                Replace File
                              </button>
                              <button
                                type="button"
                                className="practice-image-action-btn practice-image-action-btn--delete"
                                onClick={() => removeFile(index)}
                              >
                                Remove
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Submitted Feedback States */}
            {submitted && isNumerical && (
              <p
                className={
                  isNumericallyClose(
                    Number.parseFloat(numericalAnswers[index] || '0'),
                    question.answer,
                    question.tolerance,
                  )
                    ? 'practice-feedback practice-feedback--correct'
                    : 'practice-feedback practice-feedback--incorrect'
                }
              >
                {isNumericallyClose(
                  Number.parseFloat(numericalAnswers[index] || '0'),
                  question.answer,
                  question.tolerance,
                )
                  ? '✓ Correct numerical answer.'
                  : `✗ Not quite — the expected answer was ${question.answer} (tolerance ±${question.tolerance}).`}
              </p>
            )}

            {submitted && !isNumerical && (
              <p className="practice-feedback practice-feedback--pending">
                ✓ Response recorded — your teacher will grade your written/uploaded answer.
              </p>
            )}
          </fieldset>
        )
      })}

      {/* Action Footer */}
      <div className="practice-card__actions">
        {!submitted ? (
          <div>
            <button
              type="button"
              className="practice-submit"
              onClick={handleSubmit}
              disabled={!hasAnyAnswer || saveState === 'saving'}
            >
              {saveState === 'saving'
                ? uploadStatus || 'Saving…'
                : `Submit answers (${answeredCount}/${practiceSet.questions.length})`}
            </button>
            {saveState === 'failed' && submitError && (
              <p className="practice-save-status practice-save-status--error" role="alert">
                {submitError} — please try submitting again.
              </p>
            )}
          </div>
        ) : (
          <div className="practice-submitted-summary">
            {numericalTotal > 0 && (
              <p className="practice-score" role="status" aria-live="polite">
                Auto-graded score: <strong>{numericalScore}</strong> / {numericalTotal} on numerical questions.
              </p>
            )}
            {saveState === 'saved' && (
              <p className="practice-save-status practice-save-status--ok">
                ✓ Your submission has been saved to Google Drive &amp; Sheets for teacher review.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Full-Screen Image Lightbox Modal */}
      {activeModalImage && (
        <div className="practice-image-modal" onClick={() => setActiveModalImage(null)}>
          <div className="practice-image-modal__content" onClick={(e) => e.stopPropagation()}>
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
    </article>
  )
}

export default PracticeSetCard
