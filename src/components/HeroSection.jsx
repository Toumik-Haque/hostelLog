import { useNavigate } from 'react-router-dom'

export default function HeroSection() {
  const navigate = useNavigate()

  return (
    <section
      className="py-5"
      style={{
        background: 'radial-gradient(circle at 80% 20%, rgba(140, 82, 255, 0.08) 0%, transparent 50%), linear-gradient(180deg, #ffffff 0%, #f6f3fe 100%)'
      }}
    >
      <div className="container py-3 py-lg-5">
        <div className="row align-items-center g-5">
          <div className="col-lg-6 text-center text-lg-start">
            <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>
              <span className="fw-bold small">hostelLog Platform</span>
            </div>

            <h1 className="fw-bold mb-3" style={{ color: '#1e1b2e', letterSpacing: '-0.03em', lineHeight: 1.12, fontSize: 'clamp(2rem, 4.2vw, 3.1rem)' }}>
              Smart hostel attendance &amp; student management.
            </h1>

            <p className="text-secondary mb-4 mx-auto mx-lg-0" style={{ fontSize: '1.05rem', lineHeight: 1.65, maxWidth: '520px' }}>
              Built for campus hostels. Onboard hostellers with verified Hostel IDs, track live Present/Absent status, and manage approvals effortlessly.
            </p>

            <div className="d-flex flex-column flex-sm-row gap-2 gap-sm-3 justify-content-center justify-content-lg-start mb-4">
              <button className="btn bg-official rounded-3 px-4 py-2 fw-semibold shadow-sm w-100 w-sm-auto" onClick={() => navigate('/register')}>
                Get Started
              </button>
              <button className="btn btn-outline-official rounded-3 px-4 py-2 fw-semibold bg-white w-100 w-sm-auto" onClick={() => navigate('/login')}>
                Sign In
              </button>
            </div>

            <div className="d-flex flex-wrap gap-3 gap-sm-4 justify-content-center justify-content-lg-start text-muted small">
              <span>OTP Verified</span>
              <span>&bull;</span>
              <span>Real-Time Attendance</span>
              <span>&bull;</span>
              <span>Multi-Hostel Ready</span>
            </div>
          </div>

          <div className="col-lg-6">
            <div className="card hl-card p-4" style={{ borderColor: 'rgba(140, 82, 255, 0.18)' }}>
              <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom">
                <div className="d-flex align-items-center gap-2">
                  <img src="/favicon.png" alt="" style={{ height: '22px', width: '22px', borderRadius: '5px' }} />
                  <span className="fw-bold small" style={{ color: '#210064' }}>Live Hostel Overview</span>
                </div>
                <span className="badge rounded-pill px-2 py-1" style={{ backgroundColor: '#ebfff5', color: '#00a854', fontSize: '0.7rem' }}>
                  Active
                </span>
              </div>

              <div className="row g-3 mb-3">
                <div className="col-6">
                  <div className="p-3 rounded-3" style={{ backgroundColor: '#f6edff' }}>
                    <small className="text-muted d-block mb-1">Present (IN)</small>
                    <div className="fw-bold fs-4 color-official">Live Sync</div>
                  </div>
                </div>
                <div className="col-6">
                  <div className="p-3 rounded-3" style={{ backgroundColor: '#210064' }}>
                    <small className="text-white-50 d-block mb-1">Hostel ID</small>
                    <div className="fw-bold fs-4 text-white">Verified</div>
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2">
                <button className="btn btn-light border text-start p-3 rounded-3 d-flex justify-content-between align-items-center" onClick={() => navigate('/login?type=hosteller')}>
                  <div>
                    <div className="fw-semibold small" style={{ color: '#1e1b2e' }}>Hosteller Sign In</div>
                    <small className="text-muted">Access attendance, hostellers &amp; profile</small>
                  </div>
                  <span className="color-official fw-bold">&rarr;</span>
                </button>
                <button className="btn btn-light border text-start p-3 rounded-3 d-flex justify-content-between align-items-center" onClick={() => navigate('/login?type=hostel')}>
                  <div>
                    <div className="fw-semibold small" style={{ color: '#1e1b2e' }}>Hostel Administration</div>
                    <small className="text-muted">Manage hostellers, requests &amp; settings</small>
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
