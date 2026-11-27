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
    <section id="contact" className="py-4 py-lg-5 border-top" style={{ borderColor: 'rgba(140, 82, 255, 0.1)' }}>
      <div className="container py-3 py-lg-4">
        <div className="row align-items-center g-4 g-lg-5">
          <div className="col-lg-5 text-center text-lg-start">
            <p className="text-uppercase fw-bold small mb-2 color-official" style={{ letterSpacing: '0.08em' }}>
              Get in Touch
            </p>
            <h2 className="fw-bold mb-3" style={{ color: '#1e1b2e' }}>
              Need help or want to onboard your hostel?
            </h2>
            <p className="text-secondary small mb-4" style={{ lineHeight: 1.65 }}>
              Reach out to the hostelLog team for hostel activation, account support, or campus onboarding inquiries.
            </p>
            <div className="p-3 rounded-3 bg-white border small">
              <div className="text-muted mb-1">Direct Support Email</div>
              <a href="mailto:hostellog.india@gmail.com" className="fw-semibold color-official text-decoration-none">
                hostellog.india@gmail.com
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
