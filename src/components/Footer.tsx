import { lazy, Suspense, useState } from 'react'
import { Link } from 'react-router'

const StudyBackupModal = lazy(() => import('./StudyBackupModal'))

function Footer() {
  const [isBackupOpen, setIsBackupOpen] = useState(false)

  return (
    <footer className="footer">
      <div className="footer__content">
        <p>&copy; {new Date().getFullYear()} Prem Pokhrel ECON &mdash; Economics learning resources.</p>
        <p className="footer__note">
          Class 11 &amp; 12 · Bachelor’s · Master’s
        </p>
        <nav className="footer__links" aria-label="Footer links">
          <Link to="/labs" className="footer__teacher-link">
            Graph Labs
          </Link>
          <Link to="/formulas" className="footer__teacher-link">
            Formulas
          </Link>
          <button
            type="button"
            className="footer__teacher-link"
            style={{ background: 'none', border: 'none', font: 'inherit', cursor: 'pointer' }}
            onClick={() => setIsBackupOpen(true)}
          >
            Backup Progress
          </button>
          <Link to="/teacher" className="footer__teacher-link">
            Teacher View
          </Link>
          <Link to="/privacy-policy" className="footer__teacher-link">
            Privacy Policy
          </Link>
        </nav>
      </div>
      {isBackupOpen && (
        <Suspense fallback={null}>
          <StudyBackupModal isOpen={isBackupOpen} onClose={() => setIsBackupOpen(false)} />
        </Suspense>
      )}
    </footer>
  )
}

export default Footer
