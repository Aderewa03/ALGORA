import { useNavigate } from 'react-router-dom'
import AmbientBackground from '../components/AmbientBackground'
import './Dashboard.css'

const games = [
  {
    path: '/sorting',
    tag: 'Sorting Challenge',
    title: 'Bubble Sort vs Quick Sort',
    description:
      'Both algorithms sort the exact same array, but reach the result in completely different ways. Bubble Sort repeatedly swaps neighbouring values, while Quick Sort partitions and recurses — making it clear why one scales smoothly and the other slows to a crawl on large inputs.',
    metricLabel: 'time complexity',
    metricValue: 'O(n²) vs O(n log n)',
    color: 'purple',
  },
  {
    path: '/maze',
    tag: 'Maze Solver',
    title: 'BFS vs DFS',
    description:
      'Two pathfinding strategies explore the same maze from the same starting cell. BFS expands outward in even waves and always finds the shortest path, while DFS commits to one branch as deep as it goes — the textbook contrast between a queue and a stack.',
    metricLabel: 'data structure',
    metricValue: 'queue vs stack',
    color: 'teal',
  },
  {
    path: '/treasure',
    tag: 'Treasure Collection',
    title: 'Greedy vs Dynamic Programming',
    description:
      'With a fixed backpack capacity, every item you take is a trade-off. The greedy method grabs whatever looks best at each step, while dynamic programming evaluates every combination to find the genuinely optimal haul — often beating greedy by a wide margin.',
    metricLabel: 'approach',
    metricValue: 'heuristic vs optimal',
    color: 'amber',
  },
]

function Dashboard() {
  const navigate = useNavigate()

  return (
    <div className="dashboard">
      <AmbientBackground variant="general" />

      <div className="dashboard-inner">
        <div className="dashboard-header">
          <h1>See algorithms <span className="accent">compete</span>, side by side.</h1>
          <p>Pit two algorithms against identical inputs and watch the trade-offs unfold through three interactive mini-games.</p>
        </div>

        <div className="game-cards">
          {games.map(game => (
            <div
              key={game.path}
              className={`game-card card-${game.color}`}
              onClick={() => navigate(game.path)}
            >
              <span className="card-tag">{game.tag}</span>
              <h2 className="card-title">{game.title}</h2>
              <p className="card-desc">{game.description}</p>

              <div className="card-metric">
                <span className="metric-label">{game.metricLabel}</span>
                <span className="metric-value">{game.metricValue}</span>
              </div>

              <button className="card-btn">Play →</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard