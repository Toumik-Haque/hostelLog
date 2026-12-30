import { useState } from 'react'
import { foodCounts } from '../utils/food'
import './Overview.css'

const isIn = (person) => person.hostelStatus === 'IN'

// "10:42 am" for today, "12 Dec" before that
const shortTime = (value) => {
  const date = new Date(value)
  return date.toDateString() === new Date().toDateString()
    ? date.toLocaleTimeString('en-GB', { timeZone: 'Asia/Kolkata', timeStyle: 'short', hour12: true })
    : date.toLocaleDateString('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short' })
}

const ICONS = {
  request: 'M12.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m.5-5v1h1a.5.5 0 0 1 0 1h-1v1a.5.5 0 0 1-1 0v-1h-1a.5.5 0 0 1 0-1h1v-1a.5.5 0 0 1 1 0m-2-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0M2 13c0 1 1 1 1 1h5.256A4.5 4.5 0 0 1 8 12.5a4.5 4.5 0 0 1 1.544-3.393Q8.844 9.002 8 9c-5 0-6 3-6 4',
  payment: 'M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v1h14V4a1 1 0 0 0-1-1zm13 4H1v5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1zM2 10a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1z'
}

function Icon({ name, size }) {
  return <svg width={size} height={size} fill="currentColor" viewBox="0 0 16 16" aria-hidden="true"><path fillRule="evenodd" d={ICONS[name]} /></svg>
}

// The square veg and non-veg marks printed on food packets in India
function FoodMark({ veg }) {
  const color = veg ? '#15803d' : '#9a3412'
  return (
    <svg className="ov-mark" viewBox="0 0 18 18" aria-hidden="true">
      <rect x="1" y="1" width="16" height="16" rx="2" fill="#fff" stroke={color} strokeWidth="2" />
      {veg ? <circle cx="9" cy="9" r="4" fill={color} /> : <path d="M9 4.6 13.4 12.6H4.6z" fill={color} />}
    </svg>
  )
}

function Panel({ title, hint, headerRight, className = '', children }) {
  return (
    <section className={`card hl-card ov-panel ${className}`}>
      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-start gap-2">
        <div>
          <h2 className="ov-h">{title}</h2>
          {hint && <p className="ov-hint">{hint}</p>}
        </div>
        {headerRight}
      </div>
      <div className="ov-body">{children}</div>
    </section>
  )
}

function LiveAttendance({ title, people, onOpen }) {
  const total = people.length
  const present = people.filter(isIn).length
  const absent = total - present
  const share = total ? (present / total) * 100 : 0
  // Never round to 0% or 100% while someone is on the other side
  const percent = present && absent ? Math.min(99, Math.max(1, Math.round(share))) : share
  const gap = present && absent ? 1.5 : 0
  const arc = (start, length) => ({ strokeDasharray: `${Math.max(length - gap, 0.5)} 100`, strokeDashoffset: -(start + gap / 2) })

  return (
    <Panel title={title} hint={total ? `${total} hosteller${total === 1 ? '' : 's'} in total` : 'No hostellers yet'}>
      <div className="ov-live">
        <div className="ov-ring">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            {total === 0 && <circle cx="50" cy="50" r="44" />}
            {present > 0 && <circle cx="50" cy="50" r="44" pathLength="100" className="is-present" style={arc(0, share)} />}
            {absent > 0 && <circle cx="50" cy="50" r="44" pathLength="100" className="is-absent" style={arc(share, 100 - share)} />}
          </svg>
          <div><span className="ov-big">{percent}%</span><small>present</small></div>
        </div>
        <div className="ov-keys">
          {[['Present', 'IN', present], ['Absent', 'OUT', absent]].map(([label, status, count]) => (
            <button key={status} type="button" className="ov-key" onClick={() => onOpen('hostellers', status)}>
              <span className={`ov-dot ${status === 'IN' ? 'is-in' : ''}`} />
              {label}
              <strong>{count}</strong>
              <svg width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5.5 2.5 5.5 5.5-5.5 5.5" /></svg>
            </button>
          ))}
        </div>
      </div>
    </Panel>
  )
}

function Food({ people, className = '' }) {
  const all = foodCounts(people)
  const present = foodCounts(people.filter(isIn))
  return (
    <Panel title="Food preference" hint="Present now, out of everyone" className={`ov-foodpanel ${className}`}>
      <dl className="ov-food">
        {Object.keys(all).map((label) => (
          <div key={label}>
            <dt>
              {label === 'Veg' && <FoodMark veg />}
              {label === 'Non-Veg' && <FoodMark />}
              {label}
            </dt>
            <dd><strong>{present[label]}</strong> of {all[label]}</dd>
          </div>
        ))}
      </dl>
    </Panel>
  )
}

export function CurrentTermFeesPanel({ hostel, students, feePayments = [] }) {
  const terms = hostel.feeTerms || []
  const defaultTerm = terms.length ? terms[terms.length - 1] : null
  const [selectedTermId, setSelectedTermId] = useState('')
  const activeTerm = terms.find((t) => String(t._id) === String(selectedTermId)) || defaultTerm
  const currentTermFee = activeTerm
    ? Number(activeTerm.amount || 0) + (activeTerm.additionalAmounts || []).reduce((a, x) => a + Number(x.amount || 0), 0)
    : 0
  const isSelectedTermPayment = (fp) =>
    fp.status === 'paid' &&
    activeTerm &&
    (fp.items || []).some(
      (it) => String(it.feeTermId) === String(activeTerm._id) || it.term === activeTerm.term
    )
  const totalCollected = feePayments
    .filter(isSelectedTermPayment)
    .reduce((s, fp) => s + Number(fp.paidAmount || 0), 0)
  const totalDue = currentTermFee <= 0
    ? 0
    : students.reduce((sum, st) => {
      const paid = feePayments
        .filter((fp) => isSelectedTermPayment(fp) && String(fp.studentId?._id || fp.studentId) === String(st._id))
        .reduce((s, fp) => s + Number(fp.paidAmount || 0), 0)
      return sum + Math.max(0, currentTermFee - paid)
    }, 0)

  return (
    <Panel
      title="Current term fees"
      hint={activeTerm?.term ? `Term: ${activeTerm.term}` : 'No fee terms configured'}
      headerRight={
        terms.length > 0 && (
          <select
            className="form-select form-select-sm w-auto rounded-3"
            aria-label="Select fee term"
            value={activeTerm?._id || ''}
            onChange={(e) => setSelectedTermId(e.target.value)}
          >
            {[...terms].reverse().map((ft) => (
              <option key={ft._id} value={ft._id}>
                {ft.term}
              </option>
            ))}
          </select>
        )
      }
    >
      <div className="d-grid gap-2 small">
        <div className="d-flex justify-content-between align-items-center py-1 border-bottom">
          <span className="text-muted">Total Collected</span>
          <strong className="text-success">₹{totalCollected}</strong>
        </div>
        <div className="d-flex justify-content-between align-items-center py-1 border-bottom">
          <span className="text-muted">Total Due</span>
          <strong className="text-danger">₹{totalDue}</strong>
        </div>
        <div className="d-flex justify-content-between align-items-center py-1 border-bottom">
          <span className="text-muted">Per Hosteller</span>
          <strong style={{ color: '#1e1b2e' }}>₹{currentTermFee}</strong>
        </div>
        <div className="d-flex justify-content-between align-items-center py-1">
          <span className="text-muted">Total Expected</span>
          <strong className="color-official">₹{currentTermFee * students.length}</strong>
        </div>
      </div>
    </Panel>
  )
}

export function HostelOverview({ hostel, students, feePayments = [], joinRequests, feeProofs, onOpen }) {
  const latest = students
    .filter((s) => s.lastStatusChange)
    .sort((a, b) => new Date(b.lastStatusChange) - new Date(a.lastStatusChange))
    .slice(0, 5)

  const terms = hostel.feeTerms || []
  const defaultTerm = terms.length ? terms[terms.length - 1] : null
  const [selectedTermId, setSelectedTermId] = useState('')
  const activeTerm = terms.find((t) => String(t._id) === String(selectedTermId)) || defaultTerm
  const currentTermFee = activeTerm
    ? Number(activeTerm.amount || 0) + (activeTerm.additionalAmounts || []).reduce((a, x) => a + Number(x.amount || 0), 0)
    : 0
  const isSelectedTermPayment = (fp) =>
    fp.status === 'paid' &&
    activeTerm &&
    (fp.items || []).some(
      (it) => String(it.feeTermId) === String(activeTerm._id) || it.term === activeTerm.term
    )
  const totalCollected = feePayments
    .filter(isSelectedTermPayment)
    .reduce((s, fp) => s + Number(fp.paidAmount || 0), 0)
  const totalDue = currentTermFee <= 0
    ? 0
    : students.reduce((sum, st) => {
      const paid = feePayments
        .filter((fp) => isSelectedTermPayment(fp) && String(fp.studentId?._id || fp.studentId) === String(st._id))
        .reduce((s, fp) => s + Number(fp.paidAmount || 0), 0)
      return sum + Math.max(0, currentTermFee - paid)
    }, 0)

  return (
    <div className="ov">
      <div className="card hl-card p-4 ov-banner" style={{ background: 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)', color: '#fff' }}>
        <div>
          {hostel.hostelLogId && (
            <span className="badge bg-white text-dark rounded-pill px-3 py-2 mb-2 d-inline-block fw-semibold">
              Hostel ID: {hostel.hostelLogId}
            </span>
          )}
          <h3 className="fw-bold mb-1 mt-1">{hostel.name}</h3>
          <div className="text-white-50 small">{hostel.email}</div>
        </div>
      </div>

      <LiveAttendance title="Attendance now" people={students} onOpen={onOpen} />

      <div className="ov-tasks">
        {[
          ['requests', 'request', 'Join requests', 'Hostellers asking to join', joinRequests],
          ['fees', 'payment', 'Payment proofs', 'Fees waiting to be verified', feeProofs]
        ].map(([tab, icon, label, hint, count]) => (
          <button key={tab} type="button" className="card hl-card flex-row ov-task" onClick={() => onOpen(tab)}>
            <span className="ov-icon"><Icon name={icon} size={21} /></span>
            <span><strong>{label}</strong><small>{hint}</small></span>
            <span className={`ov-n ${count ? 'is-waiting' : ''}`}>{count}</span>
          </button>
        ))}
      </div>

      <Food people={students} />

      <CurrentTermFeesPanel hostel={hostel} students={students} feePayments={feePayments} />

      <Panel title="Latest attendance" hint="The most recent changes in your hostel">
        {latest.length === 0 ? (
          <p className="ov-empty">
            {students.length ? 'Changes appear here when hostellers are marked present or absent.' : 'No hostellers yet. Share your Hostel ID so they can send a join request.'}
          </p>
        ) : (
          <ul className="ov-list">
            {latest.map((s) => (
              <li key={s._id}>
                <span className="ov-face" aria-hidden="true">{s.profilePhoto ? <img src={s.profilePhoto} alt="" /> : s.name?.charAt(0).toUpperCase()}</span>
                <span className="ov-who"><strong>{s.name}</strong>{s.roomNo && <small>Room {s.roomNo}</small>}</span>
                <span className="ov-when">
                  <span className={`ov-pill ${isIn(s) ? 'is-in' : ''}`}>{isIn(s) ? 'Present' : 'Absent'}</span>
                  <small>{shortTime(s.lastStatusChange)}</small>
                </span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </div>
  )
}

export function YourAttendanceCard({ student, toggling, onToggle, onSchedule }) {
  const present = isIn(student)
  const updatedBy = student.lastUpdatedBy === 'me' ? 'you' : student.lastUpdatedBy === 'hostel' ? 'your hostel' : student.lastUpdatedBy

  return (
    <Panel title="Your attendance">
      <div className={`ov-toggle ${present ? 'is-in' : ''}`} role="group" aria-label="Your attendance" aria-busy={toggling}>
        {[['Present', true], ['Absent', false]].map(([label, value]) => (
          <button
            key={label}
            type="button"
            aria-pressed={present === value}
            disabled={toggling}
            onClick={() => { if (present !== value) onToggle() }}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="ov-since">
        {toggling
          ? 'Updating...'
          : student.lastStatusChange
            ? `Since ${new Date(student.lastStatusChange).toLocaleString('en-GB', { timeZone: 'Asia/Kolkata', day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}${updatedBy ? `, marked by ${updatedBy}` : ''}`
            : 'Mark yourself present when you are in the hostel.'}
      </p>
      {onSchedule && (
        <button
          type="button"
          className="btn btn-light border-0 w-100 mt-3 pt-2 border-top rounded-0 d-flex align-items-center justify-content-between small fw-semibold color-official bg-transparent px-0"
          onClick={onSchedule}
        >
          <span className="d-inline-flex align-items-center gap-2">
            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16" aria-hidden="true">
              <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z" />
              <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0" />
            </svg>
            <span>Schedule next attendance</span>
          </span>
          <span aria-hidden="true">&gt;</span>
        </button>
      )}
    </Panel>
  )
}

export function HostellerOverview({ student, hostel, hostellers, toggling, onToggle, onPhoto, onOpen }) {
  const present = isIn(student)
  const updatedBy = student.lastUpdatedBy === 'me' ? 'you' : student.lastUpdatedBy === 'hostel' ? 'your hostel' : student.lastUpdatedBy

  return (
    <div className="ov">
      <div className="card hl-card p-4 ov-banner" style={{ background: 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)', color: '#fff' }}>
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div>
            <span className="badge bg-white text-dark rounded-pill px-3 py-2 mb-2 d-inline-block fw-semibold">
              Hosteller ID: {student.rollNo}
            </span>
            <h3 className="fw-bold mb-1 mt-1">
              Welcome, {(() => {
                const parts = (student.name || '').trim().split(/\s+/)
                return parts[0]?.length === 2 && parts[1] ? parts[1] : parts[0]
              })()}
            </h3>
            <div className="text-white-50 small">
              <div>{hostel?.name || 'Hostel'}</div>
              <div>Hostel ID: <strong className="text-white">{student.hostelLogId}</strong></div>
            </div>
          </div>
          <div
            className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden m-0"
            style={{ width: '64px', height: '64px', backgroundColor: 'rgba(255,255,255,0.16)', border: '2px solid rgba(255,255,255,0.35)', cursor: 'pointer' }}
            title="View profile photo"
            onClick={onPhoto}
          >
            {student.profilePhoto ? (
              <img src={student.profilePhoto} alt={student.name} className="w-100 h-100 object-fit-cover" />
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
              </svg>
            )}
          </div>
        </div>
      </div>

      <YourAttendanceCard
        student={student}
        toggling={toggling}
        onToggle={onToggle}
        onSchedule={() => onOpen('attendance')}
      />

      <LiveAttendance title="Hostel now" people={hostellers} onOpen={onOpen} />

      <Food people={hostellers} className="ov-tall" />
    </div>
  )
}
