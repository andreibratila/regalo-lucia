"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { CONFIG } from "@/config";
import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import { Btn } from "@/components/ui/Btn";
import type { SopaDeCalabazaResult } from "@/lib/gameResults";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SopaDeCalabazaProps {
  onComplete: (result: SopaDeCalabazaResult) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function normalizeAnswer(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function isCorrectAnswer(input: string, acceptedAnswers: readonly string[]) {
  const normalizedInput = normalizeAnswer(input);
  return acceptedAnswers.some((answer) => normalizeAnswer(answer) === normalizedInput);
}

function createSopaResult(params: {
  failures: number;
  usedHint: boolean;
}): SopaDeCalabazaResult {
  return { usedHint: params.usedHint };
}

function formatCompletionDescription(params: {
  failures: number;
  usedHint: boolean;
}): string {
  const parts: string[] = [];

  if (params.failures > 0) {
    parts.push(`Has fallado ${params.failures} vez${params.failures === 1 ? "" : "es"}`);
  } else {
    parts.push("Has acertado sin fallos");
  }

  parts.push(params.usedHint ? "usando pista" : "sin usar pista");
  return `${parts.join(" y ")}.`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function SopaDeCalabaza({ onComplete }: SopaDeCalabazaProps) {
  const { enunciado, respuestas, pista, mensajeExito } = CONFIG.sopaDeCalabaza;

  const [input, setInput] = useState("");
  const [inputFocused, setInputFocused] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [failureCount, setFailureCount] = useState(0);

  const inputRef = useRef<HTMLInputElement>(null);
  const completedRef = useRef(false);

  const completionDescription = useMemo(() => {
    return formatCompletionDescription({ failures: failureCount, usedHint: showHint });
  }, [failureCount, showHint]);

  function handleSubmit() {
    if (!input.trim() || unlocked) return;

    if (isCorrectAnswer(input, respuestas)) {
      playSound("complete");
      setErrorMsg(null);
      setUnlocked(true);
      return;
    }

    playSound("fail");
    setFailureCount((current) => current + 1);
    setErrorMsg("Esa no es la respuesta. Sigue intentando.");
    setInput("");
    inputRef.current?.focus();
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Enter") handleSubmit();
  }

  function handleComplete() {
    if (completedRef.current) return;
    completedRef.current = true;
    onComplete(createSopaResult({ failures: failureCount, usedHint: showHint }));
  }

  function handleShowHint() {
    playSound("click");
    setShowHint(true);
  }

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 20,
        overflowY: "auto",
        padding: "20px 20px",
        background: TOK.bg,
      }}
    >
      <h2
        style={{
          flexShrink: 0,
          fontFamily: FONT.display,
          fontStyle: "italic",
          fontWeight: 400,
          fontSize: 20,
          color: TOK.ink,
          textAlign: "center",
          margin: 0,
        }}
      >
        La Pregunta Final
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        style={{
          flexShrink: 0,
          border: `1px solid ${TOK.gold}55`,
          background: TOK.bgSoft,
          padding: "18px 20px",
          textAlign: "center",
        }}
      >
        <p
          style={{
            fontFamily: FONT.display,
            fontStyle: "italic",
            fontSize: 17,
            lineHeight: 1.45,
            color: TOK.ink,
            margin: 0,
          }}
        >
          {enunciado}
        </p>
      </motion.div>

      <p
        style={{
          flexShrink: 0,
          fontFamily: FONT.sans,
          fontSize: 12,
          fontStyle: "italic",
          color: TOK.inkSoft,
          textAlign: "center",
          margin: 0,
        }}
      >
        Haz preguntas en voz alta y tu pareja te responde
      </p>

      {failureCount > 0 && !unlocked && (
        <p
          style={{
            fontFamily: FONT.mono,
            fontSize: 11,
            letterSpacing: ".1em",
            color: TOK.inkSoft,
            textAlign: "center",
            margin: 0,
          }}
        >
          Fallos: {failureCount}
        </p>
      )}

      {pista && !showHint && !unlocked && (
        <div style={{ flexShrink: 0, display: "flex", justifyContent: "center" }}>
          <Btn
            variant="ghost"
            onClick={handleShowHint}
            style={{ color: TOK.inkSoft, border: `1px solid ${TOK.gold}55` }}
          >
            Ver pista
          </Btn>
        </div>
      )}

      <AnimatePresence>
        {showHint && pista && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            style={{ flexShrink: 0, overflow: "hidden" }}
          >
            <div
              style={{
                border: `1px solid ${TOK.gold}66`,
                background: `${TOK.gold}18`,
                padding: "12px 16px",
                fontFamily: FONT.sans,
                fontSize: 13,
                color: TOK.ink,
                lineHeight: 1.5,
              }}
            >
              <span style={{ fontWeight: 600, color: TOK.gold }}>Pista: </span>
              {pista}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {!unlocked ? (
        <div style={{ flexShrink: 0, display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            ref={inputRef}
            type="text"
            value={input}
            onChange={(event) => {
              setInput(event.target.value);
              setErrorMsg(null);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => setInputFocused(true)}
            onBlur={() => setInputFocused(false)}
            placeholder="Escribe la respuesta…"
            style={{
              minHeight: 48,
              width: "100%",
              border: `1px solid ${inputFocused ? TOK.gold : `${TOK.gold}55`}`,
              background: TOK.paper,
              padding: "0 16px",
              fontFamily: FONT.sans,
              fontSize: 14,
              color: TOK.ink,
              outline: "none",
              transition: "border-color .15s",
              borderRadius: 0,
              boxSizing: "border-box",
            }}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
          />

          <AnimatePresence>
            {errorMsg && (
              <motion.p
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={{
                  fontFamily: FONT.sans,
                  fontSize: 12,
                  color: TOK.roseDeep,
                  textAlign: "center",
                  margin: 0,
                }}
              >
                {errorMsg}
              </motion.p>
            )}
          </AnimatePresence>

          <Btn
            variant="primary"
            onClick={handleSubmit}
            disabled={!input.trim()}
            style={{ width: "100%" }}
          >
            Confirmar
          </Btn>
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          style={{
            flexShrink: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div
            style={{
              border: `1px solid ${TOK.gold}`,
              background: `${TOK.gold}15`,
              padding: "18px 20px",
              textAlign: "center",
              width: "100%",
            }}
          >
            <p
              style={{
                fontFamily: FONT.display,
                fontStyle: "italic",
                fontSize: 16,
                lineHeight: 1.5,
                color: TOK.ink,
                margin: 0,
              }}
            >
              {mensajeExito}
            </p>
          </div>

          <GameCompletionActions
            title="Pregunta final superada"
            description={completionDescription}
            onContinue={handleComplete}
          />
        </motion.div>
      )}
    </div>
  );
}
