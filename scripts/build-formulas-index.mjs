// Extracts display math formulas ($$...$$) from content/notes/*.md into
// public/formulas-index.json for the printable /formulas Cheat-Sheet Builder.
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'

function latexInlineToText(expr) {
  return String(expr || '')
    .replace(/\\text\{([^}]*)\}/g, '$1')
    .replace(/\\mathbf\{([^}]*)\}/g, '$1')
    .replace(/\\mathrm\{([^}]*)\}/g, '$1')
    .replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^}]*)\}/g, '√($1)')
    .replace(/\\partial/g, '∂')
    .replace(/\\Delta/g, 'Δ')
    .replace(/\\times/g, '×')
    .replace(/\\cdot/g, '·')
    .replace(/\\leq|\\le/g, '≤')
    .replace(/\\geq|\\ge/g, '≥')
    .replace(/\\neq|\\ne/g, '≠')
    .replace(/\\pi/g, 'π')
    .replace(/\\sigma/g, 'σ')
    .replace(/\\mu/g, 'μ')
    .replace(/\\alpha/g, 'α')
    .replace(/\\beta/g, 'β')
    .replace(/\\infty/g, '∞')
    .replace(/\\left|\\right/g, '')
    .replace(/\\_|\^\{([^}]*)\}|_\{([^}]*)\}/g, (_, sup, sub) => (sup ? `^${sup}` : sub ? `_${sub}` : '_'))
    .replace(/\\([a-zA-Z]+)/g, '$1')
    .replace(/[{}]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function cleanHeading(text) {
  return String(text || '')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/\$([^$]+)\$/g, (_, expr) => latexInlineToText(expr))
    .replace(/[*`#]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function buildFormulasIndex(rootDir = path.resolve(import.meta.dirname, '..')) {
  const notesDir = path.join(rootDir, 'content', 'notes')
  const publicDir = path.join(rootDir, 'public')
  mkdirSync(publicDir, { recursive: true })

  let files = []
  try {
    files = readdirSync(notesDir).filter((f) => f.endsWith('.md')).sort()
  } catch {
    files = []
  }

  const formulas = []
  const seen = new Set()

  for (const file of files) {
    const raw = readFileSync(path.join(notesDir, file), 'utf8')
    const { data, content } = matter(raw)
    if (data.draft === true || data.published === false) continue

    const noteId = file.replace(/\.md$/, '')
    const subjectId = String(data.subjectId || '')
    const noteTitle = String(data.title || noteId)
    const stripped = content.replace(/```[\s\S]*?```/g, '\n')
    const lines = stripped.split(/\r?\n/)

    let currentHeading = noteTitle
    let inMath = false
    let mathBuf = []

    const pushExpr = (rawExpr) => {
      const expr = String(rawExpr || '').trim()
      if (!expr || expr.length < 3 || expr.length > 260) return
      // Skip giant multi-row matrices/aligned blocks meant for long derivations
      if (expr.includes('\\begin{aligned}') && expr.length > 200) return
      const key = `${subjectId}:${expr.replace(/\s+/g, '')}`
      if (seen.has(key)) return
      seen.add(key)
      formulas.push({
        s: subjectId,
        n: noteId,
        t: noteTitle,
        h: currentHeading,
        e: expr,
      })
    }

    for (const line of lines) {
      const trimmed = line.trim()
      const hMatch = /^(#{2,3})\s+(.+?)\s*#*\s*$/.exec(trimmed)
      if (hMatch && !inMath) {
        currentHeading = cleanHeading(hMatch[2])
        continue
      }

      if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4 && !trimmed.slice(2, -2).includes('$$')) {
        pushExpr(trimmed.slice(2, -2))
        continue
      }

      if (trimmed === '$$') {
        if (!inMath) {
          inMath = true
          mathBuf = []
        } else {
          inMath = false
          pushExpr(mathBuf.join(' '))
        }
        continue
      }

      if (inMath) {
        mathBuf.push(trimmed)
      }
    }
  }

  const outPath = path.join(publicDir, 'formulas-index.json')
  writeFileSync(outPath, JSON.stringify({ v: 1, formulas }), 'utf8')
  return { formulaCount: formulas.length, outPath }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { formulaCount, outPath } = buildFormulasIndex()
  console.log(`Generated ${outPath}: ${formulaCount} unique formulas.`)
}
