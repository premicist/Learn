import '../styles/slide-deck.css'
import { useCallback, useEffect, useRef, useState } from 'react'

export type SlideDeckEmbedProps = {
  basePath: string
  count: number
  title?: string
  pptxUrl?: string
  prefix?: string
  ext?: string
}

type ToolMode = 'pointer' | 'pen' | 'highlighter' | 'eraser'

type Stroke = {
  tool: 'pen' | 'highlighter' | 'eraser'
  color: string
  width: number
  points: Array<{ x: number; y: number }>
}

const CANVAS_W = 1920
const CANVAS_H = 1080

const PEN_COLORS = [
  { label: 'Black', value: '#111111' },
  { label: 'Red', value: '#dc2626' },
  { label: 'Blue', value: '#2563eb' },
  { label: 'Green', value: '#16a34a' },
]

function resolvePublicPath(src: string) {
  if (/^(https?:)?\/\//i.test(src)) return src
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base
  const cleanSrc = src.startsWith('/') ? src : `/${src}`
  return `${cleanBase}${cleanSrc}`
}

export default function SlideDeckEmbed({
  basePath,
  count,
  title = 'Classroom Presentation Slides',
  pptxUrl,
  prefix = 'Slide',
  ext = 'PNG',
}: SlideDeckEmbedProps) {
  const [slideNum, setSlideNum] = useState(1)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [tool, setTool] = useState<ToolMode>('pointer')
  const [penColor, setPenColor] = useState('#dc2626')
  const [penWidth, setPenWidth] = useState(5)
  const [annotations, setAnnotations] = useState<Record<number, Stroke[]>>({})

  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const activeStrokeRef = useRef<Stroke | null>(null)
  const isDrawingRef = useRef(false)

  const cleanBasePath = basePath.endsWith('/') ? basePath.slice(0, -1) : basePath
  const currentImgSrc = resolvePublicPath(`${cleanBasePath}/${prefix}${slideNum}.${ext}`)
  const resolvedPptxUrl = pptxUrl ? resolvePublicPath(pptxUrl) : ''

  const redrawCanvas = useCallback(
    (targetSlide: number, extraStroke?: Stroke | null) => {
      const canvas = canvasRef.current
      if (!canvas) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      ctx.clearRect(0, 0, CANVAS_W, CANVAS_H)
      const strokes = annotations[targetSlide] || []
      const all = extraStroke ? [...strokes, extraStroke] : strokes

      for (const s of all) {
        if (s.points.length === 0) continue
        ctx.save()
        ctx.lineCap = 'round'
        ctx.lineJoin = 'round'

        if (s.tool === 'eraser') {
          ctx.globalCompositeOperation = 'destination-out'
          ctx.strokeStyle = 'rgba(0,0,0,1)'
          ctx.lineWidth = s.width
        } else if (s.tool === 'highlighter') {
          ctx.globalCompositeOperation = 'multiply'
          ctx.globalAlpha = 0.35
          ctx.strokeStyle = s.color
          ctx.lineWidth = s.width
        } else {
          ctx.globalCompositeOperation = 'source-over'
          ctx.strokeStyle = s.color
          ctx.lineWidth = s.width
        }

        ctx.beginPath()
        ctx.moveTo(s.points[0].x, s.points[0].y)
        if (s.points.length === 1) {
          ctx.lineTo(s.points[0].x + 0.1, s.points[0].y + 0.1)
        } else {
          for (let i = 1; i < s.points.length; i++) {
            ctx.lineTo(s.points[i].x, s.points[i].y)
          }
        }
        ctx.stroke()
        ctx.restore()
      }
    },
    [annotations],
  )

  useEffect(() => {
    redrawCanvas(slideNum)
  }, [slideNum, redrawCanvas])

  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement === containerRef.current))
    }
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current
    if (!el) return
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen()
      } else {
        await el.requestFullscreen()
      }
    } catch {
      // Fallback ignored if browser blocks fullscreen
    }
  }, [])

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault()
        setSlideNum((n) => Math.min(count, n + 1))
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault()
        setSlideNum((n) => Math.max(1, n - 1))
      } else if (e.key === 'f' || e.key === 'F') {
        if (!e.ctrlKey && !e.metaKey) {
          e.preventDefault()
          void toggleFullscreen()
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [count, toggleFullscreen])

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current
    if (!canvas) return { x: 0, y: 0 }
    const rect = canvas.getBoundingClientRect()
    return {
      x: ((e.clientX - rect.left) / rect.width) * CANVAS_W,
      y: ((e.clientY - rect.top) / rect.height) * CANVAS_H,
    }
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (tool === 'pointer') return
    e.preventDefault()
    e.currentTarget.setPointerCapture(e.pointerId)
    const pt = getCanvasPoint(e)
    const stroke: Stroke = {
      tool,
      color: tool === 'highlighter' ? '#facc15' : penColor,
      width: tool === 'highlighter' ? 32 : tool === 'eraser' ? 36 : penWidth,
      points: [pt],
    }
    activeStrokeRef.current = stroke
    isDrawingRef.current = true
    redrawCanvas(slideNum, stroke)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return
    const pt = getCanvasPoint(e)
    activeStrokeRef.current.points.push(pt)
    redrawCanvas(slideNum, activeStrokeRef.current)
  }

  const handlePointerUp = () => {
    if (!isDrawingRef.current || !activeStrokeRef.current) return
    const finished = activeStrokeRef.current
    isDrawingRef.current = false
    activeStrokeRef.current = null
    setAnnotations((prev) => ({
      ...prev,
      [slideNum]: [...(prev[slideNum] || []), finished],
    }))
  }

  const undoStroke = () => {
    setAnnotations((prev) => {
      const current = prev[slideNum] || []
      if (current.length === 0) return prev
      return { ...prev, [slideNum]: current.slice(0, -1) }
    })
  }

  const clearSlide = () => {
    setAnnotations((prev) => {
      if (!prev[slideNum]?.length) return prev
      const next = { ...prev }
      delete next[slideNum]
      return next
    })
  }

  const hasAnnotations = (annotations[slideNum]?.length || 0) > 0

  return (
    <div
      ref={containerRef}
      className={`slide-deck-embed ${isFullscreen ? 'slide-deck-embed--fullscreen' : ''}`}
    >
      {/* 16:9 Slide Stage + Canvas Overlay */}
      <div className="slide-deck-stage">
        <div className="slide-deck-canvas-wrap">
          <img
            src={currentImgSrc}
            alt={`${title} - Slide ${slideNum}`}
            className="slide-deck-img"
            draggable={false}
          />
          <canvas
            ref={canvasRef}
            width={CANVAS_W}
            height={CANVAS_H}
            className={`slide-deck-canvas ${tool !== 'pointer' ? 'is-drawing' : ''}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
          />
        </div>
      </div>

      {/* Bottom Toolbar */}
      <div className="slide-deck-toolbar">
        <div className="slide-deck-toolbar__group">
          <button
            type="button"
            className="slide-deck-btn"
            onClick={() => setSlideNum((n) => Math.max(1, n - 1))}
            disabled={slideNum <= 1}
            title="Previous slide (Left Arrow)"
          >
            ◀ Prev
          </button>
          <label className="slide-deck-jump" aria-label="Jump to slide">
            <select
              value={slideNum}
              onChange={(e) => setSlideNum(Number(e.target.value))}
              className="slide-deck-select"
            >
              {Array.from({ length: count }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  Slide {n} / {count}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="slide-deck-btn"
            onClick={() => setSlideNum((n) => Math.min(count, n + 1))}
            disabled={slideNum >= count}
            title="Next slide (Right Arrow)"
          >
            Next ▶
          </button>
        </div>

        {/* Drawing / Writing Tools */}
        <div className="slide-deck-toolbar__group slide-deck-toolbar__tools">
          <button
            type="button"
            className={`slide-deck-btn ${tool === 'pointer' ? 'is-active' : ''}`}
            onClick={() => setTool('pointer')}
            title="Browse / Navigate mode"
          >
            ✋ Browse
          </button>
          <button
            type="button"
            className={`slide-deck-btn ${tool === 'pen' ? 'is-active' : ''}`}
            onClick={() => setTool('pen')}
            title="Write / Draw on slide"
          >
            ✏️ Pen
          </button>
          <button
            type="button"
            className={`slide-deck-btn ${tool === 'highlighter' ? 'is-active' : ''}`}
            onClick={() => setTool('highlighter')}
            title="Highlight on slide"
          >
            🖍️ Highlight
          </button>
          <button
            type="button"
            className={`slide-deck-btn ${tool === 'eraser' ? 'is-active' : ''}`}
            onClick={() => setTool('eraser')}
            title="Erase strokes"
          >
            🧹 Erase
          </button>

          {tool === 'pen' && (
            <div className="slide-deck-colors" role="group" aria-label="Pen color">
              {PEN_COLORS.map((c) => (
                <button
                  key={c.value}
                  type="button"
                  className={`slide-deck-swatch ${penColor === c.value ? 'is-selected' : ''}`}
                  style={{ backgroundColor: c.value }}
                  onClick={() => setPenColor(c.value)}
                  title={`Pen color: ${c.label}`}
                  aria-label={`Pen color ${c.label}`}
                />
              ))}
              <select
                value={penWidth}
                onChange={(e) => setPenWidth(Number(e.target.value))}
                className="slide-deck-select slide-deck-select--sm"
                aria-label="Pen thickness"
                title="Pen thickness"
              >
                <option value={3}>Thin</option>
                <option value={5}>Med</option>
                <option value={9}>Thick</option>
              </select>
            </div>
          )}

          <button
            type="button"
            className="slide-deck-btn"
            onClick={undoStroke}
            disabled={!hasAnnotations}
            title="Undo last stroke on this slide"
          >
            ↩ Undo
          </button>
          <button
            type="button"
            className="slide-deck-btn"
            onClick={clearSlide}
            disabled={!hasAnnotations}
            title="Clear all writing on this slide"
          >
            🗑️ Clear
          </button>
        </div>

        {/* Fullscreen & Download */}
        <div className="slide-deck-toolbar__group">
          <button
            type="button"
            className="slide-deck-btn slide-deck-btn--primary"
            onClick={() => void toggleFullscreen()}
            title="Toggle Fullscreen (F)"
          >
            {isFullscreen ? '⛶ Exit Full Screen' : '⛶ Full Screen'}
          </button>
          {resolvedPptxUrl && (
            <a
              href={resolvedPptxUrl}
              download
              className="slide-deck-btn"
              title="Download PowerPoint (.pptx)"
            >
              ⬇ PPTX
            </a>
          )}
        </div>
      </div>
    </div>
  )
}
