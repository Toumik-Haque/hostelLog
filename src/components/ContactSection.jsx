import { useState } from 'react'
import toast from 'react-hot-toast'
import api from '../api/api'

export default function ContactSection() {
  const [contact, setContact] = useState({ name: '', email: '', message: '' })
  const [sending, setSending] = useState(false)

  const handleContact = async (e) => {
    e.preventDefault()
    try {
      setSending(true)
      const res = await api.post('/v2/contact', contact)
      toast.success(res.data.message)
      setContact({ name: '', email: '', message: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send message')
    } finally {
      setSending(false)
    }
  }

  const update = (e) => setContact({ ...contact, [e.target.name]: e.target.value })

  return (
    <section id="contact" className="lp-section lp-tint">
      <div className="container lp-split">
        <div>
          <h2>Talk to us</h2>
          <p className="lp-lead">
            Ask about setting up your hostel, getting your account activated, or a problem you have run into.
          </p>
          <p className="mb-0">
            You can also email{' '}
            <a href="mailto:hostellog.agemc@gmail.com" className="lp-link text-break">hostellog.agemc@gmail.com</a>
          </p>
        </div>

        <form className="lp-form" onSubmit={handleContact}>
          <div>
            <label htmlFor="contact-name">Full name</label>
            <input id="contact-name" name="name" autoComplete="name" className="form-control" required value={contact.name} onChange={update} />
          </div>
          <div>
            <label htmlFor="contact-email">Email address</label>
            <input id="contact-email" name="email" type="email" autoComplete="email" className="form-control" required value={contact.email} onChange={update} />
          </div>
          <div className="lp-form-wide">
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" className="form-control" rows="5" required value={contact.message} onChange={update} />
          </div>
          <div className="lp-form-wide">
            <button type="submit" disabled={sending} className="lp-btn lp-btn-primary">
              {sending ? 'Sending...' : 'Send message'}
            </button>
          </div>
        </form>
      </div>
    </section>
  )
}
