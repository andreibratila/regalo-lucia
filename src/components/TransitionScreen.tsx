"use client";

import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import { DecoBackground } from "@/components/ui/DecoBackground";
import { GoldRule } from "@/components/ui/GoldRule";
import { Btn } from "@/components/ui/Btn";
import type { TransitionItem } from "@/config";

interface TransitionScreenProps {
  transition: TransitionItem;
  gameNumber: number;
  totalGames: number;
  onContinue: () => void;
}

export function TransitionScreen({
  transition,
  gameNumber,
  totalGames,
  onContinue,
}: TransitionScreenProps) {
  function handleContinue() {
    playSound("click");
    onContinue();
  }

  const numStr = String(gameNumber).padStart(2, "0");
  const totStr = String(totalGames).padStart(2, "0");

  return (
    <div
      style={{
        position: "relative",
        height: "100%",
        background: TOK.bgDeep,
        overflowX: "hidden",
        overflowY: "auto",
        color: "#f8e4e0",
        fontFamily: FONT.sans,
      }}
    >
      {/* Radial glow */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(ellipse at 50% 50%, ${TOK.roseDeep}55 0%, ${TOK.bgDeep} 75%)`,
        }}
      />
      <DecoBackground />

      <div
        style={{
          position: "relative",
          zIndex: 2,
          padding: "100px 28px 40px",
          minHeight: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 9,
              letterSpacing: ".5em",
              color: TOK.goldBright,
              textTransform: "uppercase",
              marginBottom: 12,
            }}
          >
            Entreacto · {numStr} de {totStr}
          </div>

          <GoldRule w={200} color={TOK.goldBright} />

          <p
            style={{
              fontFamily: FONT.display,
              fontStyle: "italic",
              fontSize: 28,
              lineHeight: 1.25,
              margin: "32px 0",
              color: TOK.goldBright,
            }}
          >
            &ldquo;{transition.subtitulo}&rdquo;
          </p>

          <GoldRule w={200} color={TOK.goldBright} />
        </div>

        <div style={{ flex: 1, minHeight: 40 }} />

        <Btn
          variant="primary"
          onClick={handleContinue}
          style={{ width: "100%" }}
        >
          {transition.ctaLabel}
        </Btn>
      </div>
    </div>
  );
}
