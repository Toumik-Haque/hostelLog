import { useState, useRef, useEffect } from 'react'

export default function ModernSelect({ value, onChange, options, placeholder = 'Select...' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    return () => document.removeEventListener('mousedown', handleOutside)
  }, [])

  const selected = options.find((o) => o.value === value)

  return (
    <div className="position-relative" ref={ref}>
      <button
        type="button"
        className="form-control d-flex align-items-center justify-content-between text-start"
        onClick={() => setOpen((o) => !o)}
      >
        <span className={selected ? 'text-dark fw-medium' : 'text-muted'}>
          {selected ? selected.label : placeholder}
        </span>
        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="text-secondary" viewBox="0 0 16 16">
          <path fillRule="evenodd" d="M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708"/>
        </svg>
      </button>

      {open && (
        <div
          className="card hl-card position-absolute start-0 w-100 mt-1 p-2 shadow-lg overflow-auto"
          style={{ maxHeight: '220px', zIndex: 1050 }}
        >
          <div className="d-grid gap-1">
            {options.map((o) => (
              <button
                key={o.value}
                type="button"
                className={`btn btn-sm text-start rounded-3 px-3 py-2 fw-semibold ${value === o.value ? 'bg-official' : 'btn-light border-0 text-secondary'}`}
                onClick={() => {
                  onChange(o.value)
                  setOpen(false)
                }}
              >
                {o.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
