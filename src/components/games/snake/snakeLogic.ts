import { CONFIG } from "@/config";
import type { SnakeResult } from "@/lib/gameResults";

export interface Cell {
  x: number;
  y: number;
}

export type GamePhase = "ready" | "playing" | "gameover" | "won" | "tie";

export interface SnakeObstacle {
  x: number;
  y: number;
  img?: HTMLImageElement;
}

export const GRID = CONFIG.snake.gridCells;
export const TICK_MS = CONFIG.snake.tickMs;
export const MIN_SCORE = CONFIG.snake.minScoreToWin;
export const INITIAL_LENGTH = CONFIG.snake.initialLength;
export const SWIPE_THRESHOLD = 30;
export const OBSTACLE_SIZE = 3;

export function cellHitsObstacle(
  cell: Cell,
  obstacle: Cell,
  size: number,
): boolean {
  return (
    cell.x >= obstacle.x &&
    cell.x < obstacle.x + size &&
    cell.y >= obstacle.y &&
    cell.y < obstacle.y + size
  );
}

export function cellHitsAnyObstacle(
  cell: Cell,
  obstacles: readonly Cell[],
  size: number,
): boolean {
  return obstacles.some((o) => cellHitsObstacle(cell, o, size));
}

export function getAllObstacleCells(
  obstacles: readonly Cell[],
  size: number,
): Cell[] {
  return obstacles.flatMap((o) =>
    Array.from({ length: size * size }, (_, i) => ({
      x: o.x + (i % size),
      y: o.y + Math.floor(i / size),
    })),
  );
}

export const P1_KEYS = CONFIG.snake.controles.p1;
export const P2_CODES = CONFIG.snake.controles.p2;

export function cellsEqual(a: Cell, b: Cell): boolean {
  return a.x === b.x && a.y === b.y;
}

export function cellInArray(cell: Cell, arr: readonly Cell[]): boolean {
  return arr.some((candidate) => cellsEqual(candidate, cell));
}

export function randomCell(exclude: readonly Cell[]): Cell {
  let cell: Cell;

  do {
    cell = {
      x: Math.floor(Math.random() * GRID),
      y: Math.floor(Math.random() * GRID),
    };
  } while (cellInArray(cell, exclude));

  return cell;
}

export function buildInitialSnake1(): Cell[] {
  return Array.from({ length: INITIAL_LENGTH }, (_, index) => ({
    x: INITIAL_LENGTH - 1 - index,
    y: 2,
  }));
}

export function buildInitialSnake2(): Cell[] {
  return Array.from({ length: INITIAL_LENGTH }, (_, index) => ({
    x: GRID - INITIAL_LENGTH + index,
    y: GRID - 3,
  }));
}

export function isOutOfBounds(cell: Cell): boolean {
  return cell.x < 0 || cell.x >= GRID || cell.y < 0 || cell.y >= GRID;
}

export function nextHead(snake: readonly Cell[], direction: Cell): Cell {
  const head = snake[0];

  return {
    x: head.x + direction.x,
    y: head.y + direction.y,
  };
}

export function getSnakeMode(isTouchMode: boolean): SnakeResult["mode"] {
  return isTouchMode ? "single" : "two-players";
}

export function createSnakeResult(params: {
  failures: number;
  score1: number;
  score2: number;
  winner: SnakeResult["winner"];
  isTouchMode: boolean;
}): SnakeResult {
  return {
    score1: params.score1,
    score2: params.score2,
    winner: params.winner,
    mode: getSnakeMode(params.isTouchMode),
  };
}

export function getTwoPlayerWinnerMessage(winner: "p1" | "p2"): string {
  const winnerName =
    winner === "p1" ? CONFIG.pareja.ellaNombre : CONFIG.pareja.elNombre;

  return CONFIG.snake.modoDosJugadoresMensajeExito.replace(
    "{winnerName}",
    winnerName,
  );
}

export function formatSnakeResultDescription(result: SnakeResult): string {
  if (result.mode === "single") {
    return `Has ganado con ${result.score1} punto${
      result.score1 === 1 ? "" : "s"
    }.`;
  }

  if (result.winner === "tie") {
    return `Empate. Lucía: ${result.score1} · Pareja: ${result.score2}.`;
  }

  const winnerName = result.winner === "p1" ? "Lucía" : "Pareja";

  return `${winnerName} gana. Lucía: ${result.score1} · Pareja: ${result.score2}.`;
}

const TOUCH_MODE_QUERY = "(hover: none) and (pointer: coarse)";

export function getInitialTouchMode(): boolean {
  if (typeof window === "undefined") return false;

  return window.matchMedia(TOUCH_MODE_QUERY).matches;
}

export function createTouchModeMediaQuery(): MediaQueryList | null {
  if (typeof window === "undefined") return null;

  return window.matchMedia(TOUCH_MODE_QUERY);
}
