import '../styles/note-page.css'
import { Children, isValidElement, type ReactNode } from 'react'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import remarkMath from 'remark-math'
import rehypeRaw from 'rehype-raw'
import rehypeKatex from 'rehype-katex'
import rehypeSanitize, { defaultSchema } from 'rehype-sanitize'
import type { NoteVisualBlock as VisualBlock } from '../data/content'
import InlineResource from './InlineResource'
import NoteVisualBlock from './NoteVisualBlock'
import MermaidDiagram from './MermaidDiagram'
import DiagramCard from './DiagramCard'
import PdfViewer from './PdfViewer'
import SlideDeckEmbed, { type SlideDeckEmbedProps } from './SlideDeckEmbed'
import 'katex/dist/katex.min.css'

const CHART_COLORS = ['#146b63', '#b4872a', '#b23a2b', '#47607a', '#0e4a45']
const INLINE_VISUAL_TYPES = new Set(['formula', 'table', 'graph'])

type InlineResourceData = {
  resourceType?: string
  resourceId?: string
  label?: string
}

function normalizeMathDelimiters(content: string) {
  if (!content) return ''
  const slash = String.fromCharCode(92)
  let text = content.replace(/\r\n/g, '\n')

  // Convert \[ ... \] to display math blocks
  text = text
    .split(`${slash}[`).join('\n\n$$\n')
    .split(`${slash}]`).join('\n$$\n\n')
    .split(`${slash}(`).join('$')
    .split(`${slash})`).join('$')

  // Convert any line that starts and ends with $$ into true multiline block math
  const lines = text.split('\n')
  const newLines: string[] = []
  for (const line of lines) {
    const trimmed = line.trim()
    if (trimmed.startsWith('$$') && trimmed.endsWith('$$') && trimmed.length > 4 && !trimmed.slice(2, -2).includes('$$')) {
      const math = trimmed.slice(2, -2).trim()
      newLines.push('', '$$', math, '$$', '')
    } else {
      newLines.push(line)
    }
  }

  return newLines.join('\n')
}

function slugify(children: ReactNode) {
  return String(children)
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
}

type ChartData = {
  xKey: string
  series: string[]
  data: Record<string, string | number>[]
}

function NoteChart({ json }: { json: string }) {
  let parsed: ChartData | null = null
  try {
    parsed = JSON.parse(json) as ChartData
  } catch {
    parsed = null
  }
  if (!parsed || !parsed.xKey || !Array.isArray(parsed.series) || !Array.isArray(parsed.data) || parsed.data.length === 0) {
    return <p className="note-chart-error">(Chart data couldn’t be read.)</p>
  }
  const values = parsed.series.flatMap((key) => parsed.data.map((row) => Number(row[key])).filter(Number.isFinite))
  const min = Math.min(0, ...values)
  const max = Math.max(1, ...values)
  const width = 680
  const height = 300
  const left = 46
  const right = 20
  const top = 20
  const bottom = 44
  const chartWidth = width - left - right
  const chartHeight = height - top - bottom
  const x = (index: number) => left + (index / Math.max(parsed.data.length - 1, 1)) * chartWidth
  const y = (value: number) => top + ((max - value) / (max - min || 1)) * chartHeight
  const chartTitle = `${parsed.series.join(' vs ')} (${parsed.xKey})`

  return (
    <DiagramCard
      title={chartTitle}
      badge="Chart"
      caption={`Economic trend visualization: ${parsed.series.join(', ')} measured over ${parsed.data.length} periods.`}
    >
      <div className="note-chart-content">
        <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label={`Economics chart: ${chartTitle}`}>
          <line x1={left} y1={top} x2={left} y2={height - bottom} stroke="var(--ink-faint)" />
          <line x1={left} y1={height - bottom} x2={width - right} y2={height - bottom} stroke="var(--ink-faint)" />
          {[0, 0.5, 1].map((fraction) => {
            const value = max - fraction * (max - min)
            const yPosition = y(value)
            return (
              <g key={fraction}>
                <line x1={left} y1={yPosition} x2={width - right} y2={yPosition} stroke="var(--line)" strokeDasharray="4 4" />
                <text x={left - 8} y={yPosition + 4} textAnchor="end" className="chart-label">{Math.round(value * 100) / 100}</text>
              </g>
            )
          })}
          {parsed.data.map((row, index) => <text key={String(row[parsed.xKey])} x={x(index)} y={height - 18} textAnchor="middle" className="chart-label">{String(row[parsed.xKey])}</text>)}
          {parsed.series.map((key, seriesIndex) => {
            const points = parsed.data.map((row, index) => `${x(index)},${y(Number(row[key]))}`).join(' ')
            return <polyline key={key} points={points} fill="none" stroke={CHART_COLORS[seriesIndex % CHART_COLORS.length]} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          })}
        </svg>
        <div className="note-chart-legend">
          {parsed.series.map((key, index) => (
            <span key={key} className="chart-legend">
              <i style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }} />
              {key}
            </span>
          ))}
        </div>
      </div>
    </DiagramCard>
  )
}

function parseInlineVisualBlock(language: string, json: string): VisualBlock | null {
  if (!INLINE_VISUAL_TYPES.has(language)) return null
  try {
    const value = JSON.parse(json) as Record<string, unknown>
    if (!value || typeof value !== 'object') return null
    return { type: language, ...value } as VisualBlock
  } catch {
    return null
  }
}

const sanitizeSchema = {
  ...defaultSchema,
  attributes: {
    ...defaultSchema.attributes,
    code: [...((defaultSchema.attributes && defaultSchema.attributes.code) || []), 'className'],
    span: [...((defaultSchema.attributes && defaultSchema.attributes.span) || []), 'className', 'style'],
    div: [...((defaultSchema.attributes && defaultSchema.attributes.div) || []), 'className', 'dataInlineContent', 'data-inline-content'],
  },
}

function NoteMarkdown({ content }: { content: string }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm, remarkMath]}
      rehypePlugins={[rehypeRaw, [rehypeSanitize, sanitizeSchema], [rehypeKatex, { output: 'html' }]]}
      components={{
        h2({ children, ...props }) { return <h2 id={slugify(children)} {...props}>{children}</h2> },
        h3({ children, ...props }) { return <h3 id={slugify(children)} {...props}>{children}</h3> },
        table({ children, ...props }) {
          return (
            <div className="note-table-wrap">
              <table {...props}>{children}</table>
            </div>
          )
        },
        pre({ children }) {
          const child = Children.toArray(children)[0]
          if (isValidElement(child) && (child.props as { 'data-inline-content'?: boolean })['data-inline-content']) return child
          return <pre>{children}</pre>
        },
        img({ src, alt, ...props }) {
          const image = <img src={src} alt={alt ?? ''} loading="lazy" decoding="async" {...props} />
          if (typeof src === 'string' && (src.includes('/flowcharts/') || src.endsWith('.svg') || src.includes('/images/'))) {
            return (
              <DiagramCard
                alt={alt}
                imageSrc={src}
                badge={src.includes('/flowcharts/') ? 'Flowchart' : 'Figure'}
                caption={alt && alt.length > 3 ? alt : undefined}
              >
                {image}
              </DiagramCard>
            )
          }
          return image
        },
        code(props) {
          const { className, children, ...rest } = props
          const language = className?.replace(/^language-/, '')
          const inlineLanguage = language?.replace(/^learn-/, '')
          if (language === 'mermaid') {
            return <MermaidDiagram chart={String(children).trim()} />
          }
          if (inlineLanguage === 'chart') return <div data-inline-content="true"><NoteChart json={String(children).trim()} /></div>
          if (inlineLanguage && INLINE_VISUAL_TYPES.has(inlineLanguage)) {
            const block = parseInlineVisualBlock(inlineLanguage, String(children).trim())
            return <div data-inline-content="true">{block
              ? <NoteVisualBlock block={block} />
              : <p className="note-inline-error">This {inlineLanguage} block could not be read.</p>}
            </div>
          }
          if (inlineLanguage === 'resource') {
            try {
              const resource = JSON.parse(String(children).trim()) as InlineResourceData
              return <div data-inline-content="true"><InlineResource {...resource} /></div>
            } catch {
              return <div data-inline-content="true"><p className="note-inline-error">This resource link could not be read.</p></div>
            }
          }
          if (inlineLanguage === 'pdf' || inlineLanguage === 'pdf-viewer') {
            try {
              const pdfData = JSON.parse(String(children).trim()) as { src?: string; title?: string }
              if (!pdfData.src) throw new Error('Missing src')
              return <div data-inline-content="true"><PdfViewer src={pdfData.src} title={pdfData.title} /></div>
            } catch {
              return <div data-inline-content="true"><p className="note-inline-error">This PDF viewer block could not be read.</p></div>
            }
          }
          if (inlineLanguage === 'slide-deck') {
            try {
              const deckData = JSON.parse(String(children).trim()) as Partial<SlideDeckEmbedProps>
              if (!deckData.basePath || !deckData.count) throw new Error('Missing slide-deck config')
              return (
                <div data-inline-content="true">
                  <SlideDeckEmbed
                    basePath={deckData.basePath}
                    count={deckData.count}
                    title={deckData.title}
                    pptxUrl={deckData.pptxUrl}
                    prefix={deckData.prefix}
                    ext={deckData.ext}
                  />
                </div>
              )
            } catch {
              return <div data-inline-content="true"><p className="note-inline-error">This slide deck could not be read.</p></div>
            }
          }
          return <code className={className} {...rest}>{children}</code>
        },
      }}
    >
      {normalizeMathDelimiters(content)}
    </ReactMarkdown>
  )
}

export default NoteMarkdown
