import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import NotificationBell from '../components/NotificationBell'
import PageLoader from '../components/PageLoader'
import ConfirmModal from '../components/ConfirmModal'

export default function HostelDashboard() {
  const [hostel, setHostel] = useState(null)
  const [pendingStudents, setPendingStudents] = useState([])
  const [students, setStudents] = useState([])
  const [activeTab, setActiveTab] = useState(() => localStorage.getItem('hostelActiveTab') || 'overview')
  useEffect(() => {
    localStorage.setItem('hostelActiveTab', activeTab)
  }, [activeTab])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [paymentFilter, setPaymentFilter] = useState('')
  const [foodFilter, setFoodFilter] = useState('')
  const [selectFilter, setSelectFilter] = useState('')
  const [openFilter, setOpenFilter] = useState(null)
  const [detailStudent, setDetailStudent] = useState(null)
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const [confirmState, setConfirmState] = useState({ show: false, title: '', message: '', onConfirm: null })
  const [profileReqModal, setProfileReqModal] = useState(null)
  const [joinReqModal, setJoinReqModal] = useState(null)
  const [selectedIds, setSelectedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('hostelSelectedIds') || '[]')
    } catch {
      return []
    }
  })
  const [fabOpen, setFabOpen] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [profileForm, setProfileForm] = useState({ hostelLogId: '', email: '', emailOtp: '', phone: '', address: '' })
  const [settingsForm, setSettingsForm] = useState({ roomStart: 101, roomEnd: 130 })
  const [feeTermForm, setFeeTermForm] = useState({ fromMonth: '', toMonth: '', amount: '' })
  const [addingFeeTerm, setAddingFeeTerm] = useState(false)
  const [termDropdownOpen, setTermDropdownOpen] = useState(false)
  const [feePayments, setFeePayments] = useState([])
  const [previewProof, setPreviewProof] = useState(null)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [declineModal, setDeclineModal] = useState(null)
  const [studentPaymentsModal, setStudentPaymentsModal] = useState(null)
  const [editingSettings, setEditingSettings] = useState(false)
  const [paymentForm, setPaymentForm] = useState({ accountName: '', accountNumber: '', upiId: '', ifsc: '', bankName: '', branchName: '' })
  const [editingPayment, setEditingPayment] = useState(false)
  const [extraFeeForms, setExtraFeeForms] = useState({})
  const [emailOtpSent, setEmailOtpSent] = useState(false)
  const [savingProfile, setSavingProfile] = useState(false)
  const [idStatus, setIdStatus] = useState(null) // null | 'checking' | 'available' | 'taken'
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [changingPassword, setChangingPassword] = useState(false)
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' })
  const navigate = useNavigate()
  const token = localStorage.getItem('hostelToken')

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (!passwordForm.currentPassword || !passwordForm.newPassword) {
      return toast.error('Please fill in all password fields')
    }
    if (passwordForm.newPassword.length < 6) {
      return toast.error('New password must be at least 6 characters')
    }
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      return toast.error('New passwords do not match')
    }
    try {
      setChangingPassword(true)
      const res = await api.put(
        '/auth/change-password',
        { currentPassword: passwordForm.currentPassword, newPassword: passwordForm.newPassword },
        { headers: { Authorization: `Bearer ${token}` } }
      )
      toast.success(res.data?.message || 'Password updated successfully')
      setShowPasswordModal(false)
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' })
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update password')
    } finally {
      setChangingPassword(false)
    }
  }

  const loadData = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` }
      const meRes = await api.get('/v2/hostel/me', { headers })
      setHostel(meRes.data)
      setProfileForm({
        hostelLogId: meRes.data.hostelLogId || '',
        email: meRes.data.email || '',
        phone: meRes.data.phone || '',
        address: meRes.data.address || ''
      })
      setSettingsForm({
        roomStart: meRes.data.roomStart ?? 101,
        roomEnd: meRes.data.roomEnd ?? 130
      })
      if (meRes.data.status === 'active') {
        const [pRes, sRes, fpRes] = await Promise.all([
          api.get('/v2/hostel/pending-students', { headers }),
          api.get('/v2/hostel/students', { headers }),
          api.get('/v2/hostel/fee-payments', { headers })
        ])
        setPendingStudents(pRes.data)
        setStudents(sRes.data)
        setFeePayments(fpRes.data)
      }
    } catch {
      localStorage.removeItem('hostelToken')
      navigate('/login?type=hostel', { replace: true })
    }
  }

  useEffect(() => {
    localStorage.setItem('hostelSelectedIds', JSON.stringify(selectedIds))
  }, [selectedIds])

  useEffect(() => {
    if (!token) return navigate('/login?type=hostel', { replace: true })
    loadData()
  }, [])

  const logout = () => {
    localStorage.removeItem('hostelToken')
    navigate('/login?type=hostel', { replace: true })
  }

  const resendRequest = async () => {
    await api.post('/v2/hostel/resend-request', {}, { headers: { Authorization: `Bearer ${token}` } })
    toast.success('Request sent to admin')
    loadData()
  }

  const deleteAndReregister = () => {
    setConfirmState({
      show: true,
      title: 'Delete Account?',
      message: 'Are you sure you want to delete your account and register again?',
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, show: false }))
        await api.delete('/v2/hostel/delete-pending', { headers: { Authorization: `Bearer ${token}` } })
        localStorage.removeItem('hostelToken')
        navigate('/register', { replace: true })
      }
    })
  }

  const handleStudentAction = async (id, action) => {
    await api.post(`/v2/hostel/students/${id}/${action}`, {}, { headers: { Authorization: `Bearer ${token}` } })
    toast.success(`Student ${action}d`)
    loadData()
  }

  const toggleSelect = (id) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  const applyBulkToggle = async () => {
    await Promise.all(selectedIds.map((id) => api.post(`/v2/hostel/students/${id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })))
    toast.success(`Updated ${selectedIds.length} hosteller(s)`)
    setSelectedIds([])
    loadData()
  }

  const deleteSelected = () => {
    setConfirmState({
      show: true,
      title: 'Delete Selected Hostellers?',
      message: `Are you sure you want to delete ${selectedIds.length} selected hosteller(s)?`,
      onConfirm: async () => {
        setConfirmState((s) => ({ ...s, show: false }))
        await Promise.all(selectedIds.map((id) => api.delete(`/v2/hostel/students/${id}`, { headers: { Authorization: `Bearer ${token}` } })))
        toast.success(`Deleted ${selectedIds.length} hosteller(s)`)
        setSelectedIds([])
        loadData()
      }
    })
  }

  useEffect(() => {
    if (!editingProfile || !hostel) return
    const clean = profileForm.hostelLogId.trim().toUpperCase()
    if (!clean || clean === hostel.hostelLogId) {
      setIdStatus(null)
      return
    }
    setIdStatus('checking')
    const timer = setTimeout(async () => {
      try {
        const res = await api.get(`/v2/hostel/check-id?hostelLogId=${encodeURIComponent(clean)}`, {
          headers: { Authorization: `Bearer ${token}` }
        })
        setIdStatus(res.data.available ? 'available' : 'taken')
      } catch {
        setIdStatus(null)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [profileForm.hostelLogId, editingProfile, hostel])

  const sendEmailOtp = async () => {
    try {
      await api.post('/v2/auth/send-otp', { email: profileForm.email })
      setEmailOtpSent(true)
      toast.success('OTP sent to new email')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to send OTP')
    }
  }

  const saveProfile = async (e) => {
    e.preventDefault()
    try {
      setSavingProfile(true)
      const res = await api.put('/v2/hostel/profile', profileForm, { headers: { Authorization: `Bearer ${token}` } })
      setHostel(res.data.hostel)
      setEditingProfile(false)
      setEmailOtpSent(false)
      toast.success(res.data.message)
      loadData()
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile')
    } finally {
      setSavingProfile(false)
    }
  }

  if (!hostel) return <PageLoader label="Loading dashboard..." />

  const presentStudents = students.filter((s) => s.hostelStatus === 'IN')
  const summarizeByFood = (list) => {
    const map = { Veg: 0, 'No Chicken': 0, 'No Fish': 0, 'No Egg': 0 }
    for (const s of list) {
      const pref = (s.foodPreference || '').toLowerCase()
      if (pref.includes('veg') && !pref.includes('non')) map.Veg += 1
      const dont = (s.dontEat || []).map((d) => d.toLowerCase())
      if (dont.some((d) => d.includes('chicken'))) map['No Chicken'] += 1
      if (dont.some((d) => d.includes('fish'))) map['No Fish'] += 1
      if (dont.some((d) => d.includes('egg'))) map['No Egg'] += 1
    }
    return map
  }
  const presentByFood = summarizeByFood(presentStudents)
  const totalByFood = summarizeByFood(students)

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column hl-hostel-theme">
      <nav className="sticky-top bg-white bg-opacity-75 border-bottom py-2 hl-desktop-topbar" style={{ backdropFilter: 'blur(12px)' }}>
        <div className="container-fluid px-3 px-lg-4 d-flex justify-content-between align-items-center">
          <div className="d-inline-flex align-items-center gap-2" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <img src="/favicon.png" alt="hostelLog" style={{ height: '26px', width: '26px', borderRadius: '6px' }} />
            <span className="fw-bold fs-5">
              <span style={{ color: '#210064' }}>hostel</span><span style={{ color: '#8c52ff' }}>Log</span>
            </span>
          </div>
          <div className="d-flex align-items-center gap-2">
            <NotificationBell
              tokenKey="hostelToken"
              onNotificationClick={async (n) => {
                if (n.meta?.profileRequestId) {
                  try {
                    const res = await api.get(`/v2/hostel/profile-requests/${n.meta.profileRequestId}`, {
                      headers: { Authorization: `Bearer ${token}` }
                    })
                    setProfileReqModal(res.data)
                  } catch {
                    toast.error('Could not load update request')
                  }
                } else if (n.meta?.joinRequestId) {
                  const found = pendingStudents.find((p) => p._id === n.meta.joinRequestId)
                  if (found) setJoinReqModal(found)
                  else toast('This join request was already processed')
                }
              }}
            />
            <button className="btn btn-link text-danger border-0 p-1 text-decoration-none fw-semibold d-inline-flex align-items-center justify-content-center gap-1" style={{ height: '38px' }} onClick={logout} aria-label="Logout">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                <path fillRule="evenodd" d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z" />
                <path fillRule="evenodd" d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z" />
              </svg>
              <span className="d-none d-sm-inline">Logout</span>
            </button>
          </div>
        </div>
      </nav>

      {/* Non-closable Inactive / Declined Modal */}
      {hostel.status !== 'active' && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.65)' }}>
          <div className="modal-dialog modal-dialog-centered">
            <div className="modal-content hl-card p-4 text-center">
              <span className={`badge mx-auto mb-3 px-3 py-2 ${hostel.status === 'declined' ? 'bg-danger' : 'bg-warning text-dark'}`}>
                Status: {hostel.status.toUpperCase()}
              </span>
              <h5 className="fw-bold mb-2">
                {hostel.status === 'declined' ? 'Hostel Request Declined' : 'Account Inactive'}
              </h5>
              <p className="text-muted small mb-3">
                {hostel.status === 'declined' ? (
                  <>
                    Your hostel registration was declined.
                    <br />
                    contact admin (hostellog.agemc@gmail.com)
                  </>
                ) : (
                  <>
                    Your hostel account is waiting for Admin approval
                    <br />
                    contact admin (hostellog.agemc@gmail.com)
                  </>
                )}
              </p>

              {hostel.status === 'declined' && (
                <div className="d-grid gap-2 mb-3">
                  <button className="btn bg-official" onClick={resendRequest}>Send Request to Admin</button>
                  <button className="btn btn-outline-danger" onClick={deleteAndReregister}>Delete Account and Register with New Hostel Data</button>
                </div>
              )}

              <button className="btn btn-light border w-100" onClick={logout}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {hostel.status === 'active' && (
        <div className="d-flex flex-grow-1">
          {/* Desktop Aside Nav */}
          <aside className="d-none d-lg-flex flex-column justify-content-between bg-white border-end p-3 hl-desktop-sidebar" style={{ width: '240px', position: 'sticky', top: '55px', height: 'calc(100vh - 55px)' }}>
            <div>
              <small className="text-uppercase text-muted fw-bold d-block px-3 mb-2" style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}>Menu</small>
              <div className="d-grid gap-1">
                <button
                  type="button"
                  className={`btn text-start rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 border-0 ${activeTab === 'overview' ? 'color-official' : 'btn-light bg-transparent text-secondary'}`}
                  style={activeTab === 'overview' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                  onClick={() => setActiveTab('overview')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M6.5 14.5v-3.505c0-.245.25-.495.5-.495h2c.25 0 .5.25.5.5v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5" /></svg>
                  <span>Overview</span>
                </button>
                <button
                  type="button"
                  className={`btn text-start rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 border-0 ${activeTab === 'requests' ? 'color-official' : 'btn-light bg-transparent text-secondary'}`}
                  style={activeTab === 'requests' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                  onClick={() => setActiveTab('requests')}
                >
                  <span className="position-relative d-inline-flex">
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M12.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m.5-5v1h1a.5.5 0 0 1 0 1h-1v1a.5.5 0 0 1-1 0v-1h-1a.5.5 0 0 1 0-1h1v-1a.5.5 0 0 1 1 0m-2-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" /><path d="M2 13c0 1 1 1 1 1h5.256A4.5 4.5 0 0 1 8 12.5a4.5 4.5 0 0 1 1.544-3.393Q8.844 9.002 8 9c-5 0-6 3-6 4" /></svg>
                    {pendingStudents.length > 0 && (
                      <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger rounded-circle" />
                    )}
                  </span>
                  <span>Requests</span>
                </button>
                <button
                  type="button"
                  className={`btn text-start rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 border-0 ${activeTab === 'hostellers' ? 'color-official' : 'btn-light bg-transparent text-secondary'}`}
                  style={activeTab === 'hostellers' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                  onClick={() => setActiveTab('hostellers')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5" /></svg>
                  <span>Hostellers</span>
                </button>
                <button
                  type="button"
                  className={`btn text-start rounded-3 px-3 py-2 fw-semibold d-flex align-items-center justify-content-between gap-2 border-0 ${activeTab === 'fees' ? 'color-official' : 'btn-light bg-transparent text-secondary'}`}
                  style={activeTab === 'fees' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                  onClick={() => setActiveTab('fees')}
                >
                  <span className="d-flex align-items-center gap-2">
                    <span className="position-relative d-inline-flex">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M1.92.506a.5.5 0 0 1 .434.14L3 1.293l.646-.647a.5.5 0 0 1 .708 0L5 1.293l.646-.647a.5.5 0 0 1 .708 0L7 1.293l.646-.647a.5.5 0 0 1 .708 0L9 1.293l.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .801.13l.5 1A.5.5 0 0 1 15 2v12a.5.5 0 0 1-.053.224l-.5 1a.5.5 0 0 1-.8.13L13 14.707l-.646.647a.5.5 0 0 1-.708 0L11 14.707l-.646.647a.5.5 0 0 1-.708 0L9 14.707l-.646.647a.5.5 0 0 1-.708 0L7 14.707l-.646.647a.5.5 0 0 1-.708 0L5 14.707l-.646.647a.5.5 0 0 1-.708 0L3 14.707l-.646.647a.5.5 0 0 1-.801-.13l-.5-1A.5.5 0 0 1 1 14V2a.5.5 0 0 1 .053-.224l.5-1a.5.5 0 0 1 .367-.27m.217 1.338L2 2.118v11.764l.137.274.51-.51a.5.5 0 0 1 .707 0l.646.647.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.509.509.137-.274V2.118l-.137-.274-.51.51a.5.5 0 0 1-.707 0L12 1.707l-.646.647a.5.5 0 0 1-.708 0L10 1.707l-.646.647a.5.5 0 0 1-.708 0L8 1.707l-.646.647a.5.5 0 0 1-.708 0L6 1.707l-.646.647a.5.5 0 0 1-.708 0L4 1.707l-.646.647a.5.5 0 0 1-.708 0l-.509-.51z" /><path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m8-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5" /></svg>
                      {feePayments.some((fp) => fp.status === 'pending') && (
                        <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger rounded-circle" />
                      )}
                    </span>
                    <span>Fees</span>
                  </span>
                  {feePayments.filter((fp) => fp.status === 'pending').length > 0 && (
                    <span className="badge bg-warning text-dark rounded-pill">{feePayments.filter((fp) => fp.status === 'pending').length}</span>
                  )}
                </button>
              </div>
            </div>
            <div
              className="pt-3 mt-3 border-top d-flex align-items-center justify-content-between gap-2"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveTab('settings')}
              title="Hostel Settings"
            >
              <div className="min-w-0">
                <div className="fw-semibold small text-truncate" style={{ color: '#1e1b2e', lineHeight: 1.2 }}>
                  {hostel.name || 'Hostel'}
                </div>
                <small className="text-muted d-block text-truncate" style={{ fontSize: '0.72rem' }}>
                  {hostel.hostelLogId || 'Hostel Admin'}
                </small>
              </div>
              <span
                className="text-secondary p-2 rounded-3 flex-shrink-0 d-inline-flex align-items-center"
                aria-label="Hostel Settings"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                  <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                </svg>
              </span>
            </div>
          </aside>

          <main className={`flex-grow-1 w-100 min-w-0 overflow-x-hidden p-3 p-md-4 pb-5 mb-5 mb-lg-0 hl-dashboard-main ${activeTab === 'settings' ? 'hl-settings-grid' : ''}`}>
            {activeTab === 'overview' ? (
              <>
                <div className="card hl-card p-4 mb-4" style={{ background: 'linear-gradient(135deg, #210064 0%, #8c52ff 100%)', color: '#fff' }}>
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

                <div className="row g-3">
                  <div className="col-sm-6">
                    <div className="card hl-card p-3 h-100" style={{ background: 'linear-gradient(135deg, #ebfff5 0%, #dcfaeb 100%)' }}>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <small className="fw-semibold text-success text-uppercase">Present (Live)</small>
                        <span className="badge bg-success rounded-pill">IN</span>
                      </div>
                      <h2 className="fw-bold mb-2 text-success">{presentStudents.length}</h2>
                      <div className="small text-secondary d-grid gap-1">
                        {Object.entries(presentByFood).map(([k, v]) => (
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
                      <h2 className="fw-bold mb-2" style={{ color: '#210064' }}>{students.length}</h2>
                      <div className="small text-secondary d-grid gap-1">
                        {Object.entries(totalByFood).map(([k, v]) => (
                          <div key={k} className="d-flex justify-content-between">
                            <span>{k}</span>
                            <strong>{v}</strong>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="row g-3 mt-1">
                  <div className="col-4">
                    <div
                      className="card hl-card p-3 h-100 text-center"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('requests')}
                    >
                      <small className="text-muted fw-semibold text-uppercase d-block mb-1" style={{ fontSize: '0.7rem' }}>
                        Join Requests
                      </small>
                      <h4 className="fw-bold mb-0 color-official">{pendingStudents.length}</h4>
                    </div>
                  </div>
                  <div className="col-4">
                    <div
                      className="card hl-card p-3 h-100 text-center"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('fees')}
                    >
                      <small className="text-muted fw-semibold text-uppercase d-block mb-1" style={{ fontSize: '0.7rem' }}>
                        Fee Proofs
                      </small>
                      <h4 className="fw-bold mb-0 text-warning">
                        {feePayments.filter((fp) => fp.status === 'pending').length}
                      </h4>
                    </div>
                  </div>
                  <div className="col-4">
                    <div
                      className="card hl-card p-3 h-100 text-center"
                      style={{ cursor: 'pointer' }}
                      onClick={() => setActiveTab('hostellers')}
                    >
                      <small className="text-muted fw-semibold text-uppercase d-block mb-1" style={{ fontSize: '0.7rem' }}>
                        Away / Out
                      </small>
                      <h4 className="fw-bold mb-0 text-secondary">
                        {Math.max(0, students.length - presentStudents.length)}
                      </h4>
                    </div>
                  </div>
                </div>
              </>
            ) : activeTab === 'requests' ? (
              <div className="mx-auto w-100" style={{ maxWidth: '680px' }}>
                <div className="d-flex align-items-center justify-content-between gap-2 mb-4">
                  <div>
                    <h5 className="fw-bold mb-1">Pending Join Requests</h5>
                    <p className="text-muted small mb-0">Review and approve hosteller join requests</p>
                  </div>
                  <span className="badge bg-official rounded-pill px-3 py-2">{pendingStudents.length}</span>
                </div>
                {pendingStudents.length === 0 ? (
                  <div className="card hl-card p-5 text-center text-muted small">No pending requests</div>
                ) : (
                  <div className="d-grid gap-3">
                    {pendingStudents.map((s) => (
                      <div key={s._id} className="card hl-card p-3 p-md-4">
                        <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                          <div className="min-w-0">
                            <div className="d-flex flex-wrap align-items-center gap-2">
                              <span className="fw-bold">{s.name}</span>
                              {s.rollNo && (
                                <span className="badge bg-light text-secondary border rounded-pill px-2 py-1">{s.rollNo}</span>
                              )}
                              {s.roomNo && (
                                <span className="badge bg-light text-secondary border rounded-pill px-2 py-1">Room {s.roomNo}</span>
                              )}
                            </div>
                            <div className="small text-muted mt-1 text-break">
                              {s.email}{s.mobile ? ` · ${s.mobile}` : ''}
                            </div>
                          </div>
                          <div className="d-flex gap-2 flex-shrink-0">
                            <button
                              type="button"
                              className="btn btn-sm bg-official rounded-3 px-3 py-2 fw-semibold flex-grow-1 flex-sm-grow-0"
                              onClick={() => handleStudentAction(s._id, 'approve')}
                            >
                              Approve
                            </button>
                            {s.status !== 'declined' && (
                              <button
                                type="button"
                                className="btn btn-sm btn-outline-danger rounded-3 px-3 py-2 fw-semibold flex-grow-1 flex-sm-grow-0"
                                onClick={() => handleStudentAction(s._id, 'decline')}
                              >
                                Decline
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : activeTab === 'hostellers' ? (
              <div className="mx-auto w-100" style={{ maxWidth: '680px' }}>
                <div className="mb-2">
                  <input
                    type="search"
                    className="form-control rounded-3"
                    placeholder="Search by name, room or ID"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>
                <div className="d-flex flex-nowrap overflow-x-auto no-scrollbar gap-2 pb-2 mb-2 w-100">
                  {[
                    {
                      val: paymentFilter,
                      set: setPaymentFilter,
                      label: 'Fees',
                      options: [
                        { value: 'full_paid', text: 'Full paid' },
                        { value: 'some_due', text: 'Having due' },
                        { value: 'nothing_paid', text: 'Nothing paid' }
                      ]
                    },
                    {
                      val: statusFilter,
                      set: setStatusFilter,
                      label: 'Status',
                      options: [
                        { value: 'IN', text: 'Present' },
                        { value: 'OUT', text: 'Absent' }
                      ]
                    },
                    {
                      val: foodFilter,
                      set: setFoodFilter,
                      label: 'Food',
                      options: [
                        { value: 'veg', text: 'Veg' },
                        { value: 'no_chicken', text: 'No Chicken' },
                        { value: 'no_fish', text: 'No Fish' },
                        { value: 'no_egg', text: 'No Egg' },
                        { value: 'non_veg', text: 'Non-Veg' }
                      ]
                    },
                    {
                      val: selectFilter,
                      set: setSelectFilter,
                      label: 'Selection',
                      options: [
                        { value: 'selected', text: 'Selected' },
                        { value: 'non_selected', text: 'Non-Selected' }
                      ]
                    }
                  ].map((f) => (
                    <div key={f.label} className="flex-shrink-0">
                      <button
                        type="button"
                        className="btn btn-sm rounded-pill border shadow-sm d-inline-flex align-items-center gap-2 px-3 py-1 fw-semibold"
                        style={{
                          backgroundColor: f.val ? 'var(--hl-primary-soft)' : '#ffffff',
                          borderColor: f.val ? 'var(--hl-primary)' : 'rgba(0,0,0,0.1)',
                          color: f.val ? 'var(--hl-primary)' : '#4a4458',
                          fontSize: '0.82rem'
                        }}
                        onClick={(e) => {
                          const rect = e.currentTarget.getBoundingClientRect()
                          setOpenFilter(
                            openFilter?.label === f.label
                              ? null
                              : { label: f.label, top: rect.bottom + 6, left: Math.max(8, Math.min(rect.left, window.innerWidth - 180)) }
                          )
                        }}
                      >
                        <span>{f.val ? f.options.find((o) => o.value === f.val)?.text : `${f.label}: All`}</span>
                        <svg xmlns="http://www.w3.org/2000/svg" width="11" height="11" fill="currentColor" viewBox="0 0 16 16">
                          <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
                        </svg>
                      </button>
                      {openFilter?.label === f.label && (
                        <>
                          <div className="position-fixed top-0 start-0 w-100 h-100" style={{ zIndex: 1059 }} onClick={() => setOpenFilter(null)} />
                          <div
                            className="position-fixed bg-white border rounded-4 shadow-lg p-1 d-grid gap-1"
                            style={{ top: openFilter.top, left: openFilter.left, minWidth: '165px', zIndex: 1060 }}
                          >
                            <button
                              type="button"
                              className={`btn btn-sm text-start rounded-3 px-3 py-2 fw-semibold ${!f.val ? 'bg-official' : 'btn-light bg-transparent border-0 text-secondary'}`}
                              onClick={() => { f.set(''); setOpenFilter(null) }}
                            >
                              All
                            </button>
                            {f.options.map((o) => (
                              <button
                                key={o.value}
                                type="button"
                                className={`btn btn-sm text-start rounded-3 px-3 py-2 fw-semibold ${f.val === o.value ? 'bg-official' : 'btn-light bg-transparent border-0 text-secondary'}`}
                                onClick={() => { f.set(o.value); setOpenFilter(null) }}
                              >
                                {o.text}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
                <div className="d-grid gap-2">
                  {students
                    .filter((s) => {
                      const q = search.toLowerCase()
                      const matchesSearch = !q || s.name?.toLowerCase().includes(q) || s.roomNo?.toLowerCase().includes(q) || s.rollNo?.toLowerCase().includes(q)
                      const matchesStatus = !statusFilter || s.hostelStatus === statusFilter
                      const lastTerm = (hostel?.feeTerms || []).slice(-1)[0]
                      let payStatus = 'full_paid'
                      if (lastTerm) {
                        const termTotal = Number(lastTerm.amount || 0) + (lastTerm.additionalAmounts || []).reduce((sum, a) => sum + Number(a.amount || 0), 0)
                        const paidForTerm = feePayments
                          .filter((fp) => fp.status === 'paid' && String(fp.studentId?._id || fp.studentId) === String(s._id) && (fp.items || []).some((it) => String(it.feeTermId) === String(lastTerm._id) || it.term === lastTerm.term))
                          .reduce((sum, fp) => sum + Number(fp.paidAmount || 0), 0)
                        payStatus = paidForTerm >= termTotal ? 'full_paid' : paidForTerm > 0 ? 'some_due' : 'nothing_paid'
                      }
                      const matchesPayment = !paymentFilter || payStatus === paymentFilter
                      const pref = (s.foodPreference || '').toLowerCase()
                      const dont = (s.dontEat || []).map((d) => d.toLowerCase())
                      const matchesFood =
                        !foodFilter ||
                        (foodFilter === 'veg' && pref.includes('veg') && !pref.includes('non')) ||
                        (foodFilter === 'non_veg' && pref.includes('non')) ||
                        (foodFilter === 'no_chicken' && dont.some((d) => d.includes('chicken'))) ||
                        (foodFilter === 'no_fish' && dont.some((d) => d.includes('fish'))) ||
                        (foodFilter === 'no_egg' && dont.some((d) => d.includes('egg')))
                      const isSel = selectedIds.includes(s._id)
                      const matchesSelect = !selectFilter || (selectFilter === 'selected' ? isSel : !isSel)
                      return matchesSearch && matchesStatus && matchesFood && matchesSelect && matchesPayment
                    })
                    .map((s) => {
                      const isSelected = selectedIds.includes(s._id)
                      return (
                        <div key={s._id} className={`card hl-card p-3 ${isSelected ? 'border-dark' : ''}`} style={isSelected ? { backgroundColor: '#e5e7eb', borderColor: '#111827' } : undefined}>
                          <div className="text-muted mb-2 d-flex align-items-center justify-content-between gap-2" style={{ fontSize: '0.75rem' }}>
                            <div className="d-flex align-items-center gap-2">
                              <span className={`badge rounded-pill ${s.hostelStatus === 'IN' ? 'bg-official' : 'bg-danger'}`}>
                                {s.hostelStatus === 'IN' ? 'Present' : 'Absent'}
                              </span>
                              <span>from: {s.lastStatusChange ? new Date(s.lastStatusChange).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' }) : '—'}</span>
                            </div>
                            <button
                              type="button"
                              className={`btn btn-sm rounded-3 py-0 px-2 fw-semibold ${isSelected ? 'btn-dark' : 'btn-light border text-secondary'}`}
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => toggleSelect(s._id)}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          </div>
                          <div className="d-flex align-items-center justify-content-between">
                            <div>
                              <div
                                className="fw-semibold color-official d-inline-flex align-items-center gap-1"
                                style={{ cursor: 'pointer' }}
                                onClick={() => setDetailStudent(s)}
                              >
                                <span>{s.name}</span>
                                {s.isManager && <span className="badge bg-dark rounded-pill" style={{ fontSize: '0.65rem' }}>M</span>}
                              </div>
                              <small className="text-muted d-block">
                                {s.roomNo ? `Room ${s.roomNo} • ` : ''}{s.department ? `${s.department} • ` : ''}{s.rollNo}
                              </small>
                              {s.dontEat?.length > 0 ? (
                                <small className="text-secondary d-block mt-1" style={{ fontSize: '0.75rem' }}>
                                  Don&apos;t Eat: <span className="fw-semibold">{s.dontEat.join(', ')}</span>
                                </small>
                              ) : s.foodPreference ? (
                                <small className="text-secondary d-block mt-1" style={{ fontSize: '0.75rem' }}>
                                  Food: <span className="fw-semibold">{s.foodPreference}</span>
                                </small>
                              ) : null}
                            </div>
                            <div
                              className="rounded-circle bg-light d-flex align-items-center justify-content-center text-secondary flex-shrink-0 overflow-hidden"
                              style={{
                                width: '42px',
                                height: '42px',
                                cursor: s.profilePhoto ? 'pointer' : 'default',
                                border: `3px solid ${(() => {
                                  const lastTerm = (hostel?.feeTerms || []).slice(-1)[0]
                                  if (!lastTerm) return '#198754'
                                  const termTotal = Number(lastTerm.amount || 0) + (lastTerm.additionalAmounts || []).reduce((sum, a) => sum + Number(a.amount || 0), 0)
                                  const paidForTerm = feePayments
                                    .filter((fp) => fp.status === 'paid' && String(fp.studentId?._id || fp.studentId) === String(s._id) && (fp.items || []).some((it) => String(it.feeTermId) === String(lastTerm._id) || it.term === lastTerm.term))
                                    .reduce((sum, fp) => sum + Number(fp.paidAmount || 0), 0)
                                  return paidForTerm >= termTotal ? '#198754' : paidForTerm > 0 ? '#0d6efd' : '#dc3545'
                                })()}`
                              }}
                              onClick={() => s.profilePhoto && setPreviewPhoto({ url: s.profilePhoto, name: s.name, student: s })}
                            >
                              {s.profilePhoto ? (
                                <img src={s.profilePhoto} alt={s.name} className="w-100 h-100 object-fit-cover" />
                              ) : (
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                                  <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                                </svg>
                              )}
                            </div>
                          </div>
                          {(s.mobile || s.email) && (
                            <div className="border-top pt-2 mt-2 d-flex flex-nowrap justify-content-between justify-content-sm-end gap-1 gap-sm-2 overflow-x-auto no-scrollbar">
                              {s.mobile && (
                                <>
                                  <a
                                    href={`tel:${s.mobile}`}
                                    className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 text-primary px-2"
                                    title="Call"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                      <path fillRule="evenodd" d="M1.885.511a1.745 1.745 0 0 1 2.61.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z" />
                                    </svg>
                                    <span style={{ fontSize: '0.75rem' }}>Call</span>
                                  </a>
                                  <a
                                    href={`https://wa.me/${s.mobile.replace(/[^0-9]/g, '').length === 10 ? '91' + s.mobile.replace(/[^0-9]/g, '') : s.mobile.replace(/[^0-9]/g, '')}`}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 text-success px-2"
                                    title="WhatsApp"
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347s-.445-1.076-.612-1.47c-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.921.81 2.054c.098.133 1.397 2.133 3.386 2.992.473.205.843.326 1.132.418.475.152.908.13 1.25.079.381-.056 1.17-.478 1.335-.94.164-.461.164-.857.114-.94-.049-.085-.182-.134-.38-.233" />
                                    </svg>
                                    <span style={{ fontSize: '0.75rem' }}>WhatsApp</span>
                                  </a>
                                </>
                              )}
                              {s.email && (
                                <a
                                  href={`mailto:${s.email}`}
                                  className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 text-secondary px-2"
                                  title="Email"
                                >
                                  <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z" />
                                  </svg>
                                  <span style={{ fontSize: '0.75rem' }}>Email</span>
                                </a>
                              )}
                              <button
                                type="button"
                                className="btn btn-sm btn-light border rounded-3 d-inline-flex align-items-center gap-1 color-official px-2"
                                title="Verified Fees"
                                aria-label="Verified Fees"
                                onClick={() => setStudentPaymentsModal(s)}
                              >
                                <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                  <path d="M1.5 2A1.5 1.5 0 0 0 0 3.5v2h6a.5.5 0 0 1 .5.5c0 .253.08.644.306.958.207.288.557.542 1.194.542s.987-.254 1.194-.542C9.42 6.644 9.5 6.253 9.5 6a.5.5 0 0 1 .5-.5h6v-2A1.5 1.5 0 0 0 14.5 2z" />
                                  <path d="M16 6.5h-5.551a2.7 2.7 0 0 1-.443 1.042C9.613 8.088 8.963 8.5 8 8.5s-1.613-.412-2.006-.958A2.7 2.7 0 0 1 5.551 6.5H0v6A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5z" />
                                </svg>
                                <span style={{ fontSize: '0.75rem' }}>Fees</span>
                              </button>
                            </div>
                          )}
                        </div>
                      )
                    })}
                </div>
              </div>
            ) : (
              <>
                {activeTab === 'settings' && (
                  <div className="d-grid gap-4">
                    <div className="card hl-card p-4 p-md-5 w-100">
                      <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-4">
                        <div className="w-100">
                          <h5 className="fw-bold mb-1">Hostel Profile</h5>
                          <p className="text-muted small mb-0">Manage your hostel details</p>
                        </div>
                        {!editingProfile && (
                          <button type="button" className="btn btn-sm btn-outline-official rounded-3 px-3 py-2 py-sm-1 fw-semibold w-100 w-sm-auto" onClick={() => setEditingProfile(true)}>
                            Edit Profile
                          </button>
                        )}
                      </div>

                      {editingProfile ? (
                        <form onSubmit={saveProfile}>
                          <div className="row g-3">
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">Hostel Name (Locked)</label>
                              <input className="form-control" value={hostel.name} disabled />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">Hostel ID (Unique)</label>
                              <input className="form-control" required value={profileForm.hostelLogId} onChange={(e) => setProfileForm({ ...profileForm, hostelLogId: e.target.value.toUpperCase() })} />
                              {idStatus === 'checking' && <small className="text-muted">Checking availability...</small>}
                              {idStatus === 'available' && <small className="text-success fw-semibold">✓ {profileForm.hostelLogId} is available</small>}
                              {idStatus === 'taken' && <small className="text-danger fw-semibold">✗ {profileForm.hostelLogId} is already taken</small>}
                            </div>
                            <div className="col-12">
                              <label className="form-label small fw-semibold text-secondary">Official Email</label>
                              <div className="input-group">
                                <input type="email" className="form-control" required value={profileForm.email} onChange={(e) => { setProfileForm({ ...profileForm, email: e.target.value }); setEmailOtpSent(false) }} />
                                {profileForm.email.toLowerCase().trim() !== hostel.email && (
                                  <button type="button" className="btn btn-outline-official" onClick={sendEmailOtp}>Send OTP</button>
                                )}
                              </div>
                              {profileForm.email.toLowerCase().trim() !== hostel.email && (
                                <input className="form-control mt-2" placeholder="Enter OTP sent to new email" required disabled={!emailOtpSent} value={profileForm.emailOtp || ''} onChange={(e) => setProfileForm({ ...profileForm, emailOtp: e.target.value })} />
                              )}
                            </div>
                            <div className="col-12">
                              <label className="form-label small fw-semibold text-secondary">Phone</label>
                              <input className="form-control" required value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} />
                            </div>
                            <div className="col-12">
                              <label className="form-label small fw-semibold text-secondary">Address</label>
                              <input className="form-control" required value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
                            </div>
                            <div className="col-12 d-flex flex-column flex-sm-row gap-2 pt-2">
                              <button
                                type="submit"
                                disabled={
                                  savingProfile ||
                                  (profileForm.hostelLogId.trim().toUpperCase() === (hostel.hostelLogId || '') &&
                                    profileForm.email.toLowerCase().trim() === (hostel.email || '') &&
                                    profileForm.phone.trim() === (hostel.phone || '') &&
                                    profileForm.address.trim() === (hostel.address || ''))
                                }
                                className="btn bg-official flex-grow-1 py-2 fw-semibold rounded-3"
                              >
                                {savingProfile ? 'Saving...' : 'Save Changes'}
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
                            ['Hostel Name', hostel.name],
                            ['Hostel ID', hostel.hostelLogId || '—'],
                            ['Official Email', hostel.email],
                            ['Phone', hostel.phone || '—'],
                            ['Address', hostel.address || '—']
                          ].map(([label, val]) => (
                            <div key={label} className="d-flex justify-content-between align-items-center py-2 border-bottom">
                              <span className="text-muted small">{label}</span>
                              <span className={`fw-semibold text-end text-break ms-3 ${label === 'Hostel ID' ? 'color-official' : ''}`}>{val}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="card hl-card p-4 p-md-5">
                      <div className="d-flex flex-column gap-3">
                        <div>
                          <h6 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>Account Security</h6>
                          <p className="text-muted small mb-0">Update your login password anytime</p>
                        </div>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-official rounded-3 px-3 py-2 fw-semibold w-100"
                          onClick={() => setShowPasswordModal(true)}
                        >
                          Change Password
                        </button>
                      </div>
                    </div>
                    <div className="card hl-card p-4 p-md-5">
                      <div className="mb-4">
                        <h5 className="fw-bold mb-1">Hostel Settings</h5>
                        <p className="text-muted small mb-0">Configure room number range for hostellers</p>
                      </div>
                      {!editingSettings ? (
                        <div className="p-3 rounded-3 bg-light border d-flex flex-nowrap align-items-center justify-content-between gap-2">
                          <div>
                            <div className="small text-secondary fw-semibold">Room Number Range</div>
                            <div className="fw-bold fs-5">
                              {hostel.roomStart ?? settingsForm.roomStart ?? 1} – {hostel.roomEnd ?? settingsForm.roomEnd ?? 100}
                            </div>
                          </div>
                          <div className="d-flex align-items-center gap-2 flex-shrink-0">
                            <button
                              type="button"
                              className="btn btn-sm btn-link text-secondary p-1 border-0 d-inline-flex align-items-center"
                              title="Edit room range"
                              aria-label="Edit room range"
                              onClick={() => setEditingSettings(true)}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ) : (
                        <form
                          className="p-3 rounded-3 bg-light border"
                          onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                              const res = await api.put('/v2/hostel/settings', settingsForm, { headers: { Authorization: `Bearer ${token}` } })
                              setHostel(res.data.hostel)
                              setEditingSettings(false)
                              toast.success(res.data.message)
                            } catch (err) {
                              toast.error(err.response?.data?.message || 'Failed to save settings')
                            }
                          }}
                        >
                          <div className="row g-3 align-items-end">
                            <div className="col-6 col-sm-4">
                              <label className="form-label small fw-semibold text-secondary">First Room No</label>
                              <input type="number" min="1" className="form-control bg-white" required value={settingsForm.roomStart} onChange={(e) => setSettingsForm({ ...settingsForm, roomStart: e.target.value })} />
                            </div>
                            <div className="col-6 col-sm-4">
                              <label className="form-label small fw-semibold text-secondary">Last Room No</label>
                              <input type="number" min="1" className="form-control bg-white" required value={settingsForm.roomEnd} onChange={(e) => setSettingsForm({ ...settingsForm, roomEnd: e.target.value })} />
                            </div>
                            <div className="col-12 col-sm-4 d-flex gap-2">
                              <button type="submit" className="btn bg-official flex-grow-1 py-2 fw-semibold rounded-3">Save</button>
                              <button type="button" className="btn btn-light border flex-grow-1 py-2 rounded-3" onClick={() => setEditingSettings(false)}>Cancel</button>
                            </div>
                          </div>
                        </form>
                      )}
                    </div>
                  </div>
                )}
                {activeTab === 'fees' && (
                  <div className="d-grid gap-4 mx-auto hl-fees-grid" style={{ maxWidth: '680px' }}>
                    {hostel?.paymentSettings?.accountNumber && (
                      <>
                        {/* Mobile/Tablet: Modal Opener */}
                        <div
                          className="card hl-card p-3 p-md-4 d-flex d-lg-none flex-row align-items-center justify-content-between gap-2"
                          style={{ cursor: 'pointer' }}
                          onClick={() => setShowPaymentModal(true)}
                        >
                          <div>
                            <div className="fw-bold">Bank Account Info</div>
                            <div className="small text-muted">
                              {hostel.paymentSettings.bankName} · {hostel.paymentSettings.upiId ? 'Bank & UPI QR available' : 'View bank account details'}
                            </div>
                          </div>
                          <button type="button" className="btn btn-sm btn-outline-official rounded-3 px-3 fw-semibold flex-shrink-0">
                            View
                          </button>
                        </div>

                        {/* Large Screen: Inline Bank Account Info */}
                        <div className="card hl-card p-4 d-none d-lg-block">
                          <div className="mb-3">
                            <h5 className="fw-bold mb-0">Bank Account Info</h5>
                            <small className="text-muted">{hostel.name}</small>
                          </div>
                          <div className="p-3 rounded-3 bg-light border d-grid gap-2">
                            {[
                              ['Account Name', hostel.paymentSettings.accountName],
                              ['Account Number', hostel.paymentSettings.accountNumber],
                              ['IFSC Code', hostel.paymentSettings.ifsc],
                              ['Bank Name', hostel.paymentSettings.bankName],
                              ['Branch Name', hostel.paymentSettings.branchName],
                              ...(hostel.paymentSettings.upiId ? [['UPI ID', hostel.paymentSettings.upiId]] : [])
                            ].map(([label, val]) => (
                              <div key={label} className="d-flex justify-content-between align-items-center py-1 border-bottom">
                                <span className="text-muted small">{label}</span>
                                <span className="fw-semibold text-end text-break ms-3 d-inline-flex align-items-center gap-2">
                                  <span>{val}</span>
                                  {(label === 'Account Number' || label === 'UPI ID') && (
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-link color-official p-0 border-0 d-inline-flex align-items-center"
                                      title={`Copy ${label}`}
                                      aria-label={`Copy ${label}`}
                                      onClick={() => {
                                        navigator.clipboard.writeText(val)
                                        toast.success(`${label} copied`)
                                      }}
                                    >
                                      <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                                        <path fillRule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z" />
                                      </svg>
                                    </button>
                                  )}
                                </span>
                              </div>
                            ))}
                          </div>
                          {hostel.paymentSettings.upiId && (
                            <div className="text-center p-3 mt-3 rounded-3 bg-light border">
                              <img
                                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`upi://pay?pa=${hostel.paymentSettings.upiId}&pn=${hostel.paymentSettings.accountName || hostel.name}&cu=INR`)}`}
                                alt="UPI QR Code"
                                className="img-fluid rounded-2 bg-white p-2 border"
                                style={{ maxWidth: '180px' }}
                              />
                              <div className="small text-muted mt-2">Scan with any UPI app to pay</div>
                            </div>
                          )}
                        </div>
                      </>
                    )}
                    <div className="d-grid gap-4">
                      <div>
                        <h5 className="fw-bold mb-1">Pending Fee Verifications</h5>
                        <p className="text-muted small mb-3">Review and verify payment proofs submitted by hostellers</p>
                        {feePayments.filter((fp) => fp.status === 'pending').length === 0 ? (
                          <div className="text-muted small text-center py-3">No pending payment proofs to verify.</div>
                        ) : (
                          <div className="d-grid gap-3">
                            {feePayments
                              .filter((fp) => fp.status === 'pending')
                              .map((fp) => (
                                <div key={fp._id} className="p-3 rounded-3 bg-light border d-flex flex-column flex-sm-row justify-content-between gap-3">
                                  <div className="min-w-0">
                                    <div className="fw-bold">
                                      <button
                                        type="button"
                                        className="btn btn-link p-0 fw-bold color-official text-decoration-none text-start"
                                        onClick={() => {
                                          const full = students.find((s) => s._id === (fp.studentId?._id || fp.studentId)) || fp.studentId
                                          if (full) setDetailStudent({ ...full, readOnly: true })
                                        }}
                                      >
                                        {fp.studentId?.name || 'Hosteller'}
                                      </button>{' '}
                                      <span className="small text-muted fw-normal">
                                        (Room {fp.studentId?.roomNo || '—'})
                                      </span>
                                    </div>
                                    <div className="d-flex flex-wrap align-items-baseline gap-2 mt-1">
                                      <span className="fw-bold text-dark">₹{fp.paidAmount}</span>
                                      {Number(fp.paidAmount) < Number(fp.totalAmount) && (
                                        <span className="small text-danger text-decoration-line-through">₹{fp.totalAmount}</span>
                                      )}
                                      <span className="small text-muted">
                                        {fp.transactionDate ? `Date: ${fp.transactionDate.split('-').reverse().join('-')}` : ''}
                                        {fp.bankRefNo ? ` · Ref: ${fp.bankRefNo}` : ''}
                                      </span>
                                    </div>
                                    <div className="d-flex flex-wrap gap-1 mt-2">
                                      {(fp.items || []).map((it, idx) => (
                                        <span key={idx} className="badge bg-white text-secondary border rounded-pill px-2 py-1 text-capitalize">
                                          {it.type} · ₹{it.amount}
                                        </span>
                                      ))}
                                    </div>
                                  </div>
                                  <div className="d-flex flex-sm-column align-items-center align-items-sm-end justify-content-between gap-2 flex-shrink-0">
                                    <button
                                      type="button"
                                      className="btn btn-sm btn-outline-official rounded-3 px-2 py-1 fw-semibold"
                                      onClick={() =>
                                        setPreviewProof({
                                          url: fp.proofUrl,
                                          name: `${fp.studentId?.name || 'Payment Proof'} · ₹${fp.paidAmount}`,
                                          transactionDate: fp.transactionDate,
                                          bankRefNo: fp.bankRefNo
                                        })
                                      }
                                    >
                                      View Proof
                                    </button>
                                    <div className="d-flex gap-2">
                                      <button
                                        type="button"
                                        className="btn btn-sm bg-official rounded-3 px-3 py-1 fw-semibold"
                                        onClick={async () => {
                                          try {
                                            await api.post(`/v2/hostel/fee-payments/${fp._id}/verify`, {}, { headers: { Authorization: `Bearer ${token}` } })
                                            toast.success('Payment verified')
                                            loadData()
                                          } catch (err) {
                                            toast.error(err.response?.data?.message || 'Failed to verify')
                                          }
                                        }}
                                      >
                                        Verify
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-danger rounded-3 px-2 py-1 fw-semibold"
                                        onClick={() => setDeclineModal({ id: fp._id, studentName: fp.studentId?.name || 'Hosteller', reason: '' })}
                                      >
                                        Decline
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                          </div>
                        )}
                      </div>

                      {feePayments.some((fp) => fp.status === 'paid') && (
                        <div>
                          <h5 className="fw-bold mb-1">Verified Fees</h5>
                          <p className="text-muted small mb-3">Recently verified hosteller payments</p>
                          <div className="d-grid gap-2">
                            {feePayments
                              .filter((fp) => fp.status === 'paid')
                              .map((fp) => (
                                <div key={fp._id} className="p-3 rounded-3 bg-light border d-flex align-items-center justify-content-between gap-2">
                                  <div className="min-w-0">
                                    <div className="fw-bold">
                                      <button
                                        type="button"
                                        className="btn btn-link p-0 fw-bold color-official text-decoration-none text-start"
                                        onClick={() => {
                                          const full = students.find((s) => s._id === (fp.studentId?._id || fp.studentId)) || fp.studentId
                                          if (full) setDetailStudent({ ...full, readOnly: true })
                                        }}
                                      >
                                        {fp.studentId?.name || 'Hosteller'}
                                      </button>{' '}
                                      <span className="small text-muted fw-normal">(Room {fp.studentId?.roomNo || '—'})</span>
                                    </div>
                                    <div className="d-flex flex-wrap align-items-baseline gap-2 mt-1">
                                      <span className="fw-bold text-dark">₹{fp.paidAmount}</span>
                                      {Number(fp.paidAmount) < Number(fp.totalAmount) && (
                                        <span className="small text-danger text-decoration-line-through">₹{fp.totalAmount}</span>
                                      )}
                                      {fp.items?.[0]?.term && (
                                        <span className="small text-muted">
                                          {fp.items[0].term.split(' to ').map((m) => {
                                            const [y, mo] = m.split('-')
                                            if (!y || !mo) return m
                                            const d = new Date(Number(y), Number(mo) - 1)
                                            return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                                          }).join(' to ')}
                                        </span>
                                      )}
                                    </div>
                                    {fp.transactionDate && (
                                      <div className="small text-muted mt-1">
                                        Payment Date: {(() => {
                                          const [y, m, d] = fp.transactionDate.split('-')
                                          if (!y || !m || !d) return fp.transactionDate
                                          const dt = new Date(Number(y), Number(m) - 1, Number(d))
                                          return `${d}-${dt.toLocaleString('en-US', { month: 'short' })}-${y}`
                                        })()}
                                      </div>
                                    )}
                                    {fp.bankRefNo && (
                                      <div className="small text-muted mt-1">Ref. No.: {fp.bankRefNo}</div>
                                    )}
                                  </div>
                                  <div className="d-flex flex-column align-items-end gap-1 flex-shrink-0">
                                    <span className="badge rounded-pill px-2 py-1 text-uppercase bg-success" style={{ fontSize: '0.68rem' }}>
                                      paid
                                    </span>
                                    {fp.proofUrl && (
                                      <button
                                        type="button"
                                        className="btn btn-sm btn-outline-official rounded-3 px-2 py-1 fw-semibold"
                                        onClick={() =>
                                          setPreviewProof({
                                            url: fp.proofUrl,
                                            name: `${fp.studentId?.name || 'Payment Proof'} · ₹${fp.paidAmount}`,
                                            transactionDate: fp.transactionDate,
                                            bankRefNo: fp.bankRefNo
                                          })
                                        }
                                      >
                                        View Proof
                                      </button>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {activeTab === 'settings' && (
                  <div className="d-grid gap-4">
                    <div className="card hl-card p-4 p-md-5">
                      <div className="mb-4">
                        <h5 className="fw-bold mb-1">Payment Settings</h5>
                        <p className="text-muted small mb-0">Configure bank account and UPI details for fee payments</p>
                      </div>
                      {!editingPayment ? (
                        <div className="p-3 rounded-3 bg-light border d-flex flex-nowrap align-items-start justify-content-between gap-2">
                          {hostel.paymentSettings?.accountNumber ? (
                            <div className="min-w-0">
                              <div className="fw-bold">{hostel.paymentSettings.accountName}</div>
                              <div className="small text-secondary mt-1">
                                A/C: <span className="fw-semibold text-dark">{hostel.paymentSettings.accountNumber}</span> · IFSC: <span className="fw-semibold text-dark">{hostel.paymentSettings.ifsc}</span>
                              </div>
                              <div className="small text-secondary">
                                {hostel.paymentSettings.bankName}{hostel.paymentSettings.branchName ? `, ${hostel.paymentSettings.branchName}` : ''}
                              </div>
                              {hostel.paymentSettings.upiId && (
                                <div className="small text-secondary mt-1">UPI: <span className="fw-semibold text-dark">{hostel.paymentSettings.upiId}</span></div>
                              )}
                            </div>
                          ) : (
                            <div className="text-muted small">No payment details configured yet.</div>
                          )}
                          <button
                            type="button"
                            className="btn btn-sm btn-link text-secondary p-1 border-0 d-inline-flex align-items-center flex-shrink-0"
                            title="Edit payment settings"
                            aria-label="Edit payment settings"
                            onClick={() => {
                              const ps = hostel.paymentSettings || {}
                              setPaymentForm({
                                accountName: ps.accountName || '',
                                accountNumber: ps.accountNumber || '',
                                upiId: ps.upiId || '',
                                ifsc: ps.ifsc || '',
                                bankName: ps.bankName || '',
                                branchName: ps.branchName || ''
                              })
                              setEditingPayment(true)
                            }}
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
                            </svg>
                          </button>
                        </div>
                      ) : (
                        <form
                          className="p-3 rounded-3 bg-light border"
                          onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                              const res = await api.put('/v2/hostel/payment-settings', paymentForm, { headers: { Authorization: `Bearer ${token}` } })
                              setHostel(res.data.hostel)
                              setEditingPayment(false)
                              toast.success(res.data.message)
                            } catch (err) {
                              toast.error(err.response?.data?.message || 'Failed to save payment settings')
                            }
                          }}
                        >
                          <div className="row g-3">
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">Account Name</label>
                              <input className="form-control bg-white" required value={paymentForm.accountName} onChange={(e) => setPaymentForm({ ...paymentForm, accountName: e.target.value })} />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">Account Number</label>
                              <input className="form-control bg-white" required value={paymentForm.accountNumber} onChange={(e) => setPaymentForm({ ...paymentForm, accountNumber: e.target.value })} />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">UPI ID <span className="text-muted fw-normal">(optional)</span></label>
                              <input className="form-control bg-white" placeholder="e.g. hostel@upi" value={paymentForm.upiId} onChange={(e) => setPaymentForm({ ...paymentForm, upiId: e.target.value })} />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">IFSC Code</label>
                              <input
                                className="form-control bg-white text-uppercase"
                                placeholder="e.g. SBIN0001234"
                                maxLength={11}
                                required
                                value={paymentForm.ifsc}
                                onChange={async (e) => {
                                  const val = e.target.value.toUpperCase()
                                  setPaymentForm((prev) => ({ ...prev, ifsc: val }))
                                  if (/^[A-Z]{4}0[A-Z0-9]{6}$/.test(val)) {
                                    try {
                                      const res = await fetch(`https://ifsc.razorpay.com/${val}`)
                                      if (res.ok) {
                                        const data = await res.json()
                                        setPaymentForm((prev) => ({
                                          ...prev,
                                          bankName: data.BANK || prev.bankName,
                                          branchName: data.BRANCH || prev.branchName
                                        }))
                                      }
                                    } catch {
                                      // keep editable if lookup fails
                                    }
                                  }
                                }}
                              />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">Bank Name</label>
                              <input className="form-control bg-white" required value={paymentForm.bankName} onChange={(e) => setPaymentForm({ ...paymentForm, bankName: e.target.value })} />
                            </div>
                            <div className="col-sm-6">
                              <label className="form-label small fw-semibold text-secondary">Branch Name</label>
                              <input className="form-control bg-white" required value={paymentForm.branchName} onChange={(e) => setPaymentForm({ ...paymentForm, branchName: e.target.value })} />
                            </div>
                            <div className="col-12 d-flex gap-2 pt-1">
                              <button type="submit" className="btn bg-official flex-grow-1 py-2 fw-semibold rounded-3">Save</button>
                              <button type="button" className="btn btn-light border flex-grow-1 py-2 rounded-3" onClick={() => setEditingPayment(false)}>Cancel</button>
                            </div>
                          </div>
                        </form>
                      )}
                    </div>

                    <div className="card hl-card p-4 p-md-5 mt-4">
                      <div className="d-flex flex-column gap-3 mb-4">
                        <div className="w-100">
                          <h5 className="fw-bold mb-1">Fee Settings</h5>
                          <p className="text-muted small mb-0">Set up month-to-month fee terms and additional charges</p>
                        </div>
                        <div className="d-flex flex-column flex-sm-row gap-2 w-100">
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-official rounded-3 px-3 py-2 fw-semibold w-100 text-nowrap"
                            onClick={() => {
                              setFeeTermForm({ fromMonth: '', toMonth: '', amount: '' })
                              setAddingFeeTerm(true)
                            }}
                          >
                            + Add Term
                          </button>
                          {(hostel.feeTerms || []).length > 0 && (
                            <button
                              type="button"
                              className="btn btn-sm bg-official rounded-3 px-3 py-2 fw-semibold w-100 text-nowrap"
                              onClick={() => {
                                const latestTerm = [...(hostel.feeTerms || [])].reverse()[0]
                                if (latestTerm) {
                                  setExtraFeeForms({ [latestTerm._id]: { title: '', amount: '', open: true, editIndex: null } })
                                }
                              }}
                            >
                              + Add Additional Fee
                            </button>
                          )}
                        </div>
                      </div>

                      {(hostel.feeTerms || []).length === 0 ? (
                        <div className="text-muted small text-center py-3">No fee terms configured yet.</div>
                      ) : (
                        <div className="d-grid gap-2">
                          {[...(hostel.feeTerms || [])].reverse().flatMap((ft) => {
                            const formattedTerm = (ft.term || '').split(' to ').map((m) => {
                              const [y, mo] = m.split('-')
                              if (!y || !mo) return m
                              const d = new Date(Number(y), Number(mo) - 1)
                              return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                            }).join(' to ')
                            return [
                              ...[...(ft.additionalAmounts || [])]
                                .map((a, idx) => ({
                                  key: `${ft._id}-add-${idx}`,
                                  termId: ft._id,
                                  term: ft.term,
                                  formattedTerm,
                                  category: 'additional',
                                  addIndex: idx,
                                  amount: a.amount
                                }))
                                .reverse(),
                              {
                                key: `${ft._id}-initial`,
                                termId: ft._id,
                                term: ft.term,
                                formattedTerm,
                                category: 'initial',
                                addIndex: null,
                                amount: ft.amount
                              }
                            ]
                          }).map((row) => {
                            const isLocked = (hostel.lockedFeeKeys || []).includes(row.key)
                            return (
                              <div key={row.key} className="p-3 rounded-3 bg-light border d-flex flex-nowrap align-items-center justify-content-between gap-2">
                                <div className="min-w-0">
                                  <div className="fw-bold">₹{row.amount}</div>
                                  <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
                                    <span className="badge bg-white text-secondary border rounded-pill px-2 py-1 text-capitalize">
                                      {row.category}
                                    </span>
                                    <span className="small text-muted">{row.formattedTerm}</span>
                                  </div>
                                </div>
                                <div className="d-flex align-items-center gap-1 flex-shrink-0">
                                  <button
                                    type="button"
                                    className={`btn btn-sm btn-link text-secondary p-1 border-0 d-inline-flex align-items-center ${isLocked ? 'opacity-25' : ''}`}
                                    disabled={isLocked}
                                    title={isLocked ? 'Locked: payment proof submitted by hosteller' : 'Edit amount'}
                                    aria-label="Edit amount"
                                    onClick={() => {
                                      if (row.category === 'initial') {
                                        const [fromMonth = '', toMonth = ''] = (row.term || '').split(' to ')
                                        setFeeTermForm({ fromMonth, toMonth, amount: String(row.amount) })
                                        setAddingFeeTerm(true)
                                      } else {
                                        setExtraFeeForms((prev) => ({
                                          ...prev,
                                          [row.termId]: { title: '', amount: String(row.amount), open: true, editIndex: row.addIndex }
                                        }))
                                      }
                                    }}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
                                    </svg>
                                  </button>
                                  <button
                                    type="button"
                                    className={`btn btn-sm btn-link text-danger p-1 border-0 d-inline-flex align-items-center ${isLocked ? 'opacity-25' : ''}`}
                                    disabled={isLocked}
                                    title={isLocked ? 'Locked: payment proof submitted by hosteller' : 'Delete amount'}
                                    aria-label="Delete amount"
                                    onClick={async () => {
                                      try {
                                        const url =
                                          row.category === 'initial'
                                            ? `/v2/hostel/fee-terms/${row.termId}`
                                            : `/v2/hostel/fee-terms/${row.termId}/additional/${row.addIndex}`
                                        const res = await api.delete(url, { headers: { Authorization: `Bearer ${token}` } })
                                        setHostel((prev) => ({ ...res.data.hostel, lockedFeeKeys: prev?.lockedFeeKeys || [] }))
                                        toast.success(res.data.message || 'Deleted')
                                      } catch (err) {
                                        toast.error(err.response?.data?.message || 'Failed to delete')
                                      }
                                    }}
                                  >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                      <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
                                      <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                )}
                {addingFeeTerm && (
                  <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                      <div className="modal-content border-0 shadow-lg rounded-4">
                        <div className="modal-header border-0 pb-0">
                          <h5 className="modal-title fw-bold">Fee Term</h5>
                          <button type="button" className="btn-close" aria-label="Close" onClick={() => setAddingFeeTerm(false)} />
                        </div>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                              const res = await api.post('/v2/hostel/fee-terms', feeTermForm, { headers: { Authorization: `Bearer ${token}` } })
                              setHostel(res.data.hostel)
                              setFeeTermForm({ fromMonth: '', toMonth: '', amount: '' })
                              setAddingFeeTerm(false)
                              toast.success(res.data.message)
                            } catch (err) {
                              toast.error(err.response?.data?.message || 'Failed to save fee term')
                            }
                          }}
                        >
                          <div className="modal-body">
                            <div className="row g-3">
                              <div className="col-sm-6">
                                <label className="form-label small fw-semibold text-secondary">From Month</label>
                                <input type="month" className="form-control" required value={feeTermForm.fromMonth} onChange={(e) => setFeeTermForm({ ...feeTermForm, fromMonth: e.target.value })} />
                              </div>
                              <div className="col-sm-6">
                                <label className="form-label small fw-semibold text-secondary">To Month</label>
                                <input type="month" className="form-control" required value={feeTermForm.toMonth} onChange={(e) => setFeeTermForm({ ...feeTermForm, toMonth: e.target.value })} />
                              </div>
                              <div className="col-12">
                                <label className="form-label small fw-semibold text-secondary">Amount</label>
                                <input type="number" min="0" className="form-control" placeholder="e.g. 5000" required value={feeTermForm.amount} onChange={(e) => setFeeTermForm({ ...feeTermForm, amount: e.target.value })} />
                              </div>
                            </div>
                          </div>
                          <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn btn-light border rounded-3" onClick={() => setAddingFeeTerm(false)}>Cancel</button>
                            <button type="submit" className="btn bg-official fw-semibold rounded-3 px-4">Save Term</button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
                {(() => {
                  const openEntry = Object.entries(extraFeeForms).find(([, v]) => v?.open)
                  if (!openEntry) return null
                  const [termId, extra] = openEntry
                  const targetTerm = (hostel.feeTerms || []).find((t) => t._id === termId)
                  const formattedTerm = (targetTerm?.term || '').split(' to ').map((m) => {
                    const [y, mo] = m.split('-')
                    if (!y || !mo) return m
                    const d = new Date(Number(y), Number(mo) - 1)
                    return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                  }).join(' to ')
                  return (
                    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                      <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                          <div className="modal-header border-0 pb-0">
                            <div>
                              <h5 className="modal-title fw-bold">Add Additional Amount</h5>
                              {formattedTerm && <div className="small text-muted">Term: {formattedTerm}</div>}
                            </div>
                            <button
                              type="button"
                              className="btn-close"
                              aria-label="Close"
                              onClick={() => setExtraFeeForms((prev) => ({ ...prev, [termId]: { ...extra, open: false } }))}
                            />
                          </div>
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault()
                              try {
                                const isEdit = extra.editIndex !== null && extra.editIndex !== undefined
                                const res = isEdit
                                  ? await api.put(`/v2/hostel/fee-terms/${termId}/additional/${extra.editIndex}`, { amount: extra.amount }, { headers: { Authorization: `Bearer ${token}` } })
                                  : await api.post(`/v2/hostel/fee-terms/${termId}/additional`, extra, { headers: { Authorization: `Bearer ${token}` } })
                                setHostel((prev) => ({ ...res.data.hostel, lockedFeeKeys: prev?.lockedFeeKeys || [] }))
                                setExtraFeeForms((prev) => ({ ...prev, [termId]: { title: '', amount: '', open: false, editIndex: null } }))
                                toast.success(res.data.message)
                              } catch (err) {
                                toast.error(err.response?.data?.message || 'Failed to save additional amount')
                              }
                            }}
                          >
                            <div className="modal-body">
                              <div className="row g-3">
                                {(extra.editIndex === null || extra.editIndex === undefined) && (
                                  <div className="col-12 position-relative">
                                    <label className="form-label small fw-semibold text-secondary">Select Term</label>
                                    <button
                                      type="button"
                                      className="form-control text-start d-flex align-items-center justify-content-between bg-white rounded-3"
                                      onClick={() => setTermDropdownOpen((o) => !o)}
                                    >
                                      <span className="fw-semibold">{formattedTerm || 'Select term'}</span>
                                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="text-secondary" viewBox="0 0 16 16">
                                        <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
                                      </svg>
                                    </button>
                                    {termDropdownOpen && (
                                      <div className="position-absolute start-0 end-0 mt-1 bg-white border rounded-4 shadow-lg p-1" style={{ zIndex: 1060, maxHeight: '200px', overflowY: 'auto' }}>
                                        {[...(hostel.feeTerms || [])].reverse().map((t) => {
                                          const label = (t.term || '').split(' to ').map((m) => {
                                            const [y, mo] = m.split('-')
                                            if (!y || !mo) return m
                                            const d = new Date(Number(y), Number(mo) - 1)
                                            return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                                          }).join(' to ')
                                          const isSelected = t._id === termId
                                          return (
                                            <button
                                              key={t._id}
                                              type="button"
                                              className={`btn btn-sm w-100 text-start rounded-3 px-3 py-2 d-flex align-items-center justify-content-between ${isSelected ? 'bg-official fw-semibold' : 'btn-light bg-transparent border-0'}`}
                                              onClick={() => {
                                                setExtraFeeForms({ [t._id]: { ...extra, open: true } })
                                                setTermDropdownOpen(false)
                                              }}
                                            >
                                              <span>{label}</span>
                                              <span className={`small ${isSelected ? 'text-white-50' : 'text-muted'}`}>₹{t.amount}</span>
                                            </button>
                                          )
                                        })}
                                      </div>
                                    )}
                                  </div>
                                )}
                                <div className="col-12">
                                  <label className="form-label small fw-semibold text-secondary">Amount</label>
                                  <input
                                    type="number"
                                    min="0"
                                    className="form-control"
                                    placeholder="Amount"
                                    required
                                    value={extra.amount}
                                    onChange={(e) => setExtraFeeForms((prev) => ({ ...prev, [termId]: { ...extra, amount: e.target.value } }))}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="modal-footer border-0 pt-0">
                              <button
                                type="button"
                                className="btn btn-light border rounded-3"
                                onClick={() => setExtraFeeForms((prev) => ({ ...prev, [termId]: { ...extra, open: false } }))}
                              >
                                Cancel
                              </button>
                              <button type="submit" className="btn bg-official fw-semibold rounded-3 px-4">Save</button>
                            </div>
                          </form>
                        </div>
                      </div>
                    </div>
                  )
                })()}
                {addingFeeTerm && (
                  <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                    <div className="modal-dialog modal-dialog-centered">
                      <div className="modal-content border-0 shadow-lg rounded-4">
                        <div className="modal-header border-0 pb-0">
                          <h5 className="modal-title fw-bold">Fee Term</h5>
                          <button type="button" className="btn-close" aria-label="Close" onClick={() => setAddingFeeTerm(false)} />
                        </div>
                        <form
                          onSubmit={async (e) => {
                            e.preventDefault()
                            try {
                              const res = await api.post('/v2/hostel/fee-terms', feeTermForm, { headers: { Authorization: `Bearer ${token}` } })
                              setHostel(res.data.hostel)
                              setFeeTermForm({ fromMonth: '', toMonth: '', amount: '' })
                              setAddingFeeTerm(false)
                              toast.success(res.data.message)
                            } catch (err) {
                              toast.error(err.response?.data?.message || 'Failed to save fee term')
                            }
                          }}
                        >
                          <div className="modal-body">
                            <div className="row g-3">
                              <div className="col-sm-6">
                                <label className="form-label small fw-semibold text-secondary">From Month</label>
                                <input type="month" className="form-control" required value={feeTermForm.fromMonth} onChange={(e) => setFeeTermForm({ ...feeTermForm, fromMonth: e.target.value })} />
                              </div>
                              <div className="col-sm-6">
                                <label className="form-label small fw-semibold text-secondary">To Month</label>
                                <input type="month" className="form-control" required value={feeTermForm.toMonth} onChange={(e) => setFeeTermForm({ ...feeTermForm, toMonth: e.target.value })} />
                              </div>
                              <div className="col-12">
                                <label className="form-label small fw-semibold text-secondary">Amount</label>
                                <input type="number" min="0" className="form-control" placeholder="e.g. 5000" required value={feeTermForm.amount} onChange={(e) => setFeeTermForm({ ...feeTermForm, amount: e.target.value })} />
                              </div>
                            </div>
                          </div>
                          <div className="modal-footer border-0 pt-0">
                            <button type="button" className="btn btn-light border rounded-3" onClick={() => setAddingFeeTerm(false)}>Cancel</button>
                            <button type="submit" className="btn bg-official fw-semibold rounded-3 px-4">Save Term</button>
                          </div>
                        </form>
                      </div>
                    </div>
                  </div>
                )}
                {(() => {
                  const openEntry = Object.entries(extraFeeForms).find(([, v]) => v?.open)
                  if (!openEntry) return null
                  const [termId, extra] = openEntry
                  const targetTerm = (hostel.feeTerms || []).find((t) => t._id === termId)
                  const formattedTerm = (targetTerm?.term || '').split(' to ').map((m) => {
                    const [y, mo] = m.split('-')
                    if (!y || !mo) return m
                    const d = new Date(Number(y), Number(mo) - 1)
                    return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                  }).join(' to ')
                  return (
                    <div className="modal show d-block" tabIndex="-1" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                      <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content border-0 shadow-lg rounded-4">
                          <div className="modal-header border-0 pb-0">
                            <div>
                              <h5 className="modal-title fw-bold">Add Additional Amount</h5>
                              {formattedTerm && <div className="small text-muted">Term: {formattedTerm}</div>}
                            </div>
                            <button
                              type="button"
                              className="btn-close"
                              aria-label="Close"
                              onClick={() => setExtraFeeForms((prev) => ({ ...prev, [termId]: { ...extra, open: false } }))}
                            />
                          </div>
                          <form
                            onSubmit={async (e) => {
                              e.preventDefault()
                              try {
                                const isEdit = extra.editIndex !== null && extra.editIndex !== undefined
                                const res = isEdit
                                  ? await api.put(`/v2/hostel/fee-terms/${termId}/additional/${extra.editIndex}`, { amount: extra.amount }, { headers: { Authorization: `Bearer ${token}` } })
                                  : await api.post(`/v2/hostel/fee-terms/${termId}/additional`, extra, { headers: { Authorization: `Bearer ${token}` } })
                                setHostel((prev) => ({ ...res.data.hostel, lockedFeeKeys: prev?.lockedFeeKeys || [] }))
                                setExtraFeeForms((prev) => ({ ...prev, [termId]: { title: '', amount: '', open: false, editIndex: null } }))
                                toast.success(res.data.message)
                              } catch (err) {
                                toast.error(err.response?.data?.message || 'Failed to save additional amount')
                              }
                            }}
                          >
                            <div className="modal-body">
                              <div className="row g-3">
                                {(extra.editIndex === null || extra.editIndex === undefined) && (
                                  <div className="col-12 position-relative">
                                    <label className="form-label small fw-semibold text-secondary">Select Term</label>
                                    <button
                                      type="button"
                                      className="form-control text-start d-flex align-items-center justify-content-between bg-white rounded-3"
                                      onClick={() => setTermDropdownOpen((o) => !o)}
                                    >
                                      <span className="fw-semibold">{formattedTerm || 'Select term'}</span>
                                      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="text-secondary" viewBox="0 0 16 16">
                                        <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708" />
                                      </svg>
                                    </button>
                                    {termDropdownOpen && (
                                      <div className="position-absolute start-0 end-0 mt-1 bg-white border rounded-4 shadow-lg p-1" style={{ zIndex: 1060, maxHeight: '200px', overflowY: 'auto' }}>
                                        {[...(hostel.feeTerms || [])].reverse().map((t) => {
                                          const label = (t.term || '').split(' to ').map((m) => {
                                            const [y, mo] = m.split('-')
                                            if (!y || !mo) return m
                                            const d = new Date(Number(y), Number(mo) - 1)
                                            return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                                          }).join(' to ')
                                          const isSelected = t._id === termId
                                          return (
                                            <button
                                              key={t._id}
                                              type="button"
                                              className={`btn btn-sm w-100 text-start rounded-3 px-3 py-2 d-flex align-items-center justify-content-between ${isSelected ? 'bg-official fw-semibold' : 'btn-light bg-transparent border-0'}`}
                                              onClick={() => {
                                                setExtraFeeForms({ [t._id]: { ...extra, open: true } })
                                                setTermDropdownOpen(false)
                                              }}
                                            >
                                              <span>{label}</span>
                                              <span className={`small ${isSelected ? 'text-white-50' : 'text-muted'}`}>₹{t.amount}</span>
                                            </button>
                                          )
                                        })}
                                      </div>
                                    )}
                                  </div>
                                )}
                                <div className="col-12">
                                  <label className="form-label small fw-semibold text-secondary">Amount</label>
                                  <input
                                    type="number"
                                    min="0"
                                    className="form-control"
                                    placeholder="Amount"
                                    required
                                    value={extra.amount}
                                    onChange={(e) => setExtraFeeForms((prev) => ({ ...prev, [termId]: { ...extra, amount: e.target.value } }))}
                                  />
                                </div>
                              </div>
                            </div>
                            <div className="modal-footer border-0 pt-0">
                              <button
                                type="button"
                                className="btn btn-light border rounded-3"
                                onClick={() => setExtraFeeForms((prev) => ({ ...prev, [termId]: { ...extra, open: false } }))}
                              >
                                Cancel
                              </button>
                              <button type="submit" className="btn bg-official fw-semibold rounded-3 px-4">Save</button>
                            </div>
                          </form>
                        </div>
                      </div>
                    </div>
                  )
                })()}
              </>
            )}
          </main>

          {/* Floating Pencil Action Button */}
          {activeTab === 'hostellers' && selectedIds.length > 0 && (
            <div className="position-fixed end-0 me-3 me-md-4" style={{ bottom: '80px', zIndex: 1040 }}>
              {fabOpen && (
                <div className="card hl-card p-2 mb-2 shadow-lg d-grid gap-2" style={{ minWidth: '170px' }}>
                  <button type="button" className="btn btn-sm bg-official rounded-3 fw-semibold" onClick={() => { setFabOpen(false); applyBulkToggle() }}>
                    Toggle Status
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-dark rounded-3 fw-semibold" onClick={() => { setFabOpen(false); setSelectedIds(students.map((s) => s._id)) }}>
                    Select All
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-danger rounded-3 fw-semibold" onClick={() => { setFabOpen(false); deleteSelected() }}>
                    Delete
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
                aria-label="Selection actions"
              >
                <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.7rem' }}>
                  {selectedIds.length}
                </span>
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
                </svg>
              </button>
            </div>
          )}

          {/* Hosteller Details Modal */}
          {detailStudent && (
            <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={() => setDetailStudent(null)}>
              <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content hl-card p-4 rounded-4 border-0 shadow-lg">
                  <div className="d-flex justify-content-between align-items-center mb-3 pb-3 border-bottom">
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <div
                        className="rounded-circle bg-light border d-flex align-items-center justify-content-center text-secondary flex-shrink-0 overflow-hidden"
                        style={{ width: '48px', height: '48px' }}
                      >
                        {detailStudent.profilePhoto ? (
                          <img src={detailStudent.profilePhoto} alt={detailStudent.name} className="w-100 h-100 object-fit-cover" />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                            <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h5 className="fw-bold mb-0 text-truncate">{detailStudent.name}</h5>
                        <small className="text-muted">{detailStudent.rollNo}</small>
                      </div>
                    </div>
                    <button type="button" className="btn-close flex-shrink-0" onClick={() => setDetailStudent(null)} />
                  </div>
                  <div className="row g-2 small">
                    <div className="col-6"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Room</span><strong>{detailStudent.roomNo || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Department</span><strong>{detailStudent.department || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Mobile</span><strong>{detailStudent.mobile || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Blood Group</span><strong>{detailStudent.bloodGroup || '—'}</strong></div></div>
                    <div className="col-12"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Email</span><strong className="text-break">{detailStudent.email || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Food Preference</span><strong>{detailStudent.foodPreference || '—'}</strong></div></div>
                    <div className="col-6"><div className="p-2 px-3 bg-light rounded-4 border"><span className="text-muted text-uppercase d-block" style={{ fontSize: '0.66rem' }}>Don&apos;t Eat</span><strong>{detailStudent.dontEat?.length ? detailStudent.dontEat.join(', ') : '—'}</strong></div></div>
                  </div>
                  {!detailStudent.readOnly && (
                    <div className="d-flex flex-nowrap gap-2 mt-3 pt-3 border-top">
                      <button
                        type="button"
                        className={`btn btn-sm flex-grow-1 rounded-3 fw-semibold ${detailStudent.hostelStatus === 'IN' ? 'btn-outline-danger' : 'bg-official'}`}
                        onClick={async () => {
                          const res = await api.post(`/v2/hostel/students/${detailStudent._id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })
                          setDetailStudent(res.data)
                          toast.success('Attendance updated')
                          loadData()
                        }}
                      >
                        {detailStudent.hostelStatus === 'IN' ? 'Mark Absent' : 'Mark Present'}
                      </button>
                      <button
                        type="button"
                        className={`btn btn-sm rounded-3 fw-semibold ${detailStudent.isManager ? 'btn-dark' : 'btn-outline-official'}`}
                        onClick={async () => {
                          const res = await api.post(`/v2/hostel/students/${detailStudent._id}/toggle-manager`, {}, { headers: { Authorization: `Bearer ${token}` } })
                          setDetailStudent(res.data)
                          toast.success(res.data.isManager ? 'Assigned as Manager' : 'Removed Manager role')
                          loadData()
                        }}
                      >
                        {detailStudent.isManager ? 'Remove Manager' : 'Make Manager'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger rounded-3 fw-semibold"
                        onClick={() => {
                          setConfirmState({
                            show: true,
                            title: 'Delete Hosteller?',
                            message: `Are you sure you want to delete ${detailStudent.name}?`,
                            onConfirm: async () => {
                              setConfirmState((s) => ({ ...s, show: false }))
                              await api.delete(`/v2/hostel/students/${detailStudent._id}`, { headers: { Authorization: `Bearer ${token}` } })
                              toast.success('Hosteller deleted')
                              setDetailStudent(null)
                              loadData()
                            }
                          })
                        }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Mobile Bottom Nav */}
          <nav className="d-flex flex-column d-lg-none fixed-bottom bg-white border-top pt-2 pb-1 shadow-lg" style={{ borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }}>
            <div className="d-flex justify-content-around w-100">
              <button
                type="button"
                className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-2 flex-fill ${activeTab === 'overview' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('overview')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M6.5 14.5v-3.505c0-.245.25-.495.5-.495h2c.25 0 .5.25.5.5v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Overview</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-2 flex-fill position-relative ${activeTab === 'requests' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('requests')}
              >
                <span className="position-relative d-inline-flex">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M12.5 16a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7m.5-5v1h1a.5.5 0 0 1 0 1h-1v1a.5.5 0 0 1-1 0v-1h-1a.5.5 0 0 1 0-1h1v-1a.5.5 0 0 1 1 0m-2-6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                    <path d="M2 13c0 1 1 1 1 1h5.256A4.5 4.5 0 0 1 8 12.5a4.5 4.5 0 0 1 1.544-3.393Q8.844 9.002 8 9c-5 0-6 3-6 4" />
                  </svg>
                  {pendingStudents.length > 0 && (
                    <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger rounded-circle" />
                  )}
                </span>
                <span style={{ fontSize: '0.72rem' }}>Requests</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-2 flex-fill ${activeTab === 'hostellers' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('hostellers')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Hostellers</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-2 flex-fill position-relative ${activeTab === 'fees' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('fees')}
              >
                <span className="position-relative d-inline-flex">
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M1.92.506a.5.5 0 0 1 .434.14L3 1.293l.646-.647a.5.5 0 0 1 .708 0L5 1.293l.646-.647a.5.5 0 0 1 .708 0L7 1.293l.646-.647a.5.5 0 0 1 .708 0L9 1.293l.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .801.13l.5 1A.5.5 0 0 1 15 2v12a.5.5 0 0 1-.053.224l-.5 1a.5.5 0 0 1-.8.13L13 14.707l-.646.647a.5.5 0 0 1-.708 0L11 14.707l-.646.647a.5.5 0 0 1-.708 0L9 14.707l-.646.647a.5.5 0 0 1-.708 0L7 14.707l-.646.647a.5.5 0 0 1-.708 0L5 14.707l-.646.647a.5.5 0 0 1-.708 0L3 14.707l-.646.647a.5.5 0 0 1-.801-.13l-.5-1A.5.5 0 0 1 1 14V2a.5.5 0 0 1 .053-.224l.5-1a.5.5 0 0 1 .367-.27m.217 1.338L2 2.118v11.764l.137.274.51-.51a.5.5 0 0 1 .707 0l.646.647.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.509.509.137-.274V2.118l-.137-.274-.51.51a.5.5 0 0 1-.707 0L12 1.707l-.646.647a.5.5 0 0 1-.708 0L10 1.707l-.646.647a.5.5 0 0 1-.708 0L8 1.707l-.646.647a.5.5 0 0 1-.708 0L6 1.707l-.646.647a.5.5 0 0 1-.708 0L4 1.707l-.646.647a.5.5 0 0 1-.708 0l-.509-.51z" />
                    <path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m8-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5" />
                  </svg>
                  {feePayments.some((fp) => fp.status === 'pending') && (
                    <span className="position-absolute top-0 start-100 translate-middle p-1 bg-danger rounded-circle" />
                  )}
                </span>
                <span style={{ fontSize: '0.72rem' }}>Fees</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 d-flex flex-column align-items-center gap-1 px-2 flex-fill ${activeTab === 'settings' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('settings')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                  <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Settings</span>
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
            <div className="bg-transparent border-0 text-center w-100" style={{ pointerEvents: 'auto' }}>
              {previewPhoto.student ? (
                <div className="mx-auto overflow-hidden rounded-4 shadow-lg" style={{ width: '85%', maxWidth: '340px' }}>
                  <img
                    src={previewPhoto.url}
                    alt={previewPhoto.name}
                    className="img-fluid d-block w-100"
                    style={{ aspectRatio: '1 / 1', objectFit: 'cover' }}
                  />
                  <div className="d-flex align-items-center justify-content-around bg-white py-2 w-100 border-top">
                    {previewPhoto.student.mobile && (
                      <a
                        href={`tel:${previewPhoto.student.mobile}`}
                        className="btn btn-link text-secondary p-1 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
                        title="Call"
                        aria-label="Call"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" viewBox="0 0 16 16">
                          <path fillRule="evenodd" d="M1.885.511a1.745 1.745 0 0 1 2.61.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z" />
                        </svg>
                      </a>
                    )}
                    {previewPhoto.student.mobile && (
                      <a
                        href={`https://wa.me/${previewPhoto.student.mobile.replace(/\D/g, '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="btn btn-link text-secondary p-1 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
                        title="WhatsApp"
                        aria-label="WhatsApp"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.921.81 2.054c.098.133 1.397 2.133 3.383 2.992.473.204.842.326 1.13.418.475.151.908.13 1.25.079.381-.057 1.17-.478 1.335-.94.165-.46.165-.856.115-.94-.05-.083-.181-.133-.378-.232" />
                        </svg>
                      </a>
                    )}
                    {previewPhoto.student.email && (
                      <a
                        href={`mailto:${previewPhoto.student.email}`}
                        className="btn btn-link text-secondary p-1 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
                        title="Email"
                        aria-label="Email"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" viewBox="0 0 16 16">
                          <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z" />
                        </svg>
                      </a>
                    )}
                    <button
                      type="button"
                      className="btn btn-link text-secondary p-1 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
                      title="Info"
                      aria-label="Info"
                      onClick={(e) => {
                        e.stopPropagation()
                        const st = previewPhoto.student
                        setPreviewPhoto(null)
                        setDetailStudent(st)
                      }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                        <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                      </svg>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <img
                    src={previewPhoto.url}
                    alt={previewPhoto.name}
                    className="img-fluid rounded-4 shadow-lg"
                    style={{ width: '85%', maxWidth: '340px', aspectRatio: '1 / 1', objectFit: 'cover' }}
                  />
                  <div className="text-white small fw-semibold mt-2">{previewPhoto.name}</div>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={confirmState.show}
        title={confirmState.title}
        message={confirmState.message}
        onConfirm={confirmState.onConfirm}
        onCancel={() => setConfirmState((s) => ({ ...s, show: false }))}
      />

      {joinReqModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1055 }} onClick={() => setJoinReqModal(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content hl-card p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Hostel Join Request</h5>
                  <small className="text-muted">{joinReqModal.name}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setJoinReqModal(null)} />
              </div>
              <div className="row g-2 small mb-3">
                <div className="col-12"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Hosteller ID</span><strong>{joinReqModal.rollNo}</strong></div></div>
                <div className="col-12"><div className="p-2 bg-light rounded-3 border"><span className="text-muted d-block">Email</span><strong className="text-break">{joinReqModal.email}</strong></div></div>
              </div>
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-sm bg-official flex-grow-1 rounded-3 fw-semibold"
                  onClick={async () => {
                    await handleStudentAction(joinReqModal._id, 'approve')
                    setJoinReqModal(null)
                  }}
                >
                  Approve
                </button>
                {joinReqModal.status !== 'declined' && (
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger flex-grow-1 rounded-3 fw-semibold"
                    onClick={async () => {
                      await handleStudentAction(joinReqModal._id, 'decline')
                      setJoinReqModal(null)
                    }}
                  >
                    Decline
                  </button>
                )}
              </div>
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
                      loadData()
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
      {studentPaymentsModal && (() => {
        const studentPaid = feePayments.filter(
          (fp) => fp.status === 'paid' && String(fp.studentId?._id || fp.studentId) === String(studentPaymentsModal._id)
        )
        return (
          <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1055 }} onClick={() => setStudentPaymentsModal(null)}>
            <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
              <div className="modal-content hl-card p-4">
                <div className="d-flex justify-content-between align-items-start mb-3">
                  <div>
                    <h5 className="fw-bold mb-0">Verified Fees</h5>
                    <small className="text-muted">{studentPaymentsModal.name} (Room {studentPaymentsModal.roomNo || '—'})</small>
                  </div>
                  <button type="button" className="btn-close" onClick={() => setStudentPaymentsModal(null)} />
                </div>
                {studentPaid.length === 0 ? (
                  <div className="text-muted small text-center py-3">No verified payments yet.</div>
                ) : (
                  <div className="d-grid gap-2">
                    {studentPaid.map((fp) => (
                      <div key={fp._id} className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center gap-2">
                        <div className="min-w-0">
                          <div className="d-flex flex-wrap align-items-baseline gap-2">
                            <span className="fw-bold text-dark">₹{fp.paidAmount}</span>
                            {Number(fp.paidAmount) < Number(fp.totalAmount) && (
                              <span className="small text-danger text-decoration-line-through">₹{fp.totalAmount}</span>
                            )}
                            {fp.items?.[0]?.term && (
                              <span className="small text-muted">
                                {fp.items[0].term.split(' to ').map((m) => {
                                  const [y, mo] = m.split('-')
                                  if (!y || !mo) return m
                                  const d = new Date(Number(y), Number(mo) - 1)
                                  return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                                }).join(' to ')}
                              </span>
                            )}
                          </div>
                          {fp.transactionDate && (
                            <div className="small text-muted mt-1">
                              Payment Date: {(() => {
                                const [y, m, d] = fp.transactionDate.split('-')
                                if (!y || !m || !d) return fp.transactionDate
                                const dt = new Date(Number(y), Number(m) - 1, Number(d))
                                return `${d}-${dt.toLocaleString('en-US', { month: 'short' })}-${y}`
                              })()}
                            </div>
                          )}
                          {fp.bankRefNo && (
                            <div className="small text-muted mt-1">Ref. No.: {fp.bankRefNo}</div>
                          )}
                        </div>
                        <span className="badge rounded-pill px-2 py-1 text-uppercase bg-success flex-shrink-0" style={{ fontSize: '0.68rem' }}>
                          paid
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })()}
      {declineModal && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1055 }} onClick={() => setDeclineModal(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content hl-card p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Decline Payment</h5>
                  <small className="text-muted">{declineModal.studentName}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setDeclineModal(null)} />
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  try {
                    await api.post(
                      `/v2/hostel/fee-payments/${declineModal.id}/decline`,
                      { reason: declineModal.reason },
                      { headers: { Authorization: `Bearer ${token}` } }
                    )
                    toast.success('Payment declined')
                    setDeclineModal(null)
                    loadData()
                  } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to decline')
                  }
                }}
              >
                <div className="mb-3">
                  <label className="form-label small fw-semibold text-secondary">Reason for declining</label>
                  <textarea
                    className="form-control"
                    rows="3"
                    placeholder="e.g. Invalid reference number or unclear proof"
                    required
                    value={declineModal.reason}
                    onChange={(e) => setDeclineModal((prev) => ({ ...prev, reason: e.target.value }))}
                  />
                </div>
                <div className="d-flex gap-2">
                  <button type="submit" className="btn btn-danger flex-grow-1 py-2 fw-semibold rounded-3">Decline</button>
                  <button type="button" className="btn btn-light border flex-grow-1 py-2 rounded-3" onClick={() => setDeclineModal(null)}>Cancel</button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
      {previewProof && (
        <div
          className="modal d-block"
          style={{ backgroundColor: 'rgba(0,0,0,0.82)', zIndex: 1070 }}
          onClick={() => setPreviewProof(null)}
        >
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="bg-transparent border-0 text-center w-100">
              <img
                src={previewProof.url}
                alt={previewProof.name}
                className="img-fluid rounded-4 shadow-lg"
                style={{ width: '85%', maxWidth: '340px', aspectRatio: '1 / 1', objectFit: 'cover' }}
              />
              <div className="text-white small fw-semibold mt-2">{previewProof.name}</div>
              {(previewProof.transactionDate || previewProof.bankRefNo) && (
                <div className="text-white-50 small mt-1">
                  {previewProof.transactionDate && <span>Date: {previewProof.transactionDate.split('-').reverse().join('-')}</span>}
                  {previewProof.transactionDate && previewProof.bankRefNo && <span> · </span>}
                  {previewProof.bankRefNo && <span>Ref No: {previewProof.bankRefNo}</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showPaymentModal && hostel?.paymentSettings?.accountNumber && (
        <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1055 }} onClick={() => setShowPaymentModal(false)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content hl-card p-4">
              <div className="d-flex justify-content-between align-items-start mb-3">
                <div>
                  <h5 className="fw-bold mb-0">Bank Account Info</h5>
                  <small className="text-muted">{hostel.name}</small>
                </div>
                <button type="button" className="btn-close" onClick={() => setShowPaymentModal(false)} />
              </div>
              <div className="p-3 rounded-3 bg-light border d-grid gap-2">
                {[
                  ['Account Name', hostel.paymentSettings.accountName],
                  ['Account Number', hostel.paymentSettings.accountNumber],
                  ['IFSC Code', hostel.paymentSettings.ifsc],
                  ['Bank Name', hostel.paymentSettings.bankName],
                  ['Branch Name', hostel.paymentSettings.branchName],
                  ...(hostel.paymentSettings.upiId ? [['UPI ID', hostel.paymentSettings.upiId]] : [])
                ].map(([label, val]) => (
                  <div key={label} className="d-flex justify-content-between align-items-center py-1 border-bottom">
                    <span className="text-muted small">{label}</span>
                    <span className="fw-semibold text-end text-break ms-3 d-inline-flex align-items-center gap-2">
                      <span>{val}</span>
                      {(label === 'Account Number' || label === 'UPI ID') && (
                        <button
                          type="button"
                          className="btn btn-sm btn-link color-official p-0 border-0 d-inline-flex align-items-center"
                          title={`Copy ${label}`}
                          aria-label={`Copy ${label}`}
                          onClick={() => {
                            navigator.clipboard.writeText(val)
                            toast.success(`${label} copied`)
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                            <path fillRule="evenodd" d="M4 2a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V2a1 1 0 0 0-1-1zM2 5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-1h1v1a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h1v1z" />
                          </svg>
                        </button>
                      )}
                    </span>
                  </div>
                ))}
              </div>
              {hostel.paymentSettings.upiId && (
                <div className="text-center mt-3 pt-3 border-top">
                  <div className="small text-muted mb-2">Scan to pay via UPI</div>
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(`upi://pay?pa=${hostel.paymentSettings.upiId}&pn=${hostel.paymentSettings.accountName || hostel.name || 'Hostel'}`)}`}
                    alt="UPI Payment QR"
                    className="rounded-3 border p-2 bg-white"
                    width="180"
                    height="180"
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      {showPasswordModal && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3 overflow-auto"
          style={{ backgroundColor: 'rgba(18, 12, 36, 0.65)', zIndex: 1080 }}
          onClick={() => !changingPassword && setShowPasswordModal(false)}
        >
          <div
            className="card hl-card p-3 p-sm-4 w-100 my-auto"
            style={{ maxWidth: '420px', maxHeight: '90vh', overflowY: 'auto' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="d-flex justify-content-between align-items-center mb-3 pb-2 border-bottom">
              <div>
                <h6 className="fw-bold mb-0" style={{ color: '#1e1b2e' }}>Change Password</h6>
                <small className="text-muted">Keep your hostel account secure</small>
              </div>
              <button
                type="button"
                className="btn-close"
                disabled={changingPassword}
                onClick={() => setShowPasswordModal(false)}
              />
            </div>

            <form onSubmit={handleChangePassword} className="d-grid gap-3">
              <div>
                <label className="form-label small fw-semibold text-secondary">Current Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Enter current password"
                  required
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, currentPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold text-secondary">New Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Minimum 6 characters"
                  required
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
                />
              </div>
              <div>
                <label className="form-label small fw-semibold text-secondary">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control"
                  placeholder="Re-enter new password"
                  required
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })}
                />
              </div>
              <div className="d-flex flex-column-reverse flex-sm-row gap-2 pt-1">
                <button
                  type="button"
                  className="btn btn-light border flex-fill rounded-3 fw-semibold"
                  disabled={changingPassword}
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn bg-official flex-fill rounded-3 fw-semibold"
                  disabled={changingPassword}
                >
                  {changingPassword ? 'Updating...' : 'Update Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}
