import SortingGame from '../games/Sorting Game/SortingGame'
import AmbientBackground from '../components/AmbientBackground'
import './GamePage.css'
import HowItWorks from '../components/HowItWorks'


function SortingPage() {
  return (
    <div className="game-page">
      <AmbientBackground variant="sorting" count={10} />

      <div className="game-page-inner">
        <div className="game-page-header">
          <HowItWorks
            gameKey="sorting"
            accent="purple"
            algos={[
              { name: 'Bubble Sort', text: 'compares neighbours and swaps them until the list is ordered simple, but it makes a lot of passes.' },
              { name: 'Quick Sort', text: 'picks a pivot, splits the list around it, and repeats far fewer steps on larger inputs.' },
        ]}
        watch="comparisons and swaps as both sort the same array. Fewer operations means faster."
        winner="the algorithm that fully sorts the array in fewer operations."
      />
          <span className="game-page-label">Sorting Challenge</span>
          <h1>Bubble Sort <span className="vs">vs</span> Quick Sort</h1>
          <p>Watch two sorting algorithms race through identical data, side by side.</p>
        </div>

        <SortingGame />
      </div>
    </div>
  )
}

export default SortingPage