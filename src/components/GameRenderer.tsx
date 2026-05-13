"use client";

import type { GameId, GameResults } from "@/lib/gameResults";
import {
  Puzzle,
  Quiz,
  Memory,
  Snake,
  BattleShip,
  Ahorcado,
  SopaDeCalabaza,
} from "./games";

interface GameRendererProps<TGameId extends GameId> {
  gameId: TGameId;
  onComplete: <T extends GameId>(gameId: T, result: GameResults[T]) => void;
}

export function GameRenderer<TGameId extends GameId>({
  gameId,
  onComplete,
}: GameRendererProps<TGameId>) {
  switch (gameId) {
    case "puzzle":
      return <Puzzle onComplete={(result) => onComplete("puzzle", result)} />;

    case "quiz":
      return <Quiz onComplete={(result) => onComplete("quiz", result)} />;

    case "memory":
      return <Memory onComplete={(result) => onComplete("memory", result)} />;

    case "snake":
      return <Snake onComplete={(result) => onComplete("snake", result)} />;

    case "battleship":
      return (
        <BattleShip onComplete={(result) => onComplete("battleship", result)} />
      );

    case "ahorcado":
      return (
        <Ahorcado onComplete={(result) => onComplete("ahorcado", result)} />
      );

    case "sopa":
      return (
        <SopaDeCalabaza onComplete={(result) => onComplete("sopa", result)} />
      );
  }
}
