// MazeControls.jsx
// The control panel for the maze game.
//
// Purely presentational — receives callbacks from MazeGame and calls them
// on user interaction. Holds no game state of its own.

import './MazeControls.css';

export default function MazeControls({
  difficulty,
  onDifficultyChange,
  onGenerate,
  onStart,
  onReset,
  speed,
  onSpeedChange,
  isRacing,
  canStart,
}) {
  const difficulties = [
    { value: 'easy', label: 'Easy', size: '15×15' },
    { value: 'medium', label: 'Medium', size: '21×21' },
    { value: 'hard', label: 'Hard', size: '31×31' },
  ];

  return (
    <div className="mc-panel">
      {/* Difficulty selector */}
      <div>
        <label className="mc-label">Difficulty</label>
        <div className="mc-difficulty">
          {difficulties.map((diff) => (
            <button
              key={diff.value}
              onClick={() => onDifficultyChange(diff.value)}
              disabled={isRacing}
              className={`mc-diff-btn ${difficulty === diff.value ? 'active' : ''}`}
            >
              <div className="mc-diff-label">{diff.label}</div>
              <div className="mc-diff-size">{diff.size}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Action buttons */}
      <div className="mc-actions">
        <button onClick={onGenerate} disabled={isRacing} className="mc-btn mc-btn-secondary">
          New Maze
        </button>

        <button
          onClick={onStart}
          disabled={isRacing || !canStart}
          className="mc-btn mc-btn-start"
        >
          {isRacing ? 'Racing...' : 'Start Race'}
        </button>

        <button onClick={onReset} disabled={isRacing} className="mc-btn mc-btn-secondary">
          Reset
        </button>
      </div>

      {/* Speed slider */}
      <div>
        <label className="mc-label mc-label-row">
          <span>Animation Speed</span>
          <span className="mc-speed-tag">
            {speed <= 10 ? 'Fast' : speed <= 50 ? 'Medium' : 'Slow'}
          </span>
        </label>
        <input
          type="range"
          min="2"
          max="150"
          step="2"
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="mc-slider"
        />
        <div className="mc-slider-range">
          <span>2ms</span>
          <span>150ms</span>
        </div>
      </div>
    </div>
  );
}