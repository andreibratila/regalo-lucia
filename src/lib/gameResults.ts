export type PlayerSlot = "p1" | "p2";
export type WinnerSlot = PlayerSlot | "tie";

export interface PuzzleResult {
  failures: number;
}

export interface QuizResult {
  failures: number;
  correct: number;
  total: number;
  passed: boolean;
}

export interface MemoryResult {
  attempts: number;
}

export interface SnakeResult {
  score1: number;
  score2: number;
  winner: WinnerSlot;
  mode: "single" | "two-players";
}

export interface BattleShipResult {
  shots1: number;
  shots2: number;
  winner: 1 | 2;
}

export interface AhorcadoResult {
  failures: number;
  won: boolean;
  usedHint: boolean;
}

export interface SopaDeCalabazaResult {
  usedHint: boolean;
}

export interface GameResults {
  puzzle: PuzzleResult;
  quiz: QuizResult;
  memory: MemoryResult;
  snake: SnakeResult;
  battleship: BattleShipResult;
  ahorcado: AhorcadoResult;
  sopa: SopaDeCalabazaResult;
}
export type GameId = keyof GameResults;

// export type GameResult = GameResults[GameId];

export type GameStatById<TGameId extends GameId> = {
  gameId: TGameId;
  startedAt: number;
  endedAt: number;
  meta?: GameResults[TGameId];
};

export type GameStat = {
  [TGameId in GameId]: GameStatById<TGameId>;
}[GameId];
