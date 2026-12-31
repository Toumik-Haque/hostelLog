import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import api from '../api/api'
import Inbox from '../components/Inbox'
import FilterBar from '../components/FilterBar'
import SearchBox from '../components/SearchBox'
import PushPrompt from '../components/PushPrompt'
import DashboardSkeleton from '../components/DashboardSkeleton'
import { HostellerOverview, YourAttendanceCard } from '../components/Overview'
import PhotoCropModal from '../components/PhotoCropModal'
import ConfirmModal from '../components/ConfirmModal'
import ModernSelect from '../components/ModernSelect'
import BrandLogo from '../components/BrandLogo'
import ChangePasswordModal from '../components/ChangePasswordModal'
import { DONT_EAT_ITEMS, FOOD_FILTERS, FOOD_OPTIONS, NON_VEG_BUT, dontEatList, foodChoice, foodSummary, matchesFoodFilter, savedDontEat } from '../utils/food'
import { passoutYearOptions } from '../utils/passout'
import { turnOffPush } from '../utils/push'
import useLive from '../utils/live'
import { scrollToTop } from '../utils/scroll'

// Everything this dashboard keeps in the browser, cleared whenever the session ends
const clearSession = () => {
  turnOffPush('studentToken')
  for (const key of ['studentToken', 'studentActiveTab', 'managerSelectedIds']) localStorage.removeItem(key)
}

export default function StudentDashboard() {
  const [data, setData] = useState(null)
  const [toggling, setToggling] = useState(false)
  const [activeTab, setActiveTab] = useState(() => {
    const isReload = performance.getEntriesByType?.('navigation')?.[0]?.type === 'reload'
    return (isReload ? localStorage.getItem('studentActiveTab') : null) || 'overview'
  })
  useEffect(() => {
    localStorage.setItem('studentActiveTab', activeTab)
  }, [activeTab])
  useLayoutEffect(scrollToTop, [activeTab])
  const [search, setSearch] = useState('')
  const [detailStudent, setDetailStudent] = useState(null)
  const [detailMode, setDetailMode] = useState('info')
  useEffect(() => {
    if (!detailStudent) setDetailMode('info')
  }, [detailStudent])
  const [previewPhoto, setPreviewPhoto] = useState(null)
  const photoInputRef = useRef(null)
  const [profileReqModal, setProfileReqModal] = useState(null)
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [suggestVeg, setSuggestVeg] = useState(false)
  const [editingProfile, setEditingProfile] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [selectedFeeKeys, setSelectedFeeKeys] = useState([])
  const [uploadingProof, setUploadingProof] = useState(false)
  const [verifyProofModal, setVerifyProofModal] = useState(null)
  const [profileForm, setProfileForm] = useState({ name: '', email: '', emailOtp: '', mobile: '', department: '', passoutYear: '', roomNo: '', bloodGroup: '', foodPreference: '', dontEat: '' })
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
  const [cropFile, setCropFile] = useState(null)
  const [showPasswordModal, setShowPasswordModal] = useState(false)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [scheduleForm, setScheduleForm] = useState({ status: 'OUT', scheduledAt: '' })
  const [savingSchedule, setSavingSchedule] = useState(false)
  const [confirmRemoveSchedule, setConfirmRemoveSchedule] = useState(null)

  useEffect(() => {
    if (!data?.student?.scheduledAttendances?.length) return
    const id = setInterval(() => {
      loadMe()
    }, 30000)
    return () => clearInterval(id)
  }, [data?.student?.scheduledAttendances?.length])

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0]
    if (file) setCropFile(file)
    e.target.value = ''
  }

  const handlePhotoUpload = async (file) => {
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
      setCropFile(null)
      setPreviewPhoto(null)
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
      setPreviewPhoto(null)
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
  useEffect(() => {
    if (activeTab !== 'hostellers') setStatusFilter('all')
  }, [activeTab])
  const [foodFilter, setFoodFilter] = useState('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [selectFilter, setSelectFilter] = useState('all')
  const navigate = useNavigate()
  const token = localStorage.getItem('studentToken')

  // Loads can overlap. An older answer must not replace a newer one.
  const loads = useRef({ started: 0, shown: 0 })

  const loadMe = async () => {
    const load = ++loads.current.started
    try {
      const res = await api.get('/v2/student/me', { headers: { Authorization: `Bearer ${token}` } })
      if (load < loads.current.shown) return
      loads.current.shown = load
      setData(res.data)
      // An open details popup follows the new data, and closes if that hosteller is gone
      setDetailStudent((open) => {
        const fresh = open && res.data.hostellers.find((h) => h._id === open._id)
        return fresh ? { ...open, ...fresh } : null
      })
    } catch (err) {
      // A refresh that fails on a weak connection must not sign anyone out
      if (loads.current.shown && ![401, 403, 404].includes(err.response?.status)) return false
      clearSession()
      navigate('/login?type=hosteller', { replace: true })
    }
  }

  useEffect(() => {
    if (!token) return navigate('/login?type=hosteller', { replace: true })
    loadMe()
  }, [])

  useLive(loadMe, token ? 'studentToken' : undefined)

  const logout = () => {
    clearSession()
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
    clearSession()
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

  if (!data) return <DashboardSkeleton role="hosteller" tab={activeTab} />
  const { student, hostel, hostellers = [] } = data
  const isProfileComplete = Boolean(
    student.name?.trim() &&
    student.mobile?.trim() &&
    student.department?.trim() &&
    student.passoutYear &&
    student.roomNo?.trim() &&
    student.bloodGroup?.trim() &&
    student.foodPreference?.trim()
  )
  const effectiveTab = !isProfileComplete ? 'profile' : activeTab

  const shownPeople = hostellers
    .filter((h) => {
      const q = search.toLowerCase()
      const matchesSearch = !q || h.name?.toLowerCase().includes(q) || h.roomNo?.toLowerCase().includes(q) || h.rollNo?.toLowerCase().includes(q)
      const matchesStatus = statusFilter === 'all' || h.hostelStatus === statusFilter
      const matchesFood = foodFilter === 'all' || matchesFoodFilter(h, foodFilter)
      let matchesPayment = true
      if (paymentFilter !== 'all') {
        const lastTerm = (hostel?.feeTerms || []).slice(-1)[0]
        let payStatus = 'full_paid'
        if (lastTerm) {
          const termTotal = Number(lastTerm.amount || 0) + (lastTerm.additionalAmounts || []).reduce((sum, a) => sum + Number(a.amount || 0), 0)
          const paidForTerm = (data.hostelFeePayments || [])
            .filter((fp) => String(fp.studentId) === String(h._id) && (fp.items || []).some((it) => String(it.feeTermId) === String(lastTerm._id) || it.term === lastTerm.term))
            .reduce((sum, fp) => sum + Number(fp.paidAmount || 0), 0)
          payStatus = paidForTerm >= termTotal ? 'full_paid' : paidForTerm > 0 ? 'some_due' : 'nothing_paid'
        }
        matchesPayment = payStatus === paymentFilter
      }
      const matchesSelection =
        !student.isManager ||
        selectFilter === 'all' ||
        (selectFilter === 'selected' ? selectedIds.includes(h._id) : !selectedIds.includes(h._id))
      return matchesSearch && matchesStatus && matchesFood && matchesPayment && matchesSelection
    })

  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column">
      <nav className="sticky-top bg-white bg-opacity-75 border-bottom py-1 hl-desktop-topbar" style={{ backdropFilter: 'blur(12px)' }}>
        <div className="container-fluid px-3 px-lg-4 d-flex justify-content-between align-items-center">
          <div className="d-inline-flex align-items-center gap-2" style={{ cursor: 'pointer' }} onClick={() => navigate('/')}>
            <BrandLogo className="fs-5" />
          </div>
          <div className="d-flex align-items-center gap-2">
            <Inbox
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
            <button className="btn btn-link text-danger border-0 p-1 text-decoration-none fw-semibold d-inline-flex align-items-center justify-content-center gap-1" style={{ height: '38px' }} onClick={() => setConfirmLogout(true)} aria-label="Logout">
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

              <PushPrompt tokenKey="studentToken" className="border rounded-3 px-3 py-2 mb-3" />
              <button className="btn btn-light border w-100" onClick={() => setConfirmLogout(true)}>Logout</button>
            </div>
          </div>
        </div>
      )}

      {student.status === 'active' && (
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
                  className={`btn text-start rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 border-0 ${activeTab === 'attendance' ? 'color-official' : 'btn-light bg-transparent text-secondary'}`}
                  style={activeTab === 'attendance' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                  onClick={() => setActiveTab('attendance')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z" /><path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0" /></svg>
                  <span>Attendance</span>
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
                  className={`btn text-start rounded-3 px-3 py-2 fw-semibold d-flex align-items-center gap-2 border-0 ${activeTab === 'fees' ? 'color-official' : 'btn-light bg-transparent text-secondary'}`}
                  style={activeTab === 'fees' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                  onClick={() => setActiveTab('fees')}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M1.92.506a.5.5 0 0 1 .434.14L3 1.293l.646-.647a.5.5 0 0 1 .708 0L5 1.293l.646-.647a.5.5 0 0 1 .708 0L7 1.293l.646-.647a.5.5 0 0 1 .708 0L9 1.293l.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .801.13l.5 1A.5.5 0 0 1 15 2v12a.5.5 0 0 1-.053.224l-.5 1a.5.5 0 0 1-.8.13L13 14.707l-.646.647a.5.5 0 0 1-.708 0L11 14.707l-.646.647a.5.5 0 0 1-.708 0L9 14.707l-.646.647a.5.5 0 0 1-.708 0L7 14.707l-.646.647a.5.5 0 0 1-.708 0L5 14.707l-.646.647a.5.5 0 0 1-.708 0L3 14.707l-.646.647a.5.5 0 0 1-.801-.13l-.5-1A.5.5 0 0 1 1 14V2a.5.5 0 0 1 .053-.224l.5-1a.5.5 0 0 1 .367-.27m.217 1.338L2 2.118v11.764l.137.274.51-.51a.5.5 0 0 1 .707 0l.646.647.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.509.509.137-.274V2.118l-.137-.274-.51.51a.5.5 0 0 1-.707 0L12 1.707l-.646.647a.5.5 0 0 1-.708 0L10 1.707l-.646.647a.5.5 0 0 1-.708 0L8 1.707l-.646.647a.5.5 0 0 1-.708 0L6 1.707l-.646.647a.5.5 0 0 1-.708 0L4 1.707l-.646.647a.5.5 0 0 1-.708 0l-.509-.51z" /><path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m8-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5" /></svg>
                  <span>Fees</span>
                </button>
              </div>
            </div>
            <div
              className="pt-3 mt-3 border-top d-flex align-items-center justify-content-between gap-2"
              style={{ cursor: 'pointer' }}
              onClick={() => setActiveTab('profile')}
              title="Open My Profile"
            >
              <div className="d-flex align-items-center gap-2 min-w-0">
                <div
                  className="rounded-circle overflow-hidden d-flex align-items-center justify-content-center fw-bold flex-shrink-0"
                  style={{ width: '36px', height: '36px', backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)', fontSize: '0.85rem' }}
                >
                  {student.profilePhoto ? (
                    <img src={student.profilePhoto} alt={student.name} className="w-100 h-100 object-fit-cover" />
                  ) : (
                    (student.name || 'S').charAt(0).toUpperCase()
                  )}
                </div>
                <div className="min-w-0">
                  <div className="fw-semibold small text-truncate" style={{ color: '#1e1b2e', lineHeight: 1.2 }}>
                    {student.name || 'Hosteller'}
                  </div>
                  <small className="text-muted d-block text-truncate" style={{ fontSize: '0.72rem' }}>
                    {student.roomNumber ? `Room ${student.roomNumber}` : 'Hosteller'}
                  </small>
                </div>
              </div>
              <span className="text-secondary p-2 rounded-3 flex-shrink-0 d-inline-flex align-items-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                  <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                </svg>
              </span>
            </div>
          </aside>

          <main className="flex-grow-1 w-100 min-w-0 overflow-x-hidden p-3 p-md-4 pb-5 mb-5 mb-lg-0 hl-dashboard-main">
            <PushPrompt tokenKey="studentToken" className="card hl-card px-3 py-2 mb-3" />

            {activeTab === 'overview' ? (
              <HostellerOverview
                student={student}
                hostel={hostel}
                hostellers={hostellers}
                toggling={toggling}
                onToggle={toggleAttendance}
                onPhoto={() => setPreviewPhoto({ url: student.profilePhoto || '', name: student.name, isOwnProfile: true })}
                onOpen={(tab, status) => {
                  setStatusFilter(status)
                  setActiveTab(tab)
                }}
              />
            ) : effectiveTab === 'attendance' ? (
              <div className="d-grid gap-4 mx-auto" style={{ maxWidth: '680px' }}>
                <YourAttendanceCard student={student} toggling={toggling} onToggle={toggleAttendance} />

                <div className="card hl-card p-3 p-sm-4" style={{ borderColor: 'var(--hl-border)' }}>
                  <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-2 mb-3">
                    <div>
                      <h5 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>Schedule attendance</h5>
                      <p className="text-muted small mb-0">Schedule up to 2 upcoming status updates</p>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm bg-official rounded-3 px-3 py-2 fw-semibold flex-shrink-0 w-100 w-sm-auto"
                      disabled={(student.scheduledAttendances || []).length >= 2}
                      onClick={() => {
                        setScheduleForm({ status: student.hostelStatus === 'IN' ? 'OUT' : 'IN', scheduledAt: '' })
                        setShowScheduleModal(true)
                      }}
                    >
                      Schedule new
                    </button>
                  </div>
                  {(student.scheduledAttendances || []).length === 0 ? (
                    <div className="text-muted small text-center py-3">No scheduled attendance updates.</div>
                  ) : (
                    <div className="d-grid gap-2">
                      {(student.scheduledAttendances || []).map((item) => (
                        <div
                          key={item._id}
                          className="p-3 rounded-3 border d-flex flex-row align-items-center justify-content-between gap-2"
                          style={{ backgroundColor: 'var(--hl-primary-soft)', borderColor: 'var(--hl-border)' }}
                        >
                          <div className="d-flex flex-nowrap align-items-center gap-2 min-w-0">
                            <span className={`badge rounded-pill px-2 py-1 flex-shrink-0 ${item.status === 'IN' ? 'bg-official' : 'bg-danger'}`}>
                              {item.status === 'IN' ? 'Present' : 'Absent'}
                            </span>
                            <span className="small fw-semibold text-dark text-nowrap">
                              {new Date(item.scheduledAt).toLocaleString('en-GB', { day: '2-digit', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true })}
                            </span>
                          </div>
                          <div className="d-flex align-items-center gap-1 align-self-end align-self-sm-center">
                            <button
                              type="button"
                              className="btn btn-sm btn-link text-secondary p-1 border-0 d-inline-flex align-items-center justify-content-center"
                              title="Edit schedule"
                              aria-label="Edit schedule"
                              onClick={() => {
                                const d = new Date(item.scheduledAt)
                                const pad = (n) => String(n).padStart(2, '0')
                                const localVal = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
                                setScheduleForm({ status: item.status, scheduledAt: localVal })
                                setShowScheduleModal(true)
                              }}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="btn btn-sm btn-link text-danger p-1 border-0 d-inline-flex align-items-center justify-content-center"
                              title="Remove schedule"
                              aria-label="Remove schedule"
                              onClick={() => setConfirmRemoveSchedule(item._id)}
                            >
                              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
                                <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
                              </svg>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : effectiveTab === 'hostellers' ? (
              <div className="w-100">
                <SearchBox className="mb-2" placeholder="Search by name, room or ID" value={search} onChange={setSearch} />
                <FilterBar
                  none="all"
                  shown={shownPeople.length}
                  total={hostellers.length}
                  searching={Boolean(search)}
                  onClear={() => {
                    setSearch('')
                    setStatusFilter('all')
                    setFoodFilter('all')
                    setPaymentFilter('all')
                    setSelectFilter('all')
                  }}
                  filters={[
                    {
                      label: 'Status',
                      val: statusFilter,
                      set: setStatusFilter,
                      options: [
                        { value: 'IN', text: 'Present' },
                        { value: 'OUT', text: 'Absent' }
                      ]
                    },
                    {
                      label: 'Food',
                      val: foodFilter,
                      set: setFoodFilter,
                      options: FOOD_FILTERS
                    },
                    {
                      label: 'Fees',
                      val: paymentFilter,
                      set: setPaymentFilter,
                      options: [
                        { value: 'full_paid', text: 'Full paid' },
                        { value: 'some_due', text: 'Having due' },
                        { value: 'nothing_paid', text: 'Nothing paid' }
                      ]
                    },
                    ...(student.isManager
                      ? [
                        {
                          label: 'Selection',
                          val: selectFilter,
                          set: setSelectFilter,
                          options: [
                            { value: 'selected', text: 'Selected' },
                            { value: 'non_selected', text: 'Non-Selected' }
                          ]
                        }
                      ]
                      : [])
                  ]}
                />
                {hostellers.length > 0 && shownPeople.length === 0 && (
                  <p className="card hl-card p-4 text-center text-muted mb-0">No hostellers match these filters.</p>
                )}
                <div className="hl-people">
                  {shownPeople.map((h) => {
                    const isSelected = student.isManager && selectedIds.includes(h._id)
                    return (
                      <div key={h._id} className={`card hl-card hl-person p-3 ${isSelected ? 'is-selected' : ''}`}>
                        <div className="text-muted mb-2 d-flex align-items-center justify-content-between gap-2" style={{ fontSize: '0.75rem' }}>
                          <div className="d-flex align-items-center gap-2">
                            <span className={`badge rounded-pill hl-person-status ${h.hostelStatus === 'IN' ? 'is-in' : ''}`}>
                              {h.hostelStatus === 'IN' ? 'Present' : 'Absent'}
                            </span>
                            <span>Since: {h.lastStatusChange ? new Date(h.lastStatusChange).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : '—'}</span>
                          </div>
                          {student.isManager && (
                            <button
                              type="button"
                              className={`btn btn-sm rounded-3 py-1 px-2 fw-semibold hl-select ${isSelected ? 'btn-official' : ''}`}
                              style={{ fontSize: '0.72rem' }}
                              onClick={() => toggleSelect(h._id)}
                            >
                              {isSelected ? 'Selected' : 'Select'}
                            </button>
                          )}
                        </div>
                        <div className="d-flex align-items-center justify-content-between gap-3 mb-2">
                          <div className="min-w-0">
                            <div
                              className="fw-semibold hl-person-name d-inline-flex align-items-center gap-1"
                              style={{ cursor: 'pointer' }}
                              onClick={() => setDetailStudent(h)}
                            >
                              <span>{h.name}</span>
                              {h.isManager && <span className="badge hl-person-tag rounded-pill" style={{ fontSize: '0.65rem' }}>M</span>}
                              <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" className="text-muted flex-shrink-0" viewBox="0 0 16 16" aria-hidden="true">
                                <path fillRule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708" />
                              </svg>
                            </div>
                            <small className="text-muted d-block">
                              {h.roomNo ? `Room ${h.roomNo} • ` : ''}{h.department ? `${h.department} • ` : ''}{h.rollNo}
                            </small>
                            {h.foodPreference && (
                              <small className="text-secondary d-block mt-1" style={{ fontSize: '0.75rem' }}>
                                Food: <span className="fw-semibold">{foodSummary(h)}</span>
                              </small>
                            )}
                          </div>
                          <div
                            className="rounded-circle bg-light d-flex align-items-center justify-content-center text-secondary flex-shrink-0 overflow-hidden"
                            style={{
                              width: '42px',
                              height: '42px',
                              cursor: 'pointer',
                              border: `3px solid ${(() => {
                                const lastTerm = (hostel?.feeTerms || []).slice(-1)[0]
                                if (!lastTerm) return '#198754'
                                const termTotal = Number(lastTerm.amount || 0) + (lastTerm.additionalAmounts || []).reduce((sum, a) => sum + Number(a.amount || 0), 0)
                                const paidForTerm = (data.hostelFeePayments || [])
                                  .filter((fp) => String(fp.studentId) === String(h._id) && (fp.items || []).some((it) => String(it.feeTermId) === String(lastTerm._id) || it.term === lastTerm.term))
                                  .reduce((sum, fp) => sum + Number(fp.paidAmount || 0), 0)
                                return paidForTerm >= termTotal ? '#198754' : paidForTerm > 0 ? '#0d6efd' : '#dc3545'
                              })()}`
                            }}
                            onClick={() => setPreviewPhoto({ url: h.profilePhoto || '', name: h.name, student: h })}
                          >
                            {h.profilePhoto ? (
                              <img src={h.profilePhoto} alt={h.name} className="w-100 h-100 object-fit-cover" />
                            ) : (
                              <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                                <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : effectiveTab === 'fees' ? (
              <div className="d-grid gap-4 hl-fees-grid">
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
                      <span className="btn btn-sm btn-outline-official rounded-3 px-3">View</span>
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
                          <div key={label} className="hl-field">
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
                            alt="UPI QR Code"
                            className="rounded-3 border bg-white p-2"
                            style={{ width: '160px', height: '160px' }}
                          />
                        </div>
                      )}
                    </div>
                  </>
                )}

                <div>
                  <h5 className="fw-bold mb-1">My Fee Status</h5>
                  <p className="text-muted small mb-3">Select one or more due amounts and upload payment proof</p>
                  {(() => {
                    const feePayments = data.feePayments || []
                    const paidKeys = new Set()
                    const pendingKeys = new Set()
                    for (const fp of feePayments) {
                      const targetSet = fp.status === 'paid' ? paidKeys : fp.status === 'pending' ? pendingKeys : null
                      if (!targetSet) continue
                      for (const it of fp.items || []) {
                        if (it.type === 'balance') {
                          targetSet.add(`balance-${it.balancePaymentId}`)
                        } else if (it.type === 'initial') {
                          targetSet.add(`${it.feeTermId}-initial`)
                        } else {
                          targetSet.add(`${it.feeTermId}-add-${it.additionalIndex}`)
                        }
                      }
                    }
                    const getRowStatus = (key) => (paidKeys.has(key) ? 'paid' : pendingKeys.has(key) ? 'pending' : 'due')
                    const formatTerm = (t) =>
                      (t || '').split(' to ').map((m) => {
                        const [y, mo] = m.split('-')
                        if (!y || !mo) return m
                        const d = new Date(Number(y), Number(mo) - 1)
                        return `${d.toLocaleString('en-US', { month: 'short' })},${y.slice(-2)}`
                      }).join(' to ')

                    const feeRows = [...(hostel?.feeTerms || [])].reverse().flatMap((ft) => {
                      const formattedTerm = formatTerm(ft.term)
                      const initialKey = `${ft._id}-initial`
                      return [
                        ...[...(ft.additionalAmounts || [])]
                          .map((a, idx) => {
                            const addKey = `${ft._id}-add-${idx}`
                            return {
                              key: addKey,
                              feeTermId: ft._id,
                              additionalIndex: idx,
                              balancePaymentId: null,
                              term: ft.term,
                              formattedTerm,
                              type: 'additional',
                              title: a.title,
                              amount: a.amount,
                              status: getRowStatus(addKey)
                            }
                          })
                          .reverse(),
                        {
                          key: initialKey,
                          feeTermId: ft._id,
                          additionalIndex: null,
                          balancePaymentId: null,
                          term: ft.term,
                          formattedTerm,
                          type: 'initial',
                          title: 'Hostel Fee',
                          amount: ft.amount,
                          status: getRowStatus(initialKey)
                        }
                      ]
                    })

                    for (const fp of [...feePayments].reverse()) {
                      if (fp.status === 'paid' && Number(fp.dueAmount) > 0) {
                        const firstItem = fp.items?.[0]
                        const firstKey = firstItem
                          ? firstItem.type === 'balance'
                            ? `balance-${firstItem.balancePaymentId}`
                            : firstItem.type === 'initial'
                              ? `${firstItem.feeTermId}-initial`
                              : `${firstItem.feeTermId}-add-${firstItem.additionalIndex}`
                          : null
                        const insertIdx = firstKey ? feeRows.findIndex((r) => r.key === firstKey) : 0
                        const balKey = `balance-${fp._id}`
                        const balRow = {
                          key: balKey,
                          feeTermId: firstItem?.feeTermId || null,
                          additionalIndex: null,
                          balancePaymentId: fp._id,
                          term: firstItem?.term || '',
                          formattedTerm: formatTerm(firstItem?.term || ''),
                          type: 'balance',
                          title: 'Remaining Due',
                          amount: fp.dueAmount,
                          status: getRowStatus(balKey)
                        }
                        feeRows.splice(insertIdx >= 0 ? insertIdx : 0, 0, balRow)
                      }
                    }

                    const selectedRows = feeRows.filter((r) => selectedFeeKeys.includes(r.key) && r.status === 'due')
                    const selectedTotal = selectedRows.reduce((sum, r) => sum + Number(r.amount || 0), 0)

                    if (feeRows.length === 0) {
                      return <div className="text-muted small text-center py-3">No fee terms configured yet.</div>
                    }

                    return (
                      <>
                        <div
                          className="p-3 rounded-4 border d-flex flex-wrap align-items-center justify-content-between gap-2 mb-3 shadow-sm"
                          style={{ backgroundColor: selectedRows.length > 0 ? 'var(--hl-primary-soft)' : '#fff' }}
                        >
                          <div className="small fw-semibold">
                            {selectedRows.length > 0 ? (
                              <span className="color-official">
                                {selectedRows.length} selected · Total: ₹{selectedTotal}
                              </span>
                            ) : (
                              <span className="text-muted">Select due row(s) to verify payment proof</span>
                            )}
                          </div>
                          <button
                            type="button"
                            className={`btn btn-sm rounded-3 fw-semibold px-3 py-2 d-inline-flex align-items-center justify-content-center gap-2 w-100 w-sm-auto ${selectedRows.length === 0 ? 'btn-light border text-muted' : 'bg-official shadow-sm'}`}
                            disabled={selectedRows.length === 0}
                            onClick={() =>
                              setVerifyProofModal({
                                rows: selectedRows,
                                totalAmount: selectedTotal,
                                transactionDate: '',
                                bankRefNo: '',
                                paidAmount: '',
                                file: null
                              })
                            }
                          >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                              <path d="M5.338 1.59a61 61 0 0 0-2.837.856.48.48 0 0 0-.328.39c-.554 4.157.726 7.19 2.253 9.188a10.7 10.7 0 0 0 2.287 2.233c.346.244.652.42.893.533q.18.085.293.118a1 1 0 0 0 .101.025 1 1 0 0 0 .1-.025q.114-.034.294-.118c.24-.113.547-.29.893-.533a10.7 10.7 0 0 0 2.287-2.233c1.527-1.997 2.807-5.031 2.253-9.188a.48.48 0 0 0-.328-.39c-.651-.213-1.75-.56-2.837-.855C9.552 1.29 8.531 1.067 8 1.067c-.53 0-1.552.223-2.662.524zM5.072.56C6.157.265 7.31 0 8 0s1.843.265 2.928.56c1.11.3 2.229.655 2.887.87a1.54 1.54 0 0 1 1.044 1.262c.596 4.477-.787 7.795-2.465 9.99a11.8 11.8 0 0 1-2.517 2.453 7 7 0 0 1-1.048.625c-.28.132-.581.24-.829.24s-.548-.108-.829-.24a7 7 0 0 1-1.048-.625 11.8 11.8 0 0 1-2.517-2.453C1.928 10.487.545 7.169 1.141 2.692A1.54 1.54 0 0 1 2.185 1.43 63 63 0 0 1 5.072.56" />
                              <path d="M10.854 5.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 7.793l2.646-2.647a.5.5 0 0 1 .708 0" />
                            </svg>
                            <span>Verify Payment Proof</span>
                          </button>
                        </div>

                        <div className="d-grid gap-2">
                          {feeRows.filter((r) => r.status === 'due').map((row) => {
                            const checked = selectedFeeKeys.includes(row.key)
                            return (
                              <label
                                key={row.key}
                                className={`p-3 rounded-3 border d-flex align-items-center justify-content-between gap-2 m-0 ${checked ? 'bg-white border-primary' : 'bg-light'}`}
                                style={{ cursor: 'pointer' }}
                              >
                                <div className="d-flex align-items-center gap-3 min-w-0">
                                  <input
                                    type="checkbox"
                                    className="form-check-input m-0 flex-shrink-0"
                                    checked={checked}
                                    onChange={() =>
                                      setSelectedFeeKeys((prev) =>
                                        prev.includes(row.key) ? prev.filter((k) => k !== row.key) : [...prev, row.key]
                                      )
                                    }
                                  />
                                  <div className="min-w-0">
                                    <div className="fw-bold">₹{row.amount}</div>
                                    <div className="d-flex flex-wrap align-items-center gap-2 mt-1">
                                      <span className="badge bg-white text-secondary border rounded-pill px-2 py-1 text-capitalize">
                                        {row.type}
                                      </span>
                                      <span className="small text-muted">{row.formattedTerm}</span>
                                    </div>
                                  </div>
                                </div>
                                <span className="badge rounded-pill px-2 py-1 text-uppercase flex-shrink-0 bg-warning text-dark" style={{ fontSize: '0.68rem' }}>
                                  due
                                </span>
                              </label>
                            )
                          })}
                        </div>

                        {feeRows.some((r) => r.status === 'pending') && (
                          <div className="mt-4">
                            <h6 className="fw-bold text-secondary mb-2">Under Verification</h6>
                            <div className="d-grid gap-2">
                              {feeRows
                                .filter((r) => r.status === 'pending')
                                .map((row) => {
                                  const matchingFp = feePayments.find(
                                    (fp) =>
                                      fp.status === 'pending' &&
                                      (fp.items || []).some((it) =>
                                        row.type === 'balance'
                                          ? it.type === 'balance' && String(it.balancePaymentId) === String(row.balancePaymentId)
                                          : row.type === 'initial'
                                            ? it.type === 'initial' && String(it.feeTermId) === String(row.feeTermId)
                                            : it.type === 'additional' &&
                                            String(it.feeTermId) === String(row.feeTermId) &&
                                            it.additionalIndex === row.additionalIndex
                                      )
                                  )
                                  return (
                                    <div
                                      key={row.key}
                                      className="p-3 rounded-3 border bg-light d-flex align-items-center justify-content-between gap-2"
                                    >
                                      <div className="min-w-0">
                                        <div className="d-flex flex-wrap align-items-baseline gap-2">
                                          {matchingFp && Number(matchingFp.paidAmount) < Number(matchingFp.totalAmount) ? (
                                            <>
                                              <span className="fw-bold text-dark">₹{matchingFp.paidAmount}</span>
                                              <span className="small text-danger text-decoration-line-through">₹{row.amount}</span>
                                            </>
                                          ) : (
                                            <span className="fw-bold">₹{row.amount}</span>
                                          )}
                                          <span className="small text-muted">{row.formattedTerm}</span>
                                        </div>
                                        {matchingFp?.transactionDate && (
                                          <div className="small text-muted mt-1">
                                            Payment Date: {(() => {
                                              const [y, m, d] = matchingFp.transactionDate.split('-')
                                              if (!y || !m || !d) return matchingFp.transactionDate
                                              const dt = new Date(Number(y), Number(m) - 1, Number(d))
                                              return `${d}-${dt.toLocaleString('en-US', { month: 'short' })}-${y}`
                                            })()}
                                          </div>
                                        )}
                                        {matchingFp?.bankRefNo && (
                                          <div className="small text-muted mt-1">Ref. No.: {matchingFp.bankRefNo}</div>
                                        )}
                                      </div>
                                      <div className="d-flex flex-column align-items-end gap-1 flex-shrink-0 hl-paid-side">
                                        <span className="badge rounded-pill px-2 py-1 text-uppercase bg-info text-dark" style={{ fontSize: '0.68rem' }}>
                                          pending
                                        </span>
                                        {matchingFp?.proofUrl && (
                                          <button
                                            type="button"
                                            className="btn btn-sm btn-outline-official rounded-3 px-2 py-1 fw-semibold"
                                            onClick={() =>
                                              setPreviewPhoto({
                                                url: matchingFp.proofUrl,
                                                name: `Payment Proof · ₹${matchingFp.paidAmount || row.amount}`,
                                                transactionDate: matchingFp.transactionDate,
                                                bankRefNo: matchingFp.bankRefNo
                                              })
                                            }
                                          >
                                            View Proof
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  )
                                })}
                            </div>
                          </div>
                        )}

                        {feeRows.some((r) => r.status === 'paid') && (
                          <div className="mt-4">
                            <h6 className="fw-bold text-secondary mb-2">Verified Fees</h6>
                            <div className="d-grid gap-2">
                              {feeRows
                                .filter((r) => r.status === 'paid')
                                .map((row) => {
                                  const matchingFp = feePayments.find(
                                    (fp) =>
                                      fp.status === 'paid' &&
                                      (fp.items || []).some((it) =>
                                        row.type === 'balance'
                                          ? it.type === 'balance' && String(it.balancePaymentId) === String(row.balancePaymentId)
                                          : row.type === 'initial'
                                            ? it.type === 'initial' && String(it.feeTermId) === String(row.feeTermId)
                                            : it.type === 'additional' &&
                                            String(it.feeTermId) === String(row.feeTermId) &&
                                            it.additionalIndex === row.additionalIndex
                                      )
                                  )
                                  return (
                                    <div
                                      key={row.key}
                                      className="p-3 rounded-3 border bg-light d-flex align-items-center justify-content-between gap-2"
                                    >
                                      <div className="min-w-0">
                                        <div className="d-flex flex-wrap align-items-baseline gap-2">
                                          {matchingFp && Number(matchingFp.paidAmount) < Number(matchingFp.totalAmount) ? (
                                            <>
                                              <span className="fw-bold text-dark">₹{matchingFp.paidAmount}</span>
                                              <span className="small text-danger text-decoration-line-through">₹{row.amount}</span>
                                            </>
                                          ) : (
                                            <span className="fw-bold">₹{row.amount}</span>
                                          )}
                                          <span className="small text-muted">{row.formattedTerm}</span>
                                        </div>
                                        {matchingFp?.transactionDate && (
                                          <div className="small text-muted mt-1">
                                            Payment Date: {(() => {
                                              const [y, m, d] = matchingFp.transactionDate.split('-')
                                              if (!y || !m || !d) return matchingFp.transactionDate
                                              const dt = new Date(Number(y), Number(m) - 1, Number(d))
                                              return `${d}-${dt.toLocaleString('en-US', { month: 'short' })}-${y}`
                                            })()}
                                          </div>
                                        )}
                                        {matchingFp?.bankRefNo && (
                                          <div className="small text-muted mt-1">Ref. No.: {matchingFp.bankRefNo}</div>
                                        )}
                                      </div>
                                      <div className="d-flex flex-column align-items-end gap-1 flex-shrink-0 hl-paid-side">
                                        <span className="badge rounded-pill px-2 py-1 text-uppercase bg-success" style={{ fontSize: '0.68rem' }}>
                                          paid
                                        </span>
                                        {matchingFp?.proofUrl && (
                                          <button
                                            type="button"
                                            className="btn btn-sm btn-outline-official rounded-3 px-2 py-1 fw-semibold"
                                            onClick={() =>
                                              setPreviewPhoto({
                                                url: matchingFp.proofUrl,
                                                name: `Payment Proof · ₹${matchingFp.paidAmount || row.amount}`,
                                                transactionDate: matchingFp.transactionDate,
                                                bankRefNo: matchingFp.bankRefNo
                                              })
                                            }
                                          >
                                            View Proof
                                          </button>
                                        )}
                                      </div>
                                    </div>
                                  )
                                })}
                            </div>
                          </div>
                        )}
                      </>
                    )
                  })()}
                </div>
              </div>
            ) : (
              <div className="hl-profile-grid">
                <div>
                  <div className="card hl-card p-3 p-sm-4 w-100">
                    <div className="d-flex flex-column align-items-center text-center mb-4 pb-3 border-bottom">
                      <div
                        className="position-relative rounded-circle d-flex align-items-center justify-content-center mb-2 m-0"
                        style={{ width: '96px', height: '96px', backgroundColor: '#f6f3fe', border: '3px solid var(--hl-primary)', cursor: 'pointer' }}
                        title={student.profilePhoto ? 'View profile photo' : 'Upload profile photo'}
                        onClick={() =>
                          student.profilePhoto
                            ? setPreviewPhoto({ url: student.profilePhoto, name: student.name, isProfileActions: true })
                            : photoInputRef.current?.click()
                        }
                      >
                        <input ref={photoInputRef} type="file" accept="image/*" className="d-none" onChange={handleFileSelect} disabled={uploadingPhoto} />
                        {student.profilePhoto ? (
                          <img src={student.profilePhoto} alt={student.name} className="w-100 h-100 rounded-circle object-fit-cover" />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="currentColor" className="text-secondary" viewBox="0 0 16 16">
                            <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                            <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                          </svg>
                        )}
                        <span
                          className="position-absolute bottom-0 end-0 bg-official text-white rounded-circle d-flex align-items-center justify-content-center shadow-sm"
                          style={{ width: '28px', height: '28px', border: '2px solid #fff' }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M10.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
                            <path d="M2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4zm.5 2a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1m9 2.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0" />
                          </svg>
                        </span>
                      </div>
                      <small className="text-muted">{uploadingPhoto ? 'Updating photo...' : 'Tap photo to update'}</small>
                    </div>
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 mb-4">
                      <div>
                        <h5 className="fw-bold mb-1">My Profile</h5>
                        <p className="text-muted small mb-0">Your verified hosteller details</p>
                      </div>
                      {!editingProfile && (
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-official rounded-3 px-3 py-2 fw-semibold w-100 w-sm-auto"
                          onClick={() => {
                            setProfileForm({
                              name: student.name || '',
                              email: student.email || '',
                              emailOtp: '',
                              mobile: student.mobile || '',
                              department: student.department || '',
                              passoutYear: student.passoutYear || '',
                              roomNo: student.roomNo || '',
                              bloodGroup: student.bloodGroup || '',
                              foodPreference: foodChoice(student),
                              dontEat: foodChoice(student) === NON_VEG_BUT ? savedDontEat(student).join(', ') : ''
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
                          if (profileForm.foodPreference === NON_VEG_BUT && !profileForm.dontEat) {
                            return toast.error("Select at least one item you don't eat")
                          }
                          if (profileForm.dontEat.split(', ').length === DONT_EAT_ITEMS.length) {
                            return setSuggestVeg(true)
                          }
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
                            <label className="form-label small fw-semibold text-secondary">Email</label>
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
                            <label className="form-label small fw-semibold text-secondary">Passout Year</label>
                            <ModernSelect
                              value={profileForm.passoutYear}
                              onChange={(val) => setProfileForm({ ...profileForm, passoutYear: val })}
                              placeholder={profileForm.passoutYear ? String(profileForm.passoutYear) : 'Select Passout Year'}
                              options={passoutYearOptions()}
                            />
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
                              onChange={(val) => {
                                if (val === profileForm.foodPreference) return
                                // Start "Non-Veg but" from what is already saved on the profile
                                const saved = val === NON_VEG_BUT ? savedDontEat(student) : []
                                setProfileForm({ ...profileForm, foodPreference: val, dontEat: saved.join(', ') })
                              }}
                              placeholder="Select Food Preference"
                              options={FOOD_OPTIONS.map((food) => ({ value: food, label: food }))}
                            />
                          </div>
                          <fieldset className="col-12" disabled={profileForm.foodPreference !== NON_VEG_BUT}>
                            <legend className="form-label small fw-semibold text-secondary float-none w-auto mb-1">
                              Don&apos;t Eat{' '}
                              <span className="text-muted fw-normal">
                                {profileForm.foodPreference === NON_VEG_BUT ? '(required, select at least one)' : `(only for ${NON_VEG_BUT})`}
                              </span>
                            </legend>
                            <div className="d-flex flex-wrap gap-3 pt-1">
                              {DONT_EAT_ITEMS.map((item) => {
                                const list = profileForm.dontEat.split(', ').filter(Boolean)
                                const checked = list.includes(item)
                                return (
                                  <label key={item} className={`d-inline-flex align-items-center gap-2 m-0 ${profileForm.foodPreference === NON_VEG_BUT ? '' : 'opacity-50'}`}>
                                    <input
                                      type="checkbox"
                                      className="form-check-input m-0"
                                      checked={checked}
                                      onChange={() => {
                                        const next = DONT_EAT_ITEMS.filter((x) => (x === item ? !checked : list.includes(x)))
                                        if (next.length === DONT_EAT_ITEMS.length) return setSuggestVeg(true)
                                        setProfileForm({ ...profileForm, dontEat: next.join(', ') })
                                      }}
                                    />
                                    <span className="small fw-semibold">{item}</span>
                                  </label>
                                )
                              })}
                            </div>
                          </fieldset>
                          <div className="col-12 d-flex flex-column flex-sm-row gap-2 pt-2">
                            <button
                              type="submit"
                              disabled={
                                sendingReq ||
                                (profileForm.name.trim() === (student.name || '') &&
                                  profileForm.email.toLowerCase().trim() === (student.email || '') &&
                                  profileForm.mobile.trim() === (student.mobile || '') &&
                                  profileForm.department.trim() === (student.department || '') &&
                                  profileForm.passoutYear === (student.passoutYear || '') &&
                                  profileForm.roomNo.trim() === (student.roomNo || '') &&
                                  profileForm.bloodGroup.trim() === (student.bloodGroup || '') &&
                                  profileForm.foodPreference === foodChoice(student) &&
                                  profileForm.dontEat === (foodChoice(student) === NON_VEG_BUT ? savedDontEat(student).join(', ') : ''))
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
                          ['Email', student.email],
                          ['Mobile', student.mobile || '—'],
                          ['Department', student.department || '—'],
                          ['Passout Year', student.passoutYear || '—'],
                          ['Room No', student.roomNo || '—'],
                          ['Blood Group', student.bloodGroup || '—'],
                          ['Food Preference', foodChoice(student) || '—'],
                          ["Don't Eat", dontEatList(student).join(', ') || '—']
                        ].map(([label, val]) => (
                          <div key={label} className="hl-field">
                            <span className="text-muted small">{label}</span>
                            <span className="fw-semibold text-end text-break ms-3">{val}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
                <div className="d-grid gap-4 hl-sticky-col">
                  <div className="card hl-card p-3 p-sm-4 w-100">
                    <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
                      <div>
                        <h6 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>Account Security</h6>
                        <p className="text-muted small mb-0">Update your login password anytime</p>
                      </div>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-official rounded-3 px-3 py-2 fw-semibold flex-shrink-0 w-100 w-sm-auto"
                        onClick={() => setShowPasswordModal(true)}
                      >
                        Change Password
                      </button>
                    </div>
                  </div>
                  <div className="card hl-card p-3 p-sm-4 w-100">
                    <h5 className="fw-bold mb-1">Hostel Info</h5>
                    <p className="text-muted small mb-4">Your assigned hostel details</p>
                    <div className="d-grid gap-2">
                      {[
                        ['Hostel Name', hostel?.name || '—'],
                        ['Hostel ID', student.hostelLogId || '—'],
                        ['Hostel Contact Email', hostel?.email || '—'],
                        ['Phone', hostel?.phone || '—'],
                        ['Address', hostel?.address || '—']
                      ].map(([label, val]) => (
                        <div key={label} className="hl-field">
                          <span className="text-muted small">{label}</span>
                          <span className={`fw-semibold text-end text-break ms-3 ${label === 'Hostel ID' ? 'color-official' : ''}`}>{val}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </main>

          {/* Hosteller Details Modal */}
          {detailStudent && (
            <div className="modal d-block" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onClick={() => setDetailStudent(null)}>
              <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                <div className="modal-content hl-card p-4">
                  <div className="d-flex justify-content-between align-items-start gap-2 mb-3">
                    <div className="d-flex align-items-center gap-3 min-w-0">
                      <div
                        className="rounded-circle overflow-hidden bg-light border d-flex align-items-center justify-content-center text-secondary flex-shrink-0"
                        style={{ width: '48px', height: '48px', cursor: 'pointer' }}
                        onClick={() => {
                          const st = detailStudent
                          setDetailStudent(null)
                          setPreviewPhoto({ url: st.profilePhoto || '', name: st.name, student: st })
                        }}
                      >
                        {detailStudent.profilePhoto ? (
                          <img src={detailStudent.profilePhoto} alt={detailStudent.name} className="w-100 h-100 object-fit-cover" />
                        ) : (
                          <svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" fill="currentColor" viewBox="0 0 16 16">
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
                    {student.isManager && (
                      <div className="d-inline-flex align-items-center gap-0 flex-shrink-0">
                        <button
                          type="button"
                          className={`btn btn-sm p-2 border-0 rounded-pill d-inline-flex align-items-center ${detailMode === 'info' ? 'color-official' : 'text-secondary bg-transparent'}`}
                          style={detailMode === 'info' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                          title="Details"
                          aria-label="Details"
                          onClick={() => setDetailMode('info')}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14m0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16" />
                            <path d="m8.93 6.588-2.29.287-.082.38.45.083c.294.07.352.176.288.469l-.738 3.468c-.194.897.105 1.319.808 1.319.545 0 1.178-.252 1.465-.598l.088-.416c-.2.176-.492.246-.686.246-.275 0-.375-.193-.304-.533zM9 4.5a1 1 0 1 1-2 0 1 1 0 0 1 2 0" />
                          </svg>
                        </button>
                        <button
                          type="button"
                          className={`btn btn-sm p-2 border-0 rounded-pill d-inline-flex align-items-center ${detailMode === 'actions' ? 'color-official' : 'text-secondary bg-transparent'}`}
                          style={detailMode === 'actions' ? { backgroundColor: 'var(--hl-primary-soft)' } : undefined}
                          title="Manage hosteller"
                          aria-label="Manage hosteller"
                          onClick={() => setDetailMode('actions')}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0" />
                            <path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                  {detailMode === 'actions' && student.isManager ? (
                    <div className="d-grid gap-1 small">
                      <div className="hl-field">
                        <span className="text-muted">Status</span>
                        <div className="d-inline-flex p-1 rounded-pill bg-light border">
                          <button
                            type="button"
                            className={`btn btn-sm border-0 rounded-pill px-3 py-1 fw-semibold ${detailStudent.hostelStatus === 'IN' ? 'bg-official text-white shadow-sm' : 'text-muted bg-transparent'}`}
                            style={{ fontSize: '0.75rem' }}
                            onClick={async () => {
                              if (detailStudent.hostelStatus === 'IN') return
                              const res = await api.post(`/v2/hostel/students/${detailStudent._id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })
                              setDetailStudent(res.data)
                              toast.success('Marked Present')
                              loadMe()
                            }}
                          >
                            Present
                          </button>
                          <button
                            type="button"
                            className={`btn btn-sm border-0 rounded-pill px-3 py-1 fw-semibold ${detailStudent.hostelStatus !== 'IN' ? 'bg-danger text-white shadow-sm' : 'text-muted bg-transparent'}`}
                            style={{ fontSize: '0.75rem' }}
                            onClick={async () => {
                              if (detailStudent.hostelStatus !== 'IN') return
                              const res = await api.post(`/v2/hostel/students/${detailStudent._id}/toggle-attendance`, {}, { headers: { Authorization: `Bearer ${token}` } })
                              setDetailStudent(res.data)
                              toast.success('Marked Absent')
                              loadMe()
                            }}
                          >
                            Absent
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="d-grid gap-1 small">
                      {[
                        ['Room', detailStudent.roomNo || '—'],
                        ['Department', detailStudent.department || '—'],
                        ['Passout Year', detailStudent.passoutYear || '—'],
                        ['Mobile', detailStudent.mobile || '—'],
                        ['Email', detailStudent.email || '—'],
                        ['Food Preference', foodChoice(detailStudent) || '—'],
                        ...(dontEatList(detailStudent).length ? [["Don't Eat", dontEatList(detailStudent).join(', ')]] : [])
                      ].map(([label, val]) => (
                        <div key={label} className="hl-field">
                          <span className="text-muted">{label}</span>
                          <span className="fw-semibold text-end text-break ms-3">{val}</span>
                        </div>
                      ))}
                    </div>

                  )}
                  {(detailStudent.mobile || detailStudent.email) && (
                    <div className="d-flex flex-wrap gap-2 mt-3 pt-3 border-top">
                      {detailStudent.mobile && (
                        <a
                          href={`tel:${detailStudent.mobile}`}
                          className="btn btn-sm border-0 rounded-pill d-inline-flex align-items-center gap-1 color-official px-3 py-2 fw-semibold flex-fill justify-content-center"
                          title="Call"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                            <path fillRule="evenodd" d="M1.885.511a1.745 1.745 0 0 1 2.61.163L6.29 2.98c.329.423.445.974.315 1.494l-.547 2.19a.68.68 0 0 0 .178.643l2.457 2.457a.68.68 0 0 0 .644.178l2.189-.547a1.75 1.75 0 0 1 1.494.315l2.306 1.794c.829.645.905 1.87.163 2.611l-1.034 1.034c-.74.74-1.846 1.065-2.877.702a18.6 18.6 0 0 1-7.01-4.42 18.6 18.6 0 0 1-4.42-7.009c-.362-1.03-.037-2.137.703-2.877z" />
                          </svg>
                          <span style={{ fontSize: '0.75rem' }}>Call</span>
                        </a>
                      )}
                      {detailStudent.mobile && (
                        <a
                          href={`https://wa.me/${detailStudent.mobile.replace(/\D/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="btn btn-sm border-0 rounded-pill d-inline-flex align-items-center gap-1 color-official px-3 py-2 fw-semibold flex-fill justify-content-center"
                          title="WhatsApp"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M13.601 2.326A7.85 7.85 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.9 7.9 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.9 7.9 0 0 0 13.6 2.326zM7.994 14.521a6.6 6.6 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.56 6.56 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592m3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.73.73 0 0 0-.529.247c-.182.198-.691.677-.691 1.654s.71 1.921.81 2.054c.098.133 1.397 2.133 3.383 2.992.473.204.842.326 1.13.418.475.151.908.13 1.25.079.381-.057 1.17-.478 1.335-.94.165-.46.165-.856.115-.94-.05-.083-.181-.133-.378-.232" />
                          </svg>
                          <span style={{ fontSize: '0.75rem' }}>WhatsApp</span>
                        </a>
                      )}
                      {detailStudent.email && (
                        <a
                          href={`mailto:${detailStudent.email}`}
                          className="btn btn-sm border-0 rounded-pill d-inline-flex align-items-center gap-1 color-official px-3 py-2 fw-semibold flex-fill justify-content-center"
                          title="Email"
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M0 4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2zm2-1a1 1 0 0 0-1 1v.217l7 4.2 7-4.2V4a1 1 0 0 0-1-1zm13 2.383-4.708 2.825L15 11.105zm-.034 6.876-5.64-3.471L8 9.583l-1.326-.795-5.64 3.47A1 1 0 0 0 2 13h12a1 1 0 0 0 .966-.741M1 11.105l4.708-2.897L1 5.383z" />
                          </svg>
                          <span style={{ fontSize: '0.75rem' }}>Email</span>
                        </a>
                      )}
                    </div>
                  )}

                </div>
              </div>
            </div>
          )}

          {/* Manager Floating Pencil Button (no Delete) */}
          {student.isManager && activeTab === 'hostellers' && selectedIds.length > 0 && (
            <div className="position-fixed end-0 me-3 me-md-4" style={{ bottom: '72px', zIndex: 1040 }}>
              {fabOpen && (
                <div className="card hl-card p-2 mb-2 shadow-lg d-grid gap-2" style={{ minWidth: '170px' }}>
                  <button type="button" className="btn btn-sm bg-official rounded-3 fw-semibold" onClick={() => { setFabOpen(false); applyBulkToggle() }}>
                    Toggle Status
                  </button>
                  <button type="button" disabled={shownPeople.length === 0} className="btn btn-sm btn-outline-dark rounded-3 fw-semibold" onClick={() => { setFabOpen(false); setSelectedIds(shownPeople.map((h) => h._id)) }}>
                    Select All ({shownPeople.length})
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
                  <path d="M12.146.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1 0 .708l-10 10a.5.5 0 0 1-.168.11l-5 2a.5.5 0 0 1-.65-.65l2-5a.5.5 0 0 1 .11-.168zM11.207 2.5 13.5 4.793 14.793 3.5 12.5 1.207zm1.586 3L10.5 3.207 4 9.707V10h.5a.5.5 0 0 1 .5.5v.5h.5a.5.5 0 0 1 .5.5v.5h.293zm-9.761 5.175-.106.106-1.528 3.821 3.821-1.528.106-.106A.5.5 0 0 1 5 12.5V12h-.5a.5.5 0 0 1-.5-.5V11h-.5a.5.5 0 0 1-.468-.325" />
                </svg>
              </button>
            </div>
          )}

          {/* Mobile Bottom Nav */}
          <nav className="d-flex flex-column d-lg-none fixed-bottom bg-white border-top shadow-lg">
            <div className="d-flex justify-content-around w-100">
              <button
                type="button"
                className={`btn btn-sm border-0 hl-tab-btn d-flex flex-column align-items-center gap-0 px-2 flex-fill ${activeTab === 'overview' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('overview')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M6.5 14.5v-3.505c0-.245.25-.495.5-.495h2c.25 0 .5.25.5.5v3.5a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5v-7a.5.5 0 0 0-.146-.354L13 5.793V2.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5v1.293L8.354 1.146a.5.5 0 0 0-.708 0l-6 6A.5.5 0 0 0 1.5 7.5v7a.5.5 0 0 0 .5.5h4a.5.5 0 0 0 .5-.5" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Overview</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 hl-tab-btn d-flex flex-column align-items-center gap-0 px-2 flex-fill ${activeTab === 'attendance' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('attendance')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z" />
                  <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16m7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Attendance</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 hl-tab-btn d-flex flex-column align-items-center gap-0 px-2 flex-fill ${activeTab === 'hostellers' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('hostellers')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6m-5.784 6A2.24 2.24 0 0 1 5 13c0-1.355.68-2.75 1.936-3.72A6.3 6.3 0 0 0 5 9c-4 0-5 3-5 4s1 1 1 1zM4.5 8a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Hostellers</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 hl-tab-btn d-flex flex-column align-items-center gap-0 px-2 flex-fill ${activeTab === 'fees' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('fees')}
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                  <path d="M1.92.506a.5.5 0 0 1 .434.14L3 1.293l.646-.647a.5.5 0 0 1 .708 0L5 1.293l.646-.647a.5.5 0 0 1 .708 0L7 1.293l.646-.647a.5.5 0 0 1 .708 0L9 1.293l.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .708 0l.646.647.646-.647a.5.5 0 0 1 .801.13l.5 1A.5.5 0 0 1 15 2v12a.5.5 0 0 1-.053.224l-.5 1a.5.5 0 0 1-.8.13L13 14.707l-.646.647a.5.5 0 0 1-.708 0L11 14.707l-.646.647a.5.5 0 0 1-.708 0L9 14.707l-.646.647a.5.5 0 0 1-.708 0L7 14.707l-.646.647a.5.5 0 0 1-.708 0L5 14.707l-.646.647a.5.5 0 0 1-.708 0L3 14.707l-.646.647a.5.5 0 0 1-.801-.13l-.5-1A.5.5 0 0 1 1 14V2a.5.5 0 0 1 .053-.224l.5-1a.5.5 0 0 1 .367-.27m.217 1.338L2 2.118v11.764l.137.274.51-.51a.5.5 0 0 1 .707 0l.646.647.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.646.646.646-.646a.5.5 0 0 1 .708 0l.509.509.137-.274V2.118l-.137-.274-.51.51a.5.5 0 0 1-.707 0L12 1.707l-.646.647a.5.5 0 0 1-.708 0L10 1.707l-.646.647a.5.5 0 0 1-.708 0L8 1.707l-.646.647a.5.5 0 0 1-.708 0L6 1.707l-.646.647a.5.5 0 0 1-.708 0L4 1.707l-.646.647a.5.5 0 0 1-.708 0l-.509-.51z" />
                  <path d="M3 4.5a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 1 1 0 1h-6a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h6a.5.5 0 0 1 0 1h-6a.5.5 0 0 1-.5-.5m8-6a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5m0 2a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 0 1h-1a.5.5 0 0 1-.5-.5" />
                </svg>
                <span style={{ fontSize: '0.72rem' }}>Fees</span>
              </button>
              <button
                type="button"
                className={`btn btn-sm border-0 hl-tab-btn d-flex flex-column align-items-center gap-0 px-2 flex-fill ${activeTab === 'profile' ? 'color-official fw-semibold' : 'text-secondary'}`}
                onClick={() => setActiveTab('profile')}
              >
                {student.profilePhoto ? (
                  <span className="position-relative d-inline-flex">
                    <img
                      src={student.profilePhoto}
                      alt=""
                      className="rounded-circle object-fit-cover"
                      style={{
                        width: '24px',
                        height: '24px',
                        border: activeTab === 'profile' ? '2px solid var(--hl-primary)' : '1px solid rgba(0,0,0,0.15)'
                      }}
                    />
                  </span>
                ) : (
                  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                    <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                  </svg>
                )}
                <span style={{ fontSize: '0.72rem' }}>Profile</span>
              </button>
            </div>
            <div className="text-center border-top" style={{ fontSize: '0.68rem', lineHeight: 1, padding: '3px 0 4px' }}>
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
              {previewPhoto.isProfileActions || previewPhoto.isOwnProfile || previewPhoto.student ? (
                <div className="mx-auto overflow-hidden rounded-4 shadow-lg" style={{ width: '85%', maxWidth: '340px' }}>
                  {previewPhoto.url ? (
                    <img
                      src={previewPhoto.url}
                      alt={previewPhoto.name}
                      className="img-fluid d-block w-100"
                      style={{ aspectRatio: '1 / 1', objectFit: 'cover' }}
                    />
                  ) : (
                    <div
                      className="d-flex align-items-center justify-content-center w-100 bg-light text-secondary"
                      style={{ aspectRatio: '1 / 1' }}
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" fill="currentColor" viewBox="0 0 16 16">
                        <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                        <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                      </svg>
                    </div>
                  )}
                  <div className="d-flex align-items-center justify-content-around bg-white py-2 w-100 border-top">
                    {previewPhoto.isProfileActions ? (
                      <>
                        <button
                          type="button"
                          className="btn btn-link color-official p-2 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
                          title="Change Photo"
                          aria-label="Change Photo"
                          onClick={() => {
                            setPreviewPhoto(null)
                            photoInputRef.current?.click()
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M10.5 8.5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0" />
                            <path d="M2 4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-1.172a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 9.172 2H6.828a2 2 0 0 0-1.414.586l-.828.828A2 2 0 0 1 3.172 4zm.5 2a.5.5 0 1 1 0-1 .5.5 0 0 1 0 1m9 2.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0" />
                          </svg>
                        </button>
                        <span className="border-end" style={{ height: '18px' }} />
                        <button
                          type="button"
                          className="btn btn-link color-official p-2 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
                          title="Delete Photo"
                          aria-label="Delete Photo"
                          disabled={uploadingPhoto}
                          onClick={() => {
                            setPreviewPhoto(null)
                            handleRemovePhoto()
                          }}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" fill="currentColor" viewBox="0 0 16 16">
                            <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5m3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0z" />
                            <path d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4zM2.5 3h11V2h-11z" />
                          </svg>
                        </button>
                      </>
                    ) : previewPhoto.student ? (
                      <>
                        {previewPhoto.student.mobile && (
                          <a
                            href={`tel:${previewPhoto.student.mobile}`}
                            className="btn btn-link color-official p-2 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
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
                            className="btn btn-link color-official p-2 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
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
                            className="btn btn-link color-official p-2 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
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
                          className="btn btn-link color-official p-2 border-0 d-inline-flex align-items-center justify-content-center flex-fill"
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
                      </>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-link text-secondary text-decoration-none p-1 border-0 fw-semibold small flex-fill"
                        onClick={(e) => {
                          e.stopPropagation()
                          setPreviewPhoto(null)
                          setActiveTab('profile')
                        }}
                      >
                        {student.profilePhoto ? 'Update Photo' : 'Add Photo'}
                      </button>
                    )}
                  </div>
                </div>
              ) : previewPhoto.url ? (
                <img
                  src={previewPhoto.url}
                  alt={previewPhoto.name}
                  className="img-fluid rounded-4 shadow-lg"
                  style={
                    !previewPhoto.transactionDate && !previewPhoto.bankRefNo
                      ? { width: '85%', maxWidth: '340px', aspectRatio: '1 / 1', objectFit: 'cover' }
                      : { maxHeight: '80vh', objectFit: 'contain' }
                  }
                />
              ) : (
                <div
                  className="rounded-circle d-inline-flex align-items-center justify-content-center mx-auto bg-white text-secondary shadow-lg"
                  style={{ width: '200px', height: '200px' }}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" width="84" height="84" fill="currentColor" viewBox="0 0 16 16">
                    <path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0" />
                    <path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8m8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1" />
                  </svg>
                </div>
              )}
              {!previewPhoto.isProfileActions && !previewPhoto.isOwnProfile && !previewPhoto.student && (
                <div className="text-white small fw-semibold mt-2">{previewPhoto.name}</div>
              )}
              {(previewPhoto.transactionDate || previewPhoto.bankRefNo) && (
                <div className="text-white-50 small mt-1">
                  {previewPhoto.transactionDate && <span>Date: {previewPhoto.transactionDate.split('-').reverse().join('-')}</span>}
                  {previewPhoto.transactionDate && previewPhoto.bankRefNo && <span> · </span>}
                  {previewPhoto.bankRefNo && <span>Ref No: {previewPhoto.bankRefNo}</span>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
      <PhotoCropModal
        file={cropFile}
        uploading={uploadingPhoto}
        onCancel={() => setCropFile(null)}
        onConfirm={handlePhotoUpload}
      />
      {showPasswordModal && <ChangePasswordModal token={token} onClose={() => setShowPasswordModal(false)} />}

      {/* Schedule Attendance Modal */}
      {showScheduleModal && (
        <div
          className="modal d-block overflow-auto p-3"
          style={{ backgroundColor: 'rgba(18, 12, 36, 0.65)', zIndex: 1080 }}
          onClick={() => !savingSchedule && setShowScheduleModal(false)}
        >
          <div className="modal-dialog modal-dialog-centered mx-auto" style={{ maxWidth: '420px' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-content hl-card p-3 p-sm-4">
              <div className="d-flex justify-content-between align-items-center pb-2 mb-3 border-bottom">
                <h6 className="fw-bold mb-0">Schedule Next Attendance</h6>
                <button type="button" className="btn-close" disabled={savingSchedule} onClick={() => setShowScheduleModal(false)} />
              </div>
              <form
                className="d-grid gap-3"
                onSubmit={async (e) => {
                  e.preventDefault()
                  try {
                    setSavingSchedule(true)
                    const res = await api.post(
                      '/v2/student/scheduled-attendance',
                      { ...scheduleForm, scheduledAt: `${scheduleForm.scheduledAt.slice(0, 16)}:00+05:30` },
                      { headers: { Authorization: `Bearer ${token}` } }
                    )
                    if (res.data?.scheduledAttendances) {
                      setData((prev) =>
                        prev ? { ...prev, student: { ...prev.student, scheduledAttendances: res.data.scheduledAttendances } } : prev
                      )
                    }
                    toast.success(res.data?.message || 'Attendance scheduled')
                    setShowScheduleModal(false)
                    loadMe()
                  } catch (err) {
                    toast.error(err.response?.data?.message || 'Failed to schedule attendance')
                  } finally {
                    setSavingSchedule(false)
                  }
                }}
              >
                <div>
                  <label className="form-label small fw-semibold text-secondary">Status</label>
                  <div className={`ov-toggle ${scheduleForm.status === 'IN' ? 'is-in' : ''}`} role="group" aria-label="Schedule status">
                    {[['Present', 'IN'], ['Absent', 'OUT']].map(([label, val]) => (
                      <button
                        key={val}
                        type="button"
                        aria-pressed={scheduleForm.status === val}
                        onClick={() => setScheduleForm({ ...scheduleForm, status: val })}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="form-label small fw-semibold text-secondary">Date &amp; Time</label>
                  <div className="position-relative form-control d-flex align-items-center justify-content-between gap-2" style={{ minHeight: '42px', cursor: 'pointer' }}>
                    <span className={scheduleForm.scheduledAt ? 'text-dark fw-semibold' : 'text-muted'}>
                      {scheduleForm.scheduledAt
                        ? new Date(`${scheduleForm.scheduledAt.slice(0, 16)}:00+05:30`).toLocaleString('en-GB', {
                          timeZone: 'Asia/Kolkata',
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true
                        }).toUpperCase()
                        : 'dd/mm/yyyy, hh:mm AM/PM'}
                    </span>
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="text-secondary flex-shrink-0" viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5M1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4z" />
                    </svg>
                    <input
                      type="datetime-local"
                      step="60"
                      className="position-absolute top-0 start-0 w-100 h-100 opacity-0"
                      style={{ cursor: 'pointer' }}
                      required
                      value={scheduleForm.scheduledAt}
                      onChange={(e) => setScheduleForm({ ...scheduleForm, scheduledAt: e.target.value })}
                    />
                  </div>
                </div>
                <div className="d-flex gap-2 pt-1">
                  <button type="button" className="btn btn-light border flex-fill rounded-3 fw-semibold" disabled={savingSchedule} onClick={() => setShowScheduleModal(false)}>
                    Cancel
                  </button>
                  <button type="submit" className="btn bg-official flex-fill rounded-3 fw-semibold" disabled={savingSchedule}>
                    {savingSchedule ? 'Saving...' : 'Schedule'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        show={Boolean(confirmRemoveSchedule)}
        title="Remove Scheduled Attendance?"
        message="Are you sure you want to remove this scheduled attendance?"
        confirmText="Remove"
        danger
        onCancel={() => setConfirmRemoveSchedule(null)}
        onConfirm={async () => {
          const id = confirmRemoveSchedule
          setConfirmRemoveSchedule(null)
          try {
            const res = await api.delete(`/v2/student/scheduled-attendance/${id}`, { headers: { Authorization: `Bearer ${token}` } })
            setData((prev) =>
              prev ? { ...prev, student: { ...prev.student, scheduledAttendances: res.data.scheduledAttendances || [] } } : prev
            )
            toast.success('Scheduled attendance removed')
            loadMe()
          } catch {
            toast.error('Failed to remove schedule')
          }
        }}
      />

      {/* Verify Payment Proof Modal */}
      {verifyProofModal && (
        <div className="modal d-block overflow-auto" style={{ backgroundColor: 'rgba(18, 12, 36, 0.65)', zIndex: 1055 }} onClick={() => !uploadingProof && setVerifyProofModal(null)}>
          <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
            <div className="modal-content hl-card p-3 p-sm-4">
              <div className="d-flex justify-content-between align-items-start pb-3 mb-3 border-bottom gap-2">
                <div>
                  <h5 className="fw-bold mb-1" style={{ color: '#1e1b2e' }}>Verify Payment Proof</h5>
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <small className="text-muted">Upload receipt for hostel verification</small>
                    <span className="badge rounded-pill px-2.5 py-1 fw-semibold" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>
                      Total: ₹{verifyProofModal.totalAmount}
                    </span>
                  </div>
                </div>
                <button type="button" className="btn-close" disabled={uploadingProof} onClick={() => setVerifyProofModal(null)} />
              </div>
              <form
                onSubmit={async (e) => {
                  e.preventDefault()
                  const numPaid = Number(verifyProofModal.paidAmount)
                  if (!/^\d{12}$/.test((verifyProofModal.bankRefNo || '').trim())) {
                    return toast.error('Please enter a valid 12-digit UTR No.')
                  }
                  if (!verifyProofModal.file || !Number.isFinite(numPaid) || numPaid <= 0 || numPaid > verifyProofModal.totalAmount) {
                    return toast.error('Enter a valid paid amount and select payment proof')
                  }
                  setUploadingProof(true)
                  try {
                    const authRes = await api.get('/v2/imagekit-auth', { headers: { Authorization: `Bearer ${token}` } })
                    const publicKey = import.meta.env.VITE_IMAGEKIT_PUBLIC_KEY
                    if (!publicKey) throw new Error('ImageKit public key missing')
                    const formData = new FormData()
                    formData.append('file', verifyProofModal.file)
                    formData.append('fileName', `payment_proof_${Date.now()}_${verifyProofModal.file.name}`)
                    formData.append('publicKey', publicKey)
                    formData.append('signature', authRes.data.signature)
                    formData.append('expire', authRes.data.expire)
                    formData.append('token', authRes.data.token)
                    formData.append('folder', '/hostellog/payment-proofs')

                    const ikRes = await fetch('https://upload.imagekit.io/api/v1/files/upload', { method: 'POST', body: formData })
                    const ikData = await ikRes.json()
                    if (!ikRes.ok) throw new Error(ikData.message || 'Upload failed')

                    await api.post(
                      '/v2/student/fee-payments',
                      {
                        items: verifyProofModal.rows.map((r) => ({
                          feeTermId: r.feeTermId,
                          additionalIndex: r.additionalIndex,
                          balancePaymentId: r.balancePaymentId,
                          term: r.term,
                          type: r.type,
                          title: r.title,
                          amount: r.amount
                        })),
                        totalAmount: verifyProofModal.totalAmount,
                        paidAmount: numPaid,
                        transactionDate: verifyProofModal.transactionDate,
                        bankRefNo: verifyProofModal.bankRefNo,
                        proofUrl: ikData.url,
                        proofId: ikData.fileId
                      },
                      { headers: { Authorization: `Bearer ${token}` } }
                    )
                    toast.success('Payment proof submitted')
                    setVerifyProofModal(null)
                    setSelectedFeeKeys([])
                    loadMe()
                  } catch (err) {
                    toast.error(err.response?.data?.message || err.message || 'Failed to submit proof')
                  } finally {
                    setUploadingProof(false)
                  }
                }}
              >
                <div className="d-grid gap-3">
                  <div className="row g-3">
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">Transaction Date</label>
                      <input
                        type="date"
                        className="form-control"
                        required
                        value={verifyProofModal.transactionDate}
                        onChange={(e) => setVerifyProofModal((prev) => ({ ...prev, transactionDate: e.target.value }))}
                      />
                    </div>
                    <div className="col-sm-6">
                      <label className="form-label small fw-semibold text-secondary">12-digit UTR No.</label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={12}
                        pattern="\d{12}"
                        className="form-control"
                        placeholder="Enter 12-digit UTR No."
                        required
                        value={verifyProofModal.bankRefNo}
                        onChange={(e) => setVerifyProofModal((prev) => ({ ...prev, bankRefNo: e.target.value.replace(/\D/g, '').slice(0, 12) }))}
                      />
                    </div>
                  </div>
                  <div>
                    <label className="form-label small fw-semibold text-secondary">Transaction Amount (Paid Amount ₹)</label>
                    <input
                      type="number"
                      min="1"
                      max={verifyProofModal.totalAmount}
                      placeholder="Enter paid amount"
                      className="form-control"
                      required
                      value={verifyProofModal.paidAmount}
                      onChange={(e) => setVerifyProofModal((prev) => ({ ...prev, paidAmount: e.target.value }))}
                    />
                    <div className="small mt-2 px-3 py-2 rounded-3 fw-semibold" style={{ backgroundColor: '#fffbeb', color: '#b45309', border: '1px solid #fde68a' }}>
                      Partial payments are supported; any remaining balance stays due.
                    </div>
                    {Number(verifyProofModal.paidAmount) > 0 && Number(verifyProofModal.paidAmount) < verifyProofModal.totalAmount && (
                      <div className="small mt-2 px-3 py-2 rounded-3 fw-semibold" style={{ backgroundColor: 'var(--hl-primary-soft)', color: 'var(--hl-primary)' }}>
                        Remaining ₹{verifyProofModal.totalAmount - Number(verifyProofModal.paidAmount)} will be added as a new due.
                      </div>
                    )}
                  </div>
                  <div>
                    <label className="form-label small fw-semibold text-secondary">Payment Proof (up to 300KB)</label>
                    <input
                      type="file"
                      accept="image/*"
                      className="form-control"
                      required
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null
                        if (file && file.size > 300 * 1024) {
                          e.target.value = ''
                          toast.error('Payment proof image must be 300KB or less')
                          return setVerifyProofModal((prev) => ({ ...prev, file: null }))
                        }
                        setVerifyProofModal((prev) => ({ ...prev, file }))
                      }}
                    />
                  </div>
                  <div className="d-flex flex-column-reverse flex-sm-row gap-2 pt-2">
                    <button type="button" className="btn btn-light border flex-grow-1 py-2 rounded-3 fw-semibold" disabled={uploadingProof} onClick={() => setVerifyProofModal(null)}>
                      Cancel
                    </button>
                    <button type="submit" className="btn bg-official flex-grow-1 py-2 fw-semibold rounded-3" disabled={uploadingProof}>
                      {uploadingProof ? 'Submitting...' : 'Submit Proof'}
                    </button>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Bank Account Info Modal */}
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
                  <div key={label} className="hl-field">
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
                    <div key={k} className="hl-field">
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
        show={confirmLogout}
        title="Log out?"
        message="You will need to sign in again to use hostelLog on this device."
        confirmText="Logout"
        onConfirm={logout}
        onCancel={() => setConfirmLogout(false)}
      />

      <ConfirmModal
        show={confirmDelete}
        title="Delete Account?"
        message="Are you sure you want to delete your account and register again?"
        onConfirm={executeDeleteAndReregister}
        onCancel={() => setConfirmDelete(false)}
      />

      <ConfirmModal
        show={suggestVeg}
        title="Choose Veg instead?"
        message="If you don't eat chicken, fish or egg, your food preference is Veg. Select OK to switch to Veg."
        confirmText="OK"
        confirmClass="bg-official"
        onConfirm={() => {
          setProfileForm((form) => ({ ...form, foodPreference: 'Veg', dontEat: '' }))
          setSuggestVeg(false)
        }}
        onCancel={() => setSuggestVeg(false)}
      />
    </div>
  )
}
