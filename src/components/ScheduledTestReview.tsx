import '../styles/practice-upload.css'
import '../styles/scheduled-tests.css'
import { useRef } from 'react'
import type { ScheduledTest } from '../data/content'
import NoteMarkdown from './NoteMarkdown'

export type FileAttachment = {
  uid: string
  file: File
  kind: 'image' | 'pdf'
  previewUrl: string | null
  uploadedUrl?: string
  uploadedFileName?: string
}

export type ActiveModalImage = {
  url: string
  title: string
}

const MAX_FILES_PER_QUESTION = 5

type ScheduledTestReviewProps = {
  test: ScheduledTest
  answers: string[]
  attachments: Record<number, FileAttachment[]>
  totalPoints: number
  answeredCount: number
  submitting: boolean
  uploadStatus: string
  onAnswerChange: (index: number, value: string) => void
  onFilesSelect: (index: number, fileList: FileList | null) => void
  onRemoveAttachment: (index: number, fileIndex: number) => void
  onOpenImage: (image: ActiveModalImage) => void
  onBackToTest: () => void
  onSubmitNow: () => void
}

function ScheduledTestReview({
  test,
  answers,
  attachments,
  totalPoints,
  answeredCount,
  submitting,
  uploadStatus,
  onAnswerChange,
  onFilesSelect,
  onRemoveAttachment,
  onOpenImage,
  onBackToTest,
  onSubmitNow,
}: ScheduledTestReviewProps) {
  const fileInputRefs = useRef<Record<number, HTMLInputElement | null>>({})
  const cameraInputRefs = useRef<Record<number, HTMLInputElement | null>>({})

  const totalQuestions = test.questions.length
  const unansweredCount = Math.max(0, totalQuestions - answeredCount)
  const totalAttachments = Object.values(attachments).reduce((sum, list) => sum + list.length, 0)

  return (
    <div className="scheduled-review">
      <div className="scheduled-review__banner">
        <div className="scheduled-review__banner-top">
          <div>
            <p className="eyebrow">Final Preview</p>
            <h3>Review your answers before submitting</h3>
            <p className="scheduled-review__subtitle">
              Check every question, zoom into uploaded photos to verify legibility, edit text, or add missing pages before clicking <strong>Submit Now</strong>.
            </p>
          </div>
          <button
            type="button"
            className="scheduled-review__back-btn"
            onClick={onBackToTest}
            disabled={submitting}
          >
            ← Back to test
          </button>
        </div>

        <div className="scheduled-review__stats" aria-label="Submission summary">
          <span className="scheduled-review__stat scheduled-review__stat--ok">
            Answered: <strong>{answeredCount}/{totalQuestions}</strong>
          </span>
          <span
            className={`scheduled-review__stat ${
              unansweredCount > 0 ? 'scheduled-review__stat--warn' : 'scheduled-review__stat--muted'
            }`}
          >
            Unanswered: <strong>{unansweredCount}</strong>
          </span>
          <span className="scheduled-review__stat">
            Files attached: <strong>{totalAttachments}</strong>
          </span>
          <span className="scheduled-review__stat">
            Total: <strong>{totalPoints} marks</strong>
          </span>
        </div>

        {totalAttachments > 0 && (
          <p className="scheduled-review__notice" role="note">
            Stay on this page until you click <strong>Submit Now</strong> so attached photos and PDFs are not lost.
          </p>
        )}
      </div>

      <div className="scheduled-review__list">
        {test.questions.map((question, index) => {
          const isNumerical = question.type === 'numerical'
          const rawAnswer = answers[index] || ''
          const hasText = rawAnswer.trim() !== ''
          const attList = attachments[index] || []
          const isAnswered = isNumerical ? hasText : hasText || attList.length > 0

          return (
            <fieldset
              key={index}
              className={`scheduled-review__card ${isAnswered ? 'is-answered' : 'is-unanswered'}`}
            >
              <legend className="visually-hidden">
                Question {index + 1} review ({question.points} {question.points === 1 ? 'mark' : 'marks'})
              </legend>

              <div className="scheduled-review__card-header">
                <div className="scheduled-review__q-title">
                  <span className="scheduled-review__q-num">Q{index + 1}.</span>
                  <span className="scheduled-review__q-marks">
                    ({question.points} {question.points === 1 ? 'mark' : 'marks'})
                  </span>
                </div>
                <span
                  className={`scheduled-review__badge ${
                    isAnswered ? 'scheduled-review__badge--answered' : 'scheduled-review__badge--unanswered'
                  }`}
                >
                  {isAnswered ? 'Answered' : 'Not answered'}
                </span>
              </div>

              <div className="scheduled-test__question-body note-body scheduled-review__question-body">
                <NoteMarkdown content={question.question} />
              </div>

              <div className="scheduled-review__answer-preview">
                {isNumerical ? (
                  <div className="scheduled-review__numerical">
                    <div className="scheduled-review__preview-label">
                      {hasText ? (
                        <span>
                          Your answer: <strong className="scheduled-review__numeric-value">{rawAnswer}</strong>
                        </span>
                      ) : (
                        <span className="scheduled-review__empty-answer">No numeric answer entered yet.</span>
                      )}
                    </div>
                    <label className="scheduled-review__edit-label">
                      Edit numeric answer
                      <input
                        type="number"
                        step="any"
                        inputMode="decimal"
                        value={rawAnswer}
                        disabled={submitting}
                        placeholder="Enter number"
                        onChange={(event) => onAnswerChange(index, event.target.value)}
                        aria-label={`Review numeric answer for question ${index + 1}`}
                      />
                    </label>
                  </div>
                ) : (
                  <div className="scheduled-review__writing">
                    <label className="scheduled-review__edit-label">
                      <span>Written answer {hasText ? '' : '(optional if uploading a file)'}</span>
                      <textarea
                        className="practice-question__text-input"
                        rows={hasText ? Math.min(8, Math.max(3, rawAnswer.split('\n').length + 1)) : 3}
                        value={rawAnswer}
                        disabled={submitting}
                        placeholder="Type or edit your answer here…"
                        onChange={(event) => onAnswerChange(index, event.target.value)}
                        aria-label={`Review written answer for question ${index + 1}`}
                      />
                    </label>

                    <div className="scheduled-review__files">
                      <div className="scheduled-review__files-header">
                        <span className="scheduled-review__preview-label">
                          Attached photos / PDFs ({attList.length}/{MAX_FILES_PER_QUESTION})
                        </span>
                        {!submitting && attList.length < MAX_FILES_PER_QUESTION && (
                          <div className="scheduled-review__upload-buttons">
                            <button
                              type="button"
                              className="practice-image-action-btn practice-image-action-btn--change"
                              onClick={() => cameraInputRefs.current[index]?.click()}
                            >
                              📷 Take Photo
                            </button>
                            <button
                              type="button"
                              className="practice-image-action-btn practice-image-action-btn--change"
                              onClick={() => fileInputRefs.current[index]?.click()}
                            >
                              📁 Upload Image / PDF
                            </button>
                          </div>
                        )}
                      </div>

                      <input
                        type="file"
                        multiple
                        accept="image/*,application/pdf"
                        className="visually-hidden"
                        ref={(el) => {
                          fileInputRefs.current[index] = el
                        }}
                        onChange={(event) => {
                          onFilesSelect(index, event.target.files)
                          event.target.value = ''
                        }}
                        disabled={submitting}
                        id={`review-upload-q${index}`}
                      />
                      <input
                        type="file"
                        accept="image/*"
                        capture="environment"
                        className="visually-hidden"
                        ref={(el) => {
                          cameraInputRefs.current[index] = el
                        }}
                        onChange={(event) => {
                          onFilesSelect(index, event.target.files)
                          event.target.value = ''
                        }}
                        disabled={submitting}
                        id={`review-camera-q${index}`}
                      />

                      {attList.length === 0 ? (
                        <p className="scheduled-review__empty-answer">
                          {hasText
                            ? 'No files attached for this question.'
                            : 'No written answer or file attached yet.'}
                        </p>
                      ) : (
                        <div className="scheduled-review__attachment-grid">
                          {attList.map((att, fi) => (
                            <div className="practice-image-card scheduled-review__attachment-card" key={att.uid}>
                              {att.previewUrl ? (
                                <button
                                  type="button"
                                  className="practice-image-card__thumb-wrap scheduled-review__thumb-btn"
                                  onClick={() =>
                                    onOpenImage({
                                      url: att.previewUrl!,
                                      title: `Q${index + 1} — Page ${fi + 1} (${att.file.name})`,
                                    })
                                  }
                                  aria-label={`Zoom into page ${fi + 1} for question ${index + 1}`}
                                >
                                  <img
                                    src={att.previewUrl}
                                    alt={`Page ${fi + 1} for Q${index + 1}`}
                                    className="practice-image-card__thumb"
                                  />
                                  <span className="practice-image-card__zoom-badge" aria-hidden="true">
                                    🔍 Zoom
                                  </span>
                                </button>
                              ) : (
                                <div className="practice-image-card__thumb-wrap" aria-hidden="true">
                                  <span style={{ fontSize: '2rem' }}>📄</span>
                                </div>
                              )}
                              <div className="practice-image-card__info">
                                <strong>{att.kind === 'pdf' ? `PDF File ${fi + 1}` : `Photo Page ${fi + 1}`}</strong>
                                <small>
                                  {att.file.name} ({(att.file.size / 1024).toFixed(0)} KB)
                                </small>
                                {!submitting && (
                                  <div className="practice-image-card__actions">
                                    <button
                                      type="button"
                                      className="practice-image-action-btn practice-image-action-btn--delete"
                                      onClick={() => onRemoveAttachment(index, fi)}
                                    >
                                      Remove
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </fieldset>
          )
        })}
      </div>

      <div className="scheduled-review__footer">
        {unansweredCount > 0 && (
          <p className="scheduled-review__warning" role="alert">
            {unansweredCount} question{unansweredCount === 1 ? ' is' : 's are'} still unanswered. You can answer{' '}
            {unansweredCount === 1 ? 'it' : 'them'} right above, or submit now if you are ready.
          </p>
        )}
        {answeredCount === 0 && (
          <p className="scheduled-review__warning scheduled-review__warning--error" role="alert">
            Please answer at least one question before submitting.
          </p>
        )}
        <div className="scheduled-review__actions">
          <button
            type="button"
            className="scheduled-review__back-btn"
            onClick={onBackToTest}
            disabled={submitting}
          >
            ← Back to test
          </button>
          <button
            type="button"
            className="scheduled-test__submit scheduled-review__submit-now"
            onClick={onSubmitNow}
            disabled={answeredCount === 0 || submitting}
          >
            {submitting ? uploadStatus || 'Submitting…' : 'Submit Now'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ScheduledTestReview
