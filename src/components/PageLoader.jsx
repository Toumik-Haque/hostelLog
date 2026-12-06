export default function PageLoader({ label = 'Loading...' }) {
  return (
    <div className="min-vh-100 hl-auth-bg d-flex flex-column align-items-center justify-content-center p-4">
      <div className="d-flex flex-column align-items-center text-center">
        <div className="d-inline-flex align-items-center gap-2 mb-3 hl-loader-logo">
          <img src="/favicon.png" alt="hostelLog" style={{ height: '36px', width: '36px', borderRadius: '9px' }} />
          <span className="fw-bold fs-3" style={{ lineHeight: 1 }}>
            <span style={{ color: '#210064' }}>hostel</span>
            <span style={{ color: '#8c52ff' }}>Log</span>
          </span>
        </div>
        <div className="hl-loader-track rounded-pill overflow-hidden mb-2">
          <div className="hl-loader-bar rounded-pill" />
        </div>
        <small className="text-muted fw-medium">{label}</small>
      </div>
    </div>
  )
}
