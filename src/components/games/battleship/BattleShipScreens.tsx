"use client";

import { AnimatePresence, motion } from "framer-motion";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { Btn } from "@/components/ui/Btn";
import { GoldRule } from "@/components/ui/GoldRule";
import { CONFIG } from "@/config";
import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import type { BattleShipResult } from "@/lib/gameResults";

import { BattleShipGrid } from "./BattleShipGrid";
import {
  allShipsPlaced,
  computeShipCells,
  FLEET,
  getPlayerBoard,
  getOpponentBoard,
  isPlacementValid,
  processShot,
} from "./battleshipLogic";
import type {
  BattleShipAction,
  BattleShipState,
  Board,
  Player,
} from "./battleshipTypes";

interface DispatchProps {
  dispatch: React.Dispatch<BattleShipAction>;
}

function getPlayerName(player: Player): string {
  return player === 1 ? CONFIG.pareja.ellaNombre : CONFIG.pareja.elNombre;
}

function formatShotCount(count: number): string {
  return `${count} disparo${count === 1 ? "" : "s"}`;
}

function formatBattleShipResultDescription(result: BattleShipResult): string {
  const winnerName = getPlayerName(result.winner);
  return `${winnerName} gana. ${CONFIG.pareja.ellaNombre}: ${formatShotCount(result.shots1)} · ${CONFIG.pareja.elNombre}: ${formatShotCount(result.shots2)}.`;
}

// ─── Ship List ────────────────────────────────────────────────────────────────

interface ShipListProps {
  board: Board;
  activeShipId: string | null;
  onSelectShip: (id: string) => void;
  onRemoveShip: (id: string) => void;
}

function ShipList({ board, activeShipId, onSelectShip, onRemoveShip }: ShipListProps) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8 }}>
      {FLEET.map((ship) => {
        const placed = board.ships.some((s) => s.id === ship.id);
        const isActive = activeShipId === ship.id;

        const btnStyle: React.CSSProperties = {
          minHeight: 44,
          padding: "6px 12px",
          fontFamily: FONT.mono,
          fontSize: 11,
          letterSpacing: ".08em",
          fontWeight: 600,
          border: "1px solid",
          borderRadius: 0,
          cursor: "pointer",
          transition: "background .15s, border-color .15s",
          ...(isActive
            ? { background: `${TOK.roseDeep}22`, borderColor: TOK.roseDeep, color: TOK.roseDeep }
            : placed
              ? { background: `${TOK.gold}22`, borderColor: TOK.gold, color: TOK.ink }
              : { background: TOK.paper, borderColor: `${TOK.gold}55`, color: TOK.inkSoft }),
        };

        return (
          <button
            key={ship.id}
            type="button"
            style={btnStyle}
            onClick={() => {
              playSound("click");
              if (placed) { onRemoveShip(ship.id); return; }
              onSelectShip(ship.id);
            }}
          >
            {placed ? "✦ " : ""}{ship.label}
            <span style={{ marginLeft: 4, fontSize: 9, opacity: 0.65 }}>({ship.size})</span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Placement Screen ─────────────────────────────────────────────────────────

interface PlacementScreenProps extends DispatchProps {
  player: Player;
  state: BattleShipState;
}

export function PlacementScreen({ player, state, dispatch }: PlacementScreenProps) {
  const board = getPlayerBoard(state, player);
  const playerName = getPlayerName(player);
  const canConfirm = allShipsPlaced(board);

  function handleCellClick(x: number, y: number) {
    if (!state.activeShipId) return;

    const ship = FLEET.find((s) => s.id === state.activeShipId);
    if (!ship) return;

    const cells = computeShipCells(x, y, ship.size, state.orientation);

    if (!cells) {
      dispatch({ type: "SET_PLACEMENT_ERROR", error: "El barco se sale del tablero." });
      return;
    }

    if (!isPlacementValid(board, cells, state.activeShipId)) {
      dispatch({ type: "SET_PLACEMENT_ERROR", error: "Ese lugar está ocupado." });
      return;
    }

    playSound("click");
    dispatch({ type: "PLACE_SHIP", player, shipId: state.activeShipId, cells });
  }

  function handleClearAll() {
    playSound("click");
    dispatch({ type: "CLEAR_BOARD", player });
  }

  function handleConfirm() {
    if (!canConfirm) return;
    playSound("click");
    dispatch(player === 1 ? { type: "CONFIRM_PLACEMENT_P1" } : { type: "CONFIRM_PLACEMENT_P2" });
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        overflowY: "auto",
        padding: "20px 16px",
        background: TOK.bg,
        height: "100%",
      }}
    >
      <h2
        style={{
          fontFamily: FONT.display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 20,
          color: TOK.ink,
          textAlign: "center",
          margin: 0,
        }}
      >
        {playerName}: Coloca tus barcos
      </h2>

      <p style={{ fontFamily: FONT.sans, fontSize: 12, color: TOK.inkSoft, textAlign: "center", margin: 0 }}>
        Selecciona un barco y luego toca la casilla donde colocarlo.
      </p>

      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".1em", color: TOK.inkSoft }}>
          Orientación:{" "}
          <strong style={{ color: TOK.ink }}>
            {state.orientation === "horizontal" ? "Horizontal ↔" : "Vertical ↕"}
          </strong>
        </span>
        <Btn
          variant="ghost"
          onClick={() => dispatch({ type: "TOGGLE_ORIENTATION" })}
          style={{ height: 36, fontSize: 11, padding: "0 14px" }}
        >
          Rotar
        </Btn>
      </div>

      <BattleShipGrid
        board={board}
        mode="placement"
        activeShipId={state.activeShipId}
        onCellClick={handleCellClick}
      />

      {state.placementError && (
        <p style={{ fontFamily: FONT.sans, fontSize: 12, color: TOK.roseDeep, margin: 0 }}>
          {state.placementError}
        </p>
      )}

      <ShipList
        board={board}
        activeShipId={state.activeShipId}
        onSelectShip={(id) => dispatch({ type: "SELECT_SHIP", shipId: id })}
        onRemoveShip={(id) => dispatch({ type: "REMOVE_SHIP", player, shipId: id })}
      />

      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <Btn variant="ghost" onClick={handleClearAll} style={{ height: 40, fontSize: 11, padding: "0 16px" }}>
          Limpiar
        </Btn>
        <Btn
          variant="primary"
          onClick={handleConfirm}
          disabled={!canConfirm}
          style={{ height: 40, fontSize: 11, padding: "0 20px" }}
        >
          Confirmar
        </Btn>
      </div>
    </div>
  );
}

// ─── Confirm Screen ───────────────────────────────────────────────────────────

interface ConfirmScreenProps extends DispatchProps {
  player: Player;
  state: BattleShipState;
}

export function ConfirmScreen({ player, state, dispatch }: ConfirmScreenProps) {
  const board = getPlayerBoard(state, player);
  const playerName = getPlayerName(player);

  function handleBack() {
    playSound("click");
    dispatch(player === 1 ? { type: "BACK_TO_PLACEMENT_P1" } : { type: "BACK_TO_PLACEMENT_P2" });
  }

  function handleProceed() {
    playSound("click");
    dispatch(player === 1 ? { type: "ADVANCE_FROM_CONFIRM_P1" } : { type: "ADVANCE_FROM_CONFIRM_P2" });
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        overflowY: "auto",
        padding: "20px 16px",
        background: TOK.bg,
        height: "100%",
      }}
    >
      <h2
        style={{
          fontFamily: FONT.display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 20,
          color: TOK.ink,
          textAlign: "center",
          margin: 0,
        }}
      >
        {playerName}: ¿Todo bien?
      </h2>

      <p style={{ fontFamily: FONT.sans, fontSize: 12, color: TOK.inkSoft, textAlign: "center", margin: 0 }}>
        Revisa la posición de tus barcos antes de continuar.
      </p>

      <BattleShipGrid board={board} mode="placement" />

      <div style={{ display: "flex", gap: 12, marginTop: 8 }}>
        <Btn variant="ghost" onClick={handleBack} style={{ height: 40, fontSize: 11, padding: "0 16px" }}>
          Volver
        </Btn>
        <Btn variant="primary" onClick={handleProceed} style={{ height: 40, fontSize: 11, padding: "0 20px" }}>
          Parece bien ✓
        </Btn>
      </div>
    </div>
  );
}

// ─── Handoff Screen ───────────────────────────────────────────────────────────

interface HandoffScreenProps {
  toPlayer: Player;
  onReady: () => void;
}

export function HandoffScreen({ toPlayer, onReady }: HandoffScreenProps) {
  const name = getPlayerName(toPlayer) || "tu pareja";

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 50,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 32,
        padding: "0 32px",
        background: TOK.bgDeep,
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 9,
          letterSpacing: ".5em",
          color: TOK.goldBright,
          textTransform: "uppercase",
        }}
      >
        ◆ Pasar dispositivo ◆
      </div>

      <p
        style={{
          fontFamily: FONT.display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 28,
          lineHeight: 1.25,
          color: TOK.goldBright,
          textAlign: "center",
          margin: 0,
        }}
      >
        Pasa el dispositivo a {name}
      </p>

      <GoldRule w={200} color={TOK.goldBright} />

      <p
        style={{
          fontFamily: FONT.sans,
          fontSize: 14,
          color: "#f3e3c8",
          textAlign: "center",
          opacity: 0.8,
          lineHeight: 1.5,
          fontStyle: "italic",
          margin: 0,
        }}
      >
        {CONFIG.battleship.pasarDispositivoMensaje}
      </p>

      <Btn
        variant="primary"
        onClick={() => { playSound("click"); onReady(); }}
        style={{ marginTop: 8 }}
      >
        Listo, ya lo tengo
      </Btn>
    </div>
  );
}

// ─── Battle Screen ────────────────────────────────────────────────────────────

interface BattleScreenProps extends DispatchProps {
  currentPlayer: Player;
  state: BattleShipState;
}

export function BattleScreen({ currentPlayer, state, dispatch }: BattleScreenProps) {
  const targetBoard = getOpponentBoard(state, currentPlayer);
  const ownBoard = getPlayerBoard(state, currentPlayer);
  const playerName = getPlayerName(currentPlayer);

  const mustPassTurn = state.lastShotResult === "miss";
  const ownShipsRemaining = ownBoard.ships.filter((ship) => !ship.isSunk).length;

  function getResultLabel(): string {
    if (!state.lastShotResult) return "";
    if (state.lastShotResult === "sunk") return "¡Hundido! Sigue disparando";
    if (state.lastShotResult === "hit") return "¡Tocado! Sigue disparando";
    return "Agua. Pasa turno";
  }

  function handleCellClick(x: number, y: number) {
    if (mustPassTurn) return;

    const cell = targetBoard.cells[y][x];
    if (cell.state === "hit" || cell.state === "miss" || cell.state === "sunk") return;

    const { result } = processShot(targetBoard, x, y);
    playSound(result === "miss" ? "fail" : "flip");
    dispatch({ type: "SHOOT", player: currentPlayer, x, y });
  }

  function handleEndTurn() {
    playSound("click");
    dispatch(currentPlayer === 1 ? { type: "END_TURN_P1" } : { type: "END_TURN_P2" });
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        overflowY: "auto",
        padding: "20px 16px",
        background: TOK.bg,
        height: "100%",
      }}
    >
      <h2
        style={{
          fontFamily: FONT.display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 20,
          color: TOK.ink,
          margin: 0,
        }}
      >
        Turno de {playerName}
      </h2>

      <p style={{ fontFamily: FONT.sans, fontSize: 12, color: TOK.inkSoft, margin: 0 }}>
        {mustPassTurn ? "Has fallado. Pasa el turno." : "Toca una celda para disparar."}
      </p>

      <BattleShipGrid
        board={targetBoard}
        mode="battle-target"
        onCellClick={handleCellClick}
        isTurnBlocked={mustPassTurn}
      />

      <AnimatePresence>
        {state.lastShotResult && (
          <motion.p
            key={`shot-result-${state.lastShotResult}-${state.shots1}-${state.shots2}`}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            style={{
              fontFamily: FONT.display,
              fontStyle: "italic",
              fontSize: 16,
              fontWeight: 400,
              color: state.lastShotResult === "miss" ? TOK.inkSoft : TOK.roseDeep,
              textAlign: "center",
              margin: 0,
            }}
          >
            {getResultLabel()}
          </motion.p>
        )}
      </AnimatePresence>

      <p style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".08em", color: TOK.inkSoft, margin: 0 }}>
        Tus barcos restantes: <strong style={{ color: TOK.ink }}>{ownShipsRemaining}</strong>
      </p>

      <div style={{ width: "100%" }}>
        <p style={{ fontFamily: FONT.mono, fontSize: 10, letterSpacing: ".1em", color: TOK.inkSoft, textAlign: "center", marginBottom: 6 }}>
          TU TABLERO
        </p>
        <BattleShipGrid board={ownBoard} mode="battle-own" />
      </div>

      {mustPassTurn && (
        <Btn variant="primary" onClick={handleEndTurn} style={{ marginTop: 8 }}>
          Pasar turno
        </Btn>
      )}
    </div>
  );
}

// ─── Game Over Screen ─────────────────────────────────────────────────────────

interface GameOverScreenProps {
  result: BattleShipResult;
  onRetry: () => void;
  onContinue: () => void;
}

export function GameOverScreen({ result, onRetry, onContinue }: GameOverScreenProps) {
  const winnerName = getPlayerName(result.winner);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 22,
        padding: "32px 24px",
        textAlign: "center",
        background: TOK.bg,
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 9,
          letterSpacing: ".5em",
          color: TOK.roseDeep,
          textTransform: "uppercase",
        }}
      >
        ⚓ Batalla naval ⚓
      </div>

      <h2
        style={{
          fontFamily: FONT.display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 32,
          lineHeight: 1.1,
          color: TOK.ink,
          margin: 0,
        }}
      >
        ¡{winnerName} ganó!
      </h2>

      <GoldRule w={160} />

      <p style={{ fontFamily: FONT.display, fontStyle: "italic", fontSize: 15, color: TOK.inkSoft, margin: 0 }}>
        {CONFIG.battleship.mensajeExito}
      </p>

      <div
        style={{
          border: `1px solid ${TOK.gold}44`,
          background: TOK.paper,
          padding: "14px 24px",
          fontFamily: FONT.sans,
          fontSize: 13,
          color: TOK.ink,
          lineHeight: 1.7,
          textAlign: "left",
          width: "100%",
          maxWidth: 280,
        }}
      >
        <div>
          <strong>{CONFIG.pareja.ellaNombre}</strong>: {formatShotCount(result.shots1)}
        </div>
        <div>
          <strong>{CONFIG.pareja.elNombre}</strong>: {formatShotCount(result.shots2)}
        </div>
      </div>

      <GameCompletionActions
        title="Batalla naval completada"
        description={formatBattleShipResultDescription(result)}
        retryLabel="Reiniciar partida"
        continueLabel="Continuar"
        onRetry={onRetry}
        onContinue={onContinue}
      />
    </div>
  );
}
