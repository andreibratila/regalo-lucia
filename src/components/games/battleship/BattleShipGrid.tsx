"use client";

import type { CSSProperties, ReactNode } from "react";
import { TOK } from "@/lib/tokens";

import { GRID_SIZE } from "./battleshipLogic";
import type { Board } from "./battleshipTypes";

type GridMode = "placement" | "battle-target" | "battle-own";

interface BattleShipGridProps {
  board: Board;
  mode: GridMode;
  activeShipId?: string | null;
  onCellClick?: (x: number, y: number) => void;
  isTurnBlocked?: boolean;
}

function getCellView(params: {
  state: Board["cells"][number][number]["state"];
  mode: GridMode;
  activeShipId: string | null;
  isTurnBlocked: boolean;
}): {
  style: CSSProperties;
  content: ReactNode;
  clickable: boolean;
} {
  const { state, mode, activeShipId, isTurnBlocked } = params;

  const base: CSSProperties = {
    background: `${TOK.gold}18`,
    cursor: "default",
  };

  if (mode === "placement") {
    if (state === "ship") {
      return { style: { background: `${TOK.roseDeep}cc` }, content: null, clickable: false };
    }
    if (activeShipId) {
      return { style: { ...base, cursor: "pointer" }, content: null, clickable: true };
    }
    return { style: base, content: null, clickable: false };
  }

  if (state === "sunk") {
    return {
      style: { background: TOK.bgDeep },
      content: <span style={{ color: TOK.goldBright, fontSize: 12, fontWeight: 700, userSelect: "none" }}>✕</span>,
      clickable: false,
    };
  }

  if (state === "hit") {
    return {
      style: { background: `${TOK.roseDeep}cc` },
      content: <span style={{ color: "#fff", fontSize: 12, fontWeight: 700, userSelect: "none" }}>✕</span>,
      clickable: false,
    };
  }

  if (state === "miss") {
    return {
      style: { background: `${TOK.gold}30` },
      content: <span style={{ color: TOK.inkSoft, fontSize: 14, userSelect: "none" }}>·</span>,
      clickable: false,
    };
  }

  if (mode === "battle-own" && state === "ship") {
    return { style: { background: `${TOK.rose}66` }, content: null, clickable: false };
  }

  if (mode === "battle-target" && !isTurnBlocked) {
    return { style: { ...base, cursor: "pointer" }, content: null, clickable: true };
  }

  return { style: base, content: null, clickable: false };
}

export function BattleShipGrid({
  board,
  mode,
  activeShipId = null,
  onCellClick,
  isTurnBlocked = false,
}: BattleShipGridProps) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: `repeat(${GRID_SIZE}, minmax(36px, 44px))`,
        gap: 2,
      }}
    >
      {board.cells.flatMap((row, y) =>
        row.map((cell, x) => {
          const view = getCellView({
            state: cell.state,
            mode,
            activeShipId,
            isTurnBlocked,
          });

          return (
            <button
              key={`${x}-${y}`}
              type="button"
              aria-label={`Celda ${x + 1}-${y + 1}`}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                minHeight: 36,
                minWidth: 36,
                aspectRatio: "1",
                border: `1px solid ${TOK.gold}44`,
                borderRadius: 0,
                transition: "background .1s",
                ...view.style,
              }}
              onClick={() => {
                if (!view.clickable) return;
                onCellClick?.(x, y);
              }}
            >
              {view.content}
            </button>
          );
        }),
      )}
    </div>
  );
}
