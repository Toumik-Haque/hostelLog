import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'

export default function UnderConstruction({ message }) {
  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column align-items-center justify-content-center px-3 text-center">
      <div className="card hl-card p-4 p-md-5" style={{ maxWidth: '480px' }}>
        <div className="d-inline-flex align-items-center justify-content-center gap-2 mb-3">
          <BrandLogo className="fs-4" />
        </div>
        <span className="badge bg-warning text-dark mx-auto mb-3 px-3 py-2">Under Construction</span>
        <h3 className="fw-bold mb-2">We&apos;ll be right back</h3>
        <p className="text-muted small mb-4">
          {message || 'We are currently performing scheduled upgrades to hostelLog. Please check back shortly.'}
        </p>
        <Link to="/admin-login" className="small text-muted text-decoration-none">
          Admin Login
        </Link>
      </div>
    </div>
  )
}
