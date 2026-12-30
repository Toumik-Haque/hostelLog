export default function DashboardSkeleton({ role, tab, activeTab, isHostel }) {
  const resolvedTab = tab || activeTab || 'overview'
  const resolvedHostel = isHostel ?? role === 'hostel'
  const sidebarItems = resolvedHostel ? 4 : 5
  const mobileItems = resolvedHostel ? 4 : 5

  return (
    <div className={`min-vh-100 hl-auth-bg d-flex flex-column ${resolvedHostel ? 'hl-hostel-theme' : ''}`}>
      {/* Top Navbar Skeleton */}
      <nav className="hl-nav-blur py-2 px-3 px-md-4 d-flex justify-content-between align-items-center sticky-top border-bottom">
        <div className="d-flex align-items-center gap-2">
          <div className="hl-skeleton" style={{ width: '28px', height: '28px', borderRadius: '7px' }} />
          <div className="hl-skeleton" style={{ width: '100px', height: '22px' }} />
        </div>
        <div className="d-flex align-items-center gap-2">
          <div className="hl-skeleton rounded-circle" style={{ width: '32px', height: '32px' }} />
        </div>
      </nav>

      <div className="d-flex flex-grow-1">
        {/* Desktop Sidebar Skeleton */}
        <aside
          className="d-none d-lg-flex flex-column justify-content-between bg-white border-end p-3"
          style={{ width: '240px', position: 'sticky', top: '55px', height: 'calc(100vh - 55px)' }}
        >
          <div className="d-grid gap-2">
            <div className="hl-skeleton mb-2" style={{ width: '50px', height: '12px' }} />
            {Array.from({ length: sidebarItems }).map((_, i) => (
              <div key={i} className="hl-skeleton" style={{ width: '100%', height: '38px', borderRadius: '10px' }} />
            ))}
          </div>
          <div className="pt-3 border-top d-flex align-items-center justify-content-between gap-2">
            <div className="d-grid gap-1 flex-grow-1">
              <div className="hl-skeleton" style={{ width: '75%', height: '14px' }} />
              <div className="hl-skeleton" style={{ width: '50%', height: '11px' }} />
            </div>
            <div className="hl-skeleton rounded-3" style={{ width: '28px', height: '28px' }} />
          </div>
        </aside>

        {/* Main Content Skeleton */}
        <main className="flex-grow-1 w-100 min-w-0 p-3 p-md-4 pb-5 mb-5 mb-lg-0">
          {resolvedTab === 'overview' && (
            <div className="d-grid gap-4">
              <div className="card hl-card p-4">
                <div className="hl-skeleton mb-2" style={{ width: '130px', height: '24px', borderRadius: '999px' }} />
                <div className="hl-skeleton mb-2" style={{ width: '220px', height: '28px' }} />
                <div className="hl-skeleton" style={{ width: '180px', height: '14px' }} />
              </div>
              <div className="row g-3 g-md-4">
                <div className="col-12 col-lg-6">
                  <div className="card hl-card p-4 d-grid gap-3">
                    <div className="hl-skeleton" style={{ width: '140px', height: '20px' }} />
                    <div className="hl-skeleton" style={{ width: '100%', height: '110px', borderRadius: '12px' }} />
                  </div>
                </div>
                <div className="col-12 col-lg-6">
                  <div className="card hl-card p-4 d-grid gap-3">
                    <div className="hl-skeleton" style={{ width: '140px', height: '20px' }} />
                    <div className="hl-skeleton" style={{ width: '100%', height: '110px', borderRadius: '12px' }} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {resolvedTab === 'attendance' && (
            <div className="d-grid gap-4 mx-auto" style={{ maxWidth: '680px' }}>
              <div className="card hl-card p-4 d-grid gap-3">
                <div className="hl-skeleton" style={{ width: '140px', height: '20px' }} />
                <div className="hl-skeleton" style={{ width: '100%', height: '54px', borderRadius: '12px' }} />
                <div className="hl-skeleton" style={{ width: '60%', height: '14px' }} />
              </div>
              <div className="card hl-card p-4 d-grid gap-3">
                <div className="d-flex justify-content-between align-items-center">
                  <div className="hl-skeleton" style={{ width: '160px', height: '20px' }} />
                  <div className="hl-skeleton" style={{ width: '110px', height: '32px' }} />
                </div>
                <div className="hl-skeleton" style={{ width: '100%', height: '52px', borderRadius: '10px' }} />
              </div>
            </div>
          )}

          {(resolvedTab === 'hostellers' || resolvedTab === 'requests') && (
            <div className="d-grid gap-3 mx-auto" style={{ maxWidth: '720px' }}>
              <div className="hl-skeleton" style={{ width: '100%', height: '42px', borderRadius: '10px' }} />
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="card hl-card p-3 d-flex flex-row align-items-center justify-content-between gap-3">
                  <div className="d-flex align-items-center gap-3 flex-grow-1">
                    <div className="hl-skeleton rounded-circle flex-shrink-0" style={{ width: '44px', height: '44px' }} />
                    <div className="d-grid gap-2 flex-grow-1">
                      <div className="hl-skeleton" style={{ width: '45%', height: '15px' }} />
                      <div className="hl-skeleton" style={{ width: '30%', height: '12px' }} />
                    </div>
                  </div>
                  <div className="hl-skeleton" style={{ width: '64px', height: '26px', borderRadius: '999px' }} />
                </div>
              ))}
            </div>
          )}

          {resolvedTab === 'fees' && (
            <div className="row g-4">
              <div className="col-12 col-lg-6">
                <div className="card hl-card p-4 d-grid gap-3">
                  <div className="hl-skeleton" style={{ width: '160px', height: '20px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '180px', borderRadius: '12px' }} />
                </div>
              </div>
              <div className="col-12 col-lg-6">
                <div className="card hl-card p-4 d-grid gap-3">
                  <div className="hl-skeleton" style={{ width: '100%', height: '38px', borderRadius: '10px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '72px', borderRadius: '10px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '72px', borderRadius: '10px' }} />
                </div>
              </div>
            </div>
          )}

          {(resolvedTab === 'profile' || resolvedTab === 'settings') && (
            <div className="row g-4">
              <div className="col-12 col-lg-6">
                <div className="card hl-card p-4 d-grid gap-3">
                  <div className="hl-skeleton mx-auto rounded-circle" style={{ width: '88px', height: '88px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '36px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '36px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '36px' }} />
                </div>
              </div>
              <div className="col-12 col-lg-6">
                <div className="card hl-card p-4 d-grid gap-3">
                  <div className="hl-skeleton" style={{ width: '150px', height: '20px' }} />
                  <div className="hl-skeleton" style={{ width: '100%', height: '120px', borderRadius: '12px' }} />
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Bottom Nav Skeleton */}
      <nav className="d-flex d-lg-none fixed-bottom bg-white border-top py-2 px-3 justify-content-around">
        {Array.from({ length: mobileItems }).map((_, i) => (
          <div key={i} className="hl-skeleton" style={{ width: '36px', height: '28px', borderRadius: '8px' }} />
        ))}
      </nav>
    </div>
  )
}
