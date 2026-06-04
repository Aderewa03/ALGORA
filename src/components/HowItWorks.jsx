import { useState } from 'react'
import './HowItWorks.css'

// Tracks, per browser session, which game's explainer has been seen.
// No storage/backend — just an in-memory set that resets on full reload.
const seen = new Set()

export default function HowItWorks({ gameKey, accent = 'purple', algos, watch, winner }) {
  // Open the first time this game's explainer is shown this session; collapsed after.
  const [open, setOpen] = useState(() => !seen.has(gameKey))

  const toggle = () => {
    seen.add(gameKey)
    setOpen((o) => !o)
  }

  return (
    <div className={`hiw hiw--${accent} ${open ? 'hiw--open' : ''}`}>
      <button className="hiw-toggle" onClick={toggle} aria-expanded={open}>
        <span className="hiw-toggle-label">
          <span className="hiw-info">i</span> How this works
        </span>
        <span className="hiw-chevron">{open ? '⌃' : '⌄'}</span>
      </button>

      {open && (
        <div className="hiw-body">
          {algos.map((a) => (
            <p key={a.name} className="hiw-algo">
              <span className="hiw-algo-name">{a.name}</span> {a.text}
            </p>
          ))}
          <div className="hiw-meta">
            <p><span className="hiw-meta-label">Watch</span> {watch}</p>
            <p><span className="hiw-meta-label">Winner</span> {winner}</p>
          </div>
        </div>
      )}
    </div>
  )
}