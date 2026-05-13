"use client";

import { CONFIG, type SummaryThreshold } from "@/config";
import type { GameId, GameStat, PlayerSlot, WinnerSlot } from "@/lib/gameResults";
import { GAME_ORDER, GAME_LABELS } from "@/lib/gameCatalog";
import { TOK, FONT } from "@/lib/tokens";
import { Screen } from "@/components/ui/Screen";
import { GoldRule } from "@/components/ui/GoldRule";
import { DecoFrame } from "@/components/ui/DecoFrame";
import { Btn } from "@/components/ui/Btn";

// ─── Types ────────────────────────────────────────────────────────────────────

interface SummaryStats {
  perGame: GameStat[];
}

interface SummaryProps {
  stats: SummaryStats;
  onContinue: () => void;
}

interface GameRow {
  gameId: GameId;
  label: string;
  time: string;
  detail: string;
}

type StatFor<TGameId extends GameId> = Extract<GameStat, { gameId: TGameId }>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

function fmt(ms: number): string {
  if (!ms || ms <= 0) return "—";
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${m}m ${s % 60}s`;
}

function gameMs(stat: GameStat | undefined): number {
  if (!stat) return 0;
  return Math.max(0, stat.endedAt - stat.startedAt);
}

function getGameStat<TGameId extends GameId>(
  stats: SummaryStats,
  gameId: TGameId,
): StatFor<TGameId> | undefined {
  return stats.perGame.find(
    (g): g is StatFor<TGameId> => g.gameId === gameId,
  );
}

function getGameDetail(
  stat: GameStat | undefined,
  playerLabels: Record<PlayerSlot, string>,
): string {
  if (!stat?.meta) return "—";

  switch (stat.gameId) {
    case "puzzle":
      return `${stat.meta.failures} fallo${stat.meta.failures !== 1 ? "s" : ""}`;

    case "quiz":
      return `${stat.meta.correct}/${stat.meta.total} aciertos`;

    case "memory":
      return `${stat.meta.attempts} intentos`;

    case "snake": {
      const w = stat.meta.winner;
      if (w === "tie") return "Empate";
      if (w === "p1") return `Ganó ${playerLabels.p1}`;
      if (w === "p2") return `Ganó ${playerLabels.p2}`;
      return "—";
    }

    case "battleship": {
      const w = stat.meta.winner;
      if (!w) return "—";
      return `Ganó ${w === 1 ? playerLabels.p1 : playerLabels.p2}`;
    }

    case "ahorcado":
      return stat.meta.won ? "Resuelto" : "Fallado";

    case "sopa":
      return stat.meta.usedHint ? "Con pista" : "Sin pista";
  }
}

function getGameFailures(stat: GameStat | undefined): number {
  if (!stat?.meta) return 0;
  switch (stat.gameId) {
    case "puzzle":   return stat.meta.failures;
    case "quiz":     return stat.meta.failures;
    case "memory":   return Math.max(0, stat.meta.attempts - CONFIG.memory.pairs);
    case "ahorcado": return stat.meta.failures;
    default:         return 0;
  }
}

function buildRows(
  stats: SummaryStats,
  playerLabels: Record<PlayerSlot, string>,
): GameRow[] {
  return GAME_ORDER.map((gameId) => {
    const stat = getGameStat(stats, gameId);
    return {
      gameId,
      label: GAME_LABELS[gameId],
      time: fmt(gameMs(stat)),
      detail: getGameDetail(stat, playerLabels),
    };
  });
}

function evaluateThresholds(
  thresholds: SummaryThreshold[],
  stats: SummaryStats,
): string[] {
  const comments: string[] = [];

  for (const t of thresholds) {
    switch (t.type) {
      case "totalTimeUnder":
      case "totalTimeOver":
        break;

      case "gameFailuresOver": {
        const failures = getGameFailures(getGameStat(stats, t.gameId));
        if (t.failures !== undefined && failures > t.failures)
          comments.push(t.comentario);
        break;
      }

      case "snakeWinner": {
        const winner = getGameStat(stats, "snake")?.meta?.winner as WinnerSlot | undefined;
        if (winner && (!t.winner || winner === t.winner))
          comments.push(t.comentario);
        break;
      }

      case "battleshipShotsUnder": {
        const shots = getGameStat(stats, "battleship")?.meta?.shots1 ?? 0;
        if (t.shots !== undefined && shots < t.shots)
          comments.push(t.comentario);
        break;
      }

      case "always":
        comments.push(t.comentario);
        break;
    }
  }

  return comments;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function Summary({ stats, onContinue }: SummaryProps) {
  const playerLabels: Record<PlayerSlot, string> = {
    p1: CONFIG.pareja.ellaNombre,
    p2: CONFIG.pareja.elNombre,
  };

  const rows = buildRows(stats, playerLabels);
  const comments = evaluateThresholds(CONFIG.summary.thresholds, stats);

  return (
    <Screen bg={TOK.bg} padBottom>
      <div style={{ padding: "70px 26px 32px" }}>
        {/* Header */}
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 9,
              letterSpacing: ".5em",
              color: TOK.roseDeep,
              textTransform: "uppercase",
            }}
          >
            ★ Resumen ★
          </div>
          <h1
            style={{
              fontFamily: FONT.display,
              fontWeight: 400,
              fontSize: 38,
              lineHeight: 1,
              margin: "12px 0 4px",
              color: TOK.ink,
            }}
          >
            Bien jugado,{" "}
            <em style={{ color: TOK.roseDeep, fontStyle: "italic" }}>
              {CONFIG.pareja.ellaNombre}
            </em>
          </h1>
          <GoldRule w={180} />
        </div>

        {/* Title from config */}
        <div style={{ marginTop: 18, textAlign: "center" }}>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 9,
              letterSpacing: ".3em",
              color: TOK.inkSoft,
              textTransform: "uppercase",
            }}
          >
            {CONFIG.summary.tituloGlobal}
          </div>
        </div>

        {/* Game table */}
        <DecoFrame
          style={{ marginTop: 28, padding: 16, background: "rgba(255,255,255,.5)" }}
          color={TOK.gold}
        >
          {rows.map((row, i) => (
            <div
              key={row.gameId}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "8px 4px",
                borderBottom: i < rows.length - 1 ? `0.5px solid ${TOK.gold}22` : "none",
                fontSize: 13,
                alignItems: "baseline",
              }}
            >
              <div
                style={{
                  fontFamily: FONT.display,
                  fontStyle: "italic",
                  color: TOK.ink,
                  fontSize: 16,
                }}
              >
                {row.label}
              </div>
              <div
                style={{
                  fontFamily: FONT.mono,
                  fontSize: 11,
                  color: TOK.inkSoft,
                  letterSpacing: ".08em",
                  textAlign: "right",
                }}
              >
                {row.time} · {row.detail}
              </div>
            </div>
          ))}
        </DecoFrame>

        {/* Comments */}
        {comments.length > 0 && (
          <div style={{ marginTop: 22 }}>
            {comments.map((c, i) => (
              <p
                key={i}
                style={{
                  fontFamily: FONT.display,
                  fontStyle: "italic",
                  color: TOK.ink,
                  fontSize: 16,
                  lineHeight: 1.4,
                  padding: "10px 14px",
                  margin: "8px 0",
                  borderLeft: `2px solid ${TOK.roseDeep}`,
                  background: "rgba(255,255,255,.5)",
                }}
              >
                {c}
              </p>
            ))}
          </div>
        )}

        <Btn
          variant="primary"
          onClick={onContinue}
          style={{ width: "100%", marginTop: 26 }}
        >
          Ver el regalo 🎁
        </Btn>
      </div>
    </Screen>
  );
}
