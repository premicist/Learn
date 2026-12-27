import '../styles/pdf.css'
import '../styles/print.css'
type PdfViewerProps = {
  src: string
  title?: string
}

function resolvePublicPath(src: string) {
  if (/^(https?:)?\/\//i.test(src)) return src
  const base = import.meta.env.BASE_URL || '/'
  const cleanBase = base.endsWith('/') ? base.slice(0, -1) : base
  const cleanSrc = src.startsWith('/') ? src : `/${src}`
  return `${cleanBase}${cleanSrc}`
}

export default function PdfViewer({ src, title = 'Solved Exercise PDF' }: PdfViewerProps) {
  const resolvedSrc = resolvePublicPath(src)

  return (
    <div className="note-pdf-viewer">
      <div className="note-pdf-viewer__bar">
        <div className="note-pdf-viewer__meta">
          <span className="note-pdf-viewer__badge">PDF</span>
          <strong className="note-pdf-viewer__title">{title}</strong>
        </div>
        <div className="note-pdf-viewer__actions">
          <a
            href={resolvedSrc}
            target="_blank"
            rel="noopener noreferrer"
            className="note-pdf-viewer__btn"
          >
            Open in New Tab
          </a>
          <a
            href={resolvedSrc}
            download
            className="note-pdf-viewer__btn note-pdf-viewer__btn--primary"
          >
            Download PDF
          </a>
        </div>
      </div>
      <div className="note-pdf-viewer__frame-wrap">
        <iframe
          src={`${resolvedSrc}#view=FitH`}
          title={title}
          className="note-pdf-viewer__frame"
          loading="lazy"
        />
      </div>
      <p className="note-pdf-viewer__hint">
        If the embedded preview does not load on your mobile browser, tap <strong>Open in New Tab</strong> or <strong>Download PDF</strong> above.
      </p>
    </div>
  )
}
