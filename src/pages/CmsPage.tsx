import '../styles/cms.css'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import yaml from 'js-yaml'
import NoteMarkdown from '../components/NoteMarkdown'
import {
  PracticeSetFormEditor,
  QuizFormEditor,
  ScheduledTestFormEditor,
} from '../components/CmsStructuredEditors'
import { curricula } from '../data/curriculum'
import { subjects } from '../data/levels'
import { parseFrontmatter, serializeFrontmatter, slugifyFilename } from '../lib/frontmatter'
import { scheduledTestsEnabled, syncScheduledTestConfig } from '../lib/scheduledTests'
import {
  arrayBufferToBase64,
  deleteGitHubFile,
  getGitHubFile,
  listGitHubDir,
  putGitHubBase64File,
  putGitHubFile,
  verifyGitHubAccess,
  type GitHubConfig,
  type GitHubEntry,
  type GitHubUser,
} from '../lib/githubCms'

type CollectionId = 'notes' | 'quizzes' | 'practice-sets' | 'scheduled-tests' | 'blog' | 'curriculum' | 'media'
type ViewMode = 'split' | 'edit' | 'preview'

const STORAGE_KEY = 'learn_cms_gh_config_v1'

const DEFAULT_CONFIG: GitHubConfig = {
  owner: 'premicist',
  repo: 'Learn',
  branch: 'main',
  token: '',
}

const COLLECTION_DIRS: Record<Exclude<CollectionId, 'curriculum' | 'media'>, string> = {
  notes: 'content/notes',
  quizzes: 'content/quizzes',
  'practice-sets': 'content/practice-sets',
  'scheduled-tests': 'content/scheduled-tests',
  blog: 'content/blog',
}

function todayIso() {
  return new Date().toISOString().slice(0, 10)
}

export default function CmsPage() {
  const [config, setConfig] = useState<GitHubConfig>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) || sessionStorage.getItem(STORAGE_KEY)
      if (saved) return { ...DEFAULT_CONFIG, ...JSON.parse(saved) }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_CONFIG
  })
  const [rememberToken, setRememberToken] = useState(() => Boolean(localStorage.getItem(STORAGE_KEY)))
  const [user, setUser] = useState<GitHubUser | null>(null)
  const [canPush, setCanPush] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState('')

  const [collection, setCollection] = useState<CollectionId>('notes')
  const [entries, setEntries] = useState<GitHubEntry[]>([])
  const [mediaTarget, setMediaTarget] = useState<'public/images/uploads' | 'public/pdfs'>('public/images/uploads')
  const [listLoading, setListLoading] = useState(false)
  const [search, setSearch] = useState('')

  const [activePath, setActivePath] = useState('')
  const [activeSha, setActiveSha] = useState<string | undefined>(undefined)
  const [isNewFile, setIsNewFile] = useState(false)
  const [fileLoading, setFileLoading] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('split')
  const [structuredMode, setStructuredMode] = useState<'form' | 'yaml'>('form')

  // Structured Note/Blog fields
  const [fmTitle, setFmTitle] = useState('')
  const [fmSubjectId, setFmSubjectId] = useState(subjects[0]?.id || 'class-11')
  const [fmUnitId, setFmUnitId] = useState('')
  const [fmSummary, setFmSummary] = useState('')
  const [fmDate, setFmDate] = useState(todayIso())
  const [fmSlidesEnabled, setFmSlidesEnabled] = useState(true)
  const [fmExtra, setFmExtra] = useState<Record<string, unknown>>({})
  const [bodyText, setBodyText] = useState('')
  const [rawText, setRawText] = useState('')
  const [newFilename, setNewFilename] = useState('')
  const [registerInCurriculum, setRegisterInCurriculum] = useState(true)

  const [commitMessage, setCommitMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string; url?: string } | null>(null)
  const [copiedPath, setCopiedPath] = useState('')

  const textareaRef = useRef<HTMLTextAreaElement | null>(null)

  const availableUnits = useMemo(() => {
    const curr = curricula.find((c) => c.subjectId === fmSubjectId)
    return curr?.units || []
  }, [fmSubjectId])

  useEffect(() => {
    if (availableUnits.length > 0 && !availableUnits.some((u) => u.id === fmUnitId)) {
      setFmUnitId(availableUnits[0].id)
    }
  }, [availableUnits, fmUnitId])

  const loadDirectory = useCallback(
    async (col: CollectionId, cfg: GitHubConfig, medDir = mediaTarget) => {
      setListLoading(true)
      setStatusMsg(null)
      try {
        if (col === 'curriculum') {
          setEntries([])
          return
        }
        const dir = col === 'media' ? medDir : COLLECTION_DIRS[col]
        const list = await listGitHubDir(cfg, dir)
        const filtered = list
          .filter((item) => item.type === 'file' && (col === 'media' || item.name.endsWith('.md')))
          .sort((a, b) => a.name.localeCompare(b.name))
        setEntries(filtered)
      } catch (err) {
        setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Failed to list files' })
        setEntries([])
      } finally {
        setListLoading(false)
      }
    },
    [mediaTarget]
  )

  const handleSignIn = useCallback(
    async (cfgToUse: GitHubConfig) => {
      const cleanCfg: GitHubConfig = {
        owner: cfgToUse.owner.trim(),
        repo: cfgToUse.repo.trim(),
        branch: cfgToUse.branch.trim() || 'main',
        token: cfgToUse.token.trim(),
      }
      if (!cleanCfg.token) {
        setAuthError('Please paste a GitHub Fine-Grained Personal Access Token.')
        return
      }
      setConfig(cleanCfg)
      setAuthLoading(true)
      setAuthError('')
      try {
        const res = await verifyGitHubAccess(cleanCfg)
        setUser(res.user)
        setCanPush(res.canPush)
        const payload = JSON.stringify(cleanCfg)
        if (rememberToken) {
          localStorage.setItem(STORAGE_KEY, payload)
          sessionStorage.removeItem(STORAGE_KEY)
        } else {
          sessionStorage.setItem(STORAGE_KEY, payload)
          localStorage.removeItem(STORAGE_KEY)
        }
        await loadDirectory('notes', cleanCfg)
      } catch (err) {
        setAuthError(err instanceof Error ? err.message : 'Authentication failed')
        setUser(null)
      } finally {
        setAuthLoading(false)
      }
    },
    [loadDirectory, rememberToken]
  )

  useEffect(() => {
    if (config.token && !user && !authLoading) {
      void handleSignIn(config)
    }
    // run once on mount if token was restored from storage
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleSignOut = () => {
    localStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(STORAGE_KEY)
    setUser(null)
    setCanPush(false)
    setConfig({ ...DEFAULT_CONFIG })
    setActivePath('')
    setActiveSha(undefined)
  }

  const openFile = async (filePath: string, col: CollectionId = collection) => {
    setFileLoading(true)
    setStatusMsg(null)
    setIsNewFile(false)
    try {
      const file = await getGitHubFile(config, filePath)
      setActivePath(file.path)
      setActiveSha(file.sha)
      setCommitMessage(`Update ${file.path}`)

      if (col === 'notes' || col === 'blog') {
        const parsed = parseFrontmatter(file.content)
        const fm = parsed.frontmatter
        setFmTitle(String(fm.title || ''))
        setFmSubjectId(String(fm.subjectId || subjects[0]?.id || 'class-11'))
        setFmUnitId(String(fm.unitId || ''))
        setFmSummary(String(fm.summary || ''))
        setFmDate(String(fm.date || todayIso()))
        setFmSlidesEnabled(fm.slidesEnabled !== false)
        const rest: Record<string, unknown> = { ...fm }
        delete rest.title
        delete rest.subjectId
        delete rest.unitId
        delete rest.summary
        delete rest.date
        delete rest.slidesEnabled
        setFmExtra(rest)
        setBodyText(parsed.body)
      } else {
        setRawText(file.content)
      }
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Failed to load file' })
    } finally {
      setFileLoading(false)
    }
  }

  const startNewFile = () => {
    setIsNewFile(true)
    setActiveSha(undefined)
    setStatusMsg(null)
    setNewFilename('')
    if (collection === 'notes') {
      setActivePath('content/notes/new-note.md')
      setFmTitle('')
      setFmSummary('')
      setFmDate(todayIso())
      setFmSlidesEnabled(true)
      setFmExtra({ toc: [] })
      setBodyText('## 1. Introduction\n\nWrite your lesson content here.\n')
      setRegisterInCurriculum(true)
      setCommitMessage('Add new lesson note via /cms')
    } else if (collection === 'blog') {
      setActivePath('content/blog/new-post.md')
      setFmTitle('')
      setFmSummary('')
      setFmDate(todayIso())
      setFmExtra({ author: 'Prem Pokhrel' })
      setBodyText('## Overview\n\nWrite your article here.\n')
      setCommitMessage('Add new blog post via /cms')
    } else if (collection === 'quizzes') {
      setActivePath('content/quizzes/quiz-new.md')
      setRawText(
        `---\nsubjectId: ${fmSubjectId}\ntitle: "New Quiz Check"\nquestions:\n  - question: "Sample question?"\n    options:\n      - "Option A"\n      - "Option B"\n      - "Option C"\n      - "Option D"\n    answerIndex: 0\n    explanation: "Explanation here."\n---\n`
      )
      setCommitMessage('Add new quiz via /cms')
    } else if (collection === 'practice-sets') {
      setActivePath('content/practice-sets/practice-new.md')
      setRawText(
        `---\nsubjectId: ${fmSubjectId}\ntitle: "New Practice Set"\ninstructions: "Numerical answers are auto-graded. Upload photos/PDFs for written work."\nquestions:\n  - type: numerical\n    question: "Calculate..."\n    answer: 10\n    tolerance: 0.01\n    points: 5\n  - type: writing\n    question: "Derive..."\n    points: 5\n---\n`
      )
      setCommitMessage('Add new practice set via /cms')
    } else if (collection === 'scheduled-tests') {
      const d = todayIso()
      setActivePath('content/scheduled-tests/new-scheduled-test.md')
      setRawText(
        `---\nsubjectId: ${fmSubjectId}\ntitle: "New Scheduled Test"\npublished: true\ninstructions: "Section A: Type short answers online. Section B/C: Type online or upload clear photos/PDFs of your notebook work."\nopensAt: "${d}T07:00:00+05:45"\nclosesAt: "${d}T08:30:00+05:45"\ndurationMinutes: 90\nquestions:\n  - type: writing\n    inputMode: text\n    points: 1\n    question: "[VSAQ] Define..."\n  - type: writing\n    inputMode: hybrid\n    points: 5\n    question: "[SAQ] Explain..."\n  - type: writing\n    inputMode: upload\n    points: 10\n    question: "[Long / Numerical] Solve and upload photo/PDF..."\n---\n`
      )
      setCommitMessage('Add new scheduled test via /cms')
    }
  }

  const switchCollection = async (col: CollectionId) => {
    setCollection(col)
    setActivePath('')
    setActiveSha(undefined)
    setIsNewFile(false)
    setSearch('')
    if (col === 'curriculum') {
      await openFile('content/curriculum.yml', 'curriculum')
    } else {
      await loadDirectory(col, config)
    }
  }

  const insertSnippet = (snippet: string) => {
    const el = textareaRef.current
    if (!el) {
      setBodyText((prev) => `${prev}\n${snippet}\n`)
      return
    }
    const start = el.selectionStart
    const end = el.selectionEnd
    const next = bodyText.slice(0, start) + snippet + bodyText.slice(end)
    setBodyText(next)
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(start + snippet.length, start + snippet.length)
    })
  }

  const buildCurrentFileContent = (): { content: string; targetPath: string } => {
    if (collection === 'notes' || collection === 'blog') {
      const fm: Record<string, unknown> =
        collection === 'notes'
          ? {
              subjectId: fmSubjectId,
              unitId: fmUnitId || undefined,
              title: fmTitle.trim() || 'Untitled Note',
              summary: fmSummary.trim(),
              date: fmDate || todayIso(),
              slidesEnabled: fmSlidesEnabled,
              ...fmExtra,
            }
          : {
              title: fmTitle.trim() || 'Untitled Post',
              summary: fmSummary.trim(),
              date: fmDate || todayIso(),
              ...fmExtra,
            }

      let targetPath = activePath
      if (isNewFile) {
        const cleanSlug = (newFilename.trim() || slugifyFilename(fmTitle, collection === 'notes' ? fmSubjectId : ''))
          .replace(/\.md$/i, '')
        targetPath = `${COLLECTION_DIRS[collection]}/${cleanSlug}.md`
      }
      return { content: serializeFrontmatter(fm, bodyText), targetPath }
    }

    let targetPath = activePath
    if (isNewFile && (collection === 'quizzes' || collection === 'practice-sets' || collection === 'scheduled-tests')) {
      const cleanSlug = (newFilename.trim() || `item-${Date.now()}`).replace(/\.md$/i, '')
      targetPath = `${COLLECTION_DIRS[collection]}/${cleanSlug}.md`
    }
    return { content: rawText, targetPath }
  }

  const handleSave = async () => {
    setSaving(true)
    setStatusMsg(null)
    try {
      const { content, targetPath } = buildCurrentFileContent()

      // Validate YAML before committing
      if (collection === 'curriculum') {
        yaml.load(content)
      } else if (content.startsWith('---\n')) {
        const parsed = parseFrontmatter(content)
        if (collection === 'scheduled-tests') {
          const fm = parsed.frontmatter
          if (!fm.title || !fm.subjectId) throw new Error('Scheduled test requires subjectId and title.')
          const opens = new Date(String(fm.opensAt || '')).getTime()
          const closes = new Date(String(fm.closesAt || '')).getTime()
          if (Number.isNaN(opens) || Number.isNaN(closes) || closes <= opens) {
            throw new Error('Scheduled test needs valid opensAt and closesAt (closesAt must be after opensAt).')
          }
          const dur = Number(fm.durationMinutes)
          if (!Number.isInteger(dur) || dur < 1 || dur > 240) {
            throw new Error('durationMinutes must be an integer between 1 and 240.')
          }
        }
      }

      const msg = commitMessage.trim() || `${isNewFile ? 'Create' : 'Update'} ${targetPath} via /cms`
      const result = await putGitHubFile(config, targetPath, content, msg, isNewFile ? undefined : activeSha)

      setActivePath(targetPath)
      setActiveSha(result.sha)

      let extraNote = ''
      if (isNewFile && collection === 'notes' && registerInCurriculum && fmUnitId) {
        const resourceId = targetPath.split('/').pop()?.replace(/\.md$/i, '') || ''
        if (resourceId) {
          const currFile = await getGitHubFile(config, 'content/curriculum.yml')
          const currDoc = yaml.load(currFile.content) as {
            curricula?: Array<{
              subjectId: string
              units?: Array<{
                id: string
                lessons?: Array<Record<string, unknown>>
              }>
            }>
          }
          let added = false
          for (const c of currDoc?.curricula || []) {
            for (const u of c.units || []) {
              if (u.id === fmUnitId) {
                u.lessons = u.lessons || []
                if (!u.lessons.some((l) => l.resourceId === resourceId)) {
                  u.lessons.push({
                    id: resourceId,
                    title: fmTitle.trim() || resourceId,
                    resourceType: 'note',
                    resourceId,
                    estimatedMinutes: 25,
                    description: fmSummary.trim() || 'Lesson notes.',
                  })
                  added = true
                }
              }
            }
          }
          if (added) {
            const updatedCurr = yaml.dump(currDoc, { lineWidth: 100, noRefs: true })
            await putGitHubFile(
              config,
              'content/curriculum.yml',
              updatedCurr,
              `Register ${resourceId} in ${fmUnitId} via /cms`,
              currFile.sha
            )
            extraNote = ` & registered in curriculum.yml (${fmUnitId})`
          }
        }
      }

      setIsNewFile(false)
      setStatusMsg({
        type: 'ok',
        text: `Committed ${targetPath}${extraNote}. GitHub Pages will rebuild in ~1–2 minutes.`,
        url: result.commitUrl,
      })
      if (collection !== 'curriculum' && collection !== 'media') {
        await loadDirectory(collection, config)
      }
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Save failed' })
    } finally {
      setSaving(false)
    }
  }

  const handleSyncTestToSheet = async () => {
    const parsed = parseFrontmatter(rawText)
    const fm = parsed.frontmatter
    const testId = (isNewFile ? newFilename.trim() : activePath.split('/').pop() || '')
      .replace(/\.md$/i, '')
      .trim()
    if (!testId) {
      setStatusMsg({ type: 'err', text: 'Save the scheduled test first so it has a valid ID.' })
      return
    }
    const existingToken = sessionStorage.getItem('learn:teacher-key') || ''
    const token = existingToken || window.prompt('Enter your TEACHER_API_TOKEN for Sheet 2:') || ''
    if (!token.trim()) return

    const rawQuestions = Array.isArray(fm.questions) ? fm.questions : []
    const keys = rawQuestions
      .map((q, idx) => ({ q: (q || {}) as Record<string, unknown>, idx }))
      .filter(({ q }) => q.type === 'numerical')
      .map(({ q, idx }) => ({
        question_index: idx,
        answer: Number(q.answer ?? 0),
        tolerance: Number(q.tolerance ?? 0.01),
        points: Number(q.points ?? 1),
      }))

    setSaving(true)
    setStatusMsg(null)
    try {
      const res = await syncScheduledTestConfig(
        testId,
        token,
        keys,
        fm.skipRosterCheck === true,
        String(fm.opensAt || ''),
        String(fm.closesAt || ''),
      )
      if (res.ok) {
        sessionStorage.setItem('learn:teacher-key', token.trim())
        setStatusMsg({
          type: 'ok',
          text: `Synced ${res.keysCount} numerical key(s) and roster mode for "${testId}" to Sheet 2.`,
        })
      } else {
        setStatusMsg({ type: 'err', text: res.error })
      }
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async () => {
    if (!activePath || !activeSha || isNewFile) return
    if (!window.confirm(`Delete ${activePath} from ${config.branch}? This creates a Git commit.`)) return
    setSaving(true)
    setStatusMsg(null)
    try {
      await deleteGitHubFile(config, activePath, activeSha, `Delete ${activePath} via /cms`)
      setStatusMsg({ type: 'ok', text: `Deleted ${activePath}.` })
      setActivePath('')
      setActiveSha(undefined)
      if (collection !== 'curriculum' && collection !== 'media') {
        await loadDirectory(collection, config)
      }
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Delete failed' })
    } finally {
      setSaving(false)
    }
  }

  const handleMediaUpload = async (file: File) => {
    setSaving(true)
    setStatusMsg(null)
    try {
      const buffer = await file.arrayBuffer()
      const base64 = arrayBufferToBase64(buffer)
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '-')
      const isPdf = safeName.toLowerCase().endsWith('.pdf')
      const dir = isPdf ? 'public/pdfs' : 'public/images/uploads'
      const targetPath = `${dir}/${safeName}`
      const existing = entries.find((e) => e.path === targetPath)
      const res = await putGitHubBase64File(
        config,
        targetPath,
        base64,
        `Upload ${safeName} via /cms`,
        existing?.sha
      )
      setMediaTarget(dir)
      await loadDirectory('media', config, dir)
      setStatusMsg({
        type: 'ok',
        text: `Uploaded ${targetPath}.`,
        url: res.commitUrl,
      })
    } catch (err) {
      setStatusMsg({ type: 'err', text: err instanceof Error ? err.message : 'Upload failed' })
    } finally {
      setSaving(false)
    }
  }

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (!q) return entries
    return entries.filter((e) => e.name.toLowerCase().includes(q))
  }, [entries, search])

  if (!user) {
    return (
      <section className="cms-shell">
        <div className="cms-login-card">
          <span className="cms-badge">Git-Backed CMS</span>
          <h1>Site Content Studio</h1>
          <p className="cms-muted">
            Edit Notes, Quizzes, Practice Sets, Blogs, Curriculum, and PDFs directly in your{' '}
            <code>{config.owner}/{config.repo}</code> repository with live KaTeX &amp; Mermaid preview.
          </p>

          <ol className="cms-steps">
            <li>
              Open GitHub → <strong>Settings → Developer settings → Personal access tokens → Fine-grained tokens</strong>.
            </li>
            <li>
              Select repository <code>{config.owner}/{config.repo}</code> and grant{' '}
              <strong>Contents: Read and write</strong>.
            </li>
            <li>Paste the token below to start editing.</li>
          </ol>

          <form
            className="cms-login-form"
            onSubmit={(e) => {
              e.preventDefault()
              void handleSignIn(config)
            }}
          >
            <label>
              Repository (owner / repo)
              <div className="cms-row">
                <input
                  type="text"
                  value={config.owner}
                  onChange={(e) => setConfig({ ...config, owner: e.target.value })}
                  placeholder="owner"
                />
                <input
                  type="text"
                  value={config.repo}
                  onChange={(e) => setConfig({ ...config, repo: e.target.value })}
                  placeholder="repo"
                />
                <input
                  type="text"
                  value={config.branch}
                  onChange={(e) => setConfig({ ...config, branch: e.target.value })}
                  placeholder="branch"
                />
              </div>
            </label>

            <label>
              GitHub Fine-Grained Token
              <input
                type="password"
                value={config.token}
                onChange={(e) => setConfig({ ...config, token: e.target.value })}
                placeholder="github_pat_..."
                autoComplete="off"
              />
            </label>

            <label className="cms-checkbox">
              <input
                type="checkbox"
                checked={rememberToken}
                onChange={(e) => setRememberToken(e.target.checked)}
              />
              <span>Remember token on this browser</span>
            </label>

            {authError && <p className="cms-error">{authError}</p>}

            <button type="submit" className="cms-btn cms-btn--primary" disabled={authLoading}>
              {authLoading ? 'Verifying with GitHub…' : 'Sign In to CMS'}
            </button>
          </form>
        </div>
      </section>
    )
  }

  return (
    <section className="cms-shell">
      <header className="cms-topbar">
        <div className="cms-topbar__left">
          <span className="cms-badge">CMS</span>
          <strong>
            {config.owner}/{config.repo} ({config.branch})
          </strong>
          {!canPush && <span className="cms-warn">Read-only token (no push permission)</span>}
        </div>

        <nav className="cms-tabs" aria-label="Content collections">
          {(['notes', 'quizzes', 'practice-sets', 'scheduled-tests', 'blog', 'curriculum', 'media'] as CollectionId[]).map((col) => (
            <button
              key={col}
              type="button"
              className={`cms-tab ${collection === col ? 'is-active' : ''}`}
              onClick={() => void switchCollection(col)}
            >
              {col === 'practice-sets'
                ? 'Practice Sets'
                : col === 'scheduled-tests'
                  ? 'Scheduled Tests'
                  : col.charAt(0).toUpperCase() + col.slice(1)}
            </button>
          ))}
        </nav>

        <div className="cms-topbar__right">
          <span className="cms-user">@{user.login}</span>
          <button type="button" className="cms-btn" onClick={handleSignOut}>
            Sign Out
          </button>
        </div>
      </header>

      {statusMsg && (
        <div className={`cms-banner cms-banner--${statusMsg.type}`}>
          <span>{statusMsg.text}</span>
          {statusMsg.url && (
            <a href={statusMsg.url} target="_blank" rel="noopener noreferrer">
              View Commit
            </a>
          )}
        </div>
      )}

      {collection === 'media' ? (
        <div className="cms-media-panel">
          <div className="cms-media-bar">
            <div className="cms-row">
              <button
                type="button"
                className={`cms-tab ${mediaTarget === 'public/images/uploads' ? 'is-active' : ''}`}
                onClick={() => {
                  setMediaTarget('public/images/uploads')
                  void loadDirectory('media', config, 'public/images/uploads')
                }}
              >
                Images (public/images/uploads)
              </button>
              <button
                type="button"
                className={`cms-tab ${mediaTarget === 'public/pdfs' ? 'is-active' : ''}`}
                onClick={() => {
                  setMediaTarget('public/pdfs')
                  void loadDirectory('media', config, 'public/pdfs')
                }}
              >
                PDFs (public/pdfs)
              </button>
            </div>
            <label className="cms-btn cms-btn--primary">
              {saving ? 'Uploading…' : '+ Upload Image or PDF'}
              <input
                type="file"
                accept="image/*,.pdf"
                hidden
                disabled={saving}
                onChange={(e) => {
                  const f = e.target.files?.[0]
                  if (f) void handleMediaUpload(f)
                  e.target.value = ''
                }}
              />
            </label>
          </div>

          <div className="cms-media-grid">
            {listLoading && <p className="cms-muted">Loading files…</p>}
            {!listLoading &&
              filteredEntries.map((item) => {
                const publicUrl = item.path.replace(/^public/, '')
                const snippet = item.name.toLowerCase().endsWith('.pdf')
                  ? `\`\`\`pdf\n{\n  "src": "${publicUrl}",\n  "title": "${item.name}"\n}\n\`\`\``
                  : `![${item.name}](${publicUrl})`
                return (
                  <div key={item.path} className="cms-media-card">
                    <div className="cms-media-card__name">{item.name}</div>
                    <div className="cms-media-card__meta">{(item.size / 1024).toFixed(1)} KB</div>
                    <div className="cms-row">
                      <button
                        type="button"
                        className="cms-btn"
                        onClick={() => {
                          void navigator.clipboard.writeText(snippet)
                          setCopiedPath(item.path)
                        }}
                      >
                        {copiedPath === item.path ? 'Copied!' : 'Copy Snippet'}
                      </button>
                    </div>
                  </div>
                )
              })}
          </div>
        </div>
      ) : (
        <div className="cms-workspace">
          {collection !== 'curriculum' && (
            <aside className="cms-sidebar">
              <div className="cms-sidebar__head">
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder={`Filter ${collection}…`}
                />
                <button type="button" className="cms-btn cms-btn--primary" onClick={startNewFile}>
                  + New
                </button>
              </div>
              <div className="cms-file-list">
                {listLoading && <p className="cms-muted">Loading files…</p>}
                {!listLoading &&
                  filteredEntries.map((entry) => (
                    <button
                      key={entry.path}
                      type="button"
                      className={`cms-file-item ${activePath === entry.path && !isNewFile ? 'is-active' : ''}`}
                      onClick={() => void openFile(entry.path)}
                    >
                      {entry.name}
                    </button>
                  ))}
              </div>
            </aside>
          )}

          <div className="cms-editor-pane">
            {!activePath && !isNewFile ? (
              <div className="cms-empty">
                <h2>Select a file or create a new one</h2>
                <p className="cms-muted">
                  Choose any file from the left sidebar, or click <strong>+ New</strong> to author a new lesson, quiz, practice set, or blog post.
                </p>
              </div>
            ) : fileLoading ? (
              <div className="cms-empty">Loading from GitHub…</div>
            ) : (
              <>
                <div className="cms-commit-bar">
                  <div className="cms-commit-bar__path">
                    {isNewFile && collection !== 'curriculum' ? (
                      <input
                        type="text"
                        value={newFilename}
                        onChange={(e) => setNewFilename(e.target.value)}
                        placeholder={`Filename slug (auto from title if blank, e.g. class12-topic.md)`}
                      />
                    ) : (
                      <code>{activePath}</code>
                    )}
                  </div>
                  <div className="cms-commit-bar__actions">
                    {(collection === 'notes' || collection === 'blog') && (
                      <div className="cms-view-toggle">
                        {(['split', 'edit', 'preview'] as ViewMode[]).map((m) => (
                          <button
                            key={m}
                            type="button"
                            className={`cms-tab ${viewMode === m ? 'is-active' : ''}`}
                            onClick={() => setViewMode(m)}
                          >
                            {m.charAt(0).toUpperCase() + m.slice(1)}
                          </button>
                        ))}
                      </div>
                    )}
                    {(collection === 'quizzes' || collection === 'practice-sets' || collection === 'scheduled-tests') && (
                      <div className="cms-view-toggle">
                        <button
                          type="button"
                          className={`cms-tab ${structuredMode === 'form' ? 'is-active' : ''}`}
                          onClick={() => setStructuredMode('form')}
                        >
                          Form Builder
                        </button>
                        <button
                          type="button"
                          className={`cms-tab ${structuredMode === 'yaml' ? 'is-active' : ''}`}
                          onClick={() => setStructuredMode('yaml')}
                        >
                          Raw YAML
                        </button>
                      </div>
                    )}
                    <input
                      type="text"
                      className="cms-commit-input"
                      value={commitMessage}
                      onChange={(e) => setCommitMessage(e.target.value)}
                      placeholder="Commit message…"
                    />
                    <button
                      type="button"
                      className="cms-btn cms-btn--primary"
                      disabled={saving || !canPush}
                      onClick={() => void handleSave()}
                    >
                      {saving ? 'Committing…' : 'Save & Commit'}
                    </button>
                    {collection === 'scheduled-tests' && scheduledTestsEnabled && (
                      <button
                        type="button"
                        className="cms-btn"
                        disabled={saving}
                        onClick={() => void handleSyncTestToSheet()}
                      >
                        Sync Keys to Sheet 2
                      </button>
                    )}
                    {!isNewFile && collection !== 'curriculum' && (
                      <button
                        type="button"
                        className="cms-btn cms-btn--danger"
                        disabled={saving || !canPush}
                        onClick={() => void handleDelete()}
                      >
                        Delete
                      </button>
                    )}
                  </div>
                </div>

                {collection === 'notes' || collection === 'blog' ? (
                  <>
                    <div className="cms-meta-grid">
                      <label>
                        Title
                        <input type="text" value={fmTitle} onChange={(e) => setFmTitle(e.target.value)} />
                      </label>
                      {collection === 'notes' && (
                        <>
                          <label>
                            Subject
                            <select value={fmSubjectId} onChange={(e) => setFmSubjectId(e.target.value)}>
                              {subjects.map((s) => (
                                <option key={s.id} value={s.id}>
                                  {s.title} ({s.id})
                                </option>
                              ))}
                            </select>
                          </label>
                          <label>
                            Unit
                            <select value={fmUnitId} onChange={(e) => setFmUnitId(e.target.value)}>
                              {availableUnits.map((u) => (
                                <option key={u.id} value={u.id}>
                                  {u.title} ({u.id})
                                </option>
                              ))}
                            </select>
                          </label>
                        </>
                      )}
                      <label>
                        Date
                        <input type="date" value={fmDate} onChange={(e) => setFmDate(e.target.value)} />
                      </label>
                      <label className="cms-meta-wide">
                        Summary
                        <input type="text" value={fmSummary} onChange={(e) => setFmSummary(e.target.value)} />
                      </label>
                      {collection === 'notes' && (
                        <div className="cms-meta-checks">
                          <label className="cms-checkbox">
                            <input
                              type="checkbox"
                              checked={fmSlidesEnabled}
                              onChange={(e) => setFmSlidesEnabled(e.target.checked)}
                            />
                            <span>Enable Slides</span>
                          </label>
                          {isNewFile && fmUnitId && (
                            <label className="cms-checkbox">
                              <input
                                type="checkbox"
                                checked={registerInCurriculum}
                                onChange={(e) => setRegisterInCurriculum(e.target.checked)}
                              />
                              <span>Also register in curriculum.yml ({fmUnitId})</span>
                            </label>
                          )}
                        </div>
                      )}
                    </div>

                    <div className="cms-toolbar">
                      <button type="button" className="cms-tool" onClick={() => insertSnippet('\n$$\n\\frac{dy}{dx} = \n$$\n')}>
                        + Math Block
                      </button>
                      <button
                        type="button"
                        className="cms-tool"
                        onClick={() => insertSnippet('\n```mermaid\nflowchart TD\n    A["Start"] --> B["Next"]\n```\n')}
                      >
                        + Mermaid
                      </button>
                      <button
                        type="button"
                        className="cms-tool"
                        onClick={() =>
                          insertSnippet('\n```pdf\n{\n  "src": "/pdfs/file.pdf",\n  "title": "Solved PDF"\n}\n```\n')
                        }
                      >
                        + PDF Viewer
                      </button>
                      <button
                        type="button"
                        className="cms-tool"
                        onClick={() =>
                          insertSnippet('\n```learn-formula\n{\n  "title": "Formula",\n  "expression": "y = mx + c",\n  "note": "Explanation"\n}\n```\n')
                        }
                      >
                        + Formula Card
                      </button>
                    </div>

                    <div className={`cms-split cms-split--${viewMode}`}>
                      {viewMode !== 'preview' && (
                        <textarea
                          ref={textareaRef}
                          className="cms-textarea"
                          value={bodyText}
                          onChange={(e) => setBodyText(e.target.value)}
                          spellCheck
                        />
                      )}
                      {viewMode !== 'edit' && (
                        <div className="cms-preview note-body">
                          <h1>{fmTitle || 'Preview'}</h1>
                          <NoteMarkdown content={bodyText} />
                        </div>
                      )}
                    </div>
                  </>
                ) : structuredMode === 'form' && collection === 'quizzes' ? (
                  <QuizFormEditor rawText={rawText} onChange={setRawText} />
                ) : structuredMode === 'form' && collection === 'practice-sets' ? (
                  <PracticeSetFormEditor rawText={rawText} onChange={setRawText} />
                ) : structuredMode === 'form' && collection === 'scheduled-tests' ? (
                  <ScheduledTestFormEditor rawText={rawText} onChange={setRawText} />
                ) : (
                  <textarea
                    className="cms-textarea cms-textarea--full"
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    spellCheck={false}
                  />
                )}
              </>
            )}
          </div>
        </div>
      )}
    </section>
  )
}
