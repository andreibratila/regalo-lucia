"use client";

import { useCallback, useMemo } from "react";

import { useLocalStorageState } from "@/hooks/useLocalStorageState";
import { STORAGE_KEYS } from "@/lib/storageKeys";
import { resumeScreenIndex } from "@/lib/screens";

import type { GameId, GameResults, GameStat } from "@/lib/gameResults";

// ─── Schema ───────────────────────────────────────────────────────────────────

export interface GameData {
  perGame: GameStat[];
}

function freshGameData(): GameData {
  return {
    perGame: [],
  };
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function findGameStat(
  gameData: GameData,
  gameId: GameId,
): GameStat | undefined {
  return gameData.perGame.find((game) => game.gameId === gameId);
}

function isFinishedGameStat(game: GameStat): boolean {
  return game.endedAt > 0;
}

function createStartedGameStat(gameId: GameId, startedAt: number): GameStat {
  return {
    gameId,
    startedAt,
    endedAt: 0,
  };
}

function getCompletedGames(gameData: GameData): GameId[] {
  return gameData.perGame.filter(isFinishedGameStat).map((game) => game.gameId);
}

// ─── Hook ─────────────────────────────────────────────────────────────────────

export interface UseGameData {
  stats: {
    perGame: GameStat[];
  };

  completedGames: GameId[];
  completedGamesCount: number;

  startGameAttempt: (gameId: GameId) => void;

  finishGameAttempt: <TGameId extends GameId>(
    gameId: TGameId,
    result: GameResults[TGameId],
  ) => void;

  resetAllGameData: () => void;

  resumeIndex: () => number;
}

export function useGameData(): UseGameData {
  const [gameData, setGameData, resetGameData] = useLocalStorageState<GameData>(
    {
      key: STORAGE_KEYS.game,
      initialValue: freshGameData,
    },
  );

  const completedGames = useMemo(() => {
    return getCompletedGames(gameData);
  }, [gameData]);

  /**
   * Starts a new attempt for a specific game.
   *
   * This intentionally replaces any previous data for the same game.
   * That keeps the model simple:
   *
   * - entering a game = new attempt
   * - finishing a game = persist final result
   * - resetting = clear the whole experience
   */
  const startGameAttempt = useCallback(
    (gameId: GameId) => {
      setGameData((prev) => {
        const now = Date.now();

        return {
          perGame: [
            ...prev.perGame.filter((game) => game.gameId !== gameId),
            createStartedGameStat(gameId, now),
          ],
        };
      });
    },
    [setGameData],
  );

  /**
   * Finishes the current attempt for a specific game.
   *
   * In the normal flow, startGameAttempt(gameId) should have already created
   * the record. The fallback branch exists only to keep the state valid if a
   * game somehow finishes without a started attempt.
   */
  const finishGameAttempt = useCallback(
    <TGameId extends GameId>(gameId: TGameId, result: GameResults[TGameId]) => {
      setGameData((prev) => {
        const now = Date.now();
        const existing = findGameStat(prev, gameId);

        if (!existing) {
          return {
            perGame: [
              ...prev.perGame,
              {
                gameId,
                startedAt: now,
                endedAt: now,
                meta: result,
              } as GameStat,
            ],
          };
        }

        return {
          perGame: prev.perGame.map((game) => {
            if (game.gameId !== gameId) return game;

            return {
              ...game,
              endedAt: now,
              meta: result,
            } as GameStat;
          }),
        };
      });
    },
    [setGameData],
  );

  const resetAllGameData = useCallback(() => {
    resetGameData();
  }, [resetGameData]);

  const getResumeIndex = useCallback(() => {
    return resumeScreenIndex(completedGames);
  }, [completedGames]);

  return {
    // gameData,

    stats: {
      perGame: gameData.perGame,
    },

    completedGames,
    completedGamesCount: completedGames.length,

    startGameAttempt,
    finishGameAttempt,
    resetAllGameData,

    resumeIndex: getResumeIndex,
  };
}
