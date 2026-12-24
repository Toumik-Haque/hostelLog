import { Link } from 'react-router-dom'
import BrandLogo from '../components/BrandLogo'

export default function NotFound() {
  return (
    <main className="min-vh-100 hl-auth-bg d-flex flex-column align-items-center justify-content-center px-3 text-center">
      <div className="card hl-card p-4 p-md-5" style={{ maxWidth: '480px' }}>
        <div className="mb-4"><BrandLogo className="fs-4" /></div>
        <h1 className="h3 fw-bold mb-2">Page not found</h1>
        <p className="text-muted mb-4">This address does not exist on hostelLog. Check the link, or start from the home page.</p>
        <div className="d-flex flex-column flex-sm-row gap-2 justify-content-center">
          <Link to="/" className="btn bg-official rounded-3 px-4 fw-semibold">Go to home</Link>
          <Link to="/login" className="btn btn-outline-official rounded-3 px-4 fw-semibold">Sign in</Link>
        </div>
      </div>
    </main>
  )
}
