import '../styles/backup.css'
import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import {
  collectStudyProgress,
  downloadBackupJson,
  encodeBackupCode,
  parseBackupInput,
  restoreStudyProgress,
} from '../utils/studyBackup'

type StudyBackupModalProps = {
  isOpen: boolean
  onClose: () => void
}

export default function StudyBackupModal({ isOpen, onClose }: StudyBackupModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const [restoreInput, setRestoreInput] = useState('')
  const [status, setStatus] = useState<{ msg: string; error?: boolean } | null>(null)
  const [itemCount, setItemCount] = useState(0)

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (isOpen) {
      setItemCount(Object.keys(collectStudyProgress().data).length)
      setStatus(null)
      setRestoreInput('')
      if (!dialog.open) dialog.showModal()
    } else if (dialog.open) {
      dialog.close()
    }
  }, [isOpen])

  const handleCopyCode = async () => {
    try {
      const code = encodeBackupCode(collectStudyProgress())
      await navigator.clipboard.writeText(code)
      setStatus({ msg: `Copied transfer code (${itemCount} saved items) to clipboard.` })
    } catch {
      setRestoreInput(encodeBackupCode(collectStudyProgress()))
      setStatus({ msg: 'Transfer code generated below — select all and copy.' })
    }
  }

  const handleDownload = () => {
    const payload = collectStudyProgress()
    downloadBackupJson(payload)
    setStatus({ msg: `Downloaded backup JSON (${Object.keys(payload.data).length} saved items).` })
  }

  const handleRestoreText = () => {
    try {
      const parsed = parseBackupInput(restoreInput)
      const count = restoreStudyProgress(parsed)
      setStatus({ msg: `Restored ${count} study items. Refresh the page to see updated progress.` })
    } catch (err) {
      setStatus({ msg: err instanceof Error ? err.message : 'Could not parse backup code.', error: true })
    }
  }

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = parseBackupInput(String(reader.result || ''))
        const count = restoreStudyProgress(parsed)
        setStatus({ msg: `Restored ${count} study items from file. Refresh to view updated progress.` })
      } catch (err) {
        setStatus({ msg: err instanceof Error ? err.message : 'Invalid backup file.', error: true })
      }
    }
    reader.readAsText(file)
  }

  return (
    <dialog
      ref={dialogRef}
      className="backup-dialog"
      aria-labelledby="backup-modal-title"
      onCancel={(e) => {
        e.preventDefault()
        onClose()
      }}
      onClick={(e) => {
        const dialog = dialogRef.current
        if (!dialog || e.target !== dialog) return
        const r = dialog.getBoundingClientRect()
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
          onClose()
        }
      }}
    >
      <div className="backup-shell">
        <header className="backup-header">
          <div>
            <span className="eyebrow">Zero-Account Sync</span>
            <h2 id="backup-modal-title">Backup &amp; Restore Progress</h2>
          </div>
          <button type="button" className="backup-close" onClick={onClose} aria-label="Close backup dialog" autoFocus>
            ✕
          </button>
        </header>

        <p className="backup-note">
          Your completed lessons, quiz scores, bookmarks, streak, and flashcard ratings stay on this device (<strong>{itemCount} items</strong>). Save a backup file or copy a transfer code to move them to another phone or laptop. Teacher/CMS tokens are never included.
        </p>

        <div className="backup-actions">
          <button type="button" className="backup-btn backup-btn--primary" onClick={handleDownload}>
            Download Backup JSON
          </button>
          <button type="button" className="backup-btn" onClick={() => void handleCopyCode()}>
            Copy Transfer Code
          </button>
        </div>

        <label className="backup-file-label">
          Restore from Backup JSON File
          <input type="file" accept="application/json,.json" onChange={handleFileUpload} />
        </label>

        <textarea
          className="backup-textarea"
          value={restoreInput}
          onChange={(e) => setRestoreInput(e.target.value)}
          placeholder="Or paste a transfer code / backup JSON here to restore…"
          aria-label="Paste backup transfer code or JSON"
        />

        <button
          type="button"
          className="backup-btn"
          onClick={handleRestoreText}
          disabled={!restoreInput.trim()}
        >
          Restore from Pasted Code
        </button>

        {status && (
          <div className={`backup-status ${status.error ? 'backup-status--error' : ''}`} role="status">
            {status.msg}
          </div>
        )}
      </div>
    </dialog>
  )
}
