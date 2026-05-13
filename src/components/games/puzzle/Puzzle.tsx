"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  DndContext,
  type DragEndEvent,
  DragOverlay,
  type DragStartEvent,
  PointerSensor,
  TouchSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { Btn } from "@/components/ui/Btn";
import { CONFIG } from "@/config";
import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";

// ─── Types ────────────────────────────────────────────────────────────────────

interface PuzzleResult {
  failures: number;
}

interface PuzzleProps {
  onComplete: (result: PuzzleResult) => void;
}

interface PuzzlePiece {
  id: number;
}

interface PuzzleDragData {
  slotIndex: number;
}

// ─── Puzzle helpers ───────────────────────────────────────────────────────────

function createPuzzlePieces(totalPieces: number): PuzzlePiece[] {
  return Array.from({ length: totalPieces }, (_, id) => ({ id }));
}

function shufflePuzzlePieces<T extends PuzzlePiece>(pieces: readonly T[]): T[] {
  const copy = [...pieces];

  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }

  if (isPuzzleSolved(copy) && copy.length > 1) {
    [copy[0], copy[1]] = [copy[1], copy[0]];
  }

  return copy;
}

function createInitialPuzzlePieces(totalPieces: number): PuzzlePiece[] {
  return shufflePuzzlePieces(createPuzzlePieces(totalPieces));
}

function swapPieces(
  pieces: readonly PuzzlePiece[],
  fromSlot: number,
  toSlot: number,
): PuzzlePiece[] {
  const nextPieces = [...pieces];
  [nextPieces[fromSlot], nextPieces[toSlot]] = [
    nextPieces[toSlot],
    nextPieces[fromSlot],
  ];
  return nextPieces;
}

function isPuzzleSolved(pieces: readonly PuzzlePiece[]): boolean {
  return pieces.every((piece, index) => piece.id === index);
}

function getCorrectLandedSlot(
  pieces: readonly PuzzlePiece[],
  fromSlot: number,
  toSlot: number,
): number | null {
  if (pieces[toSlot]?.id === toSlot) return toSlot;
  if (pieces[fromSlot]?.id === fromSlot) return fromSlot;
  return null;
}

function getPuzzleDragData(data: unknown): PuzzleDragData | null {
  if (
    typeof data === "object" &&
    data !== null &&
    "slotIndex" in data &&
    typeof data.slotIndex === "number"
  ) {
    return data as PuzzleDragData;
  }
  return null;
}

function getPieceBackgroundStyle(
  piece: PuzzlePiece,
  grid: number,
  photoUrl: string,
  imgRatio: number,
): React.CSSProperties {
  const col = piece.id % grid;
  const row = Math.floor(piece.id / grid);

  // Cover-crop to square: scale so the shorter side fills the grid,
  // then center-crop the longer side.
  let bgW: number, bgH: number, offsetX: number, offsetY: number;
  if (imgRatio >= 1) {
    bgH = grid * 100;
    bgW = imgRatio * grid * 100;
    offsetX = (bgW - grid * 100) / 2;
    offsetY = 0;
  } else {
    bgW = grid * 100;
    bgH = (1 / imgRatio) * grid * 100;
    offsetX = 0;
    offsetY = (bgH - grid * 100) / 2;
  }

  const bgPosX = bgW > 100 ? ((offsetX + col * 100) / (bgW - 100)) * 100 : 0;
  const bgPosY = bgH > 100 ? ((offsetY + row * 100) / (bgH - 100)) * 100 : 0;

  return {
    backgroundImage: `url(${photoUrl})`,
    backgroundSize: `${bgW}% ${bgH}%`,
    backgroundPosition: `${bgPosX}% ${bgPosY}%`,
    backgroundRepeat: "no-repeat",
  };
}

// ─── PuzzleCell ───────────────────────────────────────────────────────────────

interface PuzzleCellProps {
  slotIndex: number;
  piece: PuzzlePiece;
  grid: number;
  photoUrl: string;
  imgRatio: number;
  isFlashing: boolean;
  isDragging: boolean;
  disabled: boolean;
}

function PuzzleCell({
  slotIndex,
  piece,
  grid,
  photoUrl,
  imgRatio,
  isFlashing,
  isDragging,
  disabled,
}: PuzzleCellProps) {
  const backgroundStyle = useMemo(
    () => getPieceBackgroundStyle(piece, grid, photoUrl, imgRatio),
    [piece, grid, photoUrl, imgRatio],
  );

  const { setNodeRef: setDropRef, isOver } = useDroppable({
    id: `slot-${slotIndex}`,
    data: { slotIndex } satisfies PuzzleDragData,
    disabled,
  });

  const {
    setNodeRef: setDragRef,
    listeners,
    attributes,
    transform,
    isDragging: isDraggingThis,
  } = useDraggable({
    id: `piece-${slotIndex}`,
    data: { slotIndex } satisfies PuzzleDragData,
    disabled,
  });

  const setCombinedRef = useCallback(
    (node: HTMLDivElement | null) => {
      setDropRef(node);
      setDragRef(node);
    },
    [setDropRef, setDragRef],
  );

  const style = useMemo<React.CSSProperties>(
    () => ({
      ...backgroundStyle,
      transform: CSS.Translate.toString(transform),
      aspectRatio: "1",
      opacity: isDraggingThis ? 0.4 : 1,
      cursor: disabled ? "default" : isDraggingThis ? "grabbing" : "grab",
      outline: !disabled && isOver ? `2px solid ${TOK.gold}` : "none",
      animation: isFlashing ? "flash-gold .6s" : "none",
    }),
    [backgroundStyle, transform, isDraggingThis, isOver, disabled, isFlashing],
  );

  return (
    <div
      ref={setCombinedRef}
      {...(!disabled ? listeners : {})}
      {...(!disabled ? attributes : {})}
      style={style}
      className={[
        "relative select-none",
        isDragging ? "shadow-lg scale-105" : "",
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}

// ─── DragOverlayPiece ─────────────────────────────────────────────────────────

interface DragOverlayPieceProps {
  piece: PuzzlePiece;
  grid: number;
  photoUrl: string;
  imgRatio: number;
}

function DragOverlayPiece({
  piece,
  grid,
  photoUrl,
  imgRatio,
}: DragOverlayPieceProps) {
  const backgroundStyle = useMemo(
    () => getPieceBackgroundStyle(piece, grid, photoUrl, imgRatio),
    [piece, grid, photoUrl, imgRatio],
  );

  return (
    <div
      style={{
        ...backgroundStyle,
        aspectRatio: "1",
        width: "100%",
        height: "100%",
        boxShadow: `0 8px 24px rgba(0,0,0,0.3)`,
        transform: "scale(1.05)",
      }}
    />
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function Puzzle({ onComplete }: PuzzleProps) {
  const grid = CONFIG.puzzle.gridSize;
  const photoUrl = CONFIG.photos.puzzle;
  const totalPieces = grid * grid;

  const flashTimeoutRef = useRef<number | null>(null);
  const failuresRef = useRef(0);
  const completedRef = useRef(false);

  const [imgRatio, setImgRatio] = useState(1);
  useEffect(() => {
    const img = new window.Image();
    img.onload = () => setImgRatio(img.naturalWidth / img.naturalHeight);
    img.src = photoUrl;
  }, [photoUrl]);

  const [pieces, setPieces] = useState<PuzzlePiece[]>(() =>
    createInitialPuzzlePieces(totalPieces),
  );
  const [failures, setFailures] = useState(0);
  const [flashingSlot, setFlashingSlot] = useState<number | null>(null);
  const [activeDragSlot, setActiveDragSlot] = useState<number | null>(null);
  const [completed, setCompleted] = useState(false);
  const [result, setResult] = useState<PuzzleResult | null>(null);
  const [hintVisible, setHintVisible] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, {
      activationConstraint: { delay: 100, tolerance: 5 },
    }),
  );

  function clearFlashTimeout() {
    if (flashTimeoutRef.current !== null) {
      window.clearTimeout(flashTimeoutRef.current);
      flashTimeoutRef.current = null;
    }
  }

  function resetPuzzle() {
    clearFlashTimeout();
    failuresRef.current = 0;
    completedRef.current = false;
    setPieces(createInitialPuzzlePieces(totalPieces));
    setFailures(0);
    setFlashingSlot(null);
    setActiveDragSlot(null);
    setCompleted(false);
    setResult(null);
  }

  function handleContinue() {
    if (!result) return;
    onComplete(result);
  }

  useEffect(() => {
    return () => {
      clearFlashTimeout();
    };
  }, []);

  const handleDragStart = useCallback((event: DragStartEvent) => {
    if (completedRef.current) return;
    const activeData = getPuzzleDragData(event.active.data.current);
    if (!activeData) return;
    setActiveDragSlot(activeData.slotIndex);
  }, []);

  const handleDragEnd = useCallback(
    (event: DragEndEvent) => {
      setActiveDragSlot(null);
      if (completedRef.current) return;

      const activeData = getPuzzleDragData(event.active.data.current);
      const overData = getPuzzleDragData(event.over?.data.current);

      if (!activeData || !overData) return;

      const fromSlot = activeData.slotIndex;
      const toSlot = overData.slotIndex;

      if (fromSlot === toSlot) return;

      const nextPieces = swapPieces(pieces, fromSlot, toSlot);
      const correctSlot = getCorrectLandedSlot(nextPieces, fromSlot, toSlot);

      setPieces(nextPieces);

      if (correctSlot !== null) {
        playSound("flip");
        clearFlashTimeout();
        setFlashingSlot(correctSlot);
        flashTimeoutRef.current = window.setTimeout(() => {
          flashTimeoutRef.current = null;
          setFlashingSlot(null);
        }, 600);
      } else {
        const nextFailures = failuresRef.current + 1;
        failuresRef.current = nextFailures;
        setFailures(nextFailures);
      }

      if (!isPuzzleSolved(nextPieces)) return;

      completedRef.current = true;
      setCompleted(true);
      setResult({ failures: failuresRef.current });
      playSound("complete");
    },
    [pieces],
  );

  const activePiece = activeDragSlot !== null ? pieces[activeDragSlot] : null;

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: 14,
        padding: "16px 16px 20px",
        background: TOK.bg,
        overflowY: "auto",
      }}
    >
      {/* Top bar: label + failure counter */}
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <p
          style={{
            fontFamily: FONT.mono,
            fontSize: 11,
            letterSpacing: ".1em",
            color: TOK.inkSoft,
          }}
        >
          {completed ? "Completado ✦" : "Ordena la foto"}
        </p>

        {/* Failure counter — always visible */}
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              fontFamily: FONT.mono,
              fontSize: 11,
              letterSpacing: ".1em",
              color: failures > 0 ? TOK.roseDeep : TOK.inkSoft,
            }}
          >
            {failures} {failures === 1 ? "fallo" : "fallos"}
          </span>
          {/* Pip dots — up to 8 max */}
          <div style={{ display: "flex", gap: 3 }}>
            {Array.from({ length: Math.min(failures, 8) }, (_, i) => (
              <div
                key={i}
                style={{
                  width: 5,
                  height: 5,
                  borderRadius: "50%",
                  background: TOK.roseDeep,
                  opacity: 1 - i * 0.08,
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Puzzle + hint side by side on wide screens */}
      <div
        style={{
          width: "100%",
          maxWidth: 520,
          display: "flex",
          gap: 16,
          alignItems: "flex-start",
        }}
      >
        {/* Grid */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <DndContext
            sensors={sensors}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
          >
            <div
              style={{
                display: "grid",
                gridTemplateColumns: `repeat(${grid}, 1fr)`,
                width: "100%",
                overflow: "hidden",
                border: `2px solid ${TOK.gold}`,
              }}
            >
              {pieces.map((piece, slotIndex) => (
                <PuzzleCell
                  key={slotIndex}
                  slotIndex={slotIndex}
                  piece={piece}
                  grid={grid}
                  photoUrl={photoUrl}
                  imgRatio={imgRatio}
                  isFlashing={flashingSlot === slotIndex}
                  isDragging={activeDragSlot === slotIndex}
                  disabled={completed}
                />
              ))}
            </div>

            <DragOverlay>
              {activePiece && !completed ? (
                <DragOverlayPiece
                  piece={activePiece}
                  grid={grid}
                  photoUrl={photoUrl}
                  imgRatio={imgRatio}
                />
              ) : null}
            </DragOverlay>
          </DndContext>
        </div>

        {/* Hint image — shown to the right when visible */}
        {hintVisible && (
          <div
            style={{
              flexShrink: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 6,
            }}
          >
            <div
              style={{
                border: `2px solid ${TOK.gold}`,
                padding: 3,
                background: TOK.paper,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={photoUrl}
                alt="Imagen original"
                style={{
                  width: 110,
                  height: 110,
                  objectFit: "cover",
                  display: "block",
                }}
              />
            </div>
            <span
              style={{
                fontFamily: FONT.mono,
                fontSize: 9,
                letterSpacing: ".2em",
                color: TOK.inkSoft,
                textTransform: "uppercase",
              }}
            >
              Original
            </span>
          </div>
        )}
      </div>
      <p
        style={{
          fontFamily: FONT.mono,
          fontSize: 11,
          letterSpacing: ".1em",
          color: TOK.inkSoft,
        }}
      >
        {" "}
        “tú y yo encajamos, Mimita”
      </p>
      {/* Hint button */}
      {!completed && (
        <Btn
          variant="ghost"
          onClick={() => setHintVisible((v) => !v)}
          style={{
            height: 36,
            fontSize: 10,
            padding: "0 18px",
            color: TOK.inkSoft,
            border: `1px solid ${TOK.gold}55`,
          }}
        >
          {hintVisible ? "Ocultar pista" : "Ver pista"}
        </Btn>
      )}

      {completed && result && (
        <GameCompletionActions
          title="Has completado nuestro corazón"
          description={
            result.failures > 0
              ? `Pero has terminado con ${result.failures} fallo${result.failures === 1 ? "" : "s"} cada fallo es un besito que me tienes que dar ahora mismo.`
              : "Lo has completado sin fallos."
          }
          onRetry={resetPuzzle}
          onContinue={handleContinue}
        />
      )}
    </div>
  );
}
