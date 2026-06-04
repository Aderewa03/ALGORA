import TreasureGame from '../games/treasure/TreasureGame'
import AmbientBackground from '../components/AmbientBackground'
import './GamePage.css'
import HowItWorks from '../components/HowItWorks'

function TreasurePage() {
  return (
    <div className="game-page game-page--treasure">
      <AmbientBackground variant="treasure" count={10} />

      <div className="game-page-inner">
        <div className="game-page-header">
          <HowItWorks
            gameKey="treasure"
            accent="amber"
            algos={[
              { name: 'Greedy', text: 'grabs whatever looks most valuable right now, without checking if it fits the bigger picture.' },
              { name: 'Dynamic Programming', text: 'weighs every combination to find the genuinely best haul for the backpack limit.' },
        ]}
        watch="the total gold each collects within the same weight capacity."
        winner="DP finds the optimal value; Greedy is usually close but can be tricked into a worse choice — that gap is the whole point."
      />
          <span className="game-page-label">Treasure Collection</span>
          <h1>Greedy <span className="vs">vs</span> Dynamic Programming</h1>
          <p>Two algorithms hunt for the best loot under the same backpack limit. Can you predict the winner?</p>
        </div>
        <TreasureGame />
      </div>
    </div>
  )
}

export default TreasurePage