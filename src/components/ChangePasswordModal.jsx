import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/api'
import PasswordInput from './PasswordInput'

const MIN_LENGTH = 6

const FIELDS = [
  { name: 'currentPassword', label: 'Current password', autoComplete: 'current-password' },
  { name: 'newPassword', label: 'New password', autoComplete: 'new-password', hint: `Use at least ${MIN_LENGTH} characters.` },
  { name: 'confirmPassword', label: 'Confirm new password', autoComplete: 'new-password' }
]

const validate = ({ currentPassword, newPassword, confirmPassword }) => {
  const errors = {}
  if (!currentPassword) errors.currentPassword = 'Enter your current password.'
  if (newPassword.length < MIN_LENGTH) errors.newPassword = `Use at least ${MIN_LENGTH} characters.`
  else if (newPassword === currentPassword) errors.newPassword = 'Choose a password different from your current one.'
  if (!confirmPassword) errors.confirmPassword = 'Enter the new password again.'
  else if (newPassword !== confirmPassword) errors.confirmPassword = 'The two passwords do not match.'
  return errors
}

// Render it only while open, so typed passwords are forgotten when it closes
export default function ChangePasswordModal({ token, onClose }) {
  const [form, setForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && !saving && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [saving, onClose])

  const update = (name) => (e) => {
    setForm((f) => ({ ...f, [name]: e.target.value }))
    setErrors((prev) => ({ ...prev, [name]: undefined, form: undefined }))
  }

  const submit = async (e) => {
    e.preventDefault()
    const found = validate(form)
    setErrors(found)
    const first = FIELDS.find((f) => found[f.name])
    if (first) return document.getElementById(`change-${first.name}`)?.focus()
    setSaving(true)
    try {
      const res = await api.put('/v2/auth/change-password', form, { headers: { Authorization: `Bearer ${token}` } })
      toast.success(res.data.message)
      onClose()
    } catch (err) {
      const { message, field } = err.response?.data || {}
      setErrors({ [field || 'form']: message || 'We could not update your password. Check your connection and try again.' })
      setSaving(false)
    }
  }

  return (
    <div
      className="modal d-block overflow-auto"
      style={{ backgroundColor: 'rgba(18, 12, 36, 0.65)', zIndex: 1080 }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="change-password-title"
      onMouseDown={(e) => !e.target.closest('.modal-content') && !saving && onClose()}
    >
      <div className="modal-dialog modal-dialog-centered mx-auto px-3" style={{ maxWidth: '452px' }}>
        <div className="modal-content hl-card p-4">
          <div className="d-flex align-items-start gap-3 mb-4">
            <div className="flex-grow-1">
              <h5 id="change-password-title" className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>Change password</h5>
              <p className="text-muted small mb-0">Use the new password the next time you sign in.</p>
            </div>
            <button type="button" className="btn-close flex-shrink-0" aria-label="Close" disabled={saving} onClick={onClose} />
          </div>

          <form onSubmit={submit} noValidate>
            {errors.form && <div className="alert alert-danger small py-2 px-3 rounded-3" role="alert">{errors.form}</div>}
            {FIELDS.map(({ name, label, hint, autoComplete }) => {
              const id = `change-${name}`
              const note = errors[name] || hint
              return (
                <div key={name} className="mb-3">
                  <label htmlFor={id} className="form-label small fw-semibold text-secondary">{label}</label>
                  <PasswordInput
                    id={id}
                    className=""
                    placeholder=""
                    autoComplete={autoComplete}
                    autoFocus={name === 'currentPassword'}
                    disabled={saving}
                    invalid={Boolean(errors[name])}
                    aria-describedby={note ? `${id}-note` : undefined}
                    value={form[name]}
                    onChange={update(name)}
                  />
                  {note && <div id={`${id}-note`} className={`small mt-1 ${errors[name] ? 'text-danger' : 'text-muted'}`}>{note}</div>}
                </div>
              )
            })}
            <div className="d-flex flex-wrap gap-2 mt-4">
              <button type="button" className="btn btn-light border flex-fill py-2 rounded-3 fw-semibold" disabled={saving} onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="btn bg-official flex-fill py-2 rounded-3 fw-semibold" disabled={saving}>
                {saving ? 'Updating...' : 'Update password'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
