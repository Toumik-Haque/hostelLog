import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import HeroSection from '../components/HeroSection'
import ContactSection from '../components/ContactSection'

export default function Landing() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column overflow-x-hidden">
      <nav className="bg-white border-bottom py-3 sticky-top">
        <div className="container d-flex align-items-center justify-content-between">
          <div className="d-inline-flex align-items-end gap-2" style={{ lineHeight: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
            <img src="/favicon.png" alt="hostelLog" style={{ height: '28px', width: '28px', borderRadius: '7px' }} />
            <span className="fw-bold fs-4" style={{ lineHeight: 1 }}>
              <span style={{ color: '#210064' }}>hostel</span><span className="color-official">Log</span>
            </span>
          </div>

          <div className="d-none d-md-flex align-items-center gap-4">
            <a href="#features" className="text-decoration-none text-secondary fw-semibold small">Features</a>
            <a href="#contact" className="text-decoration-none text-secondary fw-semibold small">Contact</a>
          </div>

          <div className="d-none d-md-flex gap-2">
            <button className="btn btn-outline-official btn-sm rounded-3 px-3 fw-semibold bg-white" onClick={() => navigate('/login')}>Sign In</button>
            <button className="btn bg-official btn-sm rounded-3 px-3 fw-semibold" onClick={() => navigate('/register')}>Sign Up</button>
          </div>

          <button
            type="button"
            className="btn btn-link text-dark p-0 border-0 d-md-none"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
              <path fillRule="evenodd" d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"/>
            </svg>
          </button>
        </div>
      </nav>

      <main className="flex-grow-1">
        <HeroSection />

        {/* Platform Capabilities */}
        <section id="features" className="py-5 bg-white border-top border-bottom" style={{ borderColor: 'rgba(140, 82, 255, 0.1)' }}>
          <div className="container py-lg-3">
            <div className="row g-4">
              <div className="col-md-4">
                <div className="p-4 rounded-4 h-100" style={{ backgroundColor: '#faf9fc', border: '1px solid rgba(33, 0, 100, 0.08)' }}>
                  <span className="badge rounded-pill mb-3 px-3 py-2" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>01 • Onboarding</span>
                  <h5 className="fw-bold mb-2" style={{ color: '#1e1b2e' }}>Verified Hostel IDs</h5>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.6 }}>
                    Every approved hostel receives a unique Hostel ID so hostellers join the right campus residence with OTP verification.
                  </p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="p-4 rounded-4 h-100" style={{ backgroundColor: '#faf9fc', border: '1px solid rgba(33, 0, 100, 0.08)' }}>
                  <span className="badge rounded-pill mb-3 px-3 py-2" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>02 • Attendance</span>
                  <h5 className="fw-bold mb-2" style={{ color: '#1e1b2e' }}>Live Present &amp; Absent</h5>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.6 }}>
                    Track real-time IN/OUT status for every approved hosteller from both the Hostel Administration and Student dashboards.
                  </p>
                </div>
              </div>
              <div className="col-md-4">
                <div className="p-4 rounded-4 h-100" style={{ backgroundColor: '#faf9fc', border: '1px solid rgba(33, 0, 100, 0.08)' }}>
                  <span className="badge rounded-pill mb-3 px-3 py-2" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>03 • Notifications</span>
                  <h5 className="fw-bold mb-2" style={{ color: '#1e1b2e' }}>Instant Email Alerts</h5>
                  <p className="text-muted small mb-0" style={{ lineHeight: 1.6 }}>
                    Automated email updates whenever a hostel or hosteller request is approved or declined, keeping everyone informed.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <ContactSection />
      </main>

      <footer className="bg-white border-top pt-5 pb-4 mt-auto">
        <div className="container">
          <div className="row g-4 pb-4 border-bottom">
            <div className="col-md-5">
              <div className="d-inline-flex align-items-end gap-2 mb-2" style={{ lineHeight: 0, cursor: 'pointer' }} onClick={() => navigate('/')}>
                <img src="/favicon.png" alt="hostelLog" style={{ height: '24px', width: '24px', borderRadius: '6px' }} />
                <span className="fw-bold fs-5" style={{ lineHeight: 1 }}>
                  <span style={{ color: '#210064' }}>hostel</span><span className="color-official">Log</span>
                </span>
              </div>
              <p className="text-muted small mb-0" style={{ maxWidth: '320px' }}>
                Modern hostel attendance, verified onboarding, and student management built for campuses.
              </p>
            </div>

            <div className="col-12 col-sm-6 col-md-3">
              <h6 className="fw-bold small text-uppercase text-muted mb-3">Portals</h6>
              <ul className="list-unstyled small d-grid gap-2 mb-0">
                <li><span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/login?type=hosteller')}>Hosteller Sign In</span></li>
                <li><span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/login?type=hostel')}>Hostel Sign In</span></li>
                <li><span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/register')}>Sign Up</span></li>
                <li><span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin-login')}>Admin</span></li>
              </ul>
            </div>

            <div className="col-12 col-sm-6 col-md-4">
              <h6 className="fw-bold small text-uppercase text-muted mb-3">Support</h6>
              <ul className="list-unstyled small d-grid gap-2 mb-0">
                <li><a href="mailto:hostellog.india@gmail.com" className="text-secondary text-decoration-none">hostellog.india@gmail.com</a></li>
              </ul>
            </div>
          </div>

          <div className="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-muted">
            <span>&copy; {new Date().getFullYear()} hostelLog. All rights reserved.</span>
            <span>
              Developed by{' '}
              <a href="https://www.linkedin.com/in/toumik" target="_blank" rel="noreferrer" className="color-official fw-semibold text-decoration-none">
                Toumik Haque
              </a>
            </span>
          </div>
        </div>
      </footer>

      {/* Mobile Side Nav Drawer */}
      {mobileMenuOpen && (
        <div
          className="d-md-none position-fixed"
          style={{ inset: 0, height: '100dvh', backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1065 }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="bg-white p-4 d-flex flex-column justify-content-between shadow-lg"
            style={{ width: '280px', height: '100dvh', borderTopRightRadius: '20px', borderBottomRightRadius: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
                <div className="d-inline-flex align-items-center gap-2">
                  <img src="/favicon.png" alt="hostelLog" style={{ height: '24px', width: '24px', borderRadius: '6px' }} />
                  <span className="fw-bold fs-5"><span style={{ color: '#210064' }}>hostel</span><span className="color-official">Log</span></span>
                </div>
                <button type="button" className="btn-close" onClick={() => setMobileMenuOpen(false)} />
              </div>
              <small className="text-uppercase text-muted fw-bold d-block mb-2" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>Navigation</small>
              <div className="d-grid gap-2">
                <a href="#features" className="btn btn-light border-0 text-start rounded-3 px-3 py-2 fw-semibold text-dark" onClick={() => setMobileMenuOpen(false)}>Features</a>
                <a href="#contact" className="btn btn-light border-0 text-start rounded-3 px-3 py-2 fw-semibold text-dark" onClick={() => setMobileMenuOpen(false)}>Contact</a>
              </div>
            </div>
            <div className="p-3 rounded-4 d-grid gap-2" style={{ backgroundColor: '#f6f3fe' }}>
              <button className="btn btn-outline-official rounded-3 fw-semibold bg-white" onClick={() => { setMobileMenuOpen(false); navigate('/login') }}>Sign In</button>
              <button className="btn bg-official rounded-3 fw-semibold shadow-sm" onClick={() => { setMobileMenuOpen(false); navigate('/register') }}>Sign Up</button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
