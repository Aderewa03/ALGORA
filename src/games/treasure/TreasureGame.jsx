import { useState, useEffect, useMemo, useRef } from 'react';
import TreasureVisualizer from './TreasureVisualizer';
import { greedyKnapsack } from '../../algorithms/greedy';
import { dpKnapsack } from '../../algorithms/dp';
import { generateTreasures } from '../../utils/treasureGenerator';
import ComparisonChart from '../../components/ComparisonChart';
import './TreasureGame.css';

const TICK_INTERVAL_MS = 180;

const DIFFICULTY_MULTIPLIERS = {
  easy:   1,
  medium: 2,
  hard:   3,
};

function buildGreedySnapshot(steps, currentIndex) {
  const snapshot = {
    takenIds: [],
    skippedIds: [],
    consideringId: null,
    currentWeight: 0,
    currentValue: 0,
    message: 'Ready...',
    phase: 'idle',
  };

  if (!steps || currentIndex < 0) return snapshot;

  for (let i = 0; i <= currentIndex && i < steps.length; i++) {
    const step = steps[i];

    if (step.type === 'sort') {
      snapshot.message = step.message;
    } else if (step.type === 'consider') {
      snapshot.consideringId = step.itemId;
      snapshot.message = step.message;
    } else if (step.type === 'take') {
      snapshot.takenIds = step.takenIds;
      snapshot.currentWeight = step.currentWeight;
      snapshot.currentValue = step.currentValue;
      snapshot.consideringId = null;
      snapshot.message = step.message;
    } else if (step.type === 'skip') {
      snapshot.skippedIds = [...snapshot.skippedIds, step.itemId];
      snapshot.consideringId = null;
      snapshot.message = step.message;
    } else if (step.type === 'done') {
      snapshot.takenIds = step.takenIds;
      snapshot.currentWeight = step.finalWeight;
      snapshot.currentValue = step.finalValue;
      snapshot.consideringId = null;
      snapshot.message = step.message;
      snapshot.phase = 'done';
    }
  }

  return snapshot;
}

function buildDPSnapshot(steps, currentIndex, itemCount, capacity) {
  const table = Array.from({ length: itemCount + 1 }, () =>
    Array(capacity + 1).fill(0)
  );

  const snapshot = {
    table,
    currentCell: null,
    backtrackCell: null,
    takenIds: [],
    currentItemId: null,
    currentWeight: 0,
    currentValue: 0,
    message: 'Ready...',
    phase: 'idle',
  };

  if (!steps || currentIndex < 0) return snapshot;

  for (let i = 0; i <= currentIndex && i < steps.length; i++) {
    const step = steps[i];

    if (step.type === 'init') {
      snapshot.message = step.message;
    } else if (step.type === 'fill') {
      snapshot.table[step.row][step.col] = step.value;
      snapshot.currentCell = { row: step.row, col: step.col };
      snapshot.currentItemId = step.itemId;
      snapshot.message = step.message;
      snapshot.currentValue = step.value;
    } else if (step.type === 'table-complete') {
      snapshot.currentCell = null;
      snapshot.currentValue = step.finalValue;
      snapshot.message = step.message;
    } else if (step.type === 'backtrack') {
      snapshot.backtrackCell = { row: step.row, col: step.col };
      snapshot.takenIds = step.takenIds;
      snapshot.currentItemId = step.itemId;
      snapshot.message = step.message;
    } else if (step.type === 'done') {
      snapshot.backtrackCell = null;
      snapshot.currentItemId = null;
      snapshot.takenIds = step.takenIds;
      snapshot.currentWeight = step.finalWeight;
      snapshot.currentValue = step.finalValue;
      snapshot.message = step.message;
      snapshot.phase = 'done';
    }
  }

  return snapshot;
}

export default function TreasureGame() {
  const [difficulty, setDifficulty] = useState('easy');
  const [round, setRound] = useState(null);
  const [phase, setPhase] = useState('setup');
  const [greedyResult, setGreedyResult] = useState(null);
  const [dpResult, setDpResult] = useState(null);
  const [greedyStepIndex, setGreedyStepIndex] = useState(-1);
  const [dpStepIndex, setDpStepIndex] = useState(-1);
  const [predictedWinner, setPredictedWinner] = useState(null);
  const [guessedValue, setGuessedValue] = useState('');
  const [score, setScore] = useState(0);
  const [lastRoundPoints, setLastRoundPoints] = useState(null);
  const tickIntervalRef = useRef(null);

  const greedyState = useMemo(
    () => buildGreedySnapshot(greedyResult?.steps, greedyStepIndex),
    [greedyResult, greedyStepIndex]
  );

  const dpState = useMemo(
    () => buildDPSnapshot(
      dpResult?.steps,
      dpStepIndex,
      round?.items.length || 0,
      round?.capacity || 0
    ),
    [dpResult, dpStepIndex, round]
  );

  const startNewRound = (diff = difficulty) => {
    const newRound = generateTreasures(diff);
    const greedyRun = greedyKnapsack(newRound.items, newRound.capacity);
    const dpRun = dpKnapsack(newRound.items, newRound.capacity);

    setRound(newRound);
    setGreedyResult(greedyRun);
    setDpResult(dpRun);
    setGreedyStepIndex(-1);
    setDpStepIndex(-1);
    setPredictedWinner(null);
    setGuessedValue('');
    setLastRoundPoints(null);
    setPhase('predict');
  };

  const startRace = () => {
    setGreedyStepIndex(0);
    setDpStepIndex(0);
    setPhase('playing');
  };

  useEffect(() => {
    if (phase !== 'playing') return;
    if (!greedyResult || !dpResult) return;

    tickIntervalRef.current = setInterval(() => {
      let greedyDone = false;
      let dpDone = false;

      setGreedyStepIndex(prev => {
        if (prev >= greedyResult.steps.length - 1) {
          greedyDone = true;
          return prev;
        }
        return prev + 1;
      });

      setDpStepIndex(prev => {
        if (prev >= dpResult.steps.length - 1) {
          dpDone = true;
          return prev;
        }
        return prev + 1;
      });

      if (greedyDone && dpDone) {
        clearInterval(tickIntervalRef.current);
        setTimeout(() => setPhase('finished'), 600);
      }
    }, TICK_INTERVAL_MS);

    return () => {
      if (tickIntervalRef.current) clearInterval(tickIntervalRef.current);
    };
  }, [phase, greedyResult, dpResult]);

  useEffect(() => {
    if (phase !== 'finished') return;
    if (!greedyResult || !dpResult) return;

    const multiplier = DIFFICULTY_MULTIPLIERS[difficulty];
    let points = 0;

    const actualWinner =
      dpResult.finalValue > greedyResult.finalValue ? 'dp'
      : greedyResult.finalValue > dpResult.finalValue ? 'greedy'
      : 'tie';

    if (predictedWinner === actualWinner) {
      points += 50 * multiplier;
    }

    const guess = parseInt(guessedValue, 10);
    if (!isNaN(guess)) {
      const diff = Math.abs(guess - dpResult.finalValue);
      if (diff === 0) points += 100 * multiplier;
      else if (diff <= 5) points += 60 * multiplier;
      else if (diff <= 15) points += 30 * multiplier;
      else if (diff <= 30) points += 10 * multiplier;
    }

    setLastRoundPoints(points);
    setScore(s => s + points);
  }, [phase]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    startNewRound('easy');
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const renderPhaseOverlay = () => {
    if (phase === 'predict') {
      const options = [
        { key: 'greedy', label: 'Greedy Wins' },
        { key: 'tie',    label: "It's a Tie" },
        { key: 'dp',     label: 'DP Wins' },
      ];

      return (
        <div className="tg-predict">
          <h3 className="tg-predict-title">🔮 Make Your Prediction</h3>
          <p className="tg-predict-subtitle">
            Study the treasures below. Which algorithm will collect more gold?
          </p>

          <div className="tg-predict-options">
            {options.map(opt => {
              let className = `tg-predict-option tg-predict-option--${opt.key}`;
              if (predictedWinner === opt.key) className += ' tg-predict-option--selected';
              return (
                <button
                  key={opt.key}
                  onClick={() => setPredictedWinner(opt.key)}
                  className={className}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <div className="tg-predict-guess">
            <label className="tg-predict-guess-label">
              Guess the optimal gold value (bonus points!)
            </label>
            <input
              type="number"
              value={guessedValue}
              onChange={(e) => setGuessedValue(e.target.value)}
              placeholder="e.g. 90"
              className="tg-predict-guess-input"
            />
          </div>

          <button
            onClick={startRace}
            disabled={!predictedWinner}
            className={`tg-predict-start ${predictedWinner ? 'tg-predict-start--ready' : ''}`}
          >
            Start the Race ▶
          </button>
        </div>
      );
    }

    if (phase === 'finished') {
      const actualWinner =
        dpResult.finalValue > greedyResult.finalValue ? 'dp'
        : greedyResult.finalValue > dpResult.finalValue ? 'greedy'
        : 'tie';
      const correct = predictedWinner === actualWinner;

      return (
        <div className={`tg-finished tg-finished--${correct ? 'correct' : 'wrong'}`}>
          <div className="tg-finished-header">
            <h3 className="tg-finished-title">
              {correct ? '🎉 Correct Prediction!' : '🤔 Not Quite'}
            </h3>
            <div>
              <div className="tg-finished-points-label">Points earned</div>
              <div className="tg-finished-points-value">+{lastRoundPoints}</div>
            </div>
          </div>

          <div className="tg-finished-stats">
            <div className="tg-stat-card tg-stat-card--greedy">
              <div className="tg-stat-label">Greedy</div>
              <div className="tg-stat-value">{greedyResult.finalValue} gold</div>
              <div className="tg-stat-meta">{greedyResult.steps.length} steps</div>
            </div>
            <div className="tg-stat-card tg-stat-card--dp">
              <div className="tg-stat-label">DP</div>
              <div className="tg-stat-value">{dpResult.finalValue} gold</div>
              <div className="tg-stat-meta">{dpResult.steps.length} steps</div>
            </div>
          </div>

          {/* === Comparison Chart === */}
          <ComparisonChart
            title="Gold collected"
            data={[
              {
                name: 'Gold',
                Greedy: greedyResult.finalValue,
                DP: dpResult.finalValue,
              },
            ]}
            bars={[
              { key: 'Greedy', color: '#7c6ff7' },
              { key: 'DP', color: '#2dd4bf' },
            ]}
          />

          <div className="tg-finished-actions">
            <button
              onClick={() => startNewRound(difficulty)}
              className="tg-next-btn"
            >
              Next Round ↻
            </button>
          </div>
        </div>
      );
    }

    return null;
  };

  if (!round) {
    return <div className="tg-loading">Loading treasures...</div>;
  }

  return (
    <div className="tg-root">
      <div className="tg-topbar">
        <div className="tg-difficulty-group">
          {['easy', 'medium', 'hard'].map(diff => {
            let className = 'tg-difficulty-btn';
            if (difficulty === diff) className += ' tg-difficulty-btn--active';
            return (
              <button
                key={diff}
                onClick={() => {
                  setDifficulty(diff);
                  startNewRound(diff);
                }}
                disabled={phase === 'playing'}
                className={className}
              >
                {diff} ×{DIFFICULTY_MULTIPLIERS[diff]}
              </button>
            );
          })}
        </div>

        <div className="tg-score">
          <div className="tg-score-label">Score</div>
          <div className="tg-score-value">{score}</div>
        </div>
      </div>

      {renderPhaseOverlay()}

      <TreasureVisualizer
        items={round.items}
        capacity={round.capacity}
        greedyState={greedyState}
        dpState={dpState}
      />
    </div>
  );
}