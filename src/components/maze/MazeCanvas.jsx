// MazeCanvas.jsx
// Renders a single maze panel onto an HTML Canvas and animates the
// exploration steps from BFS or DFS.

import { useEffect, useRef } from 'react';

// Visual constants — easy to tweak later
const WALL_THICKNESS = 2;    // pixels
const WALL_COLOR = '#1f2937';        // dark wall color
const BG_COLOR = '#0f1117';          // ALGORA background
const CORRIDOR_COLOR = '#1a1d28';    // slightly lighter than bg, for unvisited cells
const START_COLOR = '#22c55e';       // green start cell
const END_COLOR = '#fbbf24';         // amber end cell
const PATH_COLOR = '#fbbf24';        // amber for the final path (glowing finish)

export default function MazeCanvas({
  grid,                  // the maze grid from generateMaze()
  steps,                 // the steps array from solveBFS or solveDFS
  exploreColor,          // the color used for "visit" cells (purple or teal)
  speed,                 // animation speed in ms per step
  isPlaying,             // boolean — whether animation should be running
  onFinish,              // callback fired when this animation completes
  maxSize = 500,         // max canvas dimension in pixels (default 500)
}) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);
  const currentStepRef = useRef(0);

  const rows = grid.length;
  const cols = grid[0].length;

  // Calculate cell size dynamically so the maze always fits within maxSize.
  // We use Math.floor to avoid sub-pixel rendering issues that cause blurry walls.
  const CELL_SIZE = Math.floor(maxSize / Math.max(rows, cols));

  const canvasWidth = cols * CELL_SIZE;
  const canvasHeight = rows * CELL_SIZE;

  // ... rest of the file stays exactly the same

  /**
   * Draws the base maze (walls, start, end, empty corridors).
   * Called once when the grid changes, and again on reset.
   */
  const drawBaseMaze = (ctx) => {
    // Background
    ctx.fillStyle = BG_COLOR;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Draw each cell's corridor (the walkable area inside the cell)
    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        ctx.fillStyle = CORRIDOR_COLOR;
        ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      }
    }

    // Draw start cell (top-left)
    ctx.fillStyle = START_COLOR;
    ctx.fillRect(0, 0, CELL_SIZE, CELL_SIZE);

    // Draw end cell (bottom-right)
    ctx.fillStyle = END_COLOR;
    ctx.fillRect((cols - 1) * CELL_SIZE, (rows - 1) * CELL_SIZE, CELL_SIZE, CELL_SIZE);

    // Draw walls on top
    ctx.strokeStyle = WALL_COLOR;
    ctx.lineWidth = WALL_THICKNESS;

    for (let row = 0; row < rows; row++) {
      for (let col = 0; col < cols; col++) {
        const cell = grid[row][col];
        const x = col * CELL_SIZE;
        const y = row * CELL_SIZE;

        if (cell.walls.top) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + CELL_SIZE, y);
          ctx.stroke();
        }
        if (cell.walls.right) {
          ctx.beginPath();
          ctx.moveTo(x + CELL_SIZE, y);
          ctx.lineTo(x + CELL_SIZE, y + CELL_SIZE);
          ctx.stroke();
        }
        if (cell.walls.bottom) {
          ctx.beginPath();
          ctx.moveTo(x, y + CELL_SIZE);
          ctx.lineTo(x + CELL_SIZE, y + CELL_SIZE);
          ctx.stroke();
        }
        if (cell.walls.left) {
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x, y + CELL_SIZE);
          ctx.stroke();
        }
      }
    }
  };

  /**
   * Draws a single cell with a given fill color.
   * Used during animation to "light up" cells as they're visited or marked as path.
   */
  const drawCell = (ctx, cell, color) => {
    const x = cell.col * CELL_SIZE;
    const y = cell.row * CELL_SIZE;

    // Inset slightly so we don't paint over the walls
    const inset = WALL_THICKNESS;
    ctx.fillStyle = color;
    ctx.fillRect(
      x + inset,
      y + inset,
      CELL_SIZE - inset * 2,
      CELL_SIZE - inset * 2
    );
  };

  /**
   * Resets the canvas to the base maze and rewinds the animation pointer.
   * Called when the grid changes or when the parent triggers a reset.
   */
  const resetCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    drawBaseMaze(ctx);
    currentStepRef.current = 0;

    // Cancel any running animation
    if (animationRef.current) {
      clearTimeout(animationRef.current);
      animationRef.current = null;
    }
  };

  // When the grid changes, redraw the base maze
  useEffect(() => {
    resetCanvas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [grid]);

  // Handle the animation playback
  useEffect(() => {
    if (!isPlaying || !steps || steps.length === 0) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const playStep = () => {
      if (currentStepRef.current >= steps.length) {
        // Animation done
        if (onFinish) onFinish();
        return;
      }

      const step = steps[currentStepRef.current];
      if (step.type === 'visit') {
        drawCell(ctx, step.cell, exploreColor);
      } else if (step.type === 'path') {
        drawCell(ctx, step.cell, PATH_COLOR);
      }

      currentStepRef.current += 1;
      animationRef.current = setTimeout(playStep, speed);
    };

    playStep();

    // Cleanup: cancel animation if component unmounts or deps change
    return () => {
      if (animationRef.current) {
        clearTimeout(animationRef.current);
        animationRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, steps]);

  return (
    <canvas
      ref={canvasRef}
      width={canvasWidth}
      height={canvasHeight}
      style={{
        display: 'block',
        borderRadius: '8px',
        border: '1px solid #2a2d3a',
      }}
    />
  );
}