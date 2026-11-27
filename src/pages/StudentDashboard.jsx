import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import NotificationBell from '../components/NotificationBell'
import ConfirmModal from '../components/ConfirmModal'
import ModernSelect from '../components/ModernSelect'

export default function StudentDashboard() {
  const [data, setData] = useState(null)
  const [toggling, setToggling] = useState(false)
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('studentActiveTab') || 'overview')
  useEffect(() => {
    localStorage.setItem('studentActiveTab', activeTab)
  }, [activeTab])
  const [search, setSearch] = useState('')
  const [detailStudent, setDetailStudent] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [profileReqModal, setProfileReqModal] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({ name: '', email: '', emailOtp: '', mobile: '', department: '', roomNo: '', bloodGroup: '', foodPreference: '', dontEat: '' })
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [sendingReq, setSendingReq] = useState(false)

  const sendEmailOtp = async () => {
    try {
      await api.post('/v2/auth/send-otp', { email: profileForm.email })
      setEmailOtpSent(true)
      toast.success('OTP sent to new email')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    }
  }
  const [uploadingPhoto, setUploadingPhoto] = useState(false)

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const publicKey = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY
    if (!publicKey) return toast.error('VITE_IMAGEKIT_PUBLIC_KEY is not configured')
    try {
      setUploadingPhoto(true)
      const authRes = await api.get('/v2/imagekit-auth', { headers: { Authorization: `Bearer ${token}` } })
      const formData = new FormData()
      formData.append('file', file)
      formData.append('fileName', `hosteller_${Date.now()}_${file.name}`)
      formData.append('publicKey', publicKey)
      formData.append('signature', authRes.data.signature)
      formData.append('expire', authRes.data.expire)
      formData.append('token', authRes.data.token)
      formData.append('folder', '/hostellog/profiles')

      const ikRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', { method: 'POST', body: formData })
      const ikData = await ikRes.json()
      if (!ikRes.ok) throw new Error(ikData.message || 'ImageKit upload failed')

      await api.post('/v2/student/profile-photo', { profilePhoto: ikData.url, profilePhotoId: ikData.fileId }, { headers: { Authorization: `Bearer ${token}` } })
      toast.success('Profile photo updated')
      loadMe()
    } catch (err) {
      toast.error(err.message || 'Failed to upload photo')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleRemovePhoto = async () => {
    try {
      setUploadingPhoto(true)
      await api.delete('/v2/student/profile-photo', { headers: { Authorization: `Bearer ${token}` } })
      toast.success('Profile photo removed')
      loadMe()
    } catch {
      toast.error('Failed to remove photo')
    } finally {
      setUploadingPhoto(false)
    }
  }
  const [selectedIds, setSelectedIds] = useState(() => {
    try { return JSON.parse(localStorage.getItem('managerSelectedIds') || '[]') } catch { return [] }
  })
  const [fabOpen, setFabOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem('managerSelectedIds', JSON.stringify(selectedIds))
  }, [selectedIds])

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const applyBulkToggle = async () => {
    await Promise.all(selectedIds.map((id) => api.post(`/v2/hostel/students/${id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })))
    toast.success(`Updated ${selectedIds.length} hosteller(s)`)
    setSelectedIds([])
    loadMe()
  }
  const [statusFilter, setStatusFilter] = useState('all')
  const navigate = useNavigate()
  const token = localStorage.getItem('studentToken')

  const loadMe = async () => {
    try {
      const res = await api.get('/v2/student/me', { headers: { Authorization: `Bearer ${token}` } })
      setData(res.data)
    } catch {
      localStorage.removeItem('studentToken')
      navigate('/login?type=hosteller', { replace: true })
    }
  }

  useEffect(() => {
    if (!token) return navigate('/login?type=hosteller', { replace: true })
    loadMe()
  }, [])

  const logout = () => {
    localStorage.removeItem('studentToken')
    navigate('/login?type=hosteller', { replace: true })
  }

  const resendRequest = async () => {
    await api.post('/v2/student/resend-request', {}, { headers: { Authorization: `Bearer ${token}` } })
    toast.success('Request sent to hostel')
    loadMe()
  }

  const deleteAndReregister = () => {
    setConfirmDelete(true)
  }

  const executeDeleteAndReregister = async () => {
    setConfirmDelete(false)
    await api.delete('/v2/student/delete-pending', { headers: { Authorization: `Bearer ${token}` } })
    localStorage.removeItem('studentToken')
    navigate('/register', { replace: true })
  }

  const toggleAttendance = async () => {
    try {
      setToggling(true)
      await api.post('/v2/student/toggle-attendance', {}, { headers: { Authorization: `Bearer ${token}` } })
      toast.success('Attendance status updated')
      await loadMe()
    } catch {
      toast.error('Failed to update attendance')
    } finally {
      setToggling(false)
    }
  }

  if (!data) return <div className="min-vh-100 hl-auth-bg d-flex align-items-center justify-content-center text-muted">Loading dashboard...</div>
  const { student, hostel, stats, hostellers = [] } = data
  const isPresent = student.hostelStatus === 'IN'
  const isProfileComplete = Boolean(
    student.name?.trim() &&
    student.mobile?.trim() &&
    student.department?.trim() &&
    student.roomNo?.trim() &&
    student.bloodGroup?.trim() &&
    student.foodPreference?.trim()
  )
  const effectiveTab = !isProfileComplete ? 'profile' : activeTab

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column">
      <nav className="sticky-top bg-white bg-opacity-75 border-bottom py-3" style={{ backdropFilter: 'blur(12px)', borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }}>
        <div className="container d-flex justify-content-between align-items-center">
          <div className="d-inline-flex align-items-center gap-2" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <img src="/favicon.png" alt="hostelLog" style={{ height: '26px', width: '26px', borderRadius: '6px' }} />
            <span className="fw-bold fs-5">
              <span style={{ color: '#210064' }}>hostel</span><span className="color-official">Log</span>
            </span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <NotificationBell
              tokenKey="studentToken"
              onNotificationClick={async (n) => {
                if (n.meta?.profileRequestId && student.isManager) {
                  try {
                    const res = await api.get(`/v2/hostel/profile-requests/${n.meta.profileRequestId}`, {
                      headers: { Authorization: `Bearer ${token}` }
                    })
                    setProfileReqModal(res.data)
                  } catch {
                    toast.error('Could not load update request')
                  }
                }
              }}
            />
            <button className="btn btn-link text-danger border-0 p-1 text-decoration-none fw-semibold d-inline-flex align-items-center justify-content-center gap-1" style={{ height: '38px' }} onClick={logout} aria-label="Logout">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z"/>
                <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"/>
              </svg>
              <span className="d-none d-sm-inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Non-closable Inactive / Declined Modal */}
      {student.status !== 'active' && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content hl-card p-4 text-center">
              <span className={`badge mx-auto mb-3 px-3 py-2 ${student.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                Status: {student.status.toUpperCase()}
              </span>
              <h5 className="fw-bold mb-2">
                {student.status === 'declined' ? 'Join Request Declined' : 'Account Inactive'}
              </h5>
              <p className="text-muted small mb-3">
                {student.status === 'declined' ? (
                  <>
                    Your join request was declined.
                    <br />
                    contact your hostel ({hostel?.email || 'hostel administration'})
                  </>
                ) : (
                  <>
                    Your account is waiting for {hostel?.name || 'your hostel'} approval
                    <br />
                    contact your hostel ({hostel?.email || 'hostel administration'})
                  </>
                )}
              </p>

              {student.status === 'declined' && (
                <div className="d-grid gap-2 mb-3">
                  <button className="btn bg-official" onClick={resendRequest}>Send Request to Hostel</button>
                  <button className="btn btn-outline-danger" onClick={deleteAndReregister}>Delete Account and Register with Another Hostel ID</button>
                </div>
              )}

              <button className="btn btn-light border w-100" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {student.status === 'active' && (
        <div className="d-flex flex-grow-1">
          {/* Desktop Aside Nav */}
          <aside className="d-none d-lg-flex flex-column justify-content-between bg-white border-end p-3" style={{ width: '240px', minHeight: 'calc(100vh - 65px)' }}>
            <div className="d-grid gap-2">
              <button
                type="button"
                className={`btn text-start rounded-3 px-3 py-2 fw-semibold ${activeTab === 'overview' ? 'bg-official' : 'btn-light border-0 text-secondary'}`}
                onClick={() => setActiveTab('overview')}
              >
                Overview
              </button>
              <button
                type="button"
                className={`btn text-start rounded-3 px-3 py-2 fw-semibold ${activeTab === 'hostellers' ? 'bg-official' : 'btn-light border-0 text-secondary'}`}
                onClick={() => setActiveTab('hostellers')}
              >
                Hostellers
              </button>
              <button
                type="button"
                className={`btn text-start rounded-3 px-3 py-2 fw-semibold ${activeTab === 'profile' ? 'bg-official' : 'btn-light border-0 text-secondary'}`}
                onClick={() => setActiveTab('profile')}
              >
                Profile
              </button>
            </div>
            <button type="button" className="btn btn-outline-danger btn-sm rounded-3 fw-semibold" onClick={logout}>
              Logout
            </button>
          </aside>

          <main className="flex-grow-1 p-3 p-md-4 pb-5 mb-5 mb-lg-0">

          {activeTab === 'overview' ? (
            <>
              {/* Welcome Banner */}
              <div className="card hl-card p-4 mb-4" style={{ background: 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)', color: '#fff' }}>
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
                  <label
                    className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0 overflow-hidden m-0"
                    style={{ width: '64px', height: '64px', backgroundColor: 'rgba(255,255,255,0.16)', border: '2px solid rgba(255,255,255,0.35)', cursor: 'pointer' }}
                    title={uploadingPhoto ? 'Uploading...' : 'Click to update profile photo'}
                  >
                    <input type="file" accept="image/*" className="d-none" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
                    {student.profilePhoto ? (
                      <img src={student.profilePhoto} alt={student.name} className="w-100 h-100 object-fit-cover" />
                    ) : (
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                        <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                      </svg>
                    )}
                  </label>
                </div>
              </div>

              {/* Attendance Control */}
              <div className="card hl-card p-4 mx-auto" style={{ maxWidth: '520px' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h6 className="fw-bold mb-0">Attendance Status</h6>
                  <span className={`badge rounded-pill px-3 py-1 ${isPresent ? 'bg-official' : 'bg-danger'}`}>
                    {isPresent ? 'IN HOSTEL' : 'OUT'}
                  </span>
                </div>
                <div className="p-4 rounded-4 text-center mb-3" style={{ backgroundColor: isPresent ? '#f6edff' : '#fff5f5', border: '1px solid rgba(0,0,0,0.06)' }}>
                  <div className={`display-6 fw-bold mb-1 ${isPresent ? 'color-official' : 'text-danger'}`}>
                    {isPresent ? 'Present' : 'Absent'}
                  </div>
                  <small className="text-muted d-block">
                    {student.lastStatusChange
                      ? `From ${new Date(student.lastStatusChange).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}`
                      : 'Tap below to update your status'}
                  </small>
                  {student.lastUpdatedBy && (
                    <small className="text-muted d-block mt-1" style={{ fontSize: '0.75rem' }}>
                      (updated by {student.lastUpdatedBy})
                    </small>
                  )}
                </div>
                <button
                  disabled={toggling}
                  className={`btn w-100 py-2.5 fw-semibold rounded-3 ${isPresent ? 'btn-outline-danger' : 'bg-official'}`}
                  onClick={toggleAttendance}
                >
                  {toggling ? 'Updating...' : isPresent ? 'Mark Absent (OUT)' : 'Mark Present (IN)'}
                </button>
              </div>

              {/* Live Present & Total Hostellers Cards */}
              <div className="row g-3 mt-3 mx-auto" style={{ maxWidth: '520px' }}>
                <div className="col-sm-6">
                  <div className="card hl-card p-3 h-100" style={{ background: 'linear-gradient(135deg, #ebfff5 0%, #dcfaeb 100%)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <small className="fw-semibold text-success text-uppercase">Present (Live)</small>
                      <span className="badge bg-success rounded-pill">IN</span>
                    </div>
                    <h2 className="fw-bold mb-2 text-success">{stats?.present?.count ?? 0}</h2>
                    <div className="small text-secondary d-grid gap-1">
                      {Object.entries(stats?.present?.byFood || {}).map(([k, v]) => (
                        <div key={k} className="d-flex justify-content-between">
                          <span>{k}</span>
                          <strong>{v}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                <div className="col-sm-6">
                  <div className="card hl-card p-3 h-100" style={{ background: 'linear-gradient(135deg, #f6edff 0%, #ede0ff 100%)' }}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <small className="fw-semibold color-official text-uppercase">Total Hostellers</small>
                      <span className="badge bg-official rounded-pill">All</span>
                    </div>
                    <h2 className="fw-bold mb-2" style={{ color: '#210064' }}>{stats?.total?.count ?? 0}</h2>
                    <div className="small text-secondary d-grid gap-1">
                      {Object.entries(stats?.total?.byFood || {}).map(([k, v]) => (
                        <div key={k} className="d-flex justify-content-between">
                          <span>{k}</span>
                          <strong>{v}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </>
          ) : effectiveTab === 'hostellers' ? (
            <div className="mx-auto" style={{ maxWidth: '720px' }}>
              <div className="mb-3">
                <input
                  type="search"
                  className="form-control rounded-3"
                  placeholder="Search by name, room or ID"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
              <div className="d-grid gap-2">
                {hostellers
                  .filter((h) => {
                    const q = search.toLowerCase()
                    return !q || h.name?.toLowerCase().includes(q) || h.roomNo?.toLowerCase().includes(q) || h.rollNo?.toLowerCase().includes(q)
                  })
                  .map((h) => {
                    const isSelected = student.isManager && selectedIds.includes(h._id)
                    return (
                    <div key={h._id} className={`card hl-card p-3 ${isSelected ? 'border-dark' : ''}`} style={isSelected ? { backgroundColor: '#e5e7eb', borderColor: '#111827' } : undefined}>
                      <div className="text-muted mb-2 d-flex align-items-center justify-content-between gap-2" style={{ fontSize: '0.75rem' }}>
                        <div className="d-flex align-items-center gap-2">
                          <span className={`badge rounded-pill ${h.hostelStatus === 'IN' ? 'bg-official' : 'bg-danger'}`}>
                            {h.hostelStatus === 'IN' ? 'Present' : 'Absent'}
                          </span>
                          <span>from: {h.lastStatusChange ? new Date(h.lastStatusChange).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</span>
                        </div>
                        {student.isManager && (
                          <button
                            type="button"
                            className={`btn btn-sm rounded-3 py-0 px-2 fw-semibold ${isSelected ? 'btn-dark' : 'btn-light border text-secondary'}`}
                            style={{ fontSize: '0.72rem' }}
                            onClick={() => toggleSelect(h._id)}
                          >
                            {isSelected ? 'Selected' : 'Select'}
                          </button>
                        )}
                      </div>
                      <div className="d-flex align-items-center justify-content-between">
                        <div>
                          <div
                            className="fw-semibold color-official d-inline-flex align-items-center gap-1"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setDetailStudent(h)}
                          >
                            <span>{h.name}</span>
                            {h.isManager && <span className="badge bg-dark rounded-pill" style={{ fontSize: '0.65rem' }}>M</span>}
                          </div>
                          <small className="text-muted d-block">
                            {h.roomNo ? `Room ${h.roomNo} • ` : ''}{h.department ? `${h.department} • ` : ''}{h.rollNo}
                          </small>
                          {h.dontEat?.length > 0 ? (
                            <small className="text-secondary d-block mt-1" style={{ fontSize: '0.75rem' }}>
                              Don&apos;t Eat: <span className="fw-semibold">{h.dontEat.join(', ')}</span>
                            </small>
                          ) : h.foodPreference ? (
                            <small className="text-secondary d-block mt-1" style={{ fontSize: '0.75rem' }}>
                              Food: <span className="fw-semibold">{h.foodPreference}</span>
                            </small>
                          ) : null}
                        </div>
                        <div
                          className="rounded-circle bg-light border d-flex align-items-center justify-content-center text-secondary flex-shrink-0 overflow-hidden"
                          style={{ width: '42px', height: '42px', cursor: h.profilePhoto ? 'pointer' : 'default' }}
                          onClick={() => h.profilePhoto && setPreviewPhoto({ url: h.profilePhoto, name: h.name })}
                        >
                          {h.profilePhoto ? (
                            <img src={h.profilePhoto} alt={h.name} className="w-100 h-100 object-fit-cover" />
                          ) : (
                            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                              <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                            </svg>
                          )}
                        </div>
                      </div>
                      {(h.mobile || h.email) && (
                        <div className="border-top pt-2 mt-2 d-flex justify-content-end gap-2">
                          {h.mobile && (
                            <>
                              <a
                                href={`tel:${h.mobile}`}
                                className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 text-primary px-2"
                                title="Call"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                  <path fillRule="evenodd" d="M1.885.511a1.745 1.745 0 0 1 2.61.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z"/>
                                </svg>
                                <span style={{ fontSize: '0.75rem' }}>Call</span>
                              </a>
                              <a
                                href={`https://wa.me/${h.mobile.replace(/[^0-9]/g, '').length === 10 ? '91' + h.mobile.replace(/[^0-9]/g, '') : h.mobile.replace(/[^0-9]/g, '')}`}
                                target="_blank"
                                rel="noreferrer"
                                className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 text-success px-2"
                                title="WhatsApp"
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347s-.445-1.076-.612-1.47c-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.921.81 2.054c.098.133 1.397 2.133 3.386 2.992.473.205.843.326 1.132.418.475.152.908.13 1.25.079.381-.056 1.17-.478 1.335-.94.164-.461.164-.857.114-.94-.049-.085-.182-.134-.38-.233"/>
                                </svg>
                                <span style={{ fontSize: '0.75rem' }}>WhatsApp</span>
                              </a>
                            </>
                          )}
                          {h.email && (
                            <a
                              href={`mailto:${h.email}`}
                              className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 text-secondary px-2"
                              title="Email"
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z"/>
                              </svg>
                              <span style={{ fontSize: '0.75rem' }}>Email</span>
                            </a>
                          )}
                        </div>
                      )}
                    </div>
                    )
                  })}
              </div>
            </div>
          ) : (
            <>
            <div className="card hl-card p-4 p-md-5 mx-auto" style={{ maxWidth: '680px' }}>
              <div className="d-flex flex-column align-items-center text-center mb-4 pb-3 border-bottom">
                <label
                  className="position-relative rounded-circle d-flex align-items-center justify-content-center mb-2 m-0"
                  style={{ width: '96px', height: '96px', backgroundColor: '#f6f3fe', border: '3px solid var(--hl-primary)', cursor: 'pointer' }}
                  title={uploadingPhoto ? 'Uploading...' : 'Change profile photo'}
                >
                  <input type="file" accept="image/*" className="d-none" onChange={handlePhotoUpload} disabled={uploadingPhoto} />
                  {student.profilePhoto ? (
                    <img src={student.profilePhoto} alt={student.name} className="w-100 h-100 rounded-circle object-fit-cover" />
                  ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="42" height="42" fill="currentColor" className="color-official" viewBox="0 0 16 16">
                      <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                      <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
                    </svg>
                  )}
                  <span
                    className="position-absolute bottom-0 end-0 bg-official text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                    style={{ width: '28px', height: '28px', border: '2px solid #fff' }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                      <path d="M10.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0"/>
                      <path d="M2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4zm.5 2a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1m9 2.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0"/>
                    </svg>
                  </span>
                </label>
                <small className="text-muted">{uploadingPhoto ? 'Updating photo...' : 'Tap photo to update'}</small>
                {student.profilePhoto && (
                  <button
                    type="button"
                    disabled={uploadingPhoto}
                    className="btn btn-sm btn-link text-danger text-decoration-none p-0 mt-1"
                    onClick={handleRemovePhoto}
                  >
                    Remove Photo
                  </button>
                )}
              </div>
              <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
                <div>
                  <h5 className="fw-bold mb-1">Student Profile</h5>
                  <p className="text-muted small mb-0">Your verified hosteller details</p>
                </div>
                {!editingProfile && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-official rounded-3 px-3 py-2 py-sm-1 fw-semibold w-100 w-sm-auto"
                    onClick={() => {
                      setProfileForm({
                        name: student.name || '',
                        email: student.email || '',
                        emailOtp: '',
                        mobile: student.mobile || '',
                        department: student.department || '',
                        roomNo: student.roomNo || '',
                        bloodGroup: student.bloodGroup || '',
                        foodPreference: student.foodPreference || '',
                        dontEat: (student.dontEat || []).join(', ')
                      })
                      setEmailOtpSent(false)
                      setEditingProfile(true)
                    }}
                  >
                    Request Update
                  </button>
                )}
              </div>
              {editingProfile ? (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault()
                    try {
                      setSendingReq(true)
                      const payload = {
                        ...profileForm,
                        dontEat: profileForm.dontEat.split(',').map((s) => s.trim()).filter(Boolean)
                      }
                      const res = await api.post('/v2/student/profile-update-request', payload, {
                        headers: { Authorization: `Bearer ${token}` }
                      })
                      toast.success(res.data.message)
                      setEditingProfile(false)
                    } catch (err) {
                      toast.error(err.response?.data?.message || 'Failed to send request')
                    } finally {
                      setSendingReq(false)
                    }
                  }}
                >
                  <div className="row g-3">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Full Name</label>
                      <input className="form-control" required value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary">Email Address</label>
                      <div className="input-group">
                        <input type="email" className="form-control" required value={profileForm.email} onChange={(e) => { setProfileForm({ ...profileForm, email: e.target.value }); setEmailOtpSent(false) }} />
                        {profileForm.email.toLowerCase().trim() !== student.email && (
                          <button type="button" className="btn btn-outline-official" onClick={sendEmailOtp}>Send OTP</button>
                        )}
                      </div>
                      {profileForm.email.toLowerCase().trim() !== student.email && (
                        <input className="form-control mt-2" placeholder="Enter OTP sent to new email" required disabled={!emailOtpSent} value={profileForm.emailOtp || ''} onChange={(e) => setProfileForm({ ...profileForm, emailOtp: e.target.value })} />
                      )}
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Mobile (10 digits)</label>
                      <input
                        type="tel"
                        className="form-control"
                        required
                        maxLength={10}
                        pattern="[0-9]{10}"
                        placeholder="10-digit mobile number"
                        value={profileForm.mobile}
                        onChange={(e) => setProfileForm({ ...profileForm, mobile: e.target.value.replace(/\D/g, '').slice(0, 10) })}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Department</label>
                      <input className="form-control" required value={profileForm.department} onChange={(e) => setProfileForm({ ...profileForm, department: e.target.value })} />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Room No</label>
                      <ModernSelect
                        value={profileForm.roomNo}
                        onChange={(val) => setProfileForm({ ...profileForm, roomNo: val })}
                        placeholder="Select Room No"
                        options={Array.from(
                          { length: Math.max(0, (hostel?.roomEnd ?? 130) - (hostel?.roomStart ?? 101) + 1) },
                          (_, i) => {
                            const r = String((hostel?.roomStart ?? 101) + i)
                            return { value: r, label: r }
                          }
                        )}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Blood Group</label>
                      <ModernSelect
                        value={profileForm.bloodGroup}
                        onChange={(val) => setProfileForm({ ...profileForm, bloodGroup: val })}
                        placeholder="Select Blood Group"
                        options={['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => ({ value: bg, label: bg }))}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Food Preference</label>
                      <ModernSelect
                        value={profileForm.foodPreference}
                        onChange={(val) => setProfileForm({ ...profileForm, foodPreference: val })}
                        placeholder="Select Food Preference"
                        options={[
                          { value: 'Veg', label: 'Veg' },
                          { value: 'Non-Veg', label: 'Non-Veg' }
                        ]}
                      />
                    </div>
                    <div className="col-12">
                      <label className="form-label small fw-semibold text-secondary">Don&apos;t Eat (comma separated)</label>
                      <input className="form-control" placeholder="e.g. Chicken, Fish" value={profileForm.dontEat} onChange={(e) => setProfileForm({ ...profileForm, dontEat: e.target.value })} />
                    </div>
                    <div className="col-12 d-flex flex-column flex-sm-row gap-2 pt-2">
                      <button
                        type="submit"
                        disabled={
                          sendingReq ||
                          (profileForm.name.trim() === (student.name || '') &&
                            profileForm.email.toLowerCase().trim() === (student.email || '') &&
                            profileForm.mobile.trim() === (student.mobile || '') &&
                            profileForm.department.trim() === (student.department || '') &&
                            profileForm.roomNo.trim() === (student.roomNo || '') &&
                            profileForm.bloodGroup.trim() === (student.bloodGroup || '') &&
                            profileForm.foodPreference.trim() === (student.foodPreference || '') &&
                            profileForm.dontEat.trim() === (student.dontEat || []).join(', '))
                        }
                        className="btn bg-official flex-grow-1 py-2 fw-semibold rounded-3"
                      >
                        {sendingReq ? 'Sending...' : 'Send Update Request'}
                      </button>
                      <button type="button" className="btn btn-light border flex-grow-1 py-2 rounded-3" onClick={() => setEditingProfile(false)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
              <div className="d-grid gap-2">
                {[
                  ['Full Name', student.name],
                  ['Hosteller ID / Roll No', student.rollNo],
                  ['Email Address', student.email],
                  ['Mobile', student.mobile || '—'],
                  ['Department', student.department || '—'],
                  ['Room No', student.roomNo || '—'],
                  ['Blood Group', student.bloodGroup || '—'],
                  ['Food Preference', student.foodPreference || '—'],
                  ["Don't Eat", student.dontEat?.length ? student.dontEat.join(', ') : '—']
                ].map(([label, val]) => (
                  <div key={label} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <span className="text-muted small">{label}</span>
                    <span className="fw-semibold text-end text-break ms-3">{val}</span>
                  </div>
                ))}
              </div>
              )}
            </div>

            <div className="card hl-card p-4 p-md-5 mx-auto mt-4" style={{ maxWidth: '680px' }}>
              <h5 className="fw-bold mb-1">Hostel Info</h5>
              <p className="text-muted small mb-4">Your assigned hostel details</p>
              <div className="d-grid gap-2">
                {[
                  ['Hostel Name', hostel?.name || '—'],
                  ['Hostel ID', student.hostelLogId || '—'],
                  ['Hostel Contact Email', hostel?.email || '—']
                ].map(([label, val]) => (
                  <div key={label} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                    <span className="text-muted small">{label}</span>
                    <span className={`fw-semibold text-end text-break ms-3 ${label === 'Hostel ID' ? 'color-official' : ''}`}>{val}</span>
                  </div>
                ))}
              </div>
            </div>
            </>
          )}
          </main>

          {/* Hosteller Details Modal */}
          {detailStudent && (
            <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={() => setDetailStudent(null)}>
              <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content hl-card p-4">
                  <div className="d-flex justify-content-between align-items-start mb-3">
                    <div>
                      <h5 className="fw-bold mb-0">{detailStudent.name}</h5>
                      <small className="text-muted">{detailStudent.rollNo}</small>
                    </div>
                    <button type="button" className="btn-close" onClick={() => setDetailStudent(null)} />
                  </div>
                  <div className="row g-2 small">
                    <div className="col-6"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Room</span><strong>{detailStudent.roomNo || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Department</span><strong>{detailStudent.department || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Mobile</span><strong>{detailStudent.mobile || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Food Preference</span><strong>{detailStudent.foodPreference || '—'}</strong></div></div>
                    <div className="col-12"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Email</span><strong className="text-break">{detailStudent.email || '—'}</strong></div></div>
                    <div className="col-12"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Don&apos;t Eat</span><strong>{detailStudent.dontEat?.length ? detailStudent.dontEat.join(', ') : '—'}</strong></div></div>
                  </div>
                  {student.isManager && (
                    <div className="mt-3 pt-3 border-top">
                      <button
                        type="button"
                        className={`btn btn-sm w-100 rounded-3 fw-semibold ${detailStudent.hostelStatus === 'IN' ? 'btn-outline-danger' : 'bg-official'}`}
                        onClick={async () => {
                          const res = await api.post(`/v2/hostel/students/${detailStudent._id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })
                          setDetailStudent(res.data)
                          toast.success('Attendance updated')
                          loadMe()
                        }}
                      >
                        {detailStudent.hostelStatus === 'IN' ? 'Mark Absent' : 'Mark Present'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Manager Floating Pencil Button (no Delete) */}
          {student.isManager && activeTab === 'hostellers' && selectedIds.length > 0 && (
            <div className="position-fixed end-0 me-3 me-md-4" style={{ bottom: '80px', zIndex: 1040 }}>
              {fabOpen && (
                <div className="card hl-card p-2 mb-2 shadow-lg d-grid gap-2" style={{ minWidth: '170px' }}>
                  <button type="button" className="btn btn-sm bg-official rounded-3 fw-semibold" onClick={() => { setFabOpen(false); applyBulkToggle() }}>
                    Toggle Status
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-dark rounded-3 fw-semibold" onClick={() => { setFabOpen(false); setSelectedIds(hostellers.map((h) => h._id)) }}>
                    Select All
                  </button>
                  <button type="button" className="btn btn-sm btn-light border rounded-3" onClick={() => { setFabOpen(false); setSelectedIds([]) }}>
                    Clear
                  </button>
                </div>
              )}
              <button
                type="button"
                className="btn bg-official rounded-circle shadow-lg d-flex align-items-center justify-content-center ms-auto position-relative"
                style={{ width: '52px', height: '52px' }}
                onClick={() => setFabOpen((o) => !o)}
                aria-label="Manager actions"
              >
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.7rem' }}>
                  {selectedIds.length}
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325"/>
                </svg>
              </button>
            </div>
          )}

          {/* Mobile Bottom Nav */}
          <nav className="d-flex flex-column d-lg-none fixed-bottom bg-white border-top pt-2 pb-1 shadow-lg" style={{ borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }}>
            <div className="d-flex justify-content-around w-100">
            <button
              type="button"
              className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-4 ${activeTab === 'overview' ? 'color-official fw-semibold' : 'text-secondary'}`}
              onClick={() => setActiveTab('overview')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                <path d="M6.5 14.5v-3.505c0-.245.25-.495.5-.495h2c.25 0 .5.25.5.5v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5"/>
              </svg>
              <span style={{ fontSize: '0.72rem' }}>Overview</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-3 ${activeTab === 'hostellers' ? 'color-official fw-semibold' : 'text-secondary'}`}
              onClick={() => setActiveTab('hostellers')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>
              </svg>
              <span style={{ fontSize: '0.72rem' }}>Hostellers</span>
            </button>
            <button
              type="button"
              className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-4 ${activeTab === 'profile' ? 'color-official fw-semibold' : 'text-secondary'}`}
              onClick={() => setActiveTab('profile')}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0"/>
                <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1"/>
              </svg>
              <span style={{ fontSize: '0.72rem' }}>Profile</span>
            </button>
            </div>
            <div className="text-center border-top mt-1 pt-1" style={{ fontSize: '0.68rem' }}>
              <span className="text-muted">Developed by </span>
              <a href="https://www.linkedin.com/in/toumik" target="_blank" rel="noreferrer" className="color-official fw-semibold text-decoration-none">
                Toumik Haque
              </a>
            </div>
          </nav>
        </div>
      )}
      {previewPhoto && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.82)', zIndex: 1070 }}
          onClick={() => setPreviewPhoto(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="bg-transparent border-0 text-center w-100">
              <img
                src={previewPhoto.url}
                alt={previewPhoto.name}
                className="img-fluid rounded-4 shadow-lg"
                style={{ maxHeight: '80vh', objectFit: 'contain' }}
              />
              <div className="text-white small fw-semibold mt-2">{previewPhoto.name}</div>
            </div>
          </div>
        </div>
      )}

      {profileReqModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1055 }} onClick={() => setProfileReqModal(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content hl-card p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Profile Update Request</h5>
                  <small className="text-muted">{profileReqModal.studentName} ({profileReqModal.rollNo})</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setProfileReqModal(null)} />
              </div>
              <div className="d-grid gap-1 small mb-3">
                {Object.entries(profileReqModal.changes || {}).map(([k, v]) => {
                  const newVal = Array.isArray(v) ? (v.length ? v.join(', ') : '—') : (v || '—')
                  const oldRaw = profileReqModal.current?.[k]
                  const oldVal = Array.isArray(oldRaw) ? (oldRaw.length ? oldRaw.join(', ') : '—') : (oldRaw || '—')
                  const isChanged = newVal !== oldVal
                  return (
                    <div key={k} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                      <span className="text-muted text-capitalize">{k}</span>
                      <span className={`text-end text-break ms-3 ${isChanged ? 'color-official fw-bold' : 'fw-semibold'}`}>
                        {newVal}
                        {isChanged && <span className="badge bg-official rounded-pill ms-2" style={{ fontSize: '0.6rem' }}>Updated</span>}
                      </span>
                    </div>
                  )
                })}
              </div>
              {profileReqModal.status === 'pending' ? (
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-sm bg-official flex-grow-1 rounded-3 fw-semibold"
                    onClick={async () => {
                      await api.post(`/v2/hostel/profile-requests/${profileReqModal._id}/approve`, {}, { headers: { Authorization: `Bearer ${token}` } })
                      toast.success('Profile update approved')
                      setProfileReqModal(null)
                      loadMe()
                    }}
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger flex-grow-1 rounded-3 fw-semibold"
                    onClick={async () => {
                      await api.post(`/v2/hostel/profile-requests/${profileReqModal._id}/decline`, {}, { headers: { Authorization: `Bearer ${token}` } })
                      toast.success('Profile update declined')
                      setProfileReqModal(null)
                    }}
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <div className="text-center small fw-semibold text-muted">
                  Status: {profileReqModal.status.toUpperCase()}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={confirmDelete}
        title="Delete Account?"
        message="Are you sure you want to delete your account and register again?"
        onConfirm={executeDeleteAndReregister}
        onCancel={() => setConfirmDelete(false)}
      />
    </div>
  )
}
