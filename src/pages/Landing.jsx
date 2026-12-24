import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import HeroSection from '../components/HeroSection'
import ContactSection from '../components/ContactSection'
import BrandLogo from '../components/BrandLogo'
import './Landing.css'

const NAV_LINKS = [
  ['#features', 'Features'],
  ['#roles', 'Who it is for'],
  ['#how-it-works', 'How it works'],
  ['#questions', 'Questions'],
  ['#contact', 'Contact']
]

const COMPARISON = [
  {
    task: 'Attendance',
    paper: 'Walk the corridors and count who is in.',
    live: 'Hostellers mark themselves IN or OUT, and the headcount updates with them.'
  },
  {
    task: 'Meals',
    paper: 'Ask around before every meal.',
    live: 'See veg counts and who avoids chicken, fish or egg among those present.'
  },
  {
    task: 'Fees',
    paper: 'Match receipts and screenshots by hand.',
    live: 'Each payment arrives with its proof, date and bank reference, ready to verify or decline.'
  },
  {
    task: 'New hostellers',
    paper: 'Collect forms and copy them into the register.',
    live: 'Requests come in from verified email addresses. Approve or decline each one.'
  },
  {
    task: 'Records',
    paper: 'Turn pages to find a room or a phone number.',
    live: 'Room, department, mobile and blood group are kept on each hosteller’s profile.'
  }
]

const ROLES = [
  {
    key: 'hostel',
    title: 'For hostel administration',
    summary: 'Run the hostel from one dashboard.',
    points: [
      'See who is in and who is away',
      'Approve or decline join requests',
      'Set room ranges, fee terms and extra charges',
      'Share bank details or a UPI QR code',
      'Verify payment proofs'
    ],
    cta: 'Register a hostel',
    route: '/register?type=hostel'
  },
  {
    key: 'hosteller',
    title: 'For hostellers',
    summary: 'Handle hostel life from your phone.',
    points: [
      'Mark yourself IN or OUT',
      'Check what you owe, month by month',
      'Pay in full or in part, then upload the proof',
      'Follow each payment until it is verified',
      'Keep your room, contact and food details current'
    ],
    cta: 'Join as a hosteller',
    route: '/register?type=hosteller'
  }
]

const STEPS = [
  {
    title: 'The hostel registers',
    description: 'Administration creates an account and confirms its email with a one-time code.'
  },
  {
    title: 'We activate it',
    description: 'The hostelLog team reviews the hostel and issues its unique Hostel ID.'
  },
  {
    title: 'Hostellers join',
    description: 'Students sign up with that Hostel ID, their roll number and a verified email.'
  },
  {
    title: 'The hostel approves',
    description: 'Administration accepts each request, and the hosteller appears in the live register.'
  }
]

const QUESTIONS = [
  {
    q: 'What do I need to join my hostel?',
    a: 'Your Hostel ID, your roll number and an email address you can open. Ask your hostel administration for the ID.'
  },
  {
    q: 'Does hostelLog collect hostel fees?',
    a: 'No. You pay your hostel directly by bank transfer or UPI, then upload the proof so administration can verify it.'
  },
  {
    q: 'Can I pay part of a fee?',
    a: 'Yes. Enter the amount you paid. Once the payment is verified, the remaining balance shows as due.'
  },
  {
    q: 'I registered but cannot see my hostel yet. Why?',
    a: 'Your hostel has to approve your request first. If it is taking long, contact your hostel administration.'
  },
  {
    q: 'I forgot my password. What now?',
    a: 'Choose the forgot password option on the sign-in page. You will get a one-time code by email to set a new one.'
  }
]

export default function Landing() {
  const menuRef = useRef(null)
  const closeMenu = () => menuRef.current?.close()

  // The menu is for small screens only, so close it if the window grows past that size
  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 992px)')
    const onChange = () => desktop.matches && menuRef.current?.close()
    desktop.addEventListener('change', onChange)
    return () => desktop.removeEventListener('change', onChange)
  }, [])

  return (
    <div className="lp">
      <header className="lp-header">
        <div className="container lp-bar">
          <Link to="/" className="lp-home" aria-label="hostelLog home">
            <BrandLogo className="fs-4" />
          </Link>

          <nav aria-label="Main navigation" className="lp-nav">
            {NAV_LINKS.map(([href, label]) => (
              <a key={href} href={href}>{label}</a>
            ))}
          </nav>

          <div className="lp-bar-actions">
            <Link to="/login" className="lp-link">Sign in</Link>
            <Link to="/register" className="lp-btn lp-btn-primary lp-btn-sm">Create account</Link>
          </div>

          <button
            type="button"
            className="lp-menu-btn"
            aria-haspopup="dialog"
            onClick={() => menuRef.current?.showModal()}
          >
            Menu
          </button>
        </div>
      </header>

      <dialog
        ref={menuRef}
        className="lp-sheet"
        aria-labelledby="lp-sheet-title"
        onClick={(e) => e.target === e.currentTarget && closeMenu()}
      >
        <div className="lp-sheet-body">
          <div className="lp-sheet-head">
            <h2 id="lp-sheet-title">Menu</h2>
            <button type="button" className="lp-menu-btn" onClick={closeMenu}>Close</button>
          </div>
          <nav aria-label="Mobile navigation">
            {NAV_LINKS.map(([href, label]) => (
              <a key={href} href={href} onClick={closeMenu}>{label}</a>
            ))}
          </nav>
          <div className="lp-sheet-actions">
            <Link to="/login" className="lp-btn lp-btn-outline">Sign in</Link>
            <Link to="/register" className="lp-btn lp-btn-primary">Create account</Link>
          </div>
        </div>
      </dialog>

      <main>
        <HeroSection />

        <section id="features" className="lp-section">
          <div className="container">
            <h2>What changes when the paper register goes</h2>
            <table className="lp-compare">
              <thead>
                <tr>
                  <th scope="col">Task</th>
                  <th scope="col">On paper</th>
                  <th scope="col">With hostelLog</th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row) => (
                  <tr key={row.task}>
                    <th scope="row">{row.task}</th>
                    <td data-label="On paper">{row.paper}</td>
                    <td data-label="With hostelLog">{row.live}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section id="roles" className="lp-roles" aria-label="Who it is for">
          {ROLES.map((role) => (
            <div key={role.key} className={`lp-role lp-role-${role.key}`}>
              <div className="lp-role-inner">
                <h2>{role.title}</h2>
                <p className="lp-lead">{role.summary}</p>
                <ul>
                  {role.points.map((point) => <li key={point}>{point}</li>)}
                </ul>
                <Link to={role.route} className="lp-btn lp-btn-role">{role.cta}</Link>
              </div>
            </div>
          ))}
        </section>

        <section id="how-it-works" className="lp-section">
          <div className="container">
            <h2>From sign-up to a live register</h2>
            <ol className="lp-steps">
              {STEPS.map((step) => (
                <li key={step.title}>
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="questions" className="lp-section lp-section-flush">
          <div className="container lp-split">
            <h2>Common questions</h2>
            <div className="lp-faq">
              {QUESTIONS.map((item) => (
                <details key={item.q}>
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <ContactSection />
      </main>

      <footer className="lp-footer">
        <div className="container">
          <div className="lp-footer-top">
            <div>
              <BrandLogo className="fs-5" />
              <p>Alipurduar Government Engineering and Management College</p>
            </div>
            <nav aria-label="Footer navigation">
              {NAV_LINKS.map(([href, label]) => (
                <a key={href} href={href}>{label}</a>
              ))}
            </nav>
          </div>
          <div className="lp-footer-base">
            <span>© {new Date().getFullYear()} hostelLog. All rights reserved.</span>
            <span>
              Developed by{' '}
              <a href="https://www.linkedin.com/in/toumik" target="_blank" rel="noopener noreferrer" className="lp-link">
                Toumik Haque
              </a>
            </span>
          </div>
        </div>
      </footer>
    </div>
  )
}
