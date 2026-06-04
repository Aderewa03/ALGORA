import { useMemo } from 'react'
import './AmbientBackground.css'

const GLYPH_SETS = {
  general:  ['{ }', '[ ]', '< >', '0', '1', 'O(n)', 'O(log n)', 'λ', '42', '7', '●', '→', '⇄', '≤', '3', '12'],
  sorting:  ['<', '>', '≤', '≥', '⇄', '▁', '▃', '▅', '▇', '3', '7', '12', '42', 'i++', '●', 'swap'],
  maze:     ['▦', '◍', '●', '↑', '↓', '←', '→', 'BFS', 'DFS', 'queue', 'stack', '·', '◌', '✶'],
  treasure: ['◆', '◇', '◈', '$', 'kg', '0/1', 'Σ', 'max', '♦', '24', '15', '●', 'w', 'v', '+'],
}

const ACCENTS = ['amb-glyph--purple', 'amb-glyph--teal', 'amb-glyph--amber']

function buildGlyphs(variant, count) {
  const pool = GLYPH_SETS[variant] || GLYPH_SETS.general
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    char: pool[Math.floor(Math.random() * pool.length)],
    accent: ACCENTS[i % ACCENTS.length],
    left: (Math.random() * 94 + 2).toFixed(1) + '%',
    size: (Math.random() * 1.5 + 0.8).toFixed(2) + 'rem',
    duration: (Math.random() * 8 + 8).toFixed(1) + 's',
    delay: (Math.random() * 9).toFixed(1) + 's',
  }))
}

export default function AmbientBackground({ variant = 'general', count = 18 }) {
  // useMemo so glyphs are randomised once per variant, not on every re-render
  const glyphs = useMemo(() => buildGlyphs(variant, count), [variant, count])

  return (
    <div className="amb" aria-hidden="true">
      <div className="amb-aurora amb-aurora--purple" />
      <div className="amb-aurora amb-aurora--teal" />
      <div className="amb-aurora amb-aurora--amber" />
      <div className="amb-glyphs">
        {glyphs.map((g) => (
          <span
            key={g.id}
            className={`amb-glyph ${g.accent}`}
            style={{
              left: g.left,
              fontSize: g.size,
              animationDuration: g.duration,
              animationDelay: g.delay,
            }}
          >
            {g.char}
          </span>
        ))}
      </div>
    </div>
  )
}