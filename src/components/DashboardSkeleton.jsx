import BrandLogo from './BrandLogo'

// One grey placeholder. Width and height match the text or control it stands in for.
function Bone({ w = '100%', h = 14, r = 6, className = '' }) {
  return <span className={`hl-bone ${className}`} style={{ width: w, height: h, borderRadius: r }} />
}

// Bootstrap headings scale with the screen, so their placeholders do too
const H2 = 'min(2.4rem, calc(1.59rem + 1.08vw))'
const H3 = 'min(2.1rem, calc(1.56rem + 0.72vw))'

const times = (n, render) => Array.from({ length: n }, (_, i) => render(i))

function StatCard() {
  return (
    <div className="col-sm-6">
      <div className="card hl-card p-3 h-100">
        <div className="d-flex justify-content-between align-items-center mb-2">
          <Bone w={110} />
          <Bone w={32} h={20} r={10} />
        </div>
        <Bone w={48} h={H2} className="mb-2" />
        <div className="d-grid gap-1">
          {times(4, (i) => (
            <div key={i} className="d-flex justify-content-between align-items-center" style={{ height: 21 }}>
              <Bone w={76} h={12} />
              <Bone w={14} h={12} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

function Overview({ isHostel }) {
  const stats = <>{times(2, (i) => <StatCard key={i} />)}</>
  return (
    <>
      <div className="card hl-card p-4 mb-4">
        <div className="d-flex align-items-center justify-content-between gap-3">
          <div>
            <Bone w={170} h={32} r={16} className="mb-2" />
            <Bone w={210} h={H3} className="mt-1 mb-1" />
            <Bone w={150} h={isHostel ? 21 : 42} />
          </div>
          {!isHostel && <Bone w={64} h={64} r="50%" className="flex-shrink-0" />}
        </div>
      </div>
      {isHostel ? (
        <>
          <div className="row g-3">{stats}</div>
          <div className="row g-3 mt-1">
            {times(3, (i) => (
              <div key={i} className="col-4">
                <div className="card hl-card p-3 h-100 align-items-center">
                  <Bone w="80%" h={12} className="mb-2" />
                  <Bone w={28} h={28} />
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <div className="row g-4 align-items-stretch">
          <div className="col-12 col-lg-7">
            <div className="card hl-card p-4 w-100 h-100 d-flex flex-column justify-content-between">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Bone w={140} h={18} />
                <Bone w={84} h={22} r={11} />
              </div>
              <Bone h={110} r={16} className="mb-3" />
              <Bone h={38} r={8} />
            </div>
          </div>
          <div className="col-12 col-lg-5">
            <div className="row g-3">{stats}</div>
          </div>
        </div>
      )}
    </>
  )
}

function Hostellers() {
  return (
    <div className="mx-auto w-100" style={{ maxWidth: '680px' }}>
      <div className="bg-white border rounded-3 d-flex align-items-center px-3 mb-2" style={{ height: 44 }}><Bone w={180} /></div>
      <div className="d-flex gap-2 overflow-hidden pb-2 mb-2">
        {times(4, (i) => (
          <div key={i} className="bg-white border rounded-pill d-flex align-items-center px-3 flex-shrink-0" style={{ height: 32 }}><Bone w={74} h={12} /></div>
        ))}
      </div>
      <div className="d-grid gap-2">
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
    <div className="mx-auto w-100" style={{ maxWidth: '680px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <div>
          <Bone w={200} h={26} className="mb-2" />
          <Bone w={240} h={14} />
        </div>
        <Bone w={36} h={28} r={14} />
      </div>
      <div className="d-grid gap-3">
        {times(3, (i) => (
          <div key={i} className="card hl-card p-3 p-md-4">
            <div className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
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
    <div className={`d-grid gap-4 mx-auto ${columns ? 'hl-fees-grid' : ''}`} style={{ maxWidth: '680px' }}>
      {times(2, (card) => (
        <div key={card} className="card hl-card p-4">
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

      <div className={`sticky-top bg-white bg-opacity-75 border-bottom hl-desktop-topbar ${isHostel ? 'py-2' : 'py-3'}`}>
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

      <div className="d-flex d-lg-none justify-content-around align-items-center fixed-bottom bg-white border-top shadow-lg" style={{ height: isHostel ? 86 : 74, borderTopLeftRadius: '20px', borderTopRightRadius: '20px' }} aria-hidden="true">
        {times(navItems, (i) => <Bone key={i} w={28} h={28} r={8} />)}
      </div>
    </div>
  )
}
