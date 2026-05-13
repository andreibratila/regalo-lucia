"use client";

import type { ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { TOK } from "@/lib/tokens";
import { GameHeader } from "@/components/ui/GameHeader";

// ─── Types ────────────────────────────────────────────────────────────────────

interface GameShellProps {
  currentScreenIndex: number;
  completedGamesCount: number;
  totalGames: number;
  showProgress: boolean;
  gameName?: string;
  children: ReactNode;
}

// ─── Motion variants ──────────────────────────────────────────────────────────

const screenVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 },
};

const screenTransition = {
  duration: 0.3,
  ease: [0.4, 0, 0.2, 1] as const,
};

// ─── Progress bar (non-game screens) ─────────────────────────────────────────

interface ProgressBarProps {
  completed: number;
  total: number;
}

function ProgressBar({ completed, total }: ProgressBarProps) {
  const safeTotal = Math.max(0, total);
  const safeCompleted = Math.min(Math.max(0, completed), safeTotal);
  const percentage =
    safeTotal === 0 ? 0 : Math.min(100, (safeCompleted / safeTotal) * 100);

  return (
    <div
      role="progressbar"
      aria-valuenow={safeCompleted}
      aria-valuemin={0}
      aria-valuemax={safeTotal}
      aria-label={`Progreso: ${safeCompleted} de ${safeTotal} juegos completados`}
      style={{
        width: "100%",
        height: 2,
        background: `${TOK.gold}33`,
        overflow: "hidden",
      }}
    >
      <motion.div
        style={{ height: "100%", background: TOK.gold }}
        initial={{ width: 0 }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      />
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function GameShell({
  currentScreenIndex,
  completedGamesCount,
  totalGames,
  showProgress,
  gameName,
  children,
}: GameShellProps) {
  return (
    <div className="flex flex-col h-full w-full">
      {showProgress && (
        <div className="flex-shrink-0">
          {gameName ? (
            <GameHeader
              idx={completedGamesCount + 1}
              total={totalGames}
              name={gameName}
            />
          ) : (
            <div className="px-4 pt-3 pb-1">
              <ProgressBar completed={completedGamesCount} total={totalGames} />
            </div>
          )}
        </div>
      )}

      <div className="flex-1 relative overflow-hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={String(currentScreenIndex)}
            variants={screenVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={screenTransition}
            className="h-full w-full absolute inset-0"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
