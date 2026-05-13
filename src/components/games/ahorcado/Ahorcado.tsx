"use client";

import { useCallback, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { CONFIG } from "@/config";
import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import type { AhorcadoResult } from "@/lib/gameResults";

// ─── Types ────────────────────────────────────────────────────────────────────

type GameStatus = "playing" | "won" | "lost";

interface AhorcadoProps {
  onComplete: (result: AhorcadoResult) => void;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const KEYBOARD_ROWS = [
  ["Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P"],
  ["A", "S", "D", "F", "G", "H", "J", "K", "L", "Ñ"],
  ["Z", "X", "C", "V", "B", "N", "M"],
];

const SPANISH_LETTERS = /^[A-ZÑ]$/;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeLetter(value: string): string {
  return value.toUpperCase();
}

function normalizeWord(value: string): string {
  return value.trim().toUpperCase();
}

function isGuessableChar(char: string): boolean {
  return SPANISH_LETTERS.test(char);
}

function getUniqueLetters(word: string): string[] {
  return Array.from(new Set(word.split("").filter(isGuessableChar)));
}

function buildFailureMessage(template: string, word: string): string {
  return template.replace("{palabra}", word);
}

function createAhorcadoResult(params: {
  failures: number;
  status: GameStatus;
}): AhorcadoResult {
  return { failures: params.failures, won: params.status === "won", usedHint: false };
}

function formatAhorcadoResultDescription(result: AhorcadoResult): string {
  if (result.won) {
    return result.failures > 0
      ? `Has ganado con ${result.failures} fallo${result.failures === 1 ? "" : "s"}.`
      : "Has ganado sin fallos.";
  }
  return `Has llegado al límite de ${result.failures} fallo${result.failures === 1 ? "" : "s"}.`;
}

function getKeyStyle(params: {
  letter: string;
  guessedLetters: Set<string>;
  wrongLetters: string[];
  targetLetters: string[];
}): React.CSSProperties {
  const { letter, guessedLetters, wrongLetters, targetLetters } = params;

  const base: React.CSSProperties = {
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: FONT.mono,
    fontWeight: 600,
    textTransform: "uppercase",
    borderRadius: 0,
    fontSize: 12,
    height: 40,
    minWidth: 30,
    padding: "0 4px",
    transition: "background .15s",
    userSelect: "none",
    border: "1px solid",
    letterSpacing: ".05em",
  };

  if (guessedLetters.has(letter) && targetLetters.includes(letter)) {
    return { ...base, background: TOK.gold, color: TOK.bgDeep, borderColor: TOK.gold, cursor: "default" };
  }

  if (wrongLetters.includes(letter)) {
    return { ...base, background: TOK.roseDeep, color: "#fff", borderColor: TOK.roseDeep, cursor: "default" };
  }

  return { ...base, background: TOK.bgSoft, color: TOK.ink, borderColor: `${TOK.gold}55`, cursor: "pointer" };
}

// ─── Hangman Drawing ──────────────────────────────────────────────────────────

interface HangmanDrawingProps {
  failures: number;
  maxFailures: number;
}

function HangmanDrawing({ failures, maxFailures }: HangmanDrawingProps) {
  const progress = Math.min(failures, maxFailures);

  return (
    <div
      style={{
        margin: "0 auto",
        width: "100%",
        maxWidth: 260,
        border: `1px solid ${TOK.gold}44`,
        background: TOK.paper,
        padding: "12px 16px",
      }}
    >
      <svg
        viewBox="0 0 180 160"
        role="img"
        aria-label={`Ahorcado: ${failures} fallos de ${maxFailures}`}
        style={{ width: "100%", height: "auto", color: TOK.ink }}
      >
        <line x1="20" y1="145" x2="150" y2="145" stroke="currentColor" strokeWidth="5" />
        <line x1="45" y1="145" x2="45" y2="20" stroke="currentColor" strokeWidth="5" />
        <line x1="43" y1="20" x2="115" y2="20" stroke="currentColor" strokeWidth="5" />
        <line x1="115" y1="20" x2="115" y2="38" stroke="currentColor" strokeWidth="4" />

        {progress >= 1 && (
          <circle cx="115" cy="53" r="15" fill="none" stroke="currentColor" strokeWidth="4" />
        )}
        {progress >= 2 && (
          <line x1="115" y1="68" x2="115" y2="105" stroke="currentColor" strokeWidth="4" />
        )}
        {progress >= 3 && (
          <line x1="115" y1="78" x2="92" y2="92" stroke="currentColor" strokeWidth="4" />
        )}
        {progress >= 4 && (
          <line x1="115" y1="78" x2="138" y2="92" stroke="currentColor" strokeWidth="4" />
        )}
        {progress >= 5 && (
          <line x1="115" y1="105" x2="95" y2="130" stroke="currentColor" strokeWidth="4" />
        )}
        {progress >= 6 && (
          <line x1="115" y1="105" x2="135" y2="130" stroke="currentColor" strokeWidth="4" />
        )}
      </svg>
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Ahorcado({ onComplete }: AhorcadoProps) {
  const { palabra, maxIntentos, mensajeExito, mensajeFracaso } = CONFIG.ahorcado;

  const target = useMemo(() => normalizeWord(palabra), [palabra]);
  const targetLetters = useMemo(() => getUniqueLetters(target), [target]);
  const maxFailures = Math.max(1, maxIntentos);

  const [guessedLetters, setGuessedLetters] = useState<Set<string>>(() => new Set());
  const [wrongLetters, setWrongLetters] = useState<string[]>([]);
  const [gameStatus, setGameStatus] = useState<GameStatus>("playing");
  const [lastGuess, setLastGuess] = useState<string | null>(null);
  const [result, setResult] = useState<AhorcadoResult | null>(null);

  const failures = wrongLetters.length;

  const maskedWord = useMemo(() => {
    return target.split("").map((char) => {
      if (!isGuessableChar(char)) return char;
      return guessedLetters.has(char) ? char : "";
    });
  }, [target, guessedLetters]);

  const statusMessage =
    gameStatus === "won"
      ? mensajeExito
      : gameStatus === "lost"
        ? buildFailureMessage(mensajeFracaso, palabra)
        : null;

  const selectedResultDescription = result ? formatAhorcadoResultDescription(result) : undefined;

  const finishGame = useCallback(
    (status: "won" | "lost", nextFailures: number) => {
      const nextResult = createAhorcadoResult({ failures: nextFailures, status });
      setGameStatus(status);
      setResult(nextResult);
      playSound(status === "won" ? "complete" : "fail");
    },
    [],
  );

  const resetGame = useCallback(() => {
    setGuessedLetters(new Set());
    setWrongLetters([]);
    setGameStatus("playing");
    setLastGuess(null);
    setResult(null);
  }, []);

  const handleGuess = useCallback(
    (letter: string) => {
      if (gameStatus !== "playing") return;

      const normalizedLetter = normalizeLetter(letter);
      if (!isGuessableChar(normalizedLetter)) return;
      if (guessedLetters.has(normalizedLetter)) return;
      if (wrongLetters.includes(normalizedLetter)) return;

      setLastGuess(normalizedLetter);

      const nextGuessedLetters = new Set(guessedLetters);
      nextGuessedLetters.add(normalizedLetter);

      if (targetLetters.includes(normalizedLetter)) {
        setGuessedLetters(nextGuessedLetters);
        playSound("click");

        const hasWon = targetLetters.every((targetLetter) =>
          nextGuessedLetters.has(targetLetter),
        );

        if (hasWon) finishGame("won", failures);
        return;
      }

      const nextWrongLetters = [...wrongLetters, normalizedLetter];
      const nextFailures = nextWrongLetters.length;

      setGuessedLetters(nextGuessedLetters);
      setWrongLetters(nextWrongLetters);
      playSound("fail");

      if (nextFailures >= maxFailures) finishGame("lost", nextFailures);
    },
    [failures, finishGame, gameStatus, guessedLetters, maxFailures, targetLetters, wrongLetters],
  );

  function handleContinue() {
    if (!result) return;
    onComplete(result);
  }

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
        overflow: "hidden",
        padding: "16px",
        background: TOK.bg,
      }}
    >
      {/* Header */}
      <div style={{ flexShrink: 0, textAlign: "center" }}>
        <h2
          style={{
            fontFamily: FONT.display,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 18,
            color: TOK.ink,
            margin: "0 0 4px",
          }}
        >
          Ahorcado
        </h2>
        <p style={{ fontFamily: FONT.mono, fontSize: 10, color: TOK.inkSoft, margin: 0, letterSpacing: ".1em" }}>
          Adivina la palabra · máx. {maxFailures} fallos
        </p>
      </div>

      <HangmanDrawing failures={failures} maxFailures={maxFailures} />

      {/* Status message */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            key={gameStatus}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            style={{
              width: "100%",
              padding: "10px 14px",
              textAlign: "center",
              fontFamily: FONT.sans,
              fontSize: 13,
              fontWeight: 600,
              border: `1px solid ${gameStatus === "won" ? TOK.gold : TOK.roseDeep}55`,
              background: gameStatus === "won" ? `${TOK.gold}15` : `${TOK.roseDeep}12`,
              color: gameStatus === "won" ? TOK.ink : TOK.roseDeep,
            }}
          >
            {statusMessage}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Word display */}
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 8, maxWidth: "100%" }}>
        {maskedWord.map((char, index) => {
          const isSpace = char === " ";
          return (
            <motion.div
              key={`${char}-${index}`}
              initial={false}
              animate={char && !isSpace ? { scale: [1, 1.08, 1] } : {}}
              transition={{ duration: 0.18 }}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: FONT.sans,
                fontWeight: 700,
                fontSize: 20,
                textTransform: "uppercase",
                ...(isSpace
                  ? { width: 16, borderBottom: "2px solid transparent" }
                  : {
                      height: 40,
                      width: 30,
                      borderBottom: `2px solid ${TOK.roseDeep}`,
                      color: TOK.ink,
                    }),
              }}
            >
              {char}
            </motion.div>
          );
        })}
      </div>

      {/* Last guess / word reveal */}
      <div style={{ minHeight: 20, display: "flex", alignItems: "center", justifyContent: "center" }}>
        {lastGuess && gameStatus === "playing" && (
          <p style={{ fontFamily: FONT.mono, fontSize: 11, color: TOK.inkSoft }}>
            Última letra: <strong>{lastGuess}</strong>
          </p>
        )}
        {gameStatus !== "playing" && (
          <p style={{ fontFamily: FONT.mono, fontSize: 11, color: TOK.inkSoft }}>
            Palabra: <strong>{target}</strong>
          </p>
        )}
      </div>

      {wrongLetters.length > 0 && (
        <p style={{ fontFamily: FONT.mono, fontSize: 10, color: TOK.inkSoft, textAlign: "center", letterSpacing: ".1em" }}>
          Fallos: {wrongLetters.join(" · ")} — {failures}/{maxFailures}
        </p>
      )}

      {gameStatus !== "playing" && result && (
        <GameCompletionActions
          title={gameStatus === "won" ? "¡Ahorcado superado!" : "Ahorcado fallado"}
          description={selectedResultDescription}
          onRetry={resetGame}
          onContinue={handleContinue}
        />
      )}

      {/* Keyboard */}
      <div
        style={{
          width: "100%",
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 4,
          paddingBottom: 4,
        }}
      >
        {KEYBOARD_ROWS.map((row, rowIndex) => (
          <div key={rowIndex} style={{ display: "flex", justifyContent: "center", gap: 3 }}>
            {row.map((letter) => {
              const isDisabled =
                gameStatus !== "playing" ||
                guessedLetters.has(letter) ||
                wrongLetters.includes(letter);

              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => handleGuess(letter)}
                  disabled={isDisabled}
                  style={getKeyStyle({ letter, guessedLetters, wrongLetters, targetLetters })}
                  aria-label={`Letra ${letter}`}
                >
                  {letter}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
