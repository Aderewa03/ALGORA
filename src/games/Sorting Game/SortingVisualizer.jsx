// ============================================
// ALGORA — SortingVisualizer
// Renders one algorithm's sorting animation
// Farm field theme — bars sorted by weight
// ============================================

import './SortingVisualizer.css'

function SortingVisualizer({ algorithmName, steps, isPlaying, speed, currentStep }) {
  const frame = steps[currentStep] || null
  const animals = frame ? frame.array : []

  const maxValue = animals.reduce((max, a) => Math.max(max, a.value), 1)

  const highlightIndices = frame ? frame.indices : []
  const stepType = frame ? frame.type : null

  return (
    <div className="sorting-visualizer">
      <div className="visualizer-header">
        <h3 className="algorithm-name">{algorithmName}</h3>
        <span className={`step-badge ${stepType || ''}`}>
          {stepType === 'compare' && '👀 Comparing'}
          {stepType === 'swap' && '🔄 Swapping'}
          {stepType === 'pivot' && '📌 Pivot'}
          {stepType === 'sorted' && '✅ Sorted'}
          {!stepType && '⏳ Waiting'}
        </span>
      </div>

      <div className="field-area">
        <div className="field-bg">
          <div className="grass-layer grass-back"></div>
          <div className="grass-layer grass-front"></div>
        </div>

        <div className="bars-container">
          {animals.map((animal, index) => {
            const barHeight = (animal.value / maxValue) * 100
            const isHighlighted = highlightIndices.includes(index)

            let barClass = 'bar'
            if (isHighlighted && stepType === 'compare') barClass += ' comparing'
            if (isHighlighted && stepType === 'swap') barClass += ' swapping'
            if (isHighlighted && stepType === 'pivot') barClass += ' pivot'
            if (isHighlighted && stepType === 'sorted') barClass += ' sorted'

            return (
              <div key={index} className="bar-wrapper">
                <div
                  className={barClass}
                  style={{ height: `${barHeight}%` }}
                >
                  <span className="bar-value">{animal.label}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      <div className="sort-direction">
        <span>Lighter</span>
        <span className="direction-arrow">→ → →</span>
        <span>Heavier</span>
      </div>
    </div>
  )
}

export default SortingVisualizer