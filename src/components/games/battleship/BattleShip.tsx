"use client";

import { useCallback, useMemo, useReducer } from "react";
import { AnimatePresence, motion } from "framer-motion";

import type { BattleShipResult } from "@/lib/gameResults";

import { battleShipReducer, initialBattleShipState } from "./battleshipLogic";
import {
  BattleScreen,
  ConfirmScreen,
  GameOverScreen,
  HandoffScreen,
  PlacementScreen,
} from "./BattleShipScreens";

interface BattleShipProps {
  onComplete: (result: BattleShipResult) => void;
}

function createBattleShipResult(state: {
  shots1: number;
  shots2: number;
  winner: BattleShipResult["winner"] | null;
}): BattleShipResult | null {
  if (!state.winner) return null;

  return {
    shots1: state.shots1,
    shots2: state.shots2,
    winner: state.winner,
  };
}

function ScreenFrame({
  children,
  variant = "slide",
  id,
}: {
  id: string;
  children: React.ReactNode;
  variant?: "slide" | "fade" | "scale";
}) {
  const animation =
    variant === "fade"
      ? {
          initial: { opacity: 0 },
          animate: { opacity: 1 },
          exit: { opacity: 0 },
        }
      : variant === "scale"
        ? {
            initial: { opacity: 0, scale: 0.95 },
            animate: { opacity: 1, scale: 1 },
            exit: { opacity: 0 },
          }
        : {
            initial: { opacity: 0, x: 30 },
            animate: { opacity: 1, x: 0 },
            exit: { opacity: 0, x: -30 },
          };

  return (
    <motion.div
      key={id}
      {...animation}
      className="absolute inset-0 overflow-y-auto"
    >
      {children}
    </motion.div>
  );
}

export function BattleShip({ onComplete }: BattleShipProps) {
  const [state, dispatch] = useReducer(
    battleShipReducer,
    undefined,
    initialBattleShipState,
  );

  const result = useMemo(() => createBattleShipResult(state), [state]);

  const handleRetry = useCallback(() => {
    dispatch({ type: "RESET_GAME" });
  }, []);

  const handleContinue = useCallback(() => {
    if (!result) return;

    onComplete(result);
  }, [onComplete, result]);

  const { phase } = state;

  return (
    <div className="relative h-full w-full overflow-hidden" style={{ background: "#f0d5cf" }}>
      <AnimatePresence mode="wait">
        {phase === "placing_p1" && (
          <ScreenFrame id="placing_p1">
            <PlacementScreen player={1} state={state} dispatch={dispatch} />
          </ScreenFrame>
        )}

        {phase === "confirm_p1" && (
          <ScreenFrame id="confirm_p1">
            <ConfirmScreen player={1} state={state} dispatch={dispatch} />
          </ScreenFrame>
        )}

        {phase === "handoff_to_p2_placement" && (
          <ScreenFrame id="handoff_to_p2_placement" variant="fade">
            <HandoffScreen
              toPlayer={2}
              onReady={() => dispatch({ type: "READY_FOR_P2_PLACEMENT" })}
            />
          </ScreenFrame>
        )}

        {phase === "placing_p2" && (
          <ScreenFrame id="placing_p2">
            <PlacementScreen player={2} state={state} dispatch={dispatch} />
          </ScreenFrame>
        )}

        {phase === "confirm_p2" && (
          <ScreenFrame id="confirm_p2">
            <ConfirmScreen player={2} state={state} dispatch={dispatch} />
          </ScreenFrame>
        )}

        {phase === "handoff_to_p1_battle" && (
          <ScreenFrame id="handoff_to_p1_battle" variant="fade">
            <HandoffScreen
              toPlayer={1}
              onReady={() => dispatch({ type: "START_BATTLE" })}
            />
          </ScreenFrame>
        )}

        {phase === "battle_p1" && (
          <ScreenFrame id="battle_p1">
            <BattleScreen currentPlayer={1} state={state} dispatch={dispatch} />
          </ScreenFrame>
        )}

        {phase === "handoff_to_p2_battle" && (
          <ScreenFrame id="handoff_to_p2_battle" variant="fade">
            <HandoffScreen
              toPlayer={2}
              onReady={() => dispatch({ type: "READY_FOR_P2_BATTLE" })}
            />
          </ScreenFrame>
        )}

        {phase === "battle_p2" && (
          <ScreenFrame id="battle_p2">
            <BattleScreen currentPlayer={2} state={state} dispatch={dispatch} />
          </ScreenFrame>
        )}

        {phase === "handoff_to_p1_turn" && (
          <ScreenFrame id="handoff_to_p1_turn" variant="fade">
            <HandoffScreen
              toPlayer={1}
              onReady={() => dispatch({ type: "READY_FOR_P1_TURN" })}
            />
          </ScreenFrame>
        )}

        {phase === "game_over" && result && (
          <ScreenFrame id="game_over" variant="scale">
            <GameOverScreen
              result={result}
              onRetry={handleRetry}
              onContinue={handleContinue}
            />
          </ScreenFrame>
        )}
      </AnimatePresence>
    </div>
  );
}
