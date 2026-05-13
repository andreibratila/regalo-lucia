"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { GameCompletionActions } from "@/components/games/GameEndActions";
import { Btn } from "@/components/ui/Btn";
import { TOK, FONT } from "@/lib/tokens";
import { drawSnakeGame } from "./snakeCanvas";
import {
  buildInitialSnake1,
  buildInitialSnake2,
  cellHitsAnyObstacle,
  cellHitsObstacle,
  cellInArray,
  cellsEqual,
  createSnakeResult,
  createTouchModeMediaQuery,
  formatSnakeResultDescription,
  getAllObstacleCells,
  getInitialTouchMode,
  getSnakeMode,
  getTwoPlayerWinnerMessage,
  GRID,
  isOutOfBounds,
  MIN_SCORE,
  nextHead,
  OBSTACLE_SIZE,
  P1_KEYS,
  P2_CODES,
  randomCell,
  SWIPE_THRESHOLD,
  TICK_MS,
  type Cell,
  type GamePhase,
  type SnakeObstacle,
} from "./snakeLogic";
import { CONFIG } from "@/config";
import { playSound } from "@/lib/audio";
import type { SnakeResult } from "@/lib/gameResults";

interface SnakeProps {
  onComplete: (result: SnakeResult) => void;
}

export function Snake({ onComplete }: SnakeProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const [isTouchMode, setIsTouchMode] = useState(getInitialTouchMode);
  const isTouchModeRef = useRef(false);

  const [gamePhase, setGamePhase] = useState<GamePhase>("ready");
  const [obstaclePhrase, setObstaclePhrase] = useState<string | null>(null);
  const [gameOverMessage, setGameOverMessage] = useState("");
  const [displayScore1, setDisplayScore1] = useState(0);
  const [displayScore2, setDisplayScore2] = useState(0);
  const [result, setResult] = useState<SnakeResult | null>(null);

  const snake1Ref = useRef<Cell[]>(buildInitialSnake1());
  const dir1Ref = useRef<Cell>({ x: 1, y: 0 });
  const pendingDir1Ref = useRef<Cell>({ x: 1, y: 0 });

  const snake2Ref = useRef<Cell[]>(buildInitialSnake2());
  const dir2Ref = useRef<Cell>({ x: -1, y: 0 });
  const pendingDir2Ref = useRef<Cell>({ x: -1, y: 0 });
  const snake2AliveRef = useRef(true);

  const foodRef = useRef<Cell>({ x: 10, y: 10 });
  const score1Ref = useRef(0);
  const score2Ref = useRef(0);

  const obstaclesRef = useRef<SnakeObstacle[]>(
    CONFIG.snake.obstacles.map((obstacle) => ({
      x: obstacle.x,
      y: obstacle.y,
    })),
  );

  const gameActiveRef = useRef(false);
  const animFrameRef = useRef(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | undefined>(
    undefined,
  );
  const cellSizeRef = useRef(16);
  const pressedKeysRef = useRef(new Set<string>());
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const obstaclePhraseTimeoutRef = useRef<number | null>(null);

  const resultRef = useRef<SnakeResult>({
    score1: 0,
    score2: 0,
    winner: "tie",
    mode: getSnakeMode(isTouchMode),
  });

  useEffect(() => {
    const mediaQuery = createTouchModeMediaQuery();
    if (!mediaQuery) return;

    const handler = (event: MediaQueryListEvent) => {
      setIsTouchMode(event.matches);
    };
    mediaQuery.addEventListener("change", handler);
    return () => {
      mediaQuery.removeEventListener("change", handler);
    };
  }, []);

  useEffect(() => {
    isTouchModeRef.current = isTouchMode;
    resultRef.current.mode = getSnakeMode(isTouchMode);
  }, [isTouchMode]);

  useEffect(() => {
    CONFIG.snake.obstacles.forEach((obstacle, index) => {
      const src = CONFIG.photos.obstaclesSnake[obstacle.photoIndex];
      if (!src) return;

      const image = new Image();
      image.onload = () => {
        obstaclesRef.current[index] = {
          ...obstaclesRef.current[index],
          img: image,
        };
      };
      image.src = src;
    });
  }, []);

  const stopGameLoop = useCallback(() => {
    gameActiveRef.current = false;
    clearInterval(intervalRef.current);
    cancelAnimationFrame(animFrameRef.current);
  }, []);

  const clearObstaclePhraseTimeout = useCallback(() => {
    if (obstaclePhraseTimeoutRef.current !== null) {
      window.clearTimeout(obstaclePhraseTimeoutRef.current);
      obstaclePhraseTimeoutRef.current = null;
    }
  }, []);

  const resizeCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const size = container.clientWidth;
    canvas.width = size;
    canvas.height = size;
    cellSizeRef.current = Math.floor(size / GRID);
  }, []);

  useEffect(() => {
    resizeCanvas();
    const observer = new ResizeObserver(resizeCanvas);
    if (containerRef.current) observer.observe(containerRef.current);
    return () => {
      observer.disconnect();
    };
  }, [resizeCanvas]);

  const renderRef = useRef<() => void>(() => undefined);

  const render = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    drawSnakeGame({
      ctx,
      width: canvas.width,
      height: canvas.height,
      cellSize: cellSizeRef.current,
      obstacleSize: OBSTACLE_SIZE,
      isTouchMode: isTouchModeRef.current,
      snake1: snake1Ref.current,
      snake2: snake2Ref.current,
      snake2Alive: snake2AliveRef.current,
      obstacles: obstaclesRef.current,
      food: foodRef.current,
      score1: score1Ref.current,
      score2: score2Ref.current,
    });

    animFrameRef.current = requestAnimationFrame(renderRef.current);
  }, []);

  useLayoutEffect(() => {
    renderRef.current = render;
  });

  const spawnFood = useCallback(() => {
    const occupied: Cell[] = [
      ...getAllObstacleCells(obstaclesRef.current, OBSTACLE_SIZE),
      ...snake1Ref.current,
      ...snake2Ref.current,
    ];
    foodRef.current = randomCell(occupied);
  }, []);

  const showObstaclePhrase = useCallback(
    (frase: string) => {
      clearObstaclePhraseTimeout();
      setObstaclePhrase(frase);

      obstaclePhraseTimeoutRef.current = window.setTimeout(() => {
        obstaclePhraseTimeoutRef.current = null;
        setObstaclePhrase(null);
      }, 2500);
    },
    [clearObstaclePhraseTimeout],
  );

  const endGame = useCallback(
    (
      phase: GamePhase,
      message: string,
      winner: SnakeResult["winner"],
      failures: number,
    ) => {
      stopGameLoop();

      const nextResult = createSnakeResult({
        failures,
        score1: score1Ref.current,
        score2: score2Ref.current,
        winner,
        isTouchMode: isTouchModeRef.current,
      });

      resultRef.current = nextResult;
      setResult(nextResult);
      setGamePhase(phase);
      setGameOverMessage(message);
      playSound(phase === "won" || phase === "tie" ? "complete" : "fail");
    },
    [stopGameLoop],
  );

  const tick = useCallback(() => {
    if (!gameActiveRef.current) return;

    const touchMode = isTouchModeRef.current;

    if (!touchMode) {
      const keys = pressedKeysRef.current;
      const direction1 = dir1Ref.current;

      if (keys.has(P1_KEYS.up) && direction1.y !== 1)
        pendingDir1Ref.current = { x: 0, y: -1 };
      else if (keys.has(P1_KEYS.down) && direction1.y !== -1)
        pendingDir1Ref.current = { x: 0, y: 1 };
      else if (keys.has(P1_KEYS.left) && direction1.x !== 1)
        pendingDir1Ref.current = { x: -1, y: 0 };
      else if (keys.has(P1_KEYS.right) && direction1.x !== -1)
        pendingDir1Ref.current = { x: 1, y: 0 };

      if (snake2AliveRef.current) {
        const direction2 = dir2Ref.current;
        if (keys.has(P2_CODES.up) && direction2.y !== 1)
          pendingDir2Ref.current = { x: 0, y: -1 };
        else if (keys.has(P2_CODES.down) && direction2.y !== -1)
          pendingDir2Ref.current = { x: 0, y: 1 };
        else if (keys.has(P2_CODES.left) && direction2.x !== 1)
          pendingDir2Ref.current = { x: -1, y: 0 };
        else if (keys.has(P2_CODES.right) && direction2.x !== -1)
          pendingDir2Ref.current = { x: 1, y: 0 };
      }
    }

    dir1Ref.current = pendingDir1Ref.current;
    if (!touchMode) dir2Ref.current = pendingDir2Ref.current;

    const snake1 = snake1Ref.current;
    const snake2 = snake2Ref.current;
    const head1 = nextHead(snake1, dir1Ref.current);
    let head2: Cell | null = null;

    if (!touchMode && snake2AliveRef.current)
      head2 = nextHead(snake2, dir2Ref.current);

    const snake1Dead =
      isOutOfBounds(head1) ||
      cellInArray(head1, snake1.slice(1)) ||
      cellHitsAnyObstacle(head1, obstaclesRef.current, OBSTACLE_SIZE) ||
      (!touchMode && head2 !== null && cellsEqual(head1, head2)) ||
      (!touchMode && cellInArray(head1, snake2));

    let snake2Dead = false;
    if (!touchMode && head2 !== null && snake2AliveRef.current) {
      snake2Dead =
        isOutOfBounds(head2) ||
        cellInArray(head2, snake2.slice(1)) ||
        cellHitsAnyObstacle(head2, obstaclesRef.current, OBSTACLE_SIZE) ||
        cellInArray(head2, snake1);
    }

    if (snake1Dead) {
      const hitObs1 = CONFIG.snake.obstacles.find(
        (o) => head1 && cellHitsObstacle(head1, o, OBSTACLE_SIZE),
      );
      if (hitObs1) showObstaclePhrase(hitObs1.frase);
      if (touchMode) {
        endGame("gameover", "¡Chocaste!", "tie", 1);
        return;
      }
      if (snake2Dead || !snake2AliveRef.current) {
        endGame("tie", "¡Las dos serpientes chocaron! Empate.", "tie", 1);
        return;
      }
      endGame("won", getTwoPlayerWinnerMessage("p2"), "p2", 0);
      return;
    }

    if (!touchMode && snake2Dead && snake2AliveRef.current) {
      snake2AliveRef.current = false;
      const hitObs2 = CONFIG.snake.obstacles.find(
        (o) => head2 && cellHitsObstacle(head2, o, OBSTACLE_SIZE),
      );
      if (hitObs2) showObstaclePhrase(hitObs2.frase);
      endGame("won", getTwoPlayerWinnerMessage("p1"), "p1", 0);
      return;
    }

    const ateFood1 = cellsEqual(head1, foodRef.current);
    const newSnake1 = [head1, ...snake1];
    if (!ateFood1) newSnake1.pop();
    snake1Ref.current = newSnake1;

    if (ateFood1) {
      score1Ref.current += 1;
      setDisplayScore1(score1Ref.current);
      spawnFood();
      playSound("flip");
    }

    if (!touchMode && head2 !== null && snake2AliveRef.current) {
      const ateFood2 = cellsEqual(head2, foodRef.current);
      const newSnake2 = [head2, ...snake2];
      if (!ateFood2) newSnake2.pop();
      snake2Ref.current = newSnake2;

      if (ateFood2) {
        score2Ref.current += 1;
        setDisplayScore2(score2Ref.current);
        spawnFood();
        playSound("flip");
      }
    }

    const snake1Won = score1Ref.current >= MIN_SCORE;
    const snake2Won = !touchMode && score2Ref.current >= MIN_SCORE;

    if (snake1Won && snake2Won) {
      endGame(
        "tie",
        "¡Empate! Las dos serpientes llegaron a la meta.",
        "tie",
        0,
      );
      return;
    }
    if (snake1Won) {
      endGame(
        "won",
        touchMode
          ? CONFIG.snake.modoUnoJugadorMensajeExito
          : getTwoPlayerWinnerMessage("p1"),
        "p1",
        0,
      );
      return;
    }
    if (snake2Won) endGame("won", getTwoPlayerWinnerMessage("p2"), "p2", 0);
  }, [endGame, showObstaclePhrase, spawnFood]);

  const startGame = useCallback(() => {
    snake1Ref.current = buildInitialSnake1();
    dir1Ref.current = { x: 1, y: 0 };
    pendingDir1Ref.current = { x: 1, y: 0 };

    snake2Ref.current = buildInitialSnake2();
    dir2Ref.current = { x: -1, y: 0 };
    pendingDir2Ref.current = { x: -1, y: 0 };
    snake2AliveRef.current = true;

    score1Ref.current = 0;
    score2Ref.current = 0;
    setDisplayScore1(0);
    setDisplayScore2(0);
    setGameOverMessage("");
    setObstaclePhrase(null);
    setResult(null);

    resultRef.current = createSnakeResult({
      failures: 0,
      score1: 0,
      score2: 0,
      winner: "tie",
      isTouchMode: isTouchModeRef.current,
    });

    spawnFood();
    gameActiveRef.current = true;
    setGamePhase("playing");

    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(tick, TICK_MS);

    cancelAnimationFrame(animFrameRef.current);
    animFrameRef.current = requestAnimationFrame(renderRef.current);
  }, [spawnFood, tick]);

  useEffect(() => {
    if (isTouchMode) return;

    function onKeyDown(event: KeyboardEvent) {
      if (
        ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)
      ) {
        event.preventDefault();
      }
      pressedKeysRef.current.add(event.key);
      pressedKeysRef.current.add(event.code);
    }

    function onKeyUp(event: KeyboardEvent) {
      pressedKeysRef.current.delete(event.key);
      pressedKeysRef.current.delete(event.code);
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
    };
  }, [isTouchMode]);

  useEffect(() => {
    if (!isTouchMode) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    function onTouchStart(event: TouchEvent) {
      event.preventDefault();
      const touch = event.touches[0];
      if (!touch) return;
      touchStartRef.current = { x: touch.clientX, y: touch.clientY };
    }

    function onTouchEnd(event: TouchEvent) {
      event.preventDefault();
      if (!touchStartRef.current) return;

      const touch = event.changedTouches[0];
      if (!touch) return;

      const dx = touch.clientX - touchStartRef.current.x;
      const dy = touch.clientY - touchStartRef.current.y;
      touchStartRef.current = null;

      if (Math.abs(dx) < SWIPE_THRESHOLD && Math.abs(dy) < SWIPE_THRESHOLD)
        return;

      const direction1 = dir1Ref.current;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx > 0 && direction1.x !== -1)
          pendingDir1Ref.current = { x: 1, y: 0 };
        else if (dx < 0 && direction1.x !== 1)
          pendingDir1Ref.current = { x: -1, y: 0 };
        return;
      }

      if (dy > 0 && direction1.y !== -1)
        pendingDir1Ref.current = { x: 0, y: 1 };
      else if (dy < 0 && direction1.y !== 1)
        pendingDir1Ref.current = { x: 0, y: -1 };
    }

    canvas.addEventListener("touchstart", onTouchStart, { passive: false });
    canvas.addEventListener("touchend", onTouchEnd, { passive: false });
    return () => {
      canvas.removeEventListener("touchstart", onTouchStart);
      canvas.removeEventListener("touchend", onTouchEnd);
    };
  }, [isTouchMode]);

  useEffect(() => {
    return () => {
      stopGameLoop();
      clearObstaclePhraseTimeout();
    };
  }, [stopGameLoop, clearObstaclePhraseTimeout]);

  function handleContinue() {
    if (!result) return;
    stopGameLoop();
    onComplete(result);
  }

  const isReady = gamePhase === "ready";
  const isPlaying = gamePhase === "playing";
  const isOver = gamePhase === "gameover";
  const isWon = gamePhase === "won" || gamePhase === "tie";
  const hasFinished = isOver || isWon;

  return (
    <div
      style={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "flex-start",
        gap: 12,
        overflow: "hidden",
        padding: "16px",
        background: TOK.bg,
      }}
    >
      <div
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <h2
          style={{
            fontFamily: FONT.display,
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 18,
            color: TOK.ink,
            margin: 0,
          }}
        >
          La Serpiente
        </h2>

        {isPlaying && (
          <div
            style={{
              display: "flex",
              gap: 12,
              fontFamily: FONT.mono,
              fontSize: 11,
              letterSpacing: ".1em",
              color: TOK.inkSoft,
            }}
          >
            <span>Lucía: {displayScore1}</span>
            {!isTouchMode && <span>Andrei: {displayScore2}</span>}
          </div>
        )}
      </div>

      <div
        ref={containerRef}
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Juego de la serpiente"
          style={{
            display: "block",
            border: `1px solid ${TOK.gold}44`,
            touchAction: "none",
          }}
        />
      </div>

      {obstaclePhrase && (
        <div
          style={{
            width: "100%",
            padding: "8px 16px",
            textAlign: "center",
            fontFamily: FONT.sans,
            fontSize: 13,
            fontWeight: 500,
            background: `${TOK.roseDeep}18`,
            color: TOK.roseDeep,
            border: `1px solid ${TOK.roseDeep}44`,
          }}
        >
          {obstaclePhrase}
        </div>
      )}

      {hasFinished && gameOverMessage && (
        <div
          style={{
            width: "100%",
            padding: "10px 16px",
            textAlign: "center",
            fontFamily: FONT.sans,
            fontSize: 13,
            fontWeight: 600,
            background: isWon ? `${TOK.gold}18` : `${TOK.roseDeep}12`,
            color: isWon ? TOK.ink : TOK.roseDeep,
            border: `1px solid ${isWon ? TOK.gold : TOK.roseDeep}55`,
          }}
        >
          {gameOverMessage}
        </div>
      )}

      {(isReady || isPlaying) && (
        <p
          style={{
            fontFamily: FONT.mono,
            fontSize: 10,
            letterSpacing: ".1em",
            color: TOK.inkSoft,
            textAlign: "center",
          }}
        >
          {isTouchMode
            ? "← → ↑ ↓ Desliza para mover"
            : "Lucía: ← → ↑ ↓  ·  Pareja: W A S D"}
        </p>
      )}

      {(isReady || isPlaying) && (
        <p
          style={{
            fontFamily: FONT.mono,
            fontSize: 10,
            letterSpacing: ".1em",
            color: TOK.inkSoft,
            textAlign: "center",
          }}
        >
          Meta: {MIN_SCORE} puntos para ganar
        </p>
      )}

      <div
        style={{
          width: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 8,
        }}
      >
        {isReady && (
          <Btn
            variant="primary"
            onClick={startGame}
            style={{ width: "100%", maxWidth: 240 }}
          >
            Empezar
          </Btn>
        )}

        {hasFinished && result && (
          <GameCompletionActions
            title={isWon ? "Serpiente completada" : "Partida terminada"}
            description={formatSnakeResultDescription(result)}
            onRetry={startGame}
            onContinue={handleContinue}
          />
        )}
      </div>
    </div>
  );
}
