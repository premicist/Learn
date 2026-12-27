import '../styles/formulas.css'
import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import Seo from '../components/Seo'
import { subjects, getSubjectById } from '../data/levels'

const NoteMath = lazy(() => import('../components/NoteMath'))

type FormulaEntry = {
  s: string // subjectId
  n: string // noteId
  t: string // noteTitle
  h: string // heading
  e: string // latex expression
}

type RawFormulasIndex = {
  v: number
  formulas: FormulaEntry[]
}

export default function FormulasPage() {
  const [formulas, setFormulas] = useState<FormulaEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [subjectFilter, setSubjectFilter] = useState('all')
  const [query, setQuery] = useState('')

  useEffect(() => {
    let active = true
    const baseUrl = import.meta.env.BASE_URL || '/'
    fetch(`${baseUrl}formulas-index.json`)
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json() as Promise<RawFormulasIndex>
      })
      .then((data) => {
        if (!active) return
        setFormulas(Array.isArray(data.formulas) ? data.formulas : [])
        setLoading(false)
      })
      .catch(() => {
        if (!active) return
        setError('Could not load formula index. Please try again when online.')
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const subjectOptions = useMemo(() => {
    const ids = new Set(formulas.map((f) => f.s).filter(Boolean))
    return subjects.filter((s) => ids.has(s.id))
  }, [formulas])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return formulas.filter((item) => {
      if (subjectFilter !== 'all' && item.s !== subjectFilter) return false
      if (q) {
        const hay = `${item.t} ${item.h} ${item.e}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [formulas, subjectFilter, query])

  const visible = filtered.slice(0, 120)

  return (
    <div className="formulas-page">
      <Seo
        title="Economics Formula Cheat-Sheet Builder — Prem Pokhrel ECON"
        description="Filter and print an instant exam revision sheet of key economics formulas across Class 11 & 12, Bachelor’s, and Master’s notes."
      />

      <header className="formulas-header">
        <div>
          <span className="eyebrow">Exam Revision Builder</span>
          <h1>Formula Cheat-Sheet</h1>
          <p>
            Automatically collected from your course notes. Filter by subject or keyword and hit print to save a clean PDF sheet.
          </p>
        </div>
        <button
          type="button"
          className="formulas-print-btn"
          onClick={() => window.print()}
          disabled={filtered.length === 0}
        >
          Print / Save PDF ({visible.length})
        </button>
      </header>

      <div className="formulas-controls" role="search" aria-label="Filter formulas">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search elasticity, MC, GDP, multiplier…"
          aria-label="Search formulas"
        />
        <select
          value={subjectFilter}
          onChange={(e) => setSubjectFilter(e.target.value)}
          aria-label="Filter formulas by subject"
        >
          <option value="all">All Subjects ({formulas.length})</option>
          {subjectOptions.map((s) => (
            <option key={s.id} value={s.id}>{s.title}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p className="route-loading" role="status">Loading formulas…</p>
      ) : error ? (
        <p className="empty-state" role="alert">{error}</p>
      ) : (
        <>
          <span className="formulas-count">
            Showing {visible.length} of {filtered.length} matching formula{filtered.length === 1 ? '' : 's'}
          </span>

          <div className="formulas-grid">
            {visible.map((item, idx) => {
              const subj = getSubjectById(item.s)
              return (
                <article className="formula-card" key={`${item.n}-${idx}`}>
                  <div className="formula-card__meta">
                    <span>{subj?.title || 'Economics'}</span>
                  </div>
                  <h2 className="formula-card__heading">{item.h}</h2>
                  <div className="formula-card__math">
                    <Suspense fallback={<code>{item.e}</code>}>
                      <NoteMath expression={item.e} display />
                    </Suspense>
                  </div>
                  <Link to={`/notes/${item.n}`} className="formula-card__link">
                    From: {item.t} →
                  </Link>
                </article>
              )
            })}
          </div>
        </>
      )}
    </div>
  )
}
