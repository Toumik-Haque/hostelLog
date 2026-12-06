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

  return (
    <section id="contact" className="py-4 py-md-5">
      <div className="container py-2 py-lg-4">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-5 text-center text-lg-start">
            <h2 className="fw-bold mb-3" style={{ color: '#1e1b2e', letterSpacing: '-0.02em' }}>
              Need help or want to onboard your hostel?
            </h2>
            <p className="text-secondary small mb-4 mx-auto mx-lg-0" style={{ lineHeight: 1.65, maxWidth: '420px' }}>
              Reach out to the hostelLog team for hostel activation, account support, or campus onboarding inquiries.
            </p>
            <div className="p-3 rounded-3 bg-white border d-block d-lg-inline-block text-center text-lg-start">
              <div className="text-muted small mb-1">Support email</div>
              <a href="mailto:hostellog.agemc@gmail.com" className="fw-semibold color-official text-decoration-none text-break">
                hostellog.agemc@gmail.com
              </a>
            </div>
          </div>

          <div className="col-lg-7">
            <div className="card hl-card p-3 p-sm-4 p-md-5">
              <form onSubmit={handleContact}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">Full Name</label>
                    <input className="form-control" placeholder="Your name" required value={contact.name} onChange={(e) => setContact({ ...contact, name: e.target.value })} />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label small fw-semibold text-secondary">Email Address</label>
                    <input type="email" className="form-control" placeholder="you@example.com" required value={contact.email} onChange={(e) => setContact({ ...contact, email: e.target.value })} />
                  </div>
                  <div className="col-12">
                    <label className="form-label small fw-semibold text-secondary">Message</label>
                    <textarea className="form-control" rows="4" placeholder="Tell us how we can help..." required value={contact.message} onChange={(e) => setContact({ ...contact, message: e.target.value })} />
                  </div>
                  <div className="col-12 pt-1">
                    <button type="submit" disabled={sending} className="btn bg-official w-100 py-2.5 fw-semibold rounded-3">
                      {sending ? 'Sending...' : 'Send Message'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
