import { useNavigate } from 'react-router-dom'

export default function HeroSection() {
  const navigate = useNavigate()

  return (
    <section
      className="py-5 border-bottom"
      style={{
        background:
          'radial-gradient(circle at 50% 0%, rgba(140, 82, 255, 0.14) 0%, transparent 60%), linear-gradient(180deg, #ffffff 0%, #f6f3fe 100%)',
        borderColor: 'rgba(140, 82, 255, 0.12)'
      }}
    >
      <div className="container py-4 py-lg-5">
        <div className="mx-auto text-center" style={{ maxWidth: '760px' }}>
          <span
            className="d-inline-block rounded-pill px-3 py-2 fw-semibold mb-4 text-wrap lh-sm"
            style={{
              fontSize: '0.78rem',
              backgroundColor: 'var(--hl-primary-soft)',
              color: '#210064',
              border: '1px solid rgba(140, 82, 255, 0.2)'
            }}
          >
            Alipurduar Government Engineering &amp; Management College
          </span>
          <h1
            className="fw-bold mb-4"
            style={{
              color: '#1e1b2e',
              letterSpacing: '-0.03em',
              lineHeight: 1.14,
              fontSize: 'clamp(2.15rem, 4.5vw, 3.5rem)'
            }}
          >
            Hostel{' '}
            <span
              style={{
                background: 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent'
              }}
            >
              attendance, fees,
            </span>{' '}
            and student records in one place.
          </h1>
          <p className="text-secondary mb-4 mb-md-5 mx-auto" style={{ fontSize: '1.06rem', lineHeight: 1.7, maxWidth: '580px' }}>
            Built for AGEMC&apos;s three campus hostels. Onboard students with verified Hostel IDs, track live IN/OUT status, and verify monthly fee proofs without paper registers.
          </p>
          <div className="d-flex flex-column flex-sm-row justify-content-center gap-3 mb-4 pt-1">
            <button
              type="button"
              className="btn bg-official rounded-3 px-4 py-2.5 fw-semibold shadow-sm w-100 w-sm-auto"
              onClick={() => navigate('/register')}
            >
              Create account
            </button>
            <button
              type="button"
              className="btn btn-outline-official rounded-3 px-4 py-2.5 fw-semibold bg-white w-100 w-sm-auto"
              onClick={() => navigate('/login')}
            >
              Sign in
            </button>
          </div>

          <div className="d-flex flex-wrap justify-content-center align-items-center gap-2 gap-sm-3 pt-2 text-muted small">
            <span>OTP-Verified Access</span>
            <span className="d-none d-sm-inline" aria-hidden="true">·</span>
            <span>Live IN / OUT Sync</span>
            <span className="d-none d-sm-inline" aria-hidden="true">·</span>
            <span>UPI &amp; Proof Verification</span>
          </div>
        </div>
      </div>
    </section>
  )
}
