import { useEffect, useRef, useState } from 'react'

const MENU_WIDTH = 210

// The filters under a search bar, with the number of results. `none` is the value that means "no filter".
export default function FilterBar({ filters, none, shown, total, searching, onClear }) {
  const [open, setOpen] = useState(null) // { label, top, left }
  const opener = useRef(null)
  const filtered = searching || filters.some((f) => f.val !== none)

  // The menu is placed on the screen, so it closes when the page moves under it
  useEffect(() => {
    if (!open) return
    const close = () => setOpen(null)
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      close()
      opener.current?.focus()
    }
    window.addEventListener('scroll', close, { passive: true })
    window.addEventListener('resize', close)
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('scroll', close)
      window.removeEventListener('resize', close)
      window.removeEventListener('keydown', onKey)
    }
  }, [open])

  const toggle = (e, label) => {
    if (open?.label === label) return setOpen(null)
    opener.current = e.currentTarget
    const box = e.currentTarget.getBoundingClientRect()
    setOpen({ label, top: box.bottom + 6, left: Math.max(8, Math.min(box.left, window.innerWidth - MENU_WIDTH - 8)) })
  }

  const choose = (filter, value) => {
    filter.set(value)
    setOpen(null)
    opener.current?.focus()
  }

  return (
    <div className="hl-filterbar">
      <div className="no-scrollbar hl-filters hl-chips" role="group" aria-label="Filters">
        {filters.map((f) => {
          const active = f.val !== none
          const isOpen = open?.label === f.label
          return (
            <div key={f.label} className="flex-shrink-0">
              <button
                type="button"
                className={`hl-filter ${active ? 'is-active' : ''}`}
                aria-haspopup="menu"
                aria-expanded={isOpen}
                onClick={(e) => toggle(e, f.label)}
              >
                {active ? <span>{f.label}: <strong>{f.options.find((o) => o.value === f.val)?.text}</strong></span> : f.label}
                <svg width="10" height="10" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m2 5 6 6 6-6" /></svg>
              </button>
              {isOpen && (
                <>
                  <div className="hl-filter-backdrop" onClick={() => setOpen(null)} />
                  <div
                    className="hl-filter-menu"
                    role="menu"
                    aria-label={f.label}
                    style={{ top: open.top, left: open.left, width: MENU_WIDTH, maxHeight: `calc(100dvh - ${open.top + 8}px)` }}
                  >
                    {[{ value: none, text: 'All' }, ...f.options].map((o) => (
                      <button key={o.value} type="button" role="menuitemradio" aria-checked={f.val === o.value} onClick={() => choose(f, o.value)}>
                        {o.text}
                        {f.val === o.value && (
                          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m3 8.5 3.5 3.5L13 4.5" /></svg>
                        )}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>
      <div className="hl-filter-result">
        <span role="status">
          {filtered ? <><strong>{shown}</strong> of {total} hostellers</> : <><strong>{total}</strong> hosteller{total === 1 ? '' : 's'}</>}
        </span>
        {filtered && <button type="button" onClick={onClear}>Clear all</button>}
      </div>
    </div>
  )
}
