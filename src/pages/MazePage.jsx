// MazePage.jsx
// Page wrapper for the Maze Challenge.
// Uses the shared GamePage.css styling for consistency with Sorting and Treasure pages.

import MazeGame from '../games/maze/MazeGame';
import AmbientBackground from '../components/AmbientBackground';
import './GamePage.css';
import HowItWorks from '../components/HowItWorks'

function MazePage() {
  return (
    <div className="game-page">
      <AmbientBackground variant="maze" count={10} />

      <div className="game-page-inner">
        <div className="game-page-header">
          <HowItWorks
            gameKey="maze"
            accent="teal"
            algos={[
              { name: 'BFS', text: 'explores outward in even layers, so the first time it reaches the exit, that path is the shortest.' },
              { name: 'DFS', text: 'commits to one direction as far as it can, backtracking only when stuck fast to dive, but not always shortest.' },
      ]}
      watch="how many cells each one visits, and the length of the path it finds."
      winner="there isn't one overall winner — BFS aims for the shortest path, DFS often visits fewer cells. They optimise for different things."
    />
          <span className="game-page-label">Maze Solver</span>
          <h1>BFS <span className="vs">vs</span> DFS</h1>
          <p>Watch two pathfinding algorithms race through the same maze, side by side.</p>
        </div>
        <MazeGame />
      </div>
    </div>
  );
}

export default MazePage;