import BrandLogo from './BrandLogo'
import './Overview.css'

// One grey placeholder. Width and height match the text or control it stands in for.
function Bone({ w = '100%', h = 14, r = 6, className = '' }) {
  return <span className={`hl-bone ${className}`} style={{ width: w, height: h, borderRadius: r }} />
}

const H3 = 'min(2.1rem, calc(1.56rem + 0.72vw))'

const times = (n, render) => Array.from({ length: n }, (_, i) => render(i))

function OverviewPanel({ hint = true, className = '', children }) {
  return (
    <div className={`card hl-card ov-panel ${className}`}>
      <Bone w={150} h={20} />
      {hint && <Bone w={230} h={14} className="mt-2" />}
      <div className="ov-body">{children}</div>
    </div>
  )
}

function Overview({ isHostel }) {
  const attendance = (
    <OverviewPanel>
      <div className="ov-live">
        <div className="ov-ring"><Bone h="100%" r="50%" /></div>
        <div className="ov-keys">
          {times(2, (i) => <div key={i} className="ov-key justify-content-between"><Bone w={76} h={16} /><Bone w={34} h={24} /></div>)}
        </div>
      </div>
    </OverviewPanel>
  )
  const food = (
    <OverviewPanel className={isHostel ? '' : 'ov-tall'}>
      {times(5, (i) => (
        <div key={i} className="d-flex justify-content-between align-items-center" style={{ height: 46 }}><Bone w={96} /><Bone w={48} /></div>
      ))}
    </OverviewPanel>
  )
  return (
    <div className="ov">
      <div className="card hl-card p-4 ov-banner">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div className="min-w-0">
            <Bone w={170} h={32} r={16} className="mb-2" />
            <Bone w={210} h={H3} className="mt-1 mb-1" />
            <Bone w={150} h={isHostel ? 21 : 42} />
          </div>
          {!isHostel && <Bone w={64} h={64} r="50%" className="flex-shrink-0" />}
        </div>
      </div>
      {isHostel ? (
        <>
          {attendance}
          <div className="ov-tasks">
            {times(2, (i) => (
              <div key={i} className="card hl-card flex-row ov-task">
                <Bone w={46} h={46} r={13} className="flex-shrink-0" />
                <div className="flex-grow-1 min-w-0"><Bone w={110} h={16} className="mb-2" /><Bone w={160} h={14} /></div>
                <Bone w={40} h={36} r={10} className="flex-shrink-0" />
              </div>
            ))}
          </div>
          {food}
          <OverviewPanel>
            <div className="ov-list">
              {times(5, (i) => (
                <div key={i} className="d-flex align-items-center gap-3" style={{ height: 45 }}>
                  <Bone w={42} h={42} r="50%" className="flex-shrink-0" />
                  <div className="flex-grow-1"><Bone w={120} className="mb-2" /><Bone w={70} h={12} /></div>
                  <Bone w={64} h={22} r={8} />
                </div>
              ))}
            </div>
          </OverviewPanel>
        </>
      ) : (
        <>
          <OverviewPanel hint={false}>
            <Bone h={54} r={14} />
            <Bone w={230} h={14} className="ov-since mb-1" />
          </OverviewPanel>
          {attendance}
          {food}
        </>
      )}
    </div>
  )
}

function Hostellers() {
  return (
    <div className="w-100">
      <div className="hl-search mb-2"><Bone w={180} /></div>
      <div className="hl-filterbar">
        <div className="hl-filters overflow-hidden">
          {[84, 78, 74, 104].map((w) => <Bone key={w} w={w} h={38} r={10} className="flex-shrink-0" />)}
        </div>
        <div className="hl-filter-result"><Bone w={96} /></div>
      </div>
      <div className="hl-people">
        {times(6, (i) => (
          <div key={i} className="card hl-card p-3">
            <div className="d-flex justify-content-between align-items-center mb-2">
              <Bone w={190} h={18} />
              <Bone w={52} h={20} />
            </div>
            <div className="d-flex justify-content-between align-items-center">
              <div>
                <Bone w={140} h={18} className="mb-2" />
                <Bone w={200} h={12} className="mb-2" />
                <Bone w={90} h={12} />
              </div>
              <Bone w={42} h={42} r="50%" className="flex-shrink-0" />
            </div>
            <div className="d-flex justify-content-between gap-2 border-top pt-2 mt-3">
              {times(4, (n) => <Bone key={n} w="22%" h={28} r={8} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

function Requests() {
  return (
    <div className="w-100">
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Bone w={200} h={26} className="mb-2" />
          <Bone w={240} h={14} />
        </div>
        <Bone w={36} h={28} r={14} />
      </div>
      <div className="hl-people">
        {times(3, (i) => (
          <div key={i} className="card hl-card p-3 p-md-4">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3 hl-request">
              <div>
                <Bone w={180} h={20} className="mb-2" />
                <Bone w={210} h={14} />
              </div>
              <div className="d-flex gap-2">
                <Bone w={84} h={38} r={8} />
                <Bone w={78} h={38} r={8} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Fees, settings and profile: cards of label and value rows
function Panels({ columns }) {
  return (
    <div className={columns ? 'd-grid gap-4 hl-fees-grid' : 'hl-profile-grid'}>
      {times(2, (card) => (
        <div key={card} className="card hl-card p-3 p-sm-4">
          <Bone w={170} h={22} className="mb-2" />
          <Bone w={220} h={14} className="mb-4" />
          <div className="d-grid gap-3">
            {times(5, (i) => (
              <div key={i} className="d-flex justify-content-between gap-3">
                <Bone w="32%" />
                <Bone w="40%" />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

function TabSkeleton({ tab, isHostel }) {
  if (tab === 'overview') return <Overview isHostel={isHostel} />
  if (tab === 'hostellers') return <Hostellers />
  if (tab === 'requests') return <Requests />
  return <Panels columns={tab === 'fees'} />
}

// Shown while a dashboard loads. It uses the dashboard's own frame, so the page does not jump when data arrives.
export default function DashboardSkeleton({ role, tab }) {
  const isHostel = role === 'hostel'
  const navItems = isHostel ? 5 : 4

  return (
    <div className={`min-vh-100 hl-auth-bg d-flex flex-column ${isHostel ? 'hl-hostel-theme' : ''}`} aria-busy="true">
      <span className="visually-hidden" role="status">Loading your dashboard</span>

      <div className="sticky-top bg-white bg-opacity-75 border-bottom py-1 hl-desktop-topbar">
        <div className="container-fluid px-3 px-lg-4 d-flex justify-content-between align-items-center">
          <BrandLogo className="fs-5" />
          <div className="d-flex align-items-center gap-3" style={{ height: 38 }} aria-hidden="true">
            <Bone w={24} h={24} r="50%" />
            <Bone w={24} h={20} className="d-sm-none" />
            <Bone w={76} h={20} className="d-none d-sm-block" />
          </div>
        </div>
      </div>

      <div className="d-flex flex-grow-1" aria-hidden="true">
        <div className="d-none d-lg-flex flex-column justify-content-between hl-desktop-sidebar">
          <div>
            <Bone w={48} h={10} className="mx-3 mb-3" />
            <div className="d-grid gap-1">
              {times(isHostel ? 4 : 3, (i) => (
                <div key={i} className="d-flex align-items-center gap-2 px-3" style={{ height: 43 }}>
                  <Bone w={18} h={18} />
                  <Bone w={[78, 92, 84, 48][i]} />
                </div>
              ))}
            </div>
          </div>
          <div className="pt-3 mt-3 border-top">
            <Bone w={130} className="mb-2" />
            <Bone w={80} h={10} />
          </div>
        </div>

        <div className="flex-grow-1 w-100 min-w-0 overflow-x-hidden p-3 p-md-4 pb-5 mb-5 mb-lg-0 hl-dashboard-main">
          <TabSkeleton tab={tab} isHostel={isHostel} />
        </div>
      </div>

      <div className="d-flex d-lg-none justify-content-around align-items-center fixed-bottom bg-white border-top shadow-lg" style={{ height: 65 }} aria-hidden="true">
        {times(navItems, (i) => <Bone key={i} w={28} h={28} r={8} />)}
      </div>
    </div>
  )
}
