import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import HeroSection from '../components/HeroSection'
import ContactSection from '../components/ContactSection'

const ROLES = [
  {
    badge: 'Hostel Administration',
    title: 'Manage your residence',
    points: [
      'Approve or decline incoming student join requests',
      'Monitor live IN / OUT headcount & food preferences',
      'Set room ranges, fee terms, and bank/UPI QR details',
      'Verify or decline submitted payment proofs'
    ],
    cta: 'Register Hostel',
    route: '/register?type=hostel',
    headerBg: 'linear-gradient(135deg, #701a75 0%, #a21caf 100%)',
    accentColor: '#a21caf',
    btnStyle: { backgroundColor: '#a21caf', color: '#fff', border: 'none' }
  },
  {
    badge: 'Hostellers',
    title: 'Stay synced every day',
    points: [
      'Join your hostel using its unique Hostel ID',
      'Update your live IN / OUT attendance status anytime',
      'View due fees, scan UPI QR, and upload payment proofs',
      'Keep your profile and room details up to date'
    ],
    cta: 'Join as Hosteller',
    route: '/register?type=hosteller',
    headerBg: 'linear-gradient(135deg, #7436f5 0%, #8c52ff 100%)',
    accentColor: '#8c52ff',
    btnStyle: null
  }
]

const FEATURES = [
  {
    title: 'Verified Hostel IDs',
    description: 'Each hostel gets a unique Hostel ID so students join the right residence with OTP verification.'
  },
  {
    title: 'Live IN / OUT Status',
    description: 'Hostellers update their own IN/OUT status and administration sees the live headcount.'
  },
  {
    title: 'Fee Terms & UPI Proofs',
    description: 'Set month-to-month fee terms, share bank or UPI QR details, and verify payment proofs.'
  },
  {
    title: 'Join Request Approvals',
    description: 'Review incoming student requests and approve or decline them from one list.'
  },
  {
    title: 'Email & In-App Alerts',
    description: 'Automatic notifications when join requests, attendance, or fee statuses change.'
  },
  {
    title: 'Separate Portals',
    description: 'Dedicated dashboards for Hostel Administration and Hostellers.'
  }
]

const STEPS = [
  {
    step: '01',
    title: 'Register & verify',
    description: 'Create a Hostel or Hosteller account and verify your email with an OTP.'
  },
  {
    step: '02',
    title: 'Connect with Hostel ID',
    description: 'Hostellers enter their campus Hostel ID to send a join request for approval.'
  },
  {
    step: '03',
    title: 'Manage daily records',
    description: 'Track IN/OUT attendance, manage monthly fees, and keep records up to date.'
  }
]

export default function Landing() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    if (!mobileMenuOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [mobileMenuOpen])

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column" style={{ overflowX: 'clip' }}>
      <nav aria-label="Main navigation" className="hl-nav-blur py-3 fixed-top border-bottom" style={{ borderColor: 'rgba(140, 82, 255, 0.1)' }}>
        <div className="container d-flex align-items-center justify-content-between">
          <div
            className="d-inline-flex align-items-end gap-2"
            style={{ lineHeight: 0, cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            <img src="/favicon.png" alt="hostelLog" style={{ height: '28px', width: '28px', borderRadius: '7px' }} />
            <span className="fw-bold fs-4" style={{ lineHeight: 1 }}>
              <span style={{ color: '#210064' }}>hostel</span>
              <span className="color-official">Log</span>
            </span>
          </div>

          <div className="d-none d-md-flex align-items-center gap-4">
            <a href="#features" className="text-decoration-none text-secondary fw-medium small">
              Features
            </a>
            <a href="#how-it-works" className="text-decoration-none text-secondary fw-medium small">
              How it works
            </a>
            <a href="#contact" className="text-decoration-none text-secondary fw-medium small">
              Contact
            </a>
          </div>

          <div className="d-none d-md-flex align-items-center gap-2">
            <button
              type="button"
              className="btn btn-outline-official btn-sm rounded-3 px-2 px-sm-3 fw-semibold bg-white text-nowrap"
              onClick={() => navigate('/login')}
            >
              Sign in
            </button>
            <button
              type="button"
              className="btn bg-official btn-sm rounded-3 px-2 px-sm-3 fw-semibold text-nowrap"
              onClick={() => navigate('/register')}
            >
              Get started
            </button>
          </div>

          <button
            type="button"
            className="btn btn-link text-dark p-0 border-0 d-md-none"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" viewBox="0 0 16 16">
              <path
                fillRule="evenodd"
                d="M2.5 12a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5m0-4a.5.5 0 0 1 .5-.5h10a.5.5 0 0 1 0 1H3a.5.5 0 0 1-.5-.5"
              />
            </svg>
          </button>
        </div>
      </nav>

      <main className="flex-grow-1" style={{ paddingTop: '64px' }}>
        <HeroSection />

        <section id="roles" className="py-4 py-md-5 bg-white border-bottom" style={{ borderColor: 'rgba(140, 82, 255, 0.1)' }}>
          <div className="container py-2 py-lg-4">
            <div className="mb-4 mb-md-5 text-center text-md-start mx-auto mx-md-0" style={{ maxWidth: '540px' }}>
              <h2 className="fw-bold mb-2" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
                Built for both sides of hostel life
              </h2>
              <p className="text-secondary small mb-0">
                Dedicated workspaces for Hostel Administration and Hostellers.
              </p>
            </div>

            <div className="row g-4">
              {ROLES.map((role) => (
                <div key={role.badge} className="col-12 col-md-6">
                  <div className="card hl-card overflow-hidden h-100">
                    <div className="px-4 py-3 text-white fw-semibold small" style={{ background: role.headerBg }}>
                      {role.badge}
                    </div>
                    <div className="p-4">
                      <h5 className="fw-bold mb-3" style={{ color: '#1e1b2e' }}>
                        {role.title}
                      </h5>
                      <ul className="list-unstyled d-grid gap-2 mb-4">
                        {role.points.map((pt) => (
                          <li key={pt} className="d-flex align-items-start gap-2 small text-secondary">
                            <span className="fw-bold" style={{ color: role.accentColor }}>✓</span>
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        className={`btn rounded-3 px-4 py-2 fw-semibold w-100 w-sm-auto ${role.btnStyle ? '' : 'bg-official'}`}
                        style={role.btnStyle || undefined}
                        onClick={() => navigate(role.route)}
                      >
                        {role.cta}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="py-4 py-md-5">
          <div className="container py-2 py-lg-4">
            <div className="mb-4 mb-md-5 text-center text-md-start mx-auto mx-md-0" style={{ maxWidth: '540px' }}>
              <h2 className="fw-bold mb-2" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
                Everything needed for daily hostel operations
              </h2>
              <p className="text-secondary small mb-0">
                Simple tools that replace manual registers for both hostel administration and students.
              </p>
            </div>

            <div className="row g-3 g-md-4">
              {FEATURES.map((item) => (
                <div key={item.title} className="col-12 col-sm-6 col-lg-4">
                  <div className="hl-feature-card p-4 h-100 bg-white">
                    <h6 className="fw-bold mb-2" style={{ color: '#210064' }}>
                      {item.title}
                    </h6>
                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how-it-works" className="py-4 py-md-5 bg-white border-top border-bottom" style={{ borderColor: 'rgba(140, 82, 255, 0.1)' }}>
          <div className="container py-2 py-lg-4">
            <div className="mb-4 mb-md-5 text-center text-md-start">
              <h2 className="fw-bold mb-2" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
                How it works
              </h2>
              <p className="text-secondary small mb-0">
                Three steps to get your hostel or student account running.
              </p>
            </div>

            <div className="row g-4">
              {STEPS.map((s) => (
                <div key={s.step} className="col-12 col-md-4">
                  <div className="card hl-card p-4 h-100" style={{ borderColor: 'rgba(140, 82, 255, 0.14)' }}>
                    <span
                      className="badge rounded-pill px-3 py-2 fw-bold align-self-start mb-3"
                      style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}
                    >
                      Step {s.step}
                    </span>
                    <h6 className="fw-bold mb-2" style={{ color: '#1e1b2e' }}>
                      {s.title}
                    </h6>
                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>
                      {s.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <ContactSection />
      </main>

      <footer className="bg-white border-top py-4 py-md-5" style={{ borderColor: 'rgba(140, 82, 255, 0.12)' }}>
        <div className="container">
          <div className="d-flex flex-column flex-md-row align-items-center justify-content-between gap-3 pb-3 mb-3 border-bottom" style={{ borderColor: 'rgba(0, 0, 0, 0.06)' }}>
            <div className="text-center text-md-start">
              <div className="d-inline-flex align-items-end gap-2 mb-1" style={{ lineHeight: 0 }}>
                <img src="/favicon.png" alt="hostelLog" style={{ height: '24px', width: '24px', borderRadius: '6px' }} />
                <span className="fw-bold fs-5" style={{ lineHeight: 1 }}>
                  <span style={{ color: '#210064' }}>hostel</span>
                  <span className="color-official">Log</span>
                </span>
              </div>
              <div className="small text-muted">
                Alipurduar Government Engineering &amp; Management College
              </div>
            </div>

            <div className="d-flex flex-wrap align-items-center justify-content-center justify-content-md-end gap-3 py-1 small">
              <a href="#roles" className="text-secondary text-decoration-none">Roles</a>
              <a href="#features" className="text-secondary text-decoration-none">Features</a>
              <a href="#how-it-works" className="text-secondary text-decoration-none">How it works</a>
              <a href="#contact" className="text-secondary text-decoration-none">Contact</a>
              <button type="button" className="btn btn-link p-0 border-0 color-official text-decoration-none small fw-semibold lh-1" onClick={() => navigate('/login')}>Sign in</button>
              <button type="button" className="btn btn-link p-0 border-0 color-official text-decoration-none small fw-semibold lh-1" onClick={() => navigate('/register')}>Get started</button>
            </div>
          </div>

          <div className="d-flex flex-column flex-sm-row align-items-center justify-content-between gap-2 small text-muted">
            <div>© {new Date().getFullYear()} hostelLog. All rights reserved.</div>
            <div>
              Developed by{' '}
              <a
                href="https://www.linkedin.com/in/toumik"
                target="_blank"
                rel="noopener noreferrer"
                className="color-official fw-semibold text-decoration-none"
              >
                Toumik Haque
              </a>
            </div>
          </div>
        </div>
      </footer>

      {mobileMenuOpen && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-md-none"
          style={{ backgroundColor: 'rgba(18, 12, 36, 0.45)', zIndex: 1050 }}
          onClick={() => setMobileMenuOpen(false)}
        >
          <aside
            className="bg-white h-100 p-4 d-flex flex-column justify-content-between shadow-lg"
            style={{ width: '270px', maxWidth: '82vw' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div>
              <div className="d-flex justify-content-between align-items-center pb-3 mb-4 border-bottom">
                <div className="d-inline-flex align-items-center gap-2">
                  <img src="/favicon.png" alt="hostelLog" style={{ height: '24px', width: '24px', borderRadius: '6px' }} />
                  <span className="fw-bold fs-5">
                    <span style={{ color: '#210064' }}>hostel</span>
                    <span className="color-official">Log</span>
                  </span>
                </div>
                <button type="button" className="btn-close" onClick={() => setMobileMenuOpen(false)} />
              </div>
              <div className="d-grid gap-1 mb-4">
                {[
                  ['#roles', 'Roles'],
                  ['#features', 'Features'],
                  ['#how-it-works', 'How it works'],
                  ['#contact', 'Contact']
                ].map(([href, label]) => (
                  <a
                    key={href}
                    href={href}
                    className="text-decoration-none d-flex align-items-center justify-content-between py-2 px-3 rounded-3 fw-semibold small"
                    style={{ color: '#1e1b2e' }}
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>{label}</span>
                    <span className="text-muted">›</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="d-grid gap-2">
              <button
                type="button"
                className="btn btn-outline-official rounded-3 fw-semibold"
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/login')
                }}
              >
                Sign in
              </button>
              <button
                type="button"
                className="btn bg-official rounded-3 fw-semibold"
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/register')
                }}
              >
                Get started
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
