import './TreasureVisualizer.css';

/**
 * TreasureVisualizer — Pure presentational component.
 * Receives current state snapshots for both algorithms and renders them
 * side-by-side. Does NOT manage animation timing — that's TreasureGame.jsx's job.
 */

// ─────────────────────────────────────────────
// Treasure Card — one item in the treasure list
// ─────────────────────────────────────────────
function TreasureCard({ item, state, side }) {
  // state: 'idle' | 'considering' | 'taken' | 'skipped'

  let cardClass = 'tv-card';
  if (state === 'considering') cardClass += ' tv-card--considering';
  if (state === 'taken') cardClass += ` tv-card--taken-${side}`;
  if (state === 'skipped') cardClass += ' tv-card--skipped';

  return (
    <div className={cardClass}>
      <div className="tv-card-emoji">{item.emoji}</div>
      <div className="tv-card-name">{item.name}</div>
      <div className="tv-card-stats">
        <span className="tv-card-stat tv-card-stat--weight">{item.weight}kg</span>
        <span className="tv-card-stat tv-card-stat--value">{item.value}g</span>
      </div>

      {state === 'taken' && (
        <div className={`tv-card-badge tv-card-badge--check-${side}`}>✓</div>
      )}
      {state === 'skipped' && (
        <div className="tv-card-badge tv-card-badge--skip">✕</div>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// Backpack — taken items + capacity bar
// ─────────────────────────────────────────────
function Backpack({ items, takenIds, currentWeight, currentValue, capacity, side }) {
  const takenItems = items.filter(item => takenIds.includes(item.id));
  const fillPercent = Math.min((currentWeight / capacity) * 100, 100);

  return (
    <div className="tv-backpack">
      <div className="tv-backpack-header">
        <div className="tv-backpack-title">
          <span className="tv-backpack-icon">🎒</span>
          <span className="tv-backpack-label">Backpack</span>
        </div>
        <div className="tv-backpack-gold">{currentValue} gold</div>
      </div>

      <div className="tv-backpack-bar-wrap">
        <div className="tv-backpack-bar-labels">
          <span>Weight</span>
          <span>{currentWeight} / {capacity} kg</span>
        </div>
        <div className="tv-backpack-bar-track">
          <div
            className={`tv-backpack-bar-fill tv-backpack-bar-fill--${side}`}
            style={{ width: `${fillPercent}%` }}
          />
        </div>
      </div>

      <div className="tv-backpack-items">
        {takenItems.length === 0 ? (
          <span className="tv-backpack-empty">Empty...</span>
        ) : (
          takenItems.map(item => (
            <span
              key={item.id}
              className="tv-backpack-item-emoji"
              title={`${item.name} (${item.value}g)`}
            >
              {item.emoji}
            </span>
          ))
        )}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// DP Table — the iconic grid that fills cell by cell
// ─────────────────────────────────────────────
function DPTable({ table, currentCell, backtrackCell }) {
  if (!table || table.length === 0) {
    return (
      <div className="tv-dp-table-wrap">
        <div className="tv-dp-table-header">
          <span className="tv-dp-table-title">DP Strategy Table</span>
        </div>
        <div className="tv-dp-table-hint">Table will appear when the race starts...</div>
      </div>
    );
  }

  return (
    <div className="tv-dp-table-wrap">
      <div className="tv-dp-table-header">
        <span className="tv-dp-table-title">DP Strategy Table</span>
      </div>
      <div className="tv-dp-table-hint">
        Each cell asks: "with these items + this capacity, what's the most gold?"
      </div>
      <div className="tv-dp-table-scroll">
        <table className="tv-dp-table">
          <tbody>
            {table.map((row, i) => (
              <tr key={i}>
                {row.map((cellValue, w) => {
                  const isCurrent = currentCell && currentCell.row === i && currentCell.col === w;
                  const isBacktrack = backtrackCell && backtrackCell.row === i && backtrackCell.col === w;
                  const isFilled = cellValue > 0;

                  let cellClass = 'tv-dp-cell';
                  if (isFilled) cellClass += ' tv-dp-cell--filled';
                  if (isCurrent) cellClass += ' tv-dp-cell--current';
                  if (isBacktrack) cellClass += ' tv-dp-cell--backtrack';

                  return <td key={w} className={cellClass}>{cellValue}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Algorithm Panel — one side of the split screen
// ─────────────────────────────────────────────
function AlgorithmPanel({ title, subtitle, side, items, state, capacity, showTable = false }) {
  const getItemState = (itemId) => {
    if (state.takenIds?.includes(itemId)) return 'taken';
    if (state.consideringId === itemId || state.currentItemId === itemId) return 'considering';
    if (state.skippedIds?.includes(itemId)) return 'skipped';
    return 'idle';
  };

  return (
    <div className={`tv-panel tv-panel--${side}`}>
      <div className="tv-panel-header">
        <div>
          <h3 className="tv-panel-title">{title}</h3>
          <p className="tv-panel-subtitle">{subtitle}</p>
        </div>
        <div className="tv-panel-score">
          <div className="tv-panel-score-value">{state.currentValue || 0}</div>
          <div className="tv-panel-score-label">gold</div>
        </div>
      </div>

      <div>
        <div className="tv-section-label">Treasures</div>
        <div className="tv-treasure-grid">
          {items.map(item => (
            <TreasureCard
              key={item.id}
              item={item}
              state={getItemState(item.id)}
              side={side}
            />
          ))}
        </div>
      </div>

      {showTable && (
        <DPTable
          table={state.table}
          currentCell={state.currentCell}
          backtrackCell={state.backtrackCell}
        />
      )}

      <Backpack
        items={items}
        takenIds={state.takenIds || []}
        currentWeight={state.currentWeight || 0}
        currentValue={state.currentValue || 0}
        capacity={capacity}
        side={side}
      />

      <div className={`tv-status tv-status--${side}`}>
        {state.message || 'Waiting...'}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Visualizer Component
// ─────────────────────────────────────────────
export default function TreasureVisualizer({
  items,
  capacity,
  greedyState,
  dpState,
}) {
  return (
    <div className="tv-root">
      <div className="tv-topbar">
        <div className="tv-topbar-title">
          <span className="tv-topbar-icon">🗺️</span>
          <div>
            <h2 className="tv-topbar-heading">Treasure Collection</h2>
            <p className="tv-topbar-subtitle">Greedy vs Dynamic Programming</p>
          </div>
        </div>
        <div className="tv-capacity-badge">
          <div className="tv-capacity-label">Backpack Capacity</div>
          <div className="tv-capacity-value">{capacity} kg</div>
        </div>
      </div>

      <div className="tv-panels">
        <AlgorithmPanel
          title="Greedy"
          subtitle="Highest ratio first"
          side="greedy"
          items={items}
          state={greedyState}
          capacity={capacity}
        />
        <AlgorithmPanel
          title="Dynamic Programming"
          subtitle="Explores all combinations"
          side="dp"
          items={items}
          state={dpState}
          capacity={capacity}
          showTable={true}
        />
      </div>
    </div>
  );
}