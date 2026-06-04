// MazeMetrics.jsx
// Displays performance metrics for both BFS and DFS side by side.
//
// This component is purely presentational — it receives the metrics from
// the parent and renders them. It also highlights which algorithm "won"
// each category (fewer nodes visited, shorter path, faster time).
//
// Why this matters for the project: this panel is the QUANTITATIVE side
// of ALGORA's comparison. The Canvas shows the BEHAVIORAL difference
// (waves vs snake), and this panel shows the MEASURABLE difference
// (numbers don't lie). Both are needed for a complete comparison.

export default function MazeMetrics({ bfsMetrics, dfsMetrics }) {
  // Determine winners for each category.
  // For nodesVisited: fewer is "better" (more efficient exploration)
  // For pathLength: shorter is "better" (more optimal solution)
  // For timeMs: faster is "better"
  //
  // Note: "winner" here is relative — there's no absolute right answer.
  // BFS will almost always win pathLength. DFS will often win nodesVisited
  // and time. This is the trade-off the game is teaching.

  const getWinner = (bfsValue, dfsValue, lowerIsBetter = true) => {
    if (bfsValue == null || dfsValue == null) return null;
    if (bfsValue === dfsValue) return 'tie';
    if (lowerIsBetter) {
      return bfsValue < dfsValue ? 'bfs' : 'dfs';
    }
    return bfsValue > dfsValue ? 'bfs' : 'dfs';
  };

  const nodesWinner = getWinner(bfsMetrics?.nodesVisited, dfsMetrics?.nodesVisited);
  const pathWinner = getWinner(bfsMetrics?.pathLength, dfsMetrics?.pathLength);
  const timeWinner = getWinner(bfsMetrics?.timeMs, dfsMetrics?.timeMs);

  const formatNumber = (n) => (n == null ? '—' : n.toLocaleString());
  const formatTime = (n) => (n == null ? '—' : `${n.toFixed(3)} ms`);

  return (
    <div
      style={{
        background: '#161922',
        borderRadius: '12px',
        border: '1px solid #2a2d3a',
        padding: '20px',
      }}
    >
      <h3
        style={{
          margin: '0 0 16px 0',
          color: '#e5e7eb',
          fontSize: '16px',
          fontWeight: '600',
        }}
      >
        Performance Metrics
      </h3>

      {/* Header row with algorithm labels */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1.4fr 1fr 1fr',
          gap: '12px',
          paddingBottom: '12px',
          borderBottom: '1px solid #2a2d3a',
          marginBottom: '12px',
        }}
      >
        <div style={{ color: '#6b7280', fontSize: '12px', fontWeight: '500' }}>
          METRIC
        </div>
        <div
          style={{
            color: '#2dd4bf',
            fontSize: '12px',
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          BFS
        </div>
        <div
          style={{
            color: '#7c6ff7',
            fontSize: '12px',
            fontWeight: '600',
            textAlign: 'center',
          }}
        >
          DFS
        </div>
      </div>

      <MetricRow
        label="Nodes Visited"
        bfsValue={formatNumber(bfsMetrics?.nodesVisited)}
        dfsValue={formatNumber(dfsMetrics?.nodesVisited)}
        winner={nodesWinner}
      />
      <MetricRow
        label="Path Length"
        bfsValue={formatNumber(bfsMetrics?.pathLength)}
        dfsValue={formatNumber(dfsMetrics?.pathLength)}
        winner={pathWinner}
      />
      <MetricRow
        label="Time"
        bfsValue={formatTime(bfsMetrics?.timeMs)}
        dfsValue={formatTime(dfsMetrics?.timeMs)}
        winner={timeWinner}
      />
    </div>
  );
}

/**
 * Single row in the metrics table.
 * Highlights the winning value with the corresponding algorithm color.
 */
function MetricRow({ label, bfsValue, dfsValue, winner }) {
  const bfsHighlighted = winner === 'bfs';
  const dfsHighlighted = winner === 'dfs';

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1.4fr 1fr 1fr',
        gap: '12px',
        padding: '10px 0',
        alignItems: 'center',
      }}
    >
      <div style={{ color: '#9ca3af', fontSize: '13px' }}>{label}</div>

      <div
        style={{
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: bfsHighlighted ? '700' : '500',
          color: bfsHighlighted ? '#2dd4bf' : '#e5e7eb',
          background: bfsHighlighted ? 'rgba(45, 212, 191, 0.1)' : 'transparent',
          padding: '6px 8px',
          borderRadius: '6px',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {bfsValue}
      </div>

      <div
        style={{
          textAlign: 'center',
          fontSize: '14px',
          fontWeight: dfsHighlighted ? '700' : '500',
          color: dfsHighlighted ? '#7c6ff7' : '#e5e7eb',
          background: dfsHighlighted ? 'rgba(124, 111, 247, 0.1)' : 'transparent',
          padding: '6px 8px',
          borderRadius: '6px',
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {dfsValue}
      </div>
    </div>
  );
}