import { useNavigate } from 'react-router-dom'

export default function Landing() {
  const navigate = useNavigate()

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column">
      <nav className="bg-white border-bottom py-3">
        <div className="container d-flex align-items-center justify-content-between">
          <div className="d-inline-flex align-items-end gap-2" style={{ lineHeight: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
            <img src="/favicon.png" alt="hostelLog" style={{ height: '28px', width: '28px', borderRadius: '7px' }} />
            <span className="fw-bold fs-4" style={{ color: '#1e1b2e', lineHeight: 1 }}>hostelLog</span>
          </div>
          <div className="d-flex gap-2">
            <button className="btn btn-light border btn-sm rounded-3 px-3 fw-semibold" onClick={() => navigate('/admin-login')}>Admin</button>
            <button className="btn btn-outline-official btn-sm rounded-3 px-3 fw-semibold bg-white" onClick={() => navigate('/login')}>Login</button>
            <button className="btn bg-official btn-sm rounded-3 px-3 fw-semibold" onClick={() => navigate('/register')}>Register</button>
          </div>
        </div>
      </nav>

      <main className="container my-auto py-5">
        <div className="row align-items-center g-5">
          <div className="col-lg-6">
            <h1 className="display-5 fw-bold mb-3" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
              Hostel attendance &amp; management, simplified.
            </h1>
            <p className="text-secondary mb-4" style={{ fontSize: '1.05rem', lineHeight: 1.6 }}>
              A unified platform for Hostels and Hostellers—verified onboarding, live Present/Absent tracking, and instant approval notifications.
            </p>
            <div className="d-flex flex-wrap gap-3">
              <button className="btn bg-official rounded-3 px-4 py-2 fw-semibold" onClick={() => navigate('/register')}>
                Get Started (Register)
              </button>
              <button className="btn btn-outline-official rounded-3 px-4 py-2 fw-semibold bg-white" onClick={() => navigate('/login')}>
                Sign In
              </button>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card hl-card p-4">
              <h5 className="fw-bold mb-3">Choose Your Portal</h5>
              <div className="d-grid gap-3">
                <button className="btn btn-light border text-start p-3 rounded-3" onClick={() => navigate('/login?type=hosteller')}>
                  <div className="fw-bold">Hosteller (Student)</div>
                  <small className="text-muted">Login with Roll No / Email &amp; Password</small>
                </button>
                <button className="btn btn-light border text-start p-3 rounded-3" onClick={() => navigate('/login?type=hostel')}>
                  <div className="fw-bold">Hostel Administration</div>
                  <small className="text-muted">Manage hostellers, join requests &amp; attendance</small>
                </button>
                <button className="btn btn-light border text-start p-3 rounded-3" onClick={() => navigate('/admin-login')}>
                  <div className="fw-bold color-official">Developer Admin</div>
                  <small className="text-muted">Approve or decline hostel registrations</small>
                </button>
              </div>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-top py-3 text-center small text-muted">
        Developed by <a href="https://www.linkedin.com/in/toumik" target="_blank" rel="noreferrer" className="color-official fw-bold text-decoration-none">Toumik Haque</a>
      </footer>
    </div>
  )
}
