import { GRID, type Cell, type SnakeObstacle } from "./snakeLogic";

const SNAKE1_COLOR = "#f8a4c8";
const SNAKE1_HEAD_COLOR = "#f06090";
const SNAKE2_COLOR = "#a4c8f8";
const SNAKE2_HEAD_COLOR = "#6090f0";
const FOOD_COLOR = "#ff6b6b";
const BG_COLOR = "#1a0a10";
const GRID_COLOR = "rgba(255,255,255,0.04)";
const OBSTACLE_FALLBACK_COLOR = "#8b5cf6";

interface DrawSnakeGameParams {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  cellSize: number;
  obstacleSize: number;
  isTouchMode: boolean;
  snake1: readonly Cell[];
  snake2: readonly Cell[];
  snake2Alive: boolean;
  obstacles: readonly SnakeObstacle[];
  food: Cell;
  score1: number;
  score2: number;
}

function drawBackground(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
) {
  ctx.fillStyle = BG_COLOR;
  ctx.fillRect(0, 0, width, height);
}

function drawGrid(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  cellSize: number,
) {
  ctx.strokeStyle = GRID_COLOR;
  ctx.lineWidth = 0.5;

  for (let i = 0; i <= GRID; i++) {
    ctx.beginPath();
    ctx.moveTo(i * cellSize, 0);
    ctx.lineTo(i * cellSize, height);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(0, i * cellSize);
    ctx.lineTo(width, i * cellSize);
    ctx.stroke();
  }
}

function drawObstacles(
  ctx: CanvasRenderingContext2D,
  obstacles: readonly SnakeObstacle[],
  cellSize: number,
  obstacleSize: number,
) {
  for (const obstacle of obstacles) {
    const px = obstacle.x * cellSize;
    const py = obstacle.y * cellSize;
    const drawSize = cellSize * obstacleSize;

    if (obstacle.img) {
      ctx.drawImage(obstacle.img, px, py, drawSize, drawSize);
      continue;
    }

    ctx.fillStyle = OBSTACLE_FALLBACK_COLOR;
    ctx.fillRect(px + 1, py + 1, drawSize - 2, drawSize - 2);
  }
}

function drawFood(ctx: CanvasRenderingContext2D, food: Cell, cellSize: number) {
  const foodX = food.x * cellSize + cellSize / 2;
  const foodY = food.y * cellSize + cellSize / 2;

  ctx.fillStyle = FOOD_COLOR;
  ctx.beginPath();
  ctx.arc(foodX, foodY, (cellSize / 2) * 0.7, 0, Math.PI * 2);
  ctx.fill();
}

function drawSnake(
  ctx: CanvasRenderingContext2D,
  snake: readonly Cell[],
  cellSize: number,
  colors: {
    head: string;
    body: string;
  },
) {
  for (let i = 0; i < snake.length; i++) {
    const cell = snake[i];

    ctx.fillStyle = i === 0 ? colors.head : colors.body;
    ctx.fillRect(
      cell.x * cellSize + 1,
      cell.y * cellSize + 1,
      cellSize - 2,
      cellSize - 2,
    );
  }
}

function drawScore(params: {
  ctx: CanvasRenderingContext2D;
  width: number;
  cellSize: number;
  isTouchMode: boolean;
  score1: number;
  score2: number;
}) {
  const { ctx, width, cellSize, isTouchMode, score1, score2 } = params;

  ctx.fillStyle = "rgba(255,255,255,0.85)";
  ctx.font = `bold ${Math.max(10, cellSize - 2)}px monospace`;

  if (isTouchMode) {
    ctx.fillText(`Puntos: ${score1}`, 6, cellSize - 4);
    return;
  }

  ctx.fillText(`Lucía: ${score1}`, 6, cellSize - 4);

  const p2Text = `Pareja: ${score2}`;
  const p2Width = ctx.measureText(p2Text).width;

  ctx.fillText(p2Text, width - p2Width - 6, cellSize - 4);
}

export function drawSnakeGame({
  ctx,
  width,
  height,
  cellSize,
  obstacleSize,
  isTouchMode,
  snake1,
  snake2,
  snake2Alive,
  obstacles,
  food,
  score1,
  score2,
}: DrawSnakeGameParams) {
  drawBackground(ctx, width, height);
  drawGrid(ctx, width, height, cellSize);
  drawObstacles(ctx, obstacles, cellSize, obstacleSize);
  drawFood(ctx, food, cellSize);

  drawSnake(ctx, snake1, cellSize, {
    head: SNAKE1_HEAD_COLOR,
    body: SNAKE1_COLOR,
  });

  if (!isTouchMode && snake2Alive) {
    drawSnake(ctx, snake2, cellSize, {
      head: SNAKE2_HEAD_COLOR,
      body: SNAKE2_COLOR,
    });
  }

  drawScore({
    ctx,
    width,
    cellSize,
    isTouchMode,
    score1,
    score2,
  });
}
