import type { GameId } from "@/lib/gameResults";

export const GAME_CATALOG = [
  { id: "puzzle", label: "Puzzle" },
  { id: "quiz", label: "Quiz" },
  { id: "memory", label: "Memory" },
  { id: "snake", label: "La Serpiente" },
  { id: "battleship", label: "Hundir la Flota" },
  { id: "ahorcado", label: "Ahorcado" },
  { id: "sopa", label: "La Pregunta Final" },
] as const satisfies readonly {
  id: GameId;
  label: string;
}[];

export const GAME_ORDER = GAME_CATALOG.map((game) => game.id) as GameId[];

export const TOTAL_GAMES = GAME_CATALOG.length;

export const GAME_LABELS = Object.fromEntries(
  GAME_CATALOG.map((game) => [game.id, game.label]),
) as Record<GameId, string>;

export function gameNumberOf(gameId: GameId): number {
  return GAME_ORDER.indexOf(gameId) + 1;
}
