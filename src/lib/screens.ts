import { GAME_ORDER } from "@/lib/gameCatalog";
import type { GameId } from "@/lib/gameResults";

export type ScreenSpec =
  | { kind: "welcome" }
  | { kind: "transition"; gameId: GameId }
  | { kind: "game"; gameId: GameId }
  | { kind: "summary" }
  | { kind: "reveal" };

export const SCREEN_PLAN = [
  { kind: "welcome" },
  ...GAME_ORDER.flatMap<ScreenSpec>((gameId) => [
    { kind: "transition", gameId },
    { kind: "game", gameId },
  ]),
  { kind: "summary" },
  { kind: "reveal" },
] as const satisfies readonly ScreenSpec[];

export function resumeScreenIndex(completedGames: GameId[]): number {
  if (completedGames.length === 0) {
    return findScreenIndex("welcome");
  }

  const nextGameId = GAME_ORDER.find(
    (gameId) => !completedGames.includes(gameId),
  );

  if (!nextGameId) {
    return findScreenIndex("summary");
  }

  return findTransitionScreenIndex(nextGameId);
}

function findScreenIndex(kind: ScreenSpec["kind"]): number {
  const index = SCREEN_PLAN.findIndex((screen) => screen.kind === kind);
  return index === -1 ? 0 : index;
}

function findTransitionScreenIndex(gameId: GameId): number {
  const index = SCREEN_PLAN.findIndex(
    (screen) => screen.kind === "transition" && screen.gameId === gameId,
  );

  return index === -1 ? 0 : index;
}
