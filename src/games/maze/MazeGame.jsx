// MazeGame.jsx
// The game controller for the Maze Challenge.

import { useState, useEffect, useCallback } from 'react';
import { generateMaze } from '../../utils/MazeGenerator';
import { solveBFS } from '../../algorithms/BFS';
import { solveDFS } from '../../algorithms/DFS';
import MazeCanvas from '../../components/maze/MazeCanvas';
import MazeControls from '../../components/maze/MazeControls';
import MazeMetrics from '../../components/maze/MazeMetrics';
import ComparisonChart from '../../components/ComparisonChart';
import './MazeGame.css';

const DIFFICULTY_SIZES = { easy: 15, medium: 21, hard: 31 };
const DIFFICULTY_MULTIPLIERS = { easy: 1, medium: 2, hard: 3 };
const POINTS_PER_CORRECT_PREDICTION = 50;

export default function MazeGame() {
  const [difficulty, setDifficulty] = useState('medium');
  const [grid, setGrid] = useState(null);
  const [phase, setPhase] = useState('setup');
  const [speed, setSpeed] = useState(20);

  const [bfsResult, setBfsResult] = useState(null);
  const [dfsResult, setDfsResult] = useState(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [bfsFinished, setBfsFinished] = useState(false);
  const [dfsFinished, setDfsFinished] = useState(false);

  const [nodesPrediction, setNodesPrediction] = useState(null);
  const [pathPrediction, setPathPrediction] = useState(null);
  const [score, setScore] = useState(0);
  const [lastRoundPoints, setLastRoundPoints] = useState(null);

  const generateNewMaze = useCallback(() => {
    const size = DIFFICULTY_SIZES[difficulty];
    const newGrid = generateMaze(size, size);
    setGrid(newGrid);

    setBfsResult(null);
    setDfsResult(null);
    setIsPlaying(false);
    setBfsFinished(false);
    setDfsFinished(false);
    setNodesPrediction(null);
    setPathPrediction(null);
    setLastRoundPoints(null);
    setPhase('predict');
  }, [difficulty]);

  useEffect(() => {
    generateNewMaze();
  }, [generateNewMaze]);

  const handleStartRace = () => {
    if (!grid || nodesPrediction == null || pathPrediction == null) return;

    const startCell = grid[0][0];
    const endCell = grid[grid.length - 1][grid[0].length - 1];

    const bfs = solveBFS(grid, startCell, endCell);
    const dfs = solveDFS(grid, startCell, endCell);

    setBfsResult(bfs);
    setDfsResult(dfs);
    setBfsFinished(false);
    setDfsFinished(false);
    setPhase('racing');
    setIsPlaying(true);
  };

  const handleReset = () => {
    setBfsResult(null);
    setDfsResult(null);
    setIsPlaying(false);
    setBfsFinished(false);
    setDfsFinished(false);
    setLastRoundPoints(null);
    setPhase('predict');
  };

  const handleBfsFinish = useCallback(() => {
    setBfsFinished(true);
  }, []);

  const handleDfsFinish = useCallback(() => {
    setDfsFinished(true);
  }, []);

  useEffect(() => {
    if (phase === 'racing' && bfsFinished && dfsFinished) {
      const points = calculateScore();
      setScore((prev) => prev + points);
      setLastRoundPoints(points);
      setPhase('finished');
      setIsPlaying(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bfsFinished, dfsFinished, phase]);

  const calculateScore = () => {
    if (!bfsResult || !dfsResult) return 0;

    const multiplier = DIFFICULTY_MULTIPLIERS[difficulty];
    let points = 0;

    const actualNodesWinner =
      bfsResult.metrics.nodesVisited < dfsResult.metrics.nodesVisited
        ? 'bfs'
        : bfsResult.metrics.nodesVisited > dfsResult.metrics.nodesVisited
        ? 'dfs'
        : 'tie';

    const actualPathWinner =
      bfsResult.metrics.pathLength < dfsResult.metrics.pathLength
        ? 'bfs'
        : bfsResult.metrics.pathLength > dfsResult.metrics.pathLength
        ? 'dfs'
        : 'tie';

    if (nodesPrediction === actualNodesWinner) {
      points += POINTS_PER_CORRECT_PREDICTION * multiplier;
    }
    if (pathPrediction === actualPathWinner) {
      points += POINTS_PER_CORRECT_PREDICTION * multiplier;
    }

    return points;
  };

  const handleDifficultyChange = (newDifficulty) => {
    setDifficulty(newDifficulty);
  };

  const canStart =
    phase === 'predict' && nodesPrediction != null && pathPrediction != null;
  const isRacing = phase === 'racing';

  if (!grid) {
    return <div className="maze-loading">Generating maze...</div>;
  }

  return (
    <div className="maze-game">
      {/* Score badge */}
      <div className="maze-score-wrap">
        <div className="maze-score">
          <div className="maze-score-label">SCORE</div>
          <div className="maze-score-value">{score.toLocaleString()}</div>
        </div>
      </div>

      {/* Controls up top — set up and start before watching */}
      <MazeControls
        difficulty={difficulty}
        onDifficultyChange={handleDifficultyChange}
        onGenerate={generateNewMaze}
        onStart={handleStartRace}
        onReset={handleReset}
        speed={speed}
        onSpeedChange={setSpeed}
        isRacing={isRacing}
        canStart={canStart}
      />

      {/* Prediction phase UI — above the maze: guess before you study it */}
      {phase === 'predict' && (
        <PredictionPanel
          nodesPrediction={nodesPrediction}
          pathPrediction={pathPrediction}
          onNodesPredict={setNodesPrediction}
          onPathPredict={setPathPrediction}
        />
      )}

      {/* Two maze panels side by side */}
      <div className="maze-panels">
        {/* BFS panel */}
        <div className="maze-panel bfs">
          <div className="maze-panel-title">
            <div className="maze-panel-dot" />
            <h2>BFS — Breadth-First Search</h2>
          </div>
          <MazeCanvas
            grid={grid}
            steps={bfsResult?.steps || []}
            exploreColor="#2dd4bf"
            speed={speed}
            isPlaying={isPlaying}
            onFinish={handleBfsFinish}
            maxSize={500}
          />
        </div>

        {/* DFS panel */}
        <div className="maze-panel dfs">
          <div className="maze-panel-title">
            <div className="maze-panel-dot" />
            <h2>DFS — Depth-First Search</h2>
          </div>
          <MazeCanvas
            grid={grid}
            steps={dfsResult?.steps || []}
            exploreColor="#7c6ff7"
            speed={speed}
            isPlaying={isPlaying}
            onFinish={handleDfsFinish}
            maxSize={500}
          />
        </div>
      </div>

      {/* Finished phase UI — results banner */}
      {phase === 'finished' && bfsResult && dfsResult && (
        <ResultsBanner
          bfsMetrics={bfsResult.metrics}
          dfsMetrics={dfsResult.metrics}
          nodesPrediction={nodesPrediction}
          pathPrediction={pathPrediction}
          pointsEarned={lastRoundPoints}
          difficulty={difficulty}
          onPlayAgain={generateNewMaze}
        />
      )}

      {/* Metrics at the bottom (results live here) */}
      <MazeMetrics
        bfsMetrics={bfsResult?.metrics}
        dfsMetrics={dfsResult?.metrics}
      />
    </div>
  );
}

// ───────── Prediction Panel sub-component ─────────
function PredictionPanel({
  nodesPrediction,
  pathPrediction,
  onNodesPredict,
  onPathPredict,
}) {
  return (
    <div className="maze-predict">
      <h3>Make Your Predictions</h3>
      <p className="maze-predict-sub">
        Lock in both predictions to start the race. Each correct guess earns points.
      </p>

      <PredictionRow
        question="Which algorithm will visit fewer cells?"
        value={nodesPrediction}
        onChange={onNodesPredict}
      />
      <PredictionRow
        question="Which algorithm will find the shorter path?"
        value={pathPrediction}
        onChange={onPathPredict}
      />
    </div>
  );
}

function PredictionRow({ question, value, onChange }) {
  return (
    <div className="maze-predict-row">
      <div className="maze-predict-question">{question}</div>
      <div className="maze-predict-choices">
        <button
          className={`maze-predict-btn bfs ${value === 'bfs' ? 'selected' : ''}`}
          onClick={() => onChange('bfs')}
        >
          BFS
        </button>
        <button
          className={`maze-predict-btn dfs ${value === 'dfs' ? 'selected' : ''}`}
          onClick={() => onChange('dfs')}
        >
          DFS
        </button>
      </div>
    </div>
  );
}

// ───────── Results Banner sub-component ─────────
function ResultsBanner({
  bfsMetrics,
  dfsMetrics,
  nodesPrediction,
  pathPrediction,
  pointsEarned,
  difficulty,
  onPlayAgain,
}) {
  const actualNodesWinner =
    bfsMetrics.nodesVisited < dfsMetrics.nodesVisited ? 'bfs' : 'dfs';
  const actualPathWinner =
    bfsMetrics.pathLength < dfsMetrics.pathLength ? 'bfs' : 'dfs';

  const nodesCorrect = nodesPrediction === actualNodesWinner;
  const pathCorrect = pathPrediction === actualPathWinner;

  return (
    <div className="maze-results">
      <h2>Race Complete!</h2>
      <p className="maze-results-diff">Difficulty: {difficulty.toUpperCase()}</p>

      <div className="maze-results-checks">
        <div>
          <div className="maze-check-label">FEWER CELLS PREDICTION</div>
          <div className={`maze-check-value ${nodesCorrect ? 'correct' : 'wrong'}`}>
            {nodesCorrect ? '✓ Correct' : '✗ Wrong'}
          </div>
        </div>
        <div>
          <div className="maze-check-label">SHORTER PATH PREDICTION</div>
          <div className={`maze-check-value ${pathCorrect ? 'correct' : 'wrong'}`}>
            {pathCorrect ? '✓ Correct' : '✗ Wrong'}
          </div>
        </div>
      </div>

      <div className="maze-results-points">+{pointsEarned}</div>

      {/* === Comparison Chart === */}
      <ComparisonChart
        title="Cells visited vs path length"
        data={[
          {
            name: 'Cells visited',
            BFS: bfsMetrics.nodesVisited,
            DFS: dfsMetrics.nodesVisited,
          },
          {
            name: 'Path length',
            BFS: bfsMetrics.pathLength,
            DFS: dfsMetrics.pathLength,
          },
        ]}
        bars={[
          { key: 'BFS', color: '#2dd4bf' },
          { key: 'DFS', color: '#7c6ff7' },
        ]}
      />

      <button className="maze-results-btn" onClick={onPlayAgain}>
        New Maze
      </button>
    </div>
  );
}