import { useState } from 'react'
import { Link } from 'react-router-dom'

const SAMPLE_REGISTER = [
  { room: '101', name: 'Arnab Roy', food: 'Non-Veg', present: true },
  { room: '104', name: 'Priya Das', food: 'Veg', present: true },
  { room: '107', name: 'Sourav Barman', food: 'Non-Veg', present: false },
  { room: '112', name: 'Neha Sharma', food: 'Veg', present: true },
  { room: '115', name: 'Rohit Oraon', food: 'Non-Veg', present: true }
]

export default function HeroSection() {
  const [register, setRegister] = useState(SAMPLE_REGISTER)

  const present = register.filter((r) => r.present)
  const veg = present.filter((r) => r.food === 'Veg').length

  const toggle = (room) =>
    setRegister((rows) => rows.map((r) => (r.room === room ? { ...r, present: !r.present } : r)))

  return (
    <section className="lp-hero">
      <div className="container lp-hero-grid">
        <div>
          <h1>The hostel register, always up to date.</h1>
          <p className="lp-hero-lead">
            hostelLog is the hostel management system for the three campus hostels of Alipurduar
            Government Engineering and Management College (AGEMC). It keeps attendance, fees and
            hosteller records in one place.
          </p>
          <div className="lp-actions">
            <Link to="/register" className="lp-btn lp-btn-light">Create account</Link>
            <Link to="/login" className="lp-btn lp-btn-ghost">Sign in</Link>
          </div>
        </div>

        <div className="lp-register">
          <div className="lp-register-head">
            <div>
              <h2>Today&apos;s register</h2>
              <p>Sample data. Select a status to change it.</p>
            </div>
            <p className="lp-count" aria-live="polite">
              <strong>{present.length}</strong> of {register.length} in hostel
            </p>
          </div>
          <table>
            <thead>
              <tr>
                <th scope="col">Room</th>
                <th scope="col">Hosteller</th>
                <th scope="col" className="lp-col-food">Food</th>
                <th scope="col">Status</th>
              </tr>
            </thead>
            <tbody>
              {register.map((r) => (
                <tr key={r.room} className={r.present ? '' : 'is-out'}>
                  <td>{r.room}</td>
                  <td>{r.name}</td>
                  <td className="lp-col-food">{r.food}</td>
                  <td>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={r.present}
                      aria-label={`${r.name} is in the hostel`}
                      className="lp-switch"
                      onClick={() => toggle(r.room)}
                    >
                      <span>IN</span>
                      <span>OUT</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="lp-register-foot">
            Meals to prepare: <strong>{veg} Veg</strong> and <strong>{present.length - veg} Non-Veg</strong>
          </p>
        </div>
      </div>
    </section>
  )
}
