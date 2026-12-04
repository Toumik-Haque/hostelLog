import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import HeroSection from '../components/HeroSection'
import ContactSection from '../components/ContactSection'

const FEATURES = [
  {
    tag: 'Onboarding',
    title: 'Verified Hostel IDs',
    description:
      'Every approved hostel receives a unique Hostel ID so hostellers join the right campus residence with OTP verification.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="m9 12 2 2 4-4" />
      </svg>
    )
  },
  {
    tag: 'Attendance',
    title: 'Live IN / OUT Tracking',
    description:
      'Track real-time Present and Absent status for every approved hosteller from both Administration and Student dashboards.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polyline points="12 6 12 12 16 14" />
      </svg>
    )
  },
  {
    tag: 'Finance',
    title: 'Fee Management',
    description:
      'Organize hostel fee records, monitor payment status, and keep hostellers informed with transparent billing.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="5" width="20" height="14" rx="2" />
        <line x1="2" y1="10" x2="22" y2="10" />
      </svg>
    )
  },
  {
    tag: 'Approvals',
    title: 'Request Workflows',
    description:
      'Review incoming hosteller join requests in one place and approve or decline with a single click.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <polyline points="16 11 18 13 22 9" />
      </svg>
    )
  },
  {
    tag: 'Alerts',
    title: 'Real-Time Notifications',
    description:
      'Instant in-app notifications and automated email updates whenever requests, attendance, or statuses change.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
        <path d="M13.73 21a2 2 0 0 1-3.46 0" />
      </svg>
    )
  },
  {
    tag: 'Access',
    title: 'Role-Based Portals',
    description:
      'Dedicated workspaces for Hostel Administration and Hostellers, plus a central Admin portal for platform oversight.',
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
      </svg>
    )
  }
]

const STEPS = [
  {
    step: '01',
    title: 'Register & Verify',
    description: 'Sign up as a Hostel or Hosteller and verify your email with a quick OTP.'
  },
  {
    step: '02',
    title: 'Connect via Hostel ID',
    description: 'Hostellers enter their campus Hostel ID to send a join request for approval.'
  },
  {
    step: '03',
    title: 'Track & Manage Live',
    description: 'Monitor IN/OUT attendance, manage fees, and stay synced with real-time updates.'
  }
]

export default function Landing() {
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    const els = document.querySelectorAll('.hl-reveal')
    if (!els.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible')
          } else {
            entry.target.classList.remove('is-visible')
          }
        })
      },
      { threshold: 0.1, rootMargin: '0px 0px -20px 0px' }
    )
    els.forEach((el) => observer.observe(el))
    return () => observer.disconnect()
  }, [])

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column overflow-x-hidden">
      <nav className="hl-nav-blur py-3 sticky-top">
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
            <a href="#features" className="text-decoration-none text-secondary fw-semibold small">
              Features
            </a>
            <a href="#how-it-works" className="text-decoration-none text-secondary fw-semibold small">
              How It Works
            </a>
            <a href="#contact" className="text-decoration-none text-secondary fw-semibold small">
              Contact
            </a>
          </div>

          <div className="d-none d-md-flex gap-2">
            <button
              className="btn btn-outline-official btn-sm rounded-3 px-3 fw-semibold bg-white"
              onClick={() => navigate('/login')}
            >
              Sign In
            </button>
            <button
              className="btn bg-official btn-sm rounded-3 px-3 fw-semibold"
              onClick={() => navigate('/register')}
            >
              Sign Up
            </button>
          </div>

          <button
            type="button"
            className="btn btn-link text-dark p-0 border-0 d-md-none"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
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

      <main className="flex-grow-1">
        <HeroSection />

        {/* Platform Capabilities */}
        <section id="features" className="py-4 py-md-5 bg-white border-top border-bottom" style={{ borderColor: 'rgba(140, 82, 255, 0.1)' }}>
          <div className="container py-3 py-lg-4">
            <div className="text-center mx-auto mb-4 mb-md-5 hl-reveal" style={{ maxWidth: '620px' }}>
              <p className="text-uppercase fw-bold small mb-2 color-official" style={{ letterSpacing: '0.08em' }}>
                Platform Capabilities
              </p>
              <h2 className="fw-bold mb-2" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
                Everything your campus hostel needs
              </h2>
              <p className="text-secondary small mb-0" style={{ lineHeight: 1.6 }}>
                Designed to replace manual registers with a fast, verified, and real-time digital workflow.
              </p>
            </div>

            <div className="row g-3 g-md-4">
              {FEATURES.map((item, idx) => (
                <div
                  className="col-12 col-sm-6 col-lg-4 hl-reveal"
                  style={{ transitionDelay: `${(idx % 3) * 70}ms` }}
                  key={item.title}
                >
                  <div className="hl-feature-card p-4 h-100">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                      <div className="hl-icon-box">{item.icon}</div>
                      <span
                        className="badge rounded-pill px-3 py-1.5 fw-semibold"
                        style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)', fontSize: '0.72rem' }}
                      >
                        {item.tag}
                      </span>
                    </div>
                    <h5 className="fw-bold mb-2" style={{ color: '#1e1b2e' }}>
                      {item.title}
                    </h5>
                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="py-4 py-md-5">
          <div className="container py-3 py-lg-4">
            <div className="text-center mx-auto mb-4 mb-md-5 hl-reveal" style={{ maxWidth: '560px' }}>
              <p className="text-uppercase fw-bold small mb-2 color-official" style={{ letterSpacing: '0.08em' }}>
                How It Works
              </p>
              <h2 className="fw-bold mb-2" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
                Up and running in minutes
              </h2>
              <p className="text-secondary small mb-0">
                Simple onboarding for both hostel administrators and hostellers.
              </p>
            </div>

            <div className="row g-3 g-md-4 mb-4 mb-md-5">
              {STEPS.map((item, idx) => (
                <div
                  className="col-12 col-md-4 hl-reveal"
                  style={{ transitionDelay: `${idx * 80}ms` }}
                  key={item.step}
                >
                  <div className="card hl-card p-4 h-100">
                    <div className="hl-step-badge mb-3">{item.step}</div>
                    <h5 className="fw-bold mb-2" style={{ color: '#1e1b2e' }}>
                      {item.title}
                    </h5>
                    <p className="text-muted small mb-0" style={{ lineHeight: 1.65 }}>
                      {item.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Card */}
            <div
              className="card hl-card p-4 p-md-5 hl-reveal"
              style={{ borderLeft: '4px solid var(--hl-primary)' }}
            >
              <div className="row align-items-center g-3 g-md-4">
                <div className="col-lg-8 text-center text-lg-start">
                  <h4 className="fw-bold mb-1" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
                    Ready to set up your hostel?
                  </h4>
                  <p className="mb-0 text-secondary small" style={{ fontSize: '0.95rem' }}>
                    Create your hostel or hosteller account in under a minute.
                  </p>
                </div>
                <div className="col-lg-4 d-flex flex-column flex-sm-row justify-content-center justify-content-lg-end gap-2">
                  <button
                    className="btn bg-official fw-semibold rounded-3 px-4 py-2.5"
                    onClick={() => navigate('/register')}
                  >
                    Get Started
                  </button>
                  <button
                    className="btn btn-outline-official fw-semibold rounded-3 px-4 py-2.5 bg-white"
                    onClick={() => navigate('/login')}
                  >
                    Sign In
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="hl-reveal">
          <ContactSection />
        </div>
      </main>

      <footer className="bg-white border-top pt-5 pb-4 mt-auto">
        <div className="container">
          <div className="row g-4 pb-4 border-bottom">
            <div className="col-md-5">
              <div
                className="d-inline-flex align-items-end gap-2 mb-2"
                style={{ lineHeight: 0, cursor: 'pointer' }}
                onClick={() => navigate('/')}
              >
                <img src="/favicon.png" alt="hostelLog" style={{ height: '24px', width: '24px', borderRadius: '6px' }} />
                <span className="fw-bold fs-5" style={{ lineHeight: 1 }}>
                  <span style={{ color: '#210064' }}>hostel</span>
                  <span className="color-official">Log</span>
                </span>
              </div>
              <p className="text-muted small mb-0" style={{ maxWidth: '340px', lineHeight: 1.6 }}>
                Hostel attendance, fee tracking, and student management built for the 3 hostels of Alipurduar Govt. Engineering and Management College.
              </p>
            </div>

            <div className="col-6 col-md-3">
              <h6 className="fw-bold small text-uppercase text-muted mb-3">Portals</h6>
              <ul className="list-unstyled small d-grid gap-2 mb-0">
                <li>
                  <span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/login?type=hosteller')}>
                    Hosteller Sign In
                  </span>
                </li>
                <li>
                  <span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/login?type=hostel')}>
                    Hostel Sign In
                  </span>
                </li>
                <li>
                  <span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/register')}>
                    Sign Up
                  </span>
                </li>
                <li>
                  <span className="text-secondary" style={{ cursor: 'pointer' }} onClick={() => navigate('/admin-login')}>
                    Admin
                  </span>
                </li>
              </ul>
            </div>

            <div className="col-6 col-md-4">
              <h6 className="fw-bold small text-uppercase text-muted mb-3">Support</h6>
              <ul className="list-unstyled small d-grid gap-2 mb-0">
                <li>
                  <a href="mailto:hostellog.india@gmail.com" className="text-secondary text-decoration-none text-break">
                    hostellog.india@gmail.com
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-3 d-flex flex-column flex-sm-row justify-content-between align-items-center gap-2 small text-muted text-center text-sm-start">
            <span>&copy; {new Date().getFullYear()} hostelLog. All rights reserved.</span>
            <span>
              Developed by{' '}
              <a
                href="https://www.linkedin.com/in/toumik"
                target="_blank"
                rel="noreferrer"
                className="color-official fw-semibold text-decoration-none"
              >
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
            style={{ width: '280px', maxWidth: '85vw', height: '100dvh', borderTopRightRadius: '20px', borderBottomRightRadius: '20px' }}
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
              <small className="text-uppercase text-muted fw-bold d-block mb-2" style={{ fontSize: '0.7rem', letterSpacing: '0.08em' }}>
                Navigation
              </small>
              <div className="d-grid gap-2 mb-4">
                <a
                  href="#features"
                  className="btn btn-light text-start rounded-3 fw-semibold"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Features
                </a>
                <a
                  href="#how-it-works"
                  className="btn btn-light text-start rounded-3 fw-semibold"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  How It Works
                </a>
                <a
                  href="#contact"
                  className="btn btn-light text-start rounded-3 fw-semibold"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Contact
                </a>
              </div>
            </div>

            <div className="d-grid gap-2">
              <button
                className="btn btn-outline-official rounded-3 fw-semibold"
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/login')
                }}
              >
                Sign In
              </button>
              <button
                className="btn bg-official rounded-3 fw-semibold"
                onClick={() => {
                  setMobileMenuOpen(false)
                  navigate('/register')
                }}
              >
                Sign Up
              </button>
            </div>
          </aside>
        </div>
      )}
    </div>
  )
}
