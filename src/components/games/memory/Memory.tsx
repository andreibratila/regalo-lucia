"use client";

import { useState, useEffect, useReducer, useCallback, useRef } from "react";
import { motion } from "framer-motion";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { playSound } from "@/lib/audio";
import { CONFIG } from "@/config";
import { TOK, FONT } from "@/lib/tokens";
import type { MemoryResult } from "@/lib/gameResults";

// ─── Types ────────────────────────────────────────────────────────────────────

interface MemoryProps {
  onComplete: (result: MemoryResult) => void;
}

interface Card {
  id: number;
  photoIndex: number;
  isFlipped: boolean;
  isMatched: boolean;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const PREVIEW_DURATION_MS = 1800;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildDeck(pairs: number): Card[] {
  const cards: Card[] = [];
  for (let pairIndex = 0; pairIndex < pairs; pairIndex++) {
    cards.push({
      id: pairIndex * 2,
      photoIndex: pairIndex,
      isFlipped: false,
      isMatched: false,
    });
    cards.push({
      id: pairIndex * 2 + 1,
      photoIndex: pairIndex,
      isFlipped: false,
      isMatched: false,
    });
  }
  return shuffleArray(cards);
}

function formatMemoryResultDescription(result: MemoryResult): string {
  return `Has encontrado todos los pares en ${result.attempts} intento${result.attempts === 1 ? "" : "s"}.`;
}

// ─── Card sub-component ───────────────────────────────────────────────────────

interface MemoryCardProps {
  card: Card;
  onClick: (id: number) => void;
  disabled: boolean;
  previewing: boolean;
}

function MemoryCard({ card, onClick, disabled, previewing }: MemoryCardProps) {
  const photos = CONFIG.photos.memory;
  const photoUrl = photos[card.photoIndex] ?? photos[0];
  const isVisible = card.isFlipped || card.isMatched || previewing;

  return (
    <div
      style={{
        position: "relative",
        perspective: "1000px",
        aspectRatio: "1",
        minWidth: 0,
        minHeight: "60px",
        cursor:
          disabled || card.isFlipped || card.isMatched ? "default" : "pointer",
        userSelect: "none",
      }}
      onClick={() => {
        if (disabled || card.isFlipped || card.isMatched) return;
        onClick(card.id);
      }}
    >
      {/* Back face */}
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          backfaceVisibility: "hidden",
          background: TOK.roseDeep,
          backgroundImage:
            "repeating-linear-gradient(45deg, rgba(255,255,255,0.07) 0px, rgba(255,255,255,0.07) 4px, transparent 4px, transparent 12px)",
          borderRadius: 0,
        }}
        animate={{ rotateY: isVisible ? 180 : 0 }}
        transition={{ duration: 0.4 }}
      />

      {/* Front face */}
      <motion.div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          backfaceVisibility: "hidden",
          borderRadius: 0,
        }}
        animate={{ rotateY: isVisible ? 0 : -180 }}
        transition={{ duration: 0.4 }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={photoUrl}
          alt={`Foto del par ${card.photoIndex + 1}`}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: card.isMatched ? 0.65 : 1,
          }}
        />

        {card.isMatched && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: `${TOK.gold}44`,
            }}
          >
            <span style={{ fontSize: 20, color: TOK.goldBright }}>✦</span>
          </div>
        )}
      </motion.div>
    </div>
  );
}

// ─── Game state reducer ───────────────────────────────────────────────────────

interface GameState {
  cards: Card[];
  flippedIds: number[];
  locked: boolean;
  matchCount: number;
  attempts: number;
  completed: boolean;
  previewing: boolean;
  result: MemoryResult | null;
}

type GameAction =
  | { type: "RESET"; totalPairs: number }
  | { type: "END_PREVIEW" }
  | { type: "FLIP_CARD"; cardId: number }
  | { type: "MATCH"; idA: number; idB: number; totalPairs: number }
  | { type: "NO_MATCH"; idA: number; idB: number }
  | { type: "SET_RESULT"; result: MemoryResult };

function makeInitialGameState(totalPairs: number): GameState {
  return {
    cards: buildDeck(totalPairs),
    flippedIds: [],
    locked: true,
    matchCount: 0,
    attempts: 0,
    completed: false,
    previewing: true,
    result: null,
  };
}

function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "RESET":
      return makeInitialGameState(action.totalPairs);

    case "END_PREVIEW":
      return { ...state, locked: false, previewing: false };

    case "FLIP_CARD": {
      if (state.locked || state.completed || state.previewing) return state;

      const clickedCard = state.cards.find((card) => card.id === action.cardId);
      if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched)
        return state;

      const flippedIds = [...state.flippedIds, action.cardId];
      const locked = flippedIds.length === 2;

      return {
        ...state,
        cards: state.cards.map((card) =>
          card.id === action.cardId ? { ...card, isFlipped: true } : card,
        ),
        flippedIds,
        attempts: locked ? state.attempts + 1 : state.attempts,
        locked,
      };
    }

    case "MATCH": {
      const matchCount = state.matchCount + 1;
      return {
        ...state,
        cards: state.cards.map((card) =>
          card.id === action.idA || card.id === action.idB
            ? { ...card, isMatched: true, isFlipped: true }
            : card,
        ),
        flippedIds: [],
        locked: false,
        matchCount,
        completed: matchCount >= action.totalPairs,
      };
    }

    case "NO_MATCH":
      return {
        ...state,
        cards: state.cards.map((card) =>
          card.id === action.idA || card.id === action.idB
            ? { ...card, isFlipped: false }
            : card,
        ),
        flippedIds: [],
        locked: false,
      };

    case "SET_RESULT":
      return { ...state, result: action.result };

    default:
      return state;
  }
}

// ─── Main component ───────────────────────────────────────────────────────────

export function Memory({ onComplete }: MemoryProps) {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const handler = (event: MediaQueryListEvent) => {
      setIsDesktop(event.matches);
    };
    mediaQuery.addEventListener("change", handler);
    return () => {
      mediaQuery.removeEventListener("change", handler);
    };
  }, []);

  const totalPairs = isDesktop ? 8 : 6;

  const [gameState, dispatch] = useReducer(
    gameReducer,
    totalPairs,
    makeInitialGameState,
  );

  const completionNotifiedRef = useRef(false);
  const matchTimeoutRef = useRef<number | null>(null);
  const previewTimeoutRef = useRef<number | null>(null);

  const clearMatchTimeout = useCallback(() => {
    if (matchTimeoutRef.current !== null) {
      window.clearTimeout(matchTimeoutRef.current);
      matchTimeoutRef.current = null;
    }
  }, []);

  const clearPreviewTimeout = useCallback(() => {
    if (previewTimeoutRef.current !== null) {
      window.clearTimeout(previewTimeoutRef.current);
      previewTimeoutRef.current = null;
    }
  }, []);

  const startPreviewTimer = useCallback(() => {
    clearPreviewTimeout();
    previewTimeoutRef.current = window.setTimeout(() => {
      previewTimeoutRef.current = null;
      dispatch({ type: "END_PREVIEW" });
    }, PREVIEW_DURATION_MS);
  }, [clearPreviewTimeout]);

  function resetMemory() {
    clearMatchTimeout();
    clearPreviewTimeout();
    completionNotifiedRef.current = false;
    dispatch({ type: "RESET", totalPairs });
    startPreviewTimer();
  }

  function handleContinue() {
    if (!gameState.result) return;
    onComplete(gameState.result);
  }

  useEffect(() => {
    completionNotifiedRef.current = false;
    clearMatchTimeout();
    clearPreviewTimeout();
    dispatch({ type: "RESET", totalPairs });
    startPreviewTimer();
  }, [totalPairs, clearMatchTimeout, clearPreviewTimeout, startPreviewTimer]);

  useEffect(() => {
    return () => {
      clearMatchTimeout();
      clearPreviewTimeout();
    };
  }, [clearMatchTimeout, clearPreviewTimeout]);

  useEffect(() => {
    if (!gameState.completed) return;
    if (completionNotifiedRef.current) return;

    completionNotifiedRef.current = true;

    const nextResult: MemoryResult = { attempts: gameState.attempts };
    dispatch({ type: "SET_RESULT", result: nextResult });
    playSound("complete");
  }, [gameState.completed, gameState.attempts]);

  function handleCardClick(cardId: number) {
    if (gameState.locked || gameState.completed || gameState.previewing) return;

    const clickedCard = gameState.cards.find((card) => card.id === cardId);
    if (!clickedCard || clickedCard.isFlipped || clickedCard.isMatched) return;

    playSound("flip");
    dispatch({ type: "FLIP_CARD", cardId });

    const nextFlippedIds = [...gameState.flippedIds, cardId];
    if (nextFlippedIds.length !== 2) return;

    clearMatchTimeout();

    matchTimeoutRef.current = window.setTimeout(() => {
      matchTimeoutRef.current = null;

      const [idA, idB] = nextFlippedIds;
      const cardA = gameState.cards.find((card) => card.id === idA);
      const cardB = gameState.cards.find((card) => card.id === idB);

      if (!cardA || !cardB) return;

      if (cardA.photoIndex === cardB.photoIndex) {
        playSound("complete");
        dispatch({ type: "MATCH", idA, idB, totalPairs });
        return;
      }

      playSound("fail");
      dispatch({ type: "NO_MATCH", idA, idB });
    }, 1000);
  }

  const cols = 4;
  const rows = Math.ceil(gameState.cards.length / cols);

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 16,
        padding: "20px 16px",
        background: TOK.bg,
        overflowY: "auto",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 420,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span
          style={{
            fontFamily: FONT.display,
            fontStyle: "italic",
            fontSize: 18,
            color: TOK.ink,
          }}
        >
          Memory
        </span>

        <span
          style={{
            fontFamily: FONT.mono,
            fontSize: 11,
            letterSpacing: ".1em",
            color: TOK.inkSoft,
            border: `1px solid ${TOK.gold}44`,
            padding: "3px 10px",
          }}
        >
          {gameState.previewing
            ? "Memoriza…"
            : `${gameState.attempts} intentos`}
        </span>
      </div>

      <p
        style={{
          width: "100%",
          maxWidth: 420,
          fontFamily: FONT.mono,
          fontSize: 11,
          letterSpacing: ".08em",
          color: TOK.inkSoft,
          margin: 0,
        }}
      >
        {gameState.previewing
          ? "Observa las cartas antes de empezar."
          : `${gameState.matchCount}/${totalPairs} pares encontrados`}
      </p>

      <div
        style={{
          width: "100%",
          maxWidth: 420,
          display: "grid",
          gridTemplateColumns: `repeat(${cols}, 1fr)`,
          gridTemplateRows: `repeat(${rows}, 1fr)`,
          gap: 6,
        }}
      >
        {gameState.cards.map((card) => (
          <MemoryCard
            key={card.id}
            card={card}
            onClick={handleCardClick}
            disabled={
              gameState.locked || gameState.completed || gameState.previewing
            }
            previewing={gameState.previewing}
          />
        ))}
      </div>

      {gameState.completed && gameState.result && (
        <GameCompletionActions
          title="Lo has completado igual como me completas a mi <3 "
          description={formatMemoryResultDescription(gameState.result)}
          onRetry={resetMemory}
          onContinue={handleContinue}
        />
      )}
    </div>
  );
}
