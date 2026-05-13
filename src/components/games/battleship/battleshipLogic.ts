import { CONFIG } from "@/config";

import type {
  BattleShipAction,
  BattleShipState,
  Board,
  Cell,
  CellState,
  FleetShip,
  Orientation,
  PlacedShip,
  Position,
  ShotResult,
} from "./battleshipTypes";

export const GRID_SIZE = CONFIG.battleship.gridSize;

export const FLEET: FleetShip[] = CONFIG.battleship.ships.map((ship) => ({
  id: ship.id,
  size: ship.length,
  label: ship.label,
}));

export function makeEmptyBoard(): Board {
  const cells: Cell[][] = Array.from({ length: GRID_SIZE }, () =>
    Array.from({ length: GRID_SIZE }, () => ({
      state: "empty" as CellState,
      shipId: null,
    })),
  );

  return {
    cells,
    ships: [],
  };
}

export function initialBattleShipState(): BattleShipState {
  return {
    phase: "placing_p1",
    board1: makeEmptyBoard(),
    board2: makeEmptyBoard(),
    shots1: 0,
    shots2: 0,
    winner: null,
    lastShotResult: null,
    activeShipId: null,
    orientation: "horizontal",
    placementError: null,
  };
}

export function getPlayerBoard(state: BattleShipState, player: 1 | 2): Board {
  return player === 1 ? state.board1 : state.board2;
}

export function getOpponentBoard(state: BattleShipState, player: 1 | 2): Board {
  return player === 1 ? state.board2 : state.board1;
}

export function computeShipCells(
  x: number,
  y: number,
  size: number,
  orientation: Orientation,
): Position[] | null {
  const cells: Position[] = [];

  for (let index = 0; index < size; index++) {
    const cx = orientation === "horizontal" ? x + index : x;
    const cy = orientation === "vertical" ? y + index : y;

    if (cx >= GRID_SIZE || cy >= GRID_SIZE) {
      return null;
    }

    cells.push({ x: cx, y: cy });
  }

  return cells;
}

export function isPlacementValid(
  board: Board,
  shipCells: Position[],
  shipId: string,
): boolean {
  return shipCells.every(({ x, y }) => {
    const cell = board.cells[y]?.[x];

    if (!cell) return false;

    return cell.shipId === null || cell.shipId === shipId;
  });
}

export function placeShipOnBoard(board: Board, ship: PlacedShip): Board {
  const cells: Cell[][] = board.cells.map((row) =>
    row.map((cell) =>
      cell.shipId === ship.id
        ? { state: "empty" as CellState, shipId: null }
        : { ...cell },
    ),
  );

  for (const { x, y } of ship.cells) {
    cells[y][x] = {
      state: "ship",
      shipId: ship.id,
    };
  }

  const ships = [
    ...board.ships.filter((existingShip) => existingShip.id !== ship.id),
    ship,
  ];

  return {
    cells,
    ships,
  };
}

export function removeShipFromBoard(board: Board, shipId: string): Board {
  const cells: Cell[][] = board.cells.map((row) =>
    row.map((cell) =>
      cell.shipId === shipId
        ? { state: "empty" as CellState, shipId: null }
        : { ...cell },
    ),
  );

  return {
    cells,
    ships: board.ships.filter((ship) => ship.id !== shipId),
  };
}

export function allShipsPlaced(board: Board): boolean {
  return FLEET.every((ship) =>
    board.ships.some((placedShip) => placedShip.id === ship.id),
  );
}

export function processShot(
  board: Board,
  x: number,
  y: number,
): {
  board: Board;
  result: ShotResult;
} {
  const cell = board.cells[y]?.[x];

  if (!cell) {
    return {
      board,
      result: "miss",
    };
  }

  if (cell.state === "empty") {
    const cells = board.cells.map((row, rowIndex) =>
      row.map((currentCell, columnIndex) =>
        rowIndex === y && columnIndex === x
          ? { ...currentCell, state: "miss" as CellState }
          : currentCell,
      ),
    );

    return {
      board: {
        ...board,
        cells,
      },
      result: "miss",
    };
  }

  if (cell.state !== "ship") {
    return {
      board,
      result: "miss",
    };
  }

  const shipId = cell.shipId;

  if (!shipId) {
    return {
      board,
      result: "miss",
    };
  }

  const cells = board.cells.map((row, rowIndex) =>
    row.map((currentCell, columnIndex) =>
      rowIndex === y && columnIndex === x
        ? { ...currentCell, state: "hit" as CellState }
        : currentCell,
    ),
  );

  const ship = board.ships.find((placedShip) => placedShip.id === shipId);

  if (!ship) {
    return {
      board: {
        ...board,
        cells,
      },
      result: "hit",
    };
  }

  const allHit = ship.cells.every(({ x: shipX, y: shipY }) => {
    if (shipX === x && shipY === y) return true;

    return cells[shipY][shipX].state === "hit";
  });

  if (!allHit) {
    return {
      board: {
        ...board,
        cells,
      },
      result: "hit",
    };
  }

  const sunkCells = cells.map((row) =>
    row.map((currentCell) =>
      currentCell.shipId === shipId
        ? { ...currentCell, state: "sunk" as CellState }
        : currentCell,
    ),
  );

  const ships = board.ships.map((placedShip) =>
    placedShip.id === shipId
      ? {
          ...placedShip,
          isSunk: true,
        }
      : placedShip,
  );

  return {
    board: {
      cells: sunkCells,
      ships,
    },
    result: "sunk",
  };
}

export function isGameOver(board: Board): boolean {
  return board.ships.length > 0 && board.ships.every((ship) => ship.isSunk);
}

function getBoardPatch(
  state: BattleShipState,
  player: 1 | 2,
  board: Board,
): Pick<BattleShipState, "board1" | "board2"> {
  return {
    board1: player === 1 ? board : state.board1,
    board2: player === 2 ? board : state.board2,
  };
}

export function battleShipReducer(
  state: BattleShipState,
  action: BattleShipAction,
): BattleShipState {
  switch (action.type) {
    case "RESET_GAME": {
      return initialBattleShipState();
    }

    case "SELECT_SHIP": {
      return {
        ...state,
        activeShipId: action.shipId,
        placementError: null,
      };
    }

    case "TOGGLE_ORIENTATION": {
      return {
        ...state,
        orientation:
          state.orientation === "horizontal" ? "vertical" : "horizontal",
      };
    }

    case "SET_PLACEMENT_ERROR": {
      return {
        ...state,
        placementError: action.error,
      };
    }

    case "PLACE_SHIP": {
      const board = getPlayerBoard(state, action.player);
      const shipDef = FLEET.find((ship) => ship.id === action.shipId);

      if (!shipDef) return state;

      const ship: PlacedShip = {
        id: action.shipId,
        size: shipDef.size,
        label: shipDef.label,
        cells: action.cells,
        isSunk: false,
      };

      const newBoard = placeShipOnBoard(board, ship);

      return {
        ...state,
        ...getBoardPatch(state, action.player, newBoard),
        activeShipId: null,
        placementError: null,
      };
    }

    case "REMOVE_SHIP": {
      const board = getPlayerBoard(state, action.player);
      const newBoard = removeShipFromBoard(board, action.shipId);

      return {
        ...state,
        ...getBoardPatch(state, action.player, newBoard),
        activeShipId: null,
        placementError: null,
      };
    }

    case "CLEAR_BOARD": {
      return {
        ...state,
        ...getBoardPatch(state, action.player, makeEmptyBoard()),
        activeShipId: null,
        placementError: null,
      };
    }

    case "CONFIRM_PLACEMENT_P1": {
      return {
        ...state,
        phase: "confirm_p1",
        activeShipId: null,
      };
    }

    case "BACK_TO_PLACEMENT_P1": {
      return {
        ...state,
        phase: "placing_p1",
        board1: makeEmptyBoard(),
        activeShipId: null,
        placementError: null,
      };
    }

    case "ADVANCE_FROM_CONFIRM_P1": {
      return {
        ...state,
        phase: "handoff_to_p2_placement",
      };
    }

    case "READY_FOR_P2_PLACEMENT": {
      return {
        ...state,
        phase: "placing_p2",
        activeShipId: null,
        placementError: null,
      };
    }

    case "CONFIRM_PLACEMENT_P2": {
      return {
        ...state,
        phase: "confirm_p2",
        activeShipId: null,
      };
    }

    case "BACK_TO_PLACEMENT_P2": {
      return {
        ...state,
        phase: "placing_p2",
        board2: makeEmptyBoard(),
        activeShipId: null,
        placementError: null,
      };
    }

    case "ADVANCE_FROM_CONFIRM_P2": {
      return {
        ...state,
        phase: "handoff_to_p1_battle",
      };
    }

    case "START_BATTLE": {
      return {
        ...state,
        phase: "battle_p1",
        lastShotResult: null,
      };
    }

    case "SHOOT": {
      const targetBoard = getOpponentBoard(state, action.player);

      const { board: newBoard, result } = processShot(
        targetBoard,
        action.x,
        action.y,
      );

      const hasEnded = isGameOver(newBoard);

      const shots1 = action.player === 1 ? state.shots1 + 1 : state.shots1;
      const shots2 = action.player === 2 ? state.shots2 + 1 : state.shots2;

      const boardPatch =
        action.player === 1
          ? {
              board1: state.board1,
              board2: newBoard,
            }
          : {
              board1: newBoard,
              board2: state.board2,
            };

      if (hasEnded) {
        return {
          ...state,
          ...boardPatch,
          shots1,
          shots2,
          winner: action.player,
          phase: "game_over",
          lastShotResult: result,
        };
      }

      return {
        ...state,
        ...boardPatch,
        shots1,
        shots2,
        lastShotResult: result,
      };
    }

    case "END_TURN_P1": {
      return {
        ...state,
        phase: "handoff_to_p2_battle",
        lastShotResult: null,
      };
    }

    case "END_TURN_P2": {
      return {
        ...state,
        phase: "handoff_to_p1_turn",
        lastShotResult: null,
      };
    }

    case "READY_FOR_P2_BATTLE": {
      return {
        ...state,
        phase: "battle_p2",
      };
    }

    case "READY_FOR_P1_TURN": {
      return {
        ...state,
        phase: "battle_p1",
      };
    }

    default: {
      return state;
    }
  }
}
