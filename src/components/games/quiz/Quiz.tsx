"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { Btn } from "@/components/ui/Btn";
import { CONFIG } from "@/config";
import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import type { QuizResult } from "@/lib/gameResults";

// ─── Types ────────────────────────────────────────────────────────────────────

interface QuizProps {
  onComplete: (result: QuizResult) => void;
}

type QuizPhase = "playing" | "feedback" | "finished";

type QuizQuestion = (typeof CONFIG.quiz.preguntas)[number];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function createQuizResult(params: {
  correct: number;
  total: number;
  passThreshold: number;
}): QuizResult {
  const passed = params.correct >= params.passThreshold;

  return {
    failures: passed ? 0 : 1,
    correct: params.correct,
    total: params.total,
    passed,
  };
}

function getAnswerFeedback(params: {
  question: QuizQuestion;
  selectedIndex: number | null;
}): string | null {
  const { question, selectedIndex } = params;
  if (selectedIndex === null) return null;

  const isCorrect = selectedIndex === question.respuestaCorrectaIndex;
  return isCorrect
    ? (question.feedbackCorrecto ?? "¡Correcto!")
    : (question.feedbackIncorrecto ?? "Incorrecto.");
}

function getOptionStyle(params: {
  phase: QuizPhase;
  selectedIndex: number | null;
  optionIndex: number;
  correctIndex: number;
}): React.CSSProperties {
  const { phase, selectedIndex, optionIndex, correctIndex } = params;

  const base: React.CSSProperties = {
    width: "100%",
    minHeight: 52,
    padding: "10px 16px",
    border: `1px solid ${TOK.gold}55`,
    background: TOK.paper,
    color: TOK.ink,
    fontFamily: FONT.sans,
    fontSize: 14,
    fontWeight: 500,
    textAlign: "left",
    cursor: "pointer",
    transition: "border-color .15s, background .15s",
    borderRadius: 0,
  };

  if (phase !== "feedback") return base;

  const isSelected = selectedIndex === optionIndex;
  const isCorrect = optionIndex === correctIndex;

  if (isSelected && isCorrect) {
    return { ...base, background: `${TOK.gold}22`, border: `1px solid ${TOK.gold}`, color: TOK.ink };
  }

  if (isSelected && !isCorrect) {
    return { ...base, background: `${TOK.roseDeep}15`, border: `1px solid ${TOK.roseDeep}`, color: TOK.roseDeep };
  }

  if (isCorrect) {
    return { ...base, background: `${TOK.gold}15`, border: `1px solid ${TOK.gold}88`, color: TOK.ink };
  }

  return { ...base, opacity: 0.45, cursor: "default" };
}

function getFeedbackStyle(isCorrect: boolean): React.CSSProperties {
  return {
    padding: "10px 14px",
    border: `1px solid ${isCorrect ? TOK.gold : TOK.roseDeep}55`,
    background: isCorrect ? `${TOK.gold}15` : `${TOK.roseDeep}12`,
    color: isCorrect ? TOK.ink : TOK.roseDeep,
    fontFamily: FONT.sans,
    fontSize: 12,
    fontWeight: 500,
    lineHeight: 1.5,
  };
}

// ─── QuizEndScreen ────────────────────────────────────────────────────────────

interface QuizEndScreenProps {
  result: QuizResult;
  successMessage: string;
  failureMessage: string;
  onRetry: () => void;
  onContinue: () => void;
}

function QuizEndScreen({
  result,
  successMessage,
  failureMessage,
  onRetry,
  onContinue,
}: QuizEndScreenProps) {
  const title = result.passed ? successMessage : failureMessage;

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 24,
        padding: "32px 24px",
        textAlign: "center",
        background: TOK.bg,
      }}
    >
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        style={{
          fontFamily: FONT.mono,
          fontSize: 10,
          letterSpacing: ".5em",
          color: TOK.gold,
          textTransform: "uppercase",
        }}
      >
        {result.passed ? "◆ Superado ◆" : "◆ Resultado ◆"}
      </motion.div>

      <p
        style={{
          fontFamily: FONT.sans,
          fontSize: 13,
          color: TOK.inkSoft,
        }}
      >
        Aciertos: {result.correct} de {result.total}
      </p>

      <GameCompletionActions
        title={title}
        onRetry={onRetry}
        onContinue={onContinue}
      />
    </div>
  );
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Quiz({ onComplete }: QuizProps) {
  const { preguntas, passThreshold, mensajeExito, mensajeFracaso } = CONFIG.quiz;

  const timeoutRef = useRef<number | null>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [phase, setPhase] = useState<QuizPhase>("playing");

  const totalQuestions = preguntas.length;
  const question = preguntas[currentIndex];

  function clearPendingTimeout() {
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  }

  function resetQuiz() {
    clearPendingTimeout();
    setCurrentIndex(0);
    setSelectedIndex(null);
    setCorrectCount(0);
    setResult(null);
    setPhase("playing");
  }

  useEffect(() => {
    return () => { clearPendingTimeout(); };
  }, []);

  function handleAnswer(optionIndex: number) {
    if (phase !== "playing") return;
    if (!question) return;
    if (optionIndex < 0 || optionIndex >= question.opciones.length) return;

    clearPendingTimeout();

    const isCorrect = optionIndex === question.respuestaCorrectaIndex;
    const nextCorrectCount = correctCount + (isCorrect ? 1 : 0);
    const nextIndex = currentIndex + 1;
    const isLastQuestion = nextIndex >= totalQuestions;

    setSelectedIndex(optionIndex);
    setPhase("feedback");
    playSound(isCorrect ? "complete" : "fail");

    if (isCorrect) setCorrectCount(nextCorrectCount);

    // Correct answer on intermediate question: wait for manual "Continuar"
    if (isCorrect && !isLastQuestion) return;

    timeoutRef.current = window.setTimeout(() => {
      timeoutRef.current = null;

      if (!isLastQuestion) {
        setCurrentIndex(nextIndex);
        setSelectedIndex(null);
        setPhase("playing");
        return;
      }

      const nextResult = createQuizResult({
        correct: nextCorrectCount,
        total: totalQuestions,
        passThreshold,
      });

      setResult(nextResult);
      setPhase("finished");
      playSound(nextResult.passed ? "complete" : "fail");
    }, 3000);
  }

  function handleNext() {
    clearPendingTimeout();
    setCurrentIndex((i) => i + 1);
    setSelectedIndex(null);
    setPhase("playing");
  }

  function handleComplete() {
    if (!result) return;
    onComplete(result);
  }

  if (!question && !result) {
    return (
      <div
        style={{
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 24px",
          background: TOK.bg,
        }}
      >
        <p style={{ fontFamily: FONT.sans, fontSize: 12, color: TOK.inkSoft }}>
          No hay preguntas configuradas.
        </p>
      </div>
    );
  }

  if (phase === "finished" && result) {
    return (
      <QuizEndScreen
        result={result}
        successMessage={mensajeExito}
        failureMessage={mensajeFracaso}
        onRetry={resetQuiz}
        onContinue={handleComplete}
      />
    );
  }

  if (!question) return null;

  const feedback = getAnswerFeedback({ question, selectedIndex });
  const selectedIsCorrect = selectedIndex === question.respuestaCorrectaIndex;
  const showContinueBtn =
    phase === "feedback" &&
    selectedIsCorrect &&
    currentIndex + 1 < totalQuestions;

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        gap: 16,
        overflowY: "auto",
        padding: "20px 16px",
        background: TOK.bg,
      }}
    >
      <div
        style={{
          display: "flex",
          flexShrink: 0,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <span style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".1em", color: TOK.inkSoft }}>
          Pregunta {currentIndex + 1} de {totalQuestions}
        </span>
        <span style={{ fontFamily: FONT.mono, fontSize: 11, letterSpacing: ".1em", color: TOK.gold }}>
          {correctCount} ✦
        </span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.25 }}
          style={{ display: "flex", flex: 1, flexDirection: "column", gap: 12 }}
        >
          <div
            style={{
              background: TOK.bgSoft,
              border: `1px solid ${TOK.gold}44`,
              padding: "18px 20px",
              flexShrink: 0,
            }}
          >
            <p
              style={{
                fontFamily: FONT.display,
                fontStyle: "italic",
                fontSize: 18,
                lineHeight: 1.35,
                color: TOK.ink,
                margin: 0,
              }}
            >
              {question.pregunta}
            </p>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {question.opciones.map((opcion, optionIndex) => (
              <button
                key={optionIndex}
                type="button"
                onClick={() => handleAnswer(optionIndex)}
                disabled={phase === "feedback"}
                style={getOptionStyle({ phase, selectedIndex, optionIndex, correctIndex: question.respuestaCorrectaIndex })}
              >
                <span
                  style={{
                    marginRight: 10,
                    fontWeight: 700,
                    fontFamily: FONT.mono,
                    fontSize: 11,
                    color: TOK.inkSoft,
                    letterSpacing: ".1em",
                  }}
                >
                  {String.fromCharCode(65 + optionIndex)}.
                </span>
                {opcion}
              </button>
            ))}
          </div>

          <AnimatePresence>
            {feedback && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                style={getFeedbackStyle(selectedIsCorrect)}
              >
                {feedback}
              </motion.div>
            )}
          </AnimatePresence>

          {showContinueBtn && (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <Btn variant="primary" onClick={handleNext} style={{ width: "100%" }}>
                Continuar →
              </Btn>
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
