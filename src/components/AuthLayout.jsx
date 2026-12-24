import { Link } from 'react-router-dom'
import BrandLogo from './BrandLogo'
import '../pages/Auth.css'

const TYPES = [
  ['hosteller', 'Hosteller'],
  ['hostel', 'Hostel administration']
]

export function AccountTypeSwitch({ value, onChange }) {
  return (
    <fieldset className="au-types">
      <legend>Account type</legend>
      {TYPES.map(([type, label]) => (
        <label key={type}>
          <input type="radio" name="account-type" value={type} checked={value === type} onChange={() => onChange(type)} />
          <span>{label}</span>
        </label>
      ))}
    </fieldset>
  )
}

// Form on the left, supporting panel on the right. The accent follows the account type.
export default function AuthLayout({ type, title, intro, error, panel, footer, children }) {
  return (
    <div className={`au au-${type}`}>
      <div className="au-main">
        <header>
          <Link to="/" className="au-home" aria-label="hostelLog home">
            <BrandLogo className="fs-4" />
          </Link>
        </header>
        <main className="au-form">
          <h1>{title}</h1>
          <p className="au-intro">{intro}</p>
          {children}
          {error && <p className="au-error" role="alert">{error}</p>}
          {footer && <div className="au-footer">{footer}</div>}
        </main>
      </div>
      <aside className="au-panel">
        <div>{panel}</div>
        <p className="au-college">Alipurduar Government Engineering and Management College</p>
      </aside>
    </div>
  )
}
