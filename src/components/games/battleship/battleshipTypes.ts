import type { BattleShipResult } from "@/lib/gameResults";

export type Player = 1 | 2;

export type Phase =
  | "placing_p1"
  | "confirm_p1"
  | "handoff_to_p2_placement"
  | "placing_p2"
  | "confirm_p2"
  | "handoff_to_p1_battle"
  | "battle_p1"
  | "handoff_to_p2_battle"
  | "battle_p2"
  | "handoff_to_p1_turn"
  | "game_over";

export type CellState = "empty" | "ship" | "hit" | "miss" | "sunk";
export type Orientation = "horizontal" | "vertical";
export type ShotResult = "hit" | "miss" | "sunk";

export interface Position {
  x: number;
  y: number;
}

export interface Cell {
  state: CellState;
  shipId: string | null;
}

export interface FleetShip {
  id: string;
  size: number;
  label: string;
}

export interface PlacedShip {
  id: string;
  size: number;
  label: string;
  cells: Position[];
  isSunk: boolean;
}

export interface Board {
  cells: Cell[][];
  ships: PlacedShip[];
}

export interface BattleShipState {
  phase: Phase;
  board1: Board;
  board2: Board;
  shots1: number;
  shots2: number;
  winner: BattleShipResult["winner"] | null;
  lastShotResult: ShotResult | null;
  activeShipId: string | null;
  orientation: Orientation;
  placementError: string | null;
}

export type BattleShipAction =
  | { type: "RESET_GAME" }
  | { type: "SELECT_SHIP"; shipId: string }
  | { type: "TOGGLE_ORIENTATION" }
  | { type: "SET_PLACEMENT_ERROR"; error: string | null }
  | {
      type: "PLACE_SHIP";
      player: Player;
      shipId: string;
      cells: Position[];
    }
  | { type: "REMOVE_SHIP"; player: Player; shipId: string }
  | { type: "CLEAR_BOARD"; player: Player }
  | { type: "CONFIRM_PLACEMENT_P1" }
  | { type: "BACK_TO_PLACEMENT_P1" }
  | { type: "ADVANCE_FROM_CONFIRM_P1" }
  | { type: "READY_FOR_P2_PLACEMENT" }
  | { type: "CONFIRM_PLACEMENT_P2" }
  | { type: "BACK_TO_PLACEMENT_P2" }
  | { type: "ADVANCE_FROM_CONFIRM_P2" }
  | { type: "START_BATTLE" }
  | { type: "SHOOT"; player: Player; x: number; y: number }
  | { type: "END_TURN_P1" }
  | { type: "END_TURN_P2" }
  | { type: "READY_FOR_P2_BATTLE" }
  | { type: "READY_FOR_P1_TURN" };
