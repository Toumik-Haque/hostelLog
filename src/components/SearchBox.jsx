import { useRef } from 'react'

// A search field with its icon, and a button to empty it once something is typed
export default function SearchBox({ value, onChange, placeholder, className = '' }) {
  const input = useRef(null)
  return (
    <div className={`hl-search ${className}`} role="search">
      <svg width="18" height="18" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="9" cy="9" r="6" /><path d="m13.5 13.5 4 4" /></svg>
      <input
        ref={input}
        type="search"
        placeholder={placeholder}
        aria-label={placeholder}
        autoComplete="off"
        enterKeyHint="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          // Enter hides the phone keyboard, so the results can be seen
          if (e.key === 'Enter') e.currentTarget.blur()
          if (e.key === 'Escape') onChange('')
        }}
      />
      {value && (
        <button type="button" aria-label="Clear search" onClick={() => { onChange(''); input.current?.focus() }}>
          <svg width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><path d="m3.5 3.5 9 9m0-9-9 9" /></svg>
        </button>
      )}
    </div>
  )
}
