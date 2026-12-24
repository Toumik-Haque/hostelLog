// hostelLog logo: icon + wordmark.
// Everything is sized in em, so a font-size class scales the whole logo together.
// The icon is slightly taller than the wordmark so the two read as the same height.
export default function BrandLogo({ className = 'fs-5' }) {
  return (
    <span className={`d-inline-flex align-items-center text-nowrap fw-bold ${className}`} style={{ lineHeight: 1, gap: '0.3em' }}>
      <img src="/favicon.png" alt="" style={{ height: '1.2em', width: '1.2em', flexShrink: 0 }} />
      <span>
        <span style={{ color: '#210064' }}>hostel</span>
        <span style={{ color: '#8c52ff' }}>Log</span>
      </span>
    </span>
  )
}
