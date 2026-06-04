// ============================================
// ALGORA — SortingGame Controller
// Gamified: difficulty, predictions, scoring
// ============================================

import { useState, useRef, useCallback, useEffect } from 'react'
import SortingVisualizer from './SortingVisualizer'
import { bubbleSort, quickSort } from '../../algorithms/sorting'
import { generateAnimals, cloneAnimals } from '../../utils/generateAnimals'
import './SortingGame.css'
import ComparisonChart from '../../components/ComparisonChart'

// Difficulty settings
const DIFFICULTY = {
  easy: { label: 'Easy', min: 5, max: 8, emoji: '🟢' },
  medium: { label: 'Medium', min: 10, max: 15, emoji: '🟡' },
  hard: { label: 'Hard', min: 20, max: 30, emoji: '🔴' },
}

function SortingGame() {
  // === Game Phase ===
  // 'setup' → 'predict' → 'playing' → 'finished'
  const [phase, setPhase] = useState('setup')

  // === Game Settings ===
  const [difficulty, setDifficulty] = useState('easy')
  const [animalCount, setAnimalCount] = useState(6)
  const [speed, setSpeed] = useState(200)

  // === Prediction ===
  const [predictedWinner, setPredictedWinner] = useState(null)
  const [predictedSwaps, setPredictedSwaps] = useState('')

  // === Scoring ===
  const [score, setScore] = useState(0)
  const [roundScore, setRoundScore] = useState(null)
  const [round, setRound] = useState(1)

  // === Algorithm Data ===
  const [bubbleResult, setBubbleResult] = useState(null)
  const [quickResult, setQuickResult] = useState(null)
  const [initialData, setInitialData] = useState([])

  // === Animation State ===
  const [bubbleStep, setBubbleStep] = useState(0)
  const [quickStep, setQuickStep] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isFinished, setIsFinished] = useState(false)

  // === Refs ===
  const animationRef = useRef(null)
  const bubbleStepRef = useRef(0)
  const quickStepRef = useRef(0)

  // === Update animal count when difficulty changes ===
  useEffect(() => {
    const d = DIFFICULTY[difficulty]
    const mid = Math.floor((d.min + d.max) / 2)
    setAnimalCount(mid)
  }, [difficulty])

  // === Generate data (setup phase) ===
  const handleGenerate = useCallback(() => {
    if (animationRef.current) {
      clearInterval(animationRef.current)
      animationRef.current = null
    }

    const animals = generateAnimals(animalCount)
    setInitialData(animals)

    const bubbleData = cloneAnimals(animals)
    const quickData = cloneAnimals(animals)

    const bResult = bubbleSort(bubbleData)
    const qResult = quickSort(quickData)

    setBubbleResult(bResult)
    setQuickResult(qResult)
    setBubbleStep(0)
    setQuickStep(0)
    bubbleStepRef.current = 0
    quickStepRef.current = 0
    setIsPlaying(false)
    setIsFinished(false)
    setPredictedWinner(null)
    setPredictedSwaps('')
    setRoundScore(null)
    setPhase('predict')
  }, [animalCount])

  // === Start the race (after prediction) ===
  const handleStart = useCallback(() => {
    if (!bubbleResult || !quickResult) return
    if (!predictedWinner) return

    setPhase('playing')
    setIsPlaying(true)
  }, [bubbleResult, quickResult, predictedWinner])

  // === Play / Pause during animation ===
  const handlePlayPause = useCallback(() => {
    if (!bubbleResult || !quickResult) return
    setIsPlaying(prev => !prev)
  }, [bubbleResult, quickResult])

  // === Animation Loop ===
  useEffect(() => {
    if (!isPlaying || !bubbleResult || !quickResult) {
      if (animationRef.current) {
        clearInterval(animationRef.current)
        animationRef.current = null
      }
      return
    }

    const bubbleTotal = bubbleResult.steps.length
    const quickTotal = quickResult.steps.length

    animationRef.current = setInterval(() => {
      const bubbleDone = bubbleStepRef.current >= bubbleTotal - 1
      const quickDone = quickStepRef.current >= quickTotal - 1

      if (!bubbleDone) {
        bubbleStepRef.current += 1
        setBubbleStep(bubbleStepRef.current)
      }

      if (!quickDone) {
        quickStepRef.current += 1
        setQuickStep(quickStepRef.current)
      }

      if (bubbleDone && quickDone) {
        clearInterval(animationRef.current)
        animationRef.current = null
        setIsPlaying(false)
        setIsFinished(true)
        setPhase('finished')
      }
    }, speed)

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current)
        animationRef.current = null
      }
    }
  }, [isPlaying, speed, bubbleResult, quickResult])

  // === Calculate score when finished ===
  useEffect(() => {
    if (phase !== 'finished' || !bubbleResult || !quickResult) return

    const actualWinner = quickResult.swaps < bubbleResult.swaps
      ? 'quick'
      : bubbleResult.swaps < quickResult.swaps
        ? 'bubble'
        : 'tie'

    let points = 0

    // Winner prediction: 50 points
    if (predictedWinner === actualWinner) {
      points += 50
    }

    // Swap guess: up to 50 points based on accuracy
    const winnerSwaps = actualWinner === 'bubble'
      ? bubbleResult.swaps
      : quickResult.swaps
    const guessedSwaps = parseInt(predictedSwaps) || 0
    const swapDiff = Math.abs(guessedSwaps - winnerSwaps)

    if (swapDiff === 0) {
      points += 50
    } else if (swapDiff <= 3) {
      points += 40
    } else if (swapDiff <= 10) {
      points += 25
    } else if (swapDiff <= 20) {
      points += 10
    }

    // Difficulty multiplier
    const multiplier = difficulty === 'hard' ? 2 : difficulty === 'medium' ? 1.5 : 1
    const finalPoints = Math.round(points * multiplier)

    setRoundScore({
      points: finalPoints,
      correctWinner: predictedWinner === actualWinner,
      actualWinner,
      swapDiff,
      winnerSwaps,
    })
    setScore(prev => prev + finalPoints)
  }, [phase, bubbleResult, quickResult, predictedWinner, predictedSwaps, difficulty])

  // === Next Round ===
  const handleNextRound = () => {
    setRound(prev => prev + 1)
    setPhase('setup')
    setBubbleResult(null)
    setQuickResult(null)
    setInitialData([])
    setBubbleStep(0)
    setQuickStep(0)
    bubbleStepRef.current = 0
    quickStepRef.current = 0
    setIsFinished(false)
    setRoundScore(null)
    setPredictedWinner(null)
    setPredictedSwaps('')
  }

  // === Determine actual winner for display ===
  const getWinner = () => {
    if (!isFinished || !bubbleResult || !quickResult) return null
    if (quickResult.swaps < bubbleResult.swaps) return 'quick'
    if (bubbleResult.swaps < quickResult.swaps) return 'bubble'
    return 'tie'
  }

  const winner = getWinner()

  // === Speed label ===
  const getSpeedLabel = () => {
    if (speed <= 50) return 'Blazing'
    if (speed <= 100) return 'Fast'
    if (speed <= 200) return 'Normal'
    if (speed <= 400) return 'Slow'
    return 'Step-by-step'
  }

  // === Live metric counts ===
  const getBubbleMetrics = () => {
    if (!bubbleResult) return { comparisons: 0, swaps: 0 }
    return {
      comparisons: bubbleResult.steps.slice(0, bubbleStep + 1).filter(s => s.type === 'compare').length,
      swaps: bubbleResult.steps.slice(0, bubbleStep + 1).filter(s => s.type === 'swap').length,
    }
  }

  const getQuickMetrics = () => {
    if (!quickResult) return { comparisons: 0, swaps: 0 }
    return {
      comparisons: quickResult.steps.slice(0, quickStep + 1).filter(s => s.type === 'compare').length,
      swaps: quickResult.steps.slice(0, quickStep + 1).filter(s => s.type === 'swap').length,
    }
  }

  const bubbleMetrics = getBubbleMetrics()
  const quickMetrics = getQuickMetrics()

  return (
    <div className="sorting-game">
      {/* === Score Bar === */}
      <div className="score-bar">
        <span className="score-label">Round {round}</span>
        <span className="score-value">Score: {score} pts</span>
      </div>

      {/* === SETUP PHASE === */}
      {phase === 'setup' && (
        <div className="setup-panel">
          <h3 className="setup-title">Choose Your Challenge</h3>

          <div className="difficulty-selector">
            {Object.entries(DIFFICULTY).map(([key, d]) => (
              <button
                key={key}
                className={`difficulty-btn ${difficulty === key ? 'active' : ''}`}
                onClick={() => setDifficulty(key)}
              >
                <span className="difficulty-emoji">{d.emoji}</span>
                <span className="difficulty-label">{d.label}</span>
                <span className="difficulty-range">{d.min}-{d.max} weights</span>
              </button>
            ))}
          </div>

          <div className="setup-count">
            <label className="control-label">
              Weights <strong>{animalCount}</strong>
            </label>
            <input
              type="range"
              min={DIFFICULTY[difficulty].min}
              max={DIFFICULTY[difficulty].max}
              value={animalCount}
              onChange={e => setAnimalCount(Number(e.target.value))}
              className="slider"
            />
          </div>

          <button className="btn btn-generate" onClick={handleGenerate}>
            🎲 Generate Items
          </button>
        </div>
      )}

      {/* === PREDICT PHASE === */}
      {phase === 'predict' && (
        <div className="predict-panel">
          <h3 className="predict-title">Make Your Prediction</h3>
          <p className="predict-subtitle">
            {animalCount} items generated. Who will sort them with fewer swaps?
          </p>

          <div className="prediction-choices">
            <button
              className={`predict-btn ${predictedWinner === 'bubble' ? 'selected' : ''}`}
              onClick={() => setPredictedWinner('bubble')}
            >
              Bubble Sort
            </button>
            <span className="vs-text">vs</span>
            <button
              className={`predict-btn ${predictedWinner === 'quick' ? 'selected' : ''}`}
              onClick={() => setPredictedWinner('quick')}
            >
              Quick Sort
            </button>
          </div>

          <div className="swap-guess">
            <label className="control-label">
              How many swaps will the winner need?
            </label>
            <input
              type="number"
              className="swap-input"
              placeholder="e.g. 15"
              value={predictedSwaps}
              onChange={e => setPredictedSwaps(e.target.value)}
              min="0"
            />
          </div>

          <div className="predict-actions">
            <button
              className="btn btn-play"
              onClick={handleStart}
              disabled={!predictedWinner}
            >
              ▶ Start Race
            </button>
          </div>
        </div>
      )}

      {/* === PLAYING / FINISHED — Speed + Pause Controls === */}
      {(phase === 'playing' || phase === 'finished') && (
        <div className="controls-bar">
          <div className="control-group">
            <label className="control-label">
              Speed: <strong>{getSpeedLabel()}</strong>
            </label>
            <input
              type="range"
              min="10"
              max="600"
              step="10"
              value={600 - speed}
              onChange={e => setSpeed(600 - Number(e.target.value))}
              className="slider"
            />
          </div>

          <div className="control-buttons">
            {phase === 'playing' && (
              <button className="btn btn-play" onClick={handlePlayPause}>
                {isPlaying ? '⏸ Pause' : '▶ Resume'}
              </button>
            )}
          </div>
        </div>
      )}

      {/* === Visualizers (visible during predict, playing, finished) === */}
      {phase !== 'setup' && (
        <>
          <div className="visualizers-row">
            <SortingVisualizer
              algorithmName={`Bubble Sort ${winner === 'bubble' ? '🏆' : ''}`}
              steps={bubbleResult ? bubbleResult.steps : []}
              isPlaying={isPlaying}
              speed={speed}
              currentStep={bubbleStep}
            />
            <SortingVisualizer
              algorithmName={`Quick Sort ${winner === 'quick' ? '🏆' : ''}`}
              steps={quickResult ? quickResult.steps : []}
              isPlaying={isPlaying}
              speed={speed}
              currentStep={quickStep}
            />
          </div>

          {/* === Live Metrics === */}
          <div className="metrics-bar">
            <div className="metric-card bubble-metric">
              <span className="metric-label">Bubble Sort</span>
              <div className="metric-stats">
                <span>👀 {bubbleMetrics.comparisons} comparisons</span>
                <span>🔄 {bubbleMetrics.swaps} swaps</span>
              </div>
            </div>
            <div className="metric-card quick-metric">
              <span className="metric-label">Quick Sort</span>
              <div className="metric-stats">
                <span>👀 {quickMetrics.comparisons} comparisons</span>
                <span>🔄 {quickMetrics.swaps} swaps</span>
              </div>
            </div>
          </div>
        </>
      )}

      {/* === FINISHED — Results === */}
      {phase === 'finished' && roundScore && (
        <div className="results-panel">
          {/* Winner Banner */}
          <div className={`winner-banner ${winner}`}>
            {winner === 'tie'
              ? "🤝 It's a tie! Both algorithms finished with the same swaps."
              : `🏆 ${winner === 'quick' ? 'Quick Sort' : 'Bubble Sort'} wins with fewer swaps!`
            }
          </div>

          {/* Score Breakdown */}
          <div className="score-breakdown">
            <h4 className="breakdown-title">Round {round} Results</h4>

            <div className="breakdown-row">
              <span>Winner prediction</span>
              <span className={roundScore.correctWinner ? 'correct' : 'wrong'}>
                {roundScore.correctWinner ? '✅ Correct (+50)' : '❌ Wrong (+0)'}
              </span>
            </div>

            <div className="breakdown-row">
              <span>Swap guess (you said {predictedSwaps || '—'}, actual: {roundScore.winnerSwaps})</span>
              <span className="swap-score">
                {roundScore.swapDiff === 0 && '🎯 Perfect! (+50)'}
                {roundScore.swapDiff > 0 && roundScore.swapDiff <= 3 && `🔥 Off by ${roundScore.swapDiff} (+40)`}
                {roundScore.swapDiff > 3 && roundScore.swapDiff <= 10 && `👍 Off by ${roundScore.swapDiff} (+25)`}
                {roundScore.swapDiff > 10 && roundScore.swapDiff <= 20 && `😅 Off by ${roundScore.swapDiff} (+10)`}
                {roundScore.swapDiff > 20 && `📚 Off by ${roundScore.swapDiff} (+0)`}
              </span>
            </div>

            <div className="breakdown-row total">
              <span>Round total ({DIFFICULTY[difficulty].label} ×{difficulty === 'hard' ? '2' : difficulty === 'medium' ? '1.5' : '1'})</span>
              <span className="round-points">+{roundScore.points} pts</span>
            </div>
          </div>

          {/* === Comparison Chart === */}
          <ComparisonChart
            title="Operations compared"
            data={[
              {
                name: 'Comparisons',
                Bubble: bubbleResult.steps.filter(s => s.type === 'compare').length,
                Quick: quickResult.steps.filter(s => s.type === 'compare').length,
              },
              {
                name: 'Swaps',
                Bubble: bubbleResult.swaps,
                Quick: quickResult.swaps,
              },
            ]}
            bars={[
              { key: 'Bubble', color: '#a78bfa' },
              { key: 'Quick', color: '#2dd4bf' },
            ]}
          />

          <button className="btn btn-next" onClick={handleNextRound}>
            🎲 Next Round
          </button>
        </div>
      )}
    </div>
  )
}

export default SortingGame