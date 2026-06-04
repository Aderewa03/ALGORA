// mazeGenerator.js
// Generates a perfect maze using the Recursive Backtracking algorithm.
// A "perfect maze" has exactly one path between any two cells — no loops,
// no isolated areas. This guarantees BFS and DFS can both solve it fairly.

/**
 * Creates a single cell object for the maze grid.
 * Each cell starts fully walled in on all four sides.
 */
function createCell(row, col) {
  return {
    row,
    col,
    walls: {
      top: true,
      right: true,
      bottom: true,
      left: true,
    },
    visited: false, // used only during generation, not by BFS/DFS
  };
}

/**
 * Builds an empty grid of fully-walled cells.
 */
function createGrid(rows, cols) {
  const grid = [];
  for (let row = 0; row < rows; row++) {
    const rowArray = [];
    for (let col = 0; col < cols; col++) {
      rowArray.push(createCell(row, col));
    }
    grid.push(rowArray);
  }
  return grid;
}

/**
 * Returns the unvisited neighbors of a given cell.
 * Neighbors are the four cells directly adjacent (up, right, down, left).
 */
function getUnvisitedNeighbors(cell, grid, rows, cols) {
  const { row, col } = cell;
  const neighbors = [];

  // Top neighbor
  if (row > 0 && !grid[row - 1][col].visited) {
    neighbors.push({ cell: grid[row - 1][col], direction: 'top' });
  }
  // Right neighbor
  if (col < cols - 1 && !grid[row][col + 1].visited) {
    neighbors.push({ cell: grid[row][col + 1], direction: 'right' });
  }
  // Bottom neighbor
  if (row < rows - 1 && !grid[row + 1][col].visited) {
    neighbors.push({ cell: grid[row + 1][col], direction: 'bottom' });
  }
  // Left neighbor
  if (col > 0 && !grid[row][col - 1].visited) {
    neighbors.push({ cell: grid[row][col - 1], direction: 'left' });
  }

  return neighbors;
}

/**
 * Removes the wall between two adjacent cells.
 * Walls are shared, so we must update BOTH cells.
 */
function removeWall(currentCell, nextCell, direction) {
  if (direction === 'top') {
    currentCell.walls.top = false;
    nextCell.walls.bottom = false;
  } else if (direction === 'right') {
    currentCell.walls.right = false;
    nextCell.walls.left = false;
  } else if (direction === 'bottom') {
    currentCell.walls.bottom = false;
    nextCell.walls.top = false;
  } else if (direction === 'left') {
    currentCell.walls.left = false;
    nextCell.walls.right = false;
  }
}

/**
 * The main maze generation function using Recursive Backtracking.
 *
 * Algorithm:
 * 1. Start at cell (0, 0), mark it visited, push it onto a stack.
 * 2. While the stack is not empty:
 *    a. Look at the top cell on the stack.
 *    b. Find its unvisited neighbors.
 *    c. If it has unvisited neighbors, pick one randomly, remove the wall
 *       between them, mark the neighbor as visited, and push it onto the stack.
 *    d. If it has no unvisited neighbors, pop it (this is "backtracking").
 * 3. When the stack is empty, every cell has been visited and the maze is complete.
 *
 * We use an iterative stack-based approach instead of true recursion to avoid
 * call stack overflow on larger mazes.
 */
export function generateMaze(rows, cols) {
  const grid = createGrid(rows, cols);
  const stack = [];

  // Start at the top-left cell
  const startCell = grid[0][0];
  startCell.visited = true;
  stack.push(startCell);

  while (stack.length > 0) {
    const currentCell = stack[stack.length - 1]; // peek at top
    const neighbors = getUnvisitedNeighbors(currentCell, grid, rows, cols);

    if (neighbors.length > 0) {
      // Pick a random unvisited neighbor
      const randomIndex = Math.floor(Math.random() * neighbors.length);
      const { cell: nextCell, direction } = neighbors[randomIndex];

      // Knock down the wall between current and next
      removeWall(currentCell, nextCell, direction);

      // Mark the neighbor as visited and push it onto the stack
      nextCell.visited = true;
      stack.push(nextCell);
    } else {
      // Dead end — backtrack
      stack.pop();
    }
  }

  // Reset the visited flags so BFS/DFS can use them fresh later.
  // The walls are what define the maze structure now.
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      grid[row][col].visited = false;
    }
  }

  return grid;
}