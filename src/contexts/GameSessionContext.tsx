"use client";

import {
  createContext,
  use,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { useGameData } from "@/hooks/useGameData";
import { SCREEN_PLAN, type ScreenSpec } from "@/lib/screens";

import type { GameId, GameResults, GameStat } from "@/lib/gameResults";

interface GameSessionContextValue {
  currentScreenIndex: number;
  screen: ScreenSpec | undefined;

  completedGamesCount: number;

  stats: {
    perGame: GameStat[];
  };

  advance: () => void;
  resetSession: () => void;

  startGame: (gameId: GameId) => void;

  completeGame: <TGameId extends GameId>(
    gameId: TGameId,
    result: GameResults[TGameId],
  ) => void;
}

const GameSessionContext = createContext<GameSessionContextValue | null>(null);

export function GameSessionProvider({ children }: { children: ReactNode }) {
  const {
    stats,
    completedGamesCount,
    startGameAttempt,
    finishGameAttempt,
    resetAllGameData,
    resumeIndex,
  } = useGameData();

  const [currentScreenIndex, setCurrentScreenIndex] = useState(() =>
    resumeIndex(),
  );

  const screen = SCREEN_PLAN[currentScreenIndex];

  const advance = useCallback(() => {
    setCurrentScreenIndex((index) =>
      Math.min(index + 1, SCREEN_PLAN.length - 1),
    );
  }, []);

  const resetSession = useCallback(() => {
    resetAllGameData();
    setCurrentScreenIndex(0);
  }, [resetAllGameData]);

  const startGame = useCallback(
    (gameId: GameId) => {
      startGameAttempt(gameId);
    },
    [startGameAttempt],
  );

  const completeGame = useCallback(
    <TGameId extends GameId>(gameId: TGameId, result: GameResults[TGameId]) => {
      finishGameAttempt(gameId, result);
      advance();
    },
    [advance, finishGameAttempt],
  );

  const value = useMemo<GameSessionContextValue>(
    () => ({
      currentScreenIndex,
      screen,

      completedGamesCount,
      stats,

      advance,
      resetSession,

      startGame,
      completeGame,
    }),
    [
      currentScreenIndex,
      screen,
      completedGamesCount,
      stats,
      advance,
      resetSession,
      startGame,
      completeGame,
    ],
  );

  return <GameSessionContext value={value}>{children}</GameSessionContext>;
}

export function useGameSession() {
  const context = use(GameSessionContext);

  if (!context) {
    throw new Error("useGameSession must be used inside GameSessionProvider");
  }

  return context;
}
