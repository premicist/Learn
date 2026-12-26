import { Link } from 'react-router'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer__content">
        <p>&copy; {new Date().getFullYear()} Prem Pokhrel ECON &mdash; Economics learning resources.</p>
        <p className="footer__note">
          Class 11 &amp; 12 · Bachelor’s · Master’s
        </p>
        <nav className="footer__links" aria-label="Footer links">
          <Link to="/teacher" className="footer__teacher-link">
            Teacher View
          </Link>
          <Link to="/privacy-policy" className="footer__teacher-link">
            Privacy Policy
          </Link>
        </nav>
      </div>
    </footer>
  )
}

export default Footer
