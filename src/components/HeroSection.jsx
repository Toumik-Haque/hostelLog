import { useNavigate } from 'react-router-dom'

export default function HeroSection() {
  const navigate = useNavigate()

  return (
    <section
      className="py-4 py-md-5"
      style={{
        background:
          'radial-gradient(circle at 82% 18%, rgba(140, 82, 255, 0.14) 0%, transparent 48%), radial-gradient(circle at 12% 85%, rgba(33, 0, 100, 0.07) 0%, transparent 45%), linear-gradient(180deg, #ffffff 0%, #f6f3fe 100%)'
      }}
    >
      <div className="container py-3 py-lg-5">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-6 text-center text-lg-start">
            <div
              className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill mb-3 border"
              style={{
                backgroundColor: 'var(--hl-primary-soft)',
                color: 'var(--hl-primary)',
                borderColor: 'rgba(140, 82, 255, 0.22)'
              }}
            >
              <span
                className="rounded-circle"
                style={{ width: '7px', height: '7px', backgroundColor: 'var(--hl-primary)' }}
              />
              <span className="fw-bold small">hostelLog Platform</span>
            </div>

            <h1
              className="fw-bold mb-3 hl-animate-up"
              style={{
                color: '#1e1b2e',
                letterSpacing: '-0.03em',
                lineHeight: 1.12,
                fontSize: 'clamp(1.95rem, 4.3vw, 3.25rem)'
              }}
            >
              Smart hostel attendance, fees &amp; student management.
            </h1>

            <p
              className="text-secondary mb-4 mx-auto mx-lg-0 hl-animate-up hl-delay-1"
              style={{ fontSize: 'clamp(0.95rem, 1.4vw, 1.06rem)', lineHeight: 1.65, maxWidth: '530px' }}
            >
              Built for modern campus hostels. Onboard hostellers with verified Hostel IDs, track live IN/OUT attendance, manage fee records, and handle approvals in real time.
            </p>

            <div className="d-flex flex-column flex-sm-row gap-2 gap-sm-3 justify-content-center justify-content-lg-start mb-4 hl-animate-up hl-delay-2">
              <button
                className="btn bg-official rounded-3 px-4 py-2.5 fw-semibold shadow-sm"
                onClick={() => navigate('/register')}
              >
                Get Started
              </button>
              <button
                className="btn btn-outline-official rounded-3 px-4 py-2.5 fw-semibold bg-white"
                onClick={() => navigate('/login')}
              >
                Sign In
              </button>
            </div>

            <div className="d-flex flex-wrap gap-2 gap-sm-3 justify-content-center justify-content-lg-start text-muted small fw-medium">
              <span className="d-inline-flex align-items-center gap-1">
                <span className="color-official fw-bold">&#10003;</span> OTP Verified
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <span className="color-official fw-bold">&#10003;</span> Real-Time Sync
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <span className="color-official fw-bold">&#10003;</span> Fee Tracking
              </span>
              <span className="d-inline-flex align-items-center gap-1">
                <span className="color-official fw-bold">&#10003;</span> Multi-Hostel Ready
              </span>
            </div>
          </div>

          <div className="col-lg-6 hl-animate-up hl-delay-2">
            <div className="card hl-card p-3 p-sm-4" style={{ borderColor: 'rgba(140, 82, 255, 0.22)' }}>
              <div className="d-flex justify-content-between align-items-center pb-3 mb-3 border-bottom gap-2">
                <div className="d-flex align-items-center gap-2 min-w-0">
                  <img src="/favicon.png" alt="" style={{ height: '26px', width: '26px', borderRadius: '7px', flexShrink: 0 }} />
                  <div className="min-w-0">
                    <div className="fw-bold small text-truncate" style={{ color: '#210064', lineHeight: 1.15 }}>
                      Live Hostel Overview
                    </div>
                    <small className="text-muted d-block text-truncate" style={{ fontSize: '0.72rem' }}>
                      Real-time campus dashboard
                    </small>
                  </div>
                </div>
                <span
                  className="badge rounded-pill px-2.5 py-1 fw-semibold flex-shrink-0 d-inline-flex align-items-center gap-1.5"
                  style={{ backgroundColor: '#ebfff5', color: '#00a854', fontSize: '0.72rem' }}
                >
                  <span className="hl-live-dot" /> Live Sync
                </span>
              </div>

              <div className="row g-2 g-sm-3 mb-3">
                <div className="col-6 col-sm-4">
                  <div className="p-2.5 p-sm-3 rounded-3 h-100" style={{ backgroundColor: '#f6edff' }}>
                    <small className="text-muted d-block mb-1" style={{ fontSize: '0.72rem' }}>
                      Attendance
                    </small>
                    <div className="fw-bold fs-6 color-official">IN / OUT</div>
                  </div>
                </div>
                <div className="col-6 col-sm-4">
                  <div
                    className="p-2.5 p-sm-3 rounded-3 h-100"
                    style={{ backgroundColor: '#f8f9fa', border: '1px solid rgba(33, 0, 100, 0.08)' }}
                  >
                    <small className="text-muted d-block mb-1" style={{ fontSize: '0.72rem' }}>
                      Fee Records
                    </small>
                    <div className="fw-bold fs-6" style={{ color: '#1e1b2e' }}>
                      Tracked
                    </div>
                  </div>
                </div>
                <div className="col-12 col-sm-4">
                  <div className="p-2.5 p-sm-3 rounded-3 h-100" style={{ backgroundColor: '#210064' }}>
                    <small className="text-white-50 d-block mb-1" style={{ fontSize: '0.72rem' }}>
                      Hostel ID
                    </small>
                    <div className="fw-bold fs-6 text-white">Verified</div>
                  </div>
                </div>
              </div>

              <div className="d-grid gap-2">
                <button
                  className="btn btn-light border text-start p-3 rounded-3 d-flex justify-content-between align-items-center hl-portal-btn"
                  onClick={() => navigate('/login?type=hosteller')}
                >
                  <div className="pe-2">
                    <div className="fw-semibold small" style={{ color: '#1e1b2e' }}>
                      Hosteller Sign In
                    </div>
                    <small className="text-muted d-block">View attendance, fee status &amp; hostel profile</small>
                  </div>
                  <span className="color-official fw-bold flex-shrink-0">&rarr;</span>
                </button>
                <button
                  className="btn btn-light border text-start p-3 rounded-3 d-flex justify-content-between align-items-center hl-portal-btn"
                  onClick={() => navigate('/login?type=hostel')}
                >
                  <div className="pe-2">
                    <div className="fw-semibold small" style={{ color: '#1e1b2e' }}>
                      Hostel Administration
                    </div>
                    <small className="text-muted d-block">Manage hostellers, requests, fees &amp; settings</small>
                  </div>
                  <span className="color-official fw-bold flex-shrink-0">&rarr;</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
