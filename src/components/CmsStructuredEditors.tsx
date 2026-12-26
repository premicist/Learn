import { subjects } from '../data/levels'
import { parseFrontmatter, serializeFrontmatter } from '../lib/frontmatter'

type QuizQuestionItem = {
  question: string
  options: string[]
  answerIndex: number
  explanation: string
}

type PracticeQuestionItem = {
  type: 'numerical' | 'writing'
  question: string
  points: number
  answer?: number
  tolerance?: number
}

type ScheduledQuestionItem = {
  type: 'numerical' | 'writing'
  inputMode?: 'text' | 'upload' | 'hybrid'
  question: string
  points: number
  answer?: number
  tolerance?: number
}

function toLocalInputValue(iso: string): string {
  const m = String(iso || '').match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})/)
  return m ? m[1] : ''
}

function fromLocalInputValue(val: string): string {
  if (!val) return ''
  return `${val}:00+05:45`
}

export function QuizFormEditor({
  rawText,
  onChange,
}: {
  rawText: string
  onChange: (nextRaw: string) => void
}) {
  const parsed = parseFrontmatter(rawText)
  const fm = parsed.frontmatter
  const title = String(fm.title || '')
  const subjectId = String(fm.subjectId || subjects[0]?.id || 'class-11')
  const rawQuestions = Array.isArray(fm.questions) ? fm.questions : []
  const questions: QuizQuestionItem[] = rawQuestions.map((q) => {
    const item = (q || {}) as Record<string, unknown>
    const opts = Array.isArray(item.options) ? item.options.map(String) : ['', '', '', '']
    while (opts.length < 4) opts.push('')
    return {
      question: String(item.question || ''),
      options: opts.slice(0, 4),
      answerIndex: Number(item.answerIndex ?? 0),
      explanation: String(item.explanation || ''),
    }
  })

  const update = (nextFm: Record<string, unknown>, nextQuestions: QuizQuestionItem[]) => {
    onChange(serializeFrontmatter({ ...fm, ...nextFm, questions: nextQuestions }, parsed.body))
  }

  return (
    <div className="cms-builder">
      <div className="cms-meta-grid">
        <label>
          Subject
          <select value={subjectId} onChange={(e) => update({ subjectId: e.target.value }, questions)}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.id})
              </option>
            ))}
          </select>
        </label>
        <label>
          Quiz Title
          <input type="text" value={title} onChange={(e) => update({ title: e.target.value }, questions)} />
        </label>
      </div>

      <div className="cms-builder__list">
        {questions.map((q, idx) => (
          <div key={idx} className="cms-qcard">
            <div className="cms-qcard__head">
              <strong>MCQ #{idx + 1}</strong>
              <button
                type="button"
                className="cms-btn cms-btn--danger"
                onClick={() => update({}, questions.filter((_, i) => i !== idx))}
              >
                Remove
              </button>
            </div>
            <label>
              Question
              <input
                type="text"
                value={q.question}
                onChange={(e) =>
                  update(
                    {},
                    questions.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it))
                  )
                }
              />
            </label>
            <div className="cms-options-grid">
              {q.options.map((opt, oi) => (
                <label key={oi}>
                  <span>
                    <input
                      type="radio"
                      name={`quiz-ans-${idx}`}
                      checked={q.answerIndex === oi}
                      onChange={() =>
                        update(
                          {},
                          questions.map((it, i) => (i === idx ? { ...it, answerIndex: oi } : it))
                        )
                      }
                    />{' '}
                    Option {String.fromCharCode(65 + oi)} {q.answerIndex === oi ? '(Correct)' : ''}
                  </span>
                  <input
                    type="text"
                    value={opt}
                    onChange={(e) =>
                      update(
                        {},
                        questions.map((it, i) =>
                          i === idx
                            ? { ...it, options: it.options.map((o, oIdx) => (oIdx === oi ? e.target.value : o)) }
                            : it
                        )
                      )
                    }
                  />
                </label>
              ))}
            </div>
            <label>
              Explanation
              <input
                type="text"
                value={q.explanation}
                onChange={(e) =>
                  update(
                    {},
                    questions.map((it, i) => (i === idx ? { ...it, explanation: e.target.value } : it))
                  )
                }
              />
            </label>
          </div>
        ))}
      </div>

      <button
        type="button"
        className="cms-btn cms-btn--primary"
        onClick={() =>
          update({}, [
            ...questions,
            { question: '', options: ['', '', '', ''], answerIndex: 0, explanation: '' },
          ])
        }
      >
        + Add MCQ Question
      </button>
    </div>
  )
}

export function PracticeSetFormEditor({
  rawText,
  onChange,
}: {
  rawText: string
  onChange: (nextRaw: string) => void
}) {
  const parsed = parseFrontmatter(rawText)
  const fm = parsed.frontmatter
  const title = String(fm.title || '')
  const subjectId = String(fm.subjectId || subjects[0]?.id || 'class-11')
  const instructions = String(fm.instructions || '')
  const rawQuestions = Array.isArray(fm.questions) ? fm.questions : []
  const questions: PracticeQuestionItem[] = rawQuestions.map((q) => {
    const item = (q || {}) as Record<string, unknown>
    const type = item.type === 'numerical' ? 'numerical' : 'writing'
    return {
      type,
      question: String(item.question || ''),
      points: Number(item.points ?? 5),
      ...(type === 'numerical'
        ? { answer: Number(item.answer ?? 0), tolerance: Number(item.tolerance ?? 0.01) }
        : {}),
    }
  })

  const update = (nextFm: Record<string, unknown>, nextQuestions: PracticeQuestionItem[]) => {
    onChange(serializeFrontmatter({ ...fm, ...nextFm, questions: nextQuestions }, parsed.body))
  }

  return (
    <div className="cms-builder">
      <div className="cms-meta-grid">
        <label>
          Subject
          <select value={subjectId} onChange={(e) => update({ subjectId: e.target.value }, questions)}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.id})
              </option>
            ))}
          </select>
        </label>
        <label>
          Practice Set Title
          <input type="text" value={title} onChange={(e) => update({ title: e.target.value }, questions)} />
        </label>
        <label className="cms-meta-wide">
          Instructions
          <input
            type="text"
            value={instructions}
            onChange={(e) => update({ instructions: e.target.value }, questions)}
          />
        </label>
      </div>

      <div className="cms-builder__list">
        {questions.map((q, idx) => (
          <div key={idx} className="cms-qcard">
            <div className="cms-qcard__head">
              <strong>
                Question #{idx + 1} ({q.type === 'numerical' ? 'Numerical' : 'Written / Upload'})
              </strong>
              <button
                type="button"
                className="cms-btn cms-btn--danger"
                onClick={() => update({}, questions.filter((_, i) => i !== idx))}
              >
                Remove
              </button>
            </div>
            <div className="cms-meta-grid">
              <label>
                Type
                <select
                  value={q.type}
                  onChange={(e) => {
                    const nextType = e.target.value === 'numerical' ? 'numerical' : 'writing'
                    update(
                      {},
                      questions.map((it, i) =>
                        i === idx
                          ? {
                              type: nextType,
                              question: it.question,
                              points: it.points,
                              ...(nextType === 'numerical' ? { answer: 0, tolerance: 0.01 } : {}),
                            }
                          : it
                      )
                    )
                  }}
                >
                  <option value="numerical">Numerical (Auto-graded)</option>
                  <option value="writing">Written / Photo Upload</option>
                </select>
              </label>
              <label>
                Points
                <input
                  type="number"
                  min={1}
                  value={q.points}
                  onChange={(e) =>
                    update(
                      {},
                      questions.map((it, i) =>
                        i === idx ? { ...it, points: Math.max(1, Number(e.target.value || 1)) } : it
                      )
                    )
                  }
                />
              </label>
              {q.type === 'numerical' && (
                <>
                  <label>
                    Answer
                    <input
                      type="number"
                      step="any"
                      value={q.answer ?? 0}
                      onChange={(e) =>
                        update(
                          {},
                          questions.map((it, i) =>
                            i === idx ? { ...it, answer: Number(e.target.value || 0) } : it
                          )
                        )
                      }
                    />
                  </label>
                  <label>
                    Tolerance
                    <input
                      type="number"
                      step="any"
                      value={q.tolerance ?? 0.01}
                      onChange={(e) =>
                        update(
                          {},
                          questions.map((it, i) =>
                            i === idx ? { ...it, tolerance: Number(e.target.value || 0) } : it
                          )
                        )
                      }
                    />
                  </label>
                </>
              )}
            </div>
            <label>
              Question Text (Markdown / LaTeX / Tables supported)
              <textarea
                rows={3}
                className="cms-qcard__textarea"
                value={q.question}
                onChange={(e) =>
                  update(
                    {},
                    questions.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it))
                  )
                }
              />
            </label>
          </div>
        ))}
      </div>

      <div className="cms-row">
        <button
          type="button"
          className="cms-btn cms-btn--primary"
          onClick={() =>
            update({}, [...questions, { type: 'numerical', question: '', points: 5, answer: 0, tolerance: 0.01 }])
          }
        >
          + Add Numerical Question
        </button>
        <button
          type="button"
          className="cms-btn"
          onClick={() => update({}, [...questions, { type: 'writing', question: '', points: 5 }])}
        >
          + Add Written / Upload Question
        </button>
      </div>
    </div>
  )
}

export function ScheduledTestFormEditor({
  rawText,
  onChange,
}: {
  rawText: string
  onChange: (nextRaw: string) => void
}) {
  const parsed = parseFrontmatter(rawText)
  const fm = parsed.frontmatter
  const title = String(fm.title || '')
  const subjectId = String(fm.subjectId || subjects[0]?.id || 'class-12')
  const published = fm.published === true
  const instructions = String(fm.instructions || '')
  const opensAt = String(fm.opensAt || '')
  const closesAt = String(fm.closesAt || '')
  const durationMinutes = Number(fm.durationMinutes ?? 120)
  const rawQuestions = Array.isArray(fm.questions) ? fm.questions : []

  const questions: ScheduledQuestionItem[] = rawQuestions.map((q) => {
    const item = (q || {}) as Record<string, unknown>
    const type = item.type === 'numerical' ? 'numerical' : 'writing'
    const mode = item.inputMode === 'text' || item.inputMode === 'upload' ? item.inputMode : 'hybrid'
    return {
      type,
      ...(type === 'writing' ? { inputMode: mode } : {}),
      question: String(item.question || ''),
      points: Number(item.points ?? 1),
      ...(type === 'numerical'
        ? { answer: Number(item.answer ?? 0), tolerance: Number(item.tolerance ?? 0.01) }
        : {}),
    }
  })

  const totalMarks = questions.reduce((sum, q) => sum + (Number.isFinite(q.points) ? q.points : 0), 0)

  const update = (nextFm: Record<string, unknown>, nextQuestions: ScheduledQuestionItem[]) => {
    onChange(serializeFrontmatter({ ...fm, ...nextFm, questions: nextQuestions }, parsed.body))
  }

  return (
    <div className="cms-builder">
      <div className="cms-meta-grid">
        <label>
          Subject
          <select value={subjectId} onChange={(e) => update({ subjectId: e.target.value }, questions)}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.title} ({s.id})
              </option>
            ))}
          </select>
        </label>
        <label>
          Test Title (Total: {totalMarks} Marks)
          <input type="text" value={title} onChange={(e) => update({ title: e.target.value }, questions)} />
        </label>
        <label>
          Opens At (Nepal Time +05:45)
          <input
            type="datetime-local"
            value={toLocalInputValue(opensAt)}
            onChange={(e) => update({ opensAt: fromLocalInputValue(e.target.value) }, questions)}
          />
        </label>
        <label>
          Closes At (Nepal Time +05:45)
          <input
            type="datetime-local"
            value={toLocalInputValue(closesAt)}
            onChange={(e) => update({ closesAt: fromLocalInputValue(e.target.value) }, questions)}
          />
        </label>
        <label>
          Duration (Minutes, 1–240)
          <input
            type="number"
            min={1}
            max={240}
            value={durationMinutes}
            onChange={(e) => update({ durationMinutes: Number(e.target.value || 60) }, questions)}
          />
        </label>
        <div className="cms-meta-checks">
          <label className="cms-checkbox">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => update({ published: e.target.checked }, questions)}
            />
            <span>Published (Visible to students)</span>
          </label>
        </div>
        <label className="cms-meta-wide">
          Instructions
          <input
            type="text"
            value={instructions}
            onChange={(e) => update({ instructions: e.target.value }, questions)}
          />
        </label>
      </div>

      <div className="cms-builder__list">
        {questions.map((q, idx) => (
          <div key={idx} className="cms-qcard">
            <div className="cms-qcard__head">
              <strong>
                Q{idx + 1} · {q.points} {q.points === 1 ? 'mark' : 'marks'}
              </strong>
              <button
                type="button"
                className="cms-btn cms-btn--danger"
                onClick={() => update({}, questions.filter((_, i) => i !== idx))}
              >
                Remove
              </button>
            </div>
            <div className="cms-meta-grid">
              <label>
                Answer Mode
                <select
                  value={q.type === 'numerical' ? 'numerical' : q.inputMode || 'hybrid'}
                  onChange={(e) => {
                    const val = e.target.value
                    update(
                      {},
                      questions.map((it, i) => {
                        if (i !== idx) return it
                        if (val === 'numerical') {
                          return { type: 'numerical', question: it.question, points: it.points, answer: 0, tolerance: 0.01 }
                        }
                        return {
                          type: 'writing',
                          inputMode: val as 'text' | 'upload' | 'hybrid',
                          question: it.question,
                          points: it.points,
                        }
                      })
                    )
                  }}
                >
                  <option value="text">Text Only (1-mark online)</option>
                  <option value="hybrid">Hybrid (Text or Photo/PDF)</option>
                  <option value="upload">Upload Photo / PDF</option>
                  <option value="numerical">Numerical (Auto-graded)</option>
                </select>
              </label>
              <label>
                Marks
                <input
                  type="number"
                  min={1}
                  value={q.points}
                  onChange={(e) =>
                    update(
                      {},
                      questions.map((it, i) =>
                        i === idx ? { ...it, points: Math.max(1, Number(e.target.value || 1)) } : it
                      )
                    )
                  }
                />
              </label>
              {q.type === 'numerical' && (
                <>
                  <label>
                    Answer
                    <input
                      type="number"
                      step="any"
                      value={q.answer ?? 0}
                      onChange={(e) =>
                        update(
                          {},
                          questions.map((it, i) =>
                            i === idx ? { ...it, answer: Number(e.target.value || 0) } : it
                          )
                        )
                      }
                    />
                  </label>
                  <label>
                    Tolerance
                    <input
                      type="number"
                      step="any"
                      value={q.tolerance ?? 0.01}
                      onChange={(e) =>
                        update(
                          {},
                          questions.map((it, i) =>
                            i === idx ? { ...it, tolerance: Number(e.target.value || 0) } : it
                          )
                        )
                      }
                    />
                  </label>
                </>
              )}
            </div>
            <label>
              Question (Markdown, LaTeX, and Tables supported)
              <textarea
                rows={4}
                className="cms-qcard__textarea"
                value={q.question}
                onChange={(e) =>
                  update(
                    {},
                    questions.map((it, i) => (i === idx ? { ...it, question: e.target.value } : it))
                  )
                }
              />
            </label>
          </div>
        ))}
      </div>

      <div className="cms-row">
        <button
          type="button"
          className="cms-btn cms-btn--primary"
          onClick={() =>
            update({}, [...questions, { type: 'writing', inputMode: 'text', question: '', points: 1 }])
          }
        >
          + Add 1-Mark Text Question
        </button>
        <button
          type="button"
          className="cms-btn"
          onClick={() =>
            update({}, [...questions, { type: 'writing', inputMode: 'upload', question: '', points: 5 }])
          }
        >
          + Add Upload Question
        </button>
      </div>
    </div>
  )
}
