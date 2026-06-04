// DFS.js
// Depth-First Search for solving a maze.
//
// DFS dives as deep as it can down one path before backtracking — like someone
// running down a corridor until they hit a dead end, then turning around to
// try another. It uses a STACK (Last-In-First-Out), which is what gives it
// that "snake-like" exploration pattern.
//
// KEY PROPERTY: DFS does NOT guarantee the shortest path. It finds *a* path,
// often quickly, but that path is usually longer than BFS's. This is the
// central trade-off ALGORA visualizes.

/**
 * Same neighbor function as BFS — movement rules don't change between algorithms.
 * A neighbor is reachable only if there's no wall between current and neighbor.
 */
function getReachableNeighbors(cell, grid, rows, cols) {
  const { row, col } = cell;
  const neighbors = [];

  if (row > 0 && !cell.walls.top) {
    neighbors.push(grid[row - 1][col]);
  }
  if (col < cols - 1 && !cell.walls.right) {
    neighbors.push(grid[row][col + 1]);
  }
  if (row < rows - 1 && !cell.walls.bottom) {
    neighbors.push(grid[row + 1][col]);
  }
  if (col > 0 && !cell.walls.left) {
    neighbors.push(grid[row][col - 1]);
  }

  return neighbors;
}

/**
 * Walks the parent map backwards from end to start to reconstruct the path
 * DFS took to reach the goal.
 */
function reconstructPath(parentMap, endKey) {
  const path = [];
  let currentKey = endKey;

  while (currentKey !== null) {
    path.push(currentKey);
    currentKey = parentMap.get(currentKey);
  }

  return path.reverse();
}

function cellKey(cell) {
  return `${cell.row},${cell.col}`;
}

/**
 * Solves the maze using DFS and returns a steps array for animation,
 * plus performance metrics.
 *
 * The structure mirrors BFS exactly — same inputs, same outputs, same step
 * format. The ONLY meaningful difference is the data structure used to track
 * which cell to explore next: a STACK (LIFO) instead of a QUEUE (FIFO).
 */
export function solveDFS(grid, startCell, endCell) {
  const rows = grid.length;
  const cols = grid[0].length;

  const startTime = performance.now();

  const steps = [];
  const visited = new Set();
  const parentMap = new Map();
  const stack = []; // LIFO stack — this is what makes it DFS

  // Initialize
  stack.push(startCell);
  visited.add(cellKey(startCell));
  parentMap.set(cellKey(startCell), null);

  let found = false;

  while (stack.length > 0) {
    // Take from the TOP of the stack (LIFO) — this is the key difference from BFS
    const currentCell = stack.pop();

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
        stack.push(neighbor); // push to TOP of stack
      }
    }
  }

  const endTime = performance.now();

  // Reconstruct the final path DFS found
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