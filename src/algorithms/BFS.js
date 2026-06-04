// BFS.js
// Breadth-First Search for solving a maze.
//
// BFS explores the maze layer by layer — like ripples spreading outward from
// a stone dropped in water. It uses a QUEUE (First-In-First-Out), which is
// what gives it that even, wave-like exploration pattern.
//
// KEY PROPERTY: BFS is GUARANTEED to find the SHORTEST path in an unweighted
// graph (which a maze is). This is one of the core teaching points of ALGORA.

/**
 * Returns the valid neighbors of a cell that BFS/DFS can actually move to.
 * A neighbor is reachable only if there is NO wall between the current cell
 * and that neighbor.
 *
 * This function will be reused by DFS too — same movement rules.
 */
function getReachableNeighbors(cell, grid, rows, cols) {
  const { row, col } = cell;
  const neighbors = [];

  // Top — only if no wall on top of current cell
  if (row > 0 && !cell.walls.top) {
    neighbors.push(grid[row - 1][col]);
  }
  // Right
  if (col < cols - 1 && !cell.walls.right) {
    neighbors.push(grid[row][col + 1]);
  }
  // Bottom
  if (row < rows - 1 && !cell.walls.bottom) {
    neighbors.push(grid[row + 1][col]);
  }
  // Left
  if (col > 0 && !cell.walls.left) {
    neighbors.push(grid[row][col - 1]);
  }

  return neighbors;
}

/**
 * Reconstructs the final path from end back to start using the parent map.
 * As BFS explores, it records "I reached cell X by coming from cell Y".
 * Once we find the end, we walk this trail backwards to get the full path.
 */
function reconstructPath(parentMap, endKey) {
  const path = [];
  let currentKey = endKey;

  while (currentKey !== null) {
    path.push(currentKey);
    currentKey = parentMap.get(currentKey);
  }

  return path.reverse(); // reverse so it goes from start to end
}

/**
 * Helper to create a unique string key for a cell, e.g. "3,7"
 * We use string keys because JavaScript Maps/Sets compare objects by reference,
 * not by value, so two cell objects representing the same coordinates wouldn't match.
 */
function cellKey(cell) {
  return `${cell.row},${cell.col}`;
}

/**
 * Solves the maze using BFS and returns a "steps" array for animation.
 *
 * Each step in the array represents one frame of the animation:
 *   { type: 'visit', cell: {...} }   — BFS just visited this cell
 *   { type: 'path',  cell: {...} }   — this cell is part of the final path
 *
 * The MazeCanvas component will play these steps back one at a time
 * to animate BFS's exploration in real time.
 *
 * We also return metrics: nodes visited, path length, and the time it took
 * to compute (measured with performance.now()).
 */
export function solveBFS(grid, startCell, endCell) {
  const rows = grid.length;
  const cols = grid[0].length;

  const startTime = performance.now();

  const steps = [];
  const visited = new Set();
  const parentMap = new Map(); // child key -> parent key
  const queue = []; // FIFO queue — this is what makes it BFS

  // Initialize
  queue.push(startCell);
  visited.add(cellKey(startCell));
  parentMap.set(cellKey(startCell), null); // start has no parent

  let found = false;

  while (queue.length > 0) {
    // Take from the FRONT of the queue (FIFO)
    const currentCell = queue.shift();

    // Record this as a "visit" step for the animation
    steps.push({ type: 'visit', cell: currentCell });

    // Did we reach the end?
    if (currentCell.row === endCell.row && currentCell.col === endCell.col) {
      found = true;
      break;
    }

    // Explore neighbors
    const neighbors = getReachableNeighbors(currentCell, grid, rows, cols);
    for (const neighbor of neighbors) {
      const key = cellKey(neighbor);
      if (!visited.has(key)) {
        visited.add(key);
        parentMap.set(key, cellKey(currentCell));
        queue.push(neighbor); // add to BACK of queue
      }
    }
  }

  const endTime = performance.now();

  // Reconstruct the final path and add it to the steps array
  let pathLength = 0;
  if (found) {
    const pathKeys = reconstructPath(parentMap, cellKey(endCell));
    pathLength = pathKeys.length;

    for (const key of pathKeys) {
      const [row, col] = key.split(',').map(Number);
      steps.push({ type: 'path', cell: grid[row][col] });
    }
  }

  return {
    steps,
    metrics: {
      nodesVisited: visited.size,
      pathLength,
      timeMs: endTime - startTime,
      found,
    },
  };
}