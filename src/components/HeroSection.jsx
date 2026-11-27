import { useNavigate } from 'react-router-dom'

export default function HeroSection() {
  const navigate = useNavigate()

  return (
    <section className="py-4 py-lg-5" style={{ background: 'linear-gradient(180deg, #ffffff 0%, #f6f3fe 100%)' }}>
      <div className="container py-3 py-lg-5">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-7 text-center text-lg-start">
            <p className="text-uppercase fw-bold small mb-2 color-official" style={{ letterSpacing: '0.08em' }}>
              Campus Hostel Operations
            </p>
            <h1 className="fw-bold mb-3" style={{ color: '#1e1b2e', letterSpacing: '-0.03em', lineHeight: 1.14, fontSize: 'clamp(1.85rem, 4vw, 2.85rem)' }}>
              One unified system for hostels and hostellers.
            </h1>
            <p className="text-secondary mb-4 mx-auto mx-lg-0" style={{ fontSize: '1.05rem', lineHeight: 1.65, maxWidth: '540px' }}>
              Manage student onboarding with verified Hostel IDs, track daily Present/Absent status in real time, and keep administration effortless.
            </p>

            <div className="d-flex flex-column flex-sm-row gap-2 gap-sm-3 justify-content-center justify-content-lg-start mb-4">
              <button className="btn bg-official rounded-3 px-4 py-2 fw-semibold shadow-sm w-100 w-sm-auto" onClick={() => navigate('/register')}>
                Create Account
              </button>
              <button className="btn btn-outline-official rounded-3 px-4 py-2 fw-semibold bg-white w-100 w-sm-auto" onClick={() => navigate('/login')}>
                Sign In to Portal
              </button>
            </div>

            <div className="d-flex flex-wrap gap-3 gap-sm-4 justify-content-center justify-content-lg-start text-muted small pt-2">
              <span>OTP-verified onboarding</span>
              <span>•</span>
              <span>Live Present / Absent</span>
              <span>•</span>
              <span>Instant email alerts</span>
            </div>
          </div>

          <div className="col-lg-5">
            <div className="card hl-card p-4">
              <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
                <span className="fw-bold" style={{ color: '#210064' }}>Quick Portal Access</span>
                <span className="badge rounded-pill px-3 py-1" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>
                  Active
                </span>
              </div>

              <div className="d-grid gap-3">
                <button className="btn btn-light border text-start p-3 rounded-3 d-flex justify-content-between align-items-center" onClick={() => navigate('/login?type=hosteller')}>
                  <div>
                    <div className="fw-bold" style={{ color: '#1e1b2e' }}>Hosteller Portal</div>
                    <small className="text-muted">Sign in with Roll No or Email</small>
                  </div>
                  <span className="color-official fw-bold">&rarr;</span>
                </button>

                <button className="btn btn-light border text-start p-3 rounded-3 d-flex justify-content-between align-items-center" onClick={() => navigate('/login?type=hostel')}>
                  <div>
                    <div className="fw-bold" style={{ color: '#1e1b2e' }}>Hostel Administration</div>
                    <small className="text-muted">Approve students &amp; track attendance</small>
                  </div>
                  <span className="color-official fw-bold">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
