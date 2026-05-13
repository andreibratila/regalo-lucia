"use client";

import { useState, useRef, useCallback } from "react";
import { unlockAudio, playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import { DecoBackground } from "@/components/ui/DecoBackground";
import { DecoFrame } from "@/components/ui/DecoFrame";
import { Polaroid } from "@/components/ui/Polaroid";
import { Btn } from "@/components/ui/Btn";
import { EasterEggModal } from "@/components/EasterEggModal";
import type { Config } from "@/config";

interface WelcomeScreenProps {
  config: Config;
  hasProgress: boolean;
  onStart: () => void;
  onReset: () => void;
}

export function WelcomeScreen({
  config,
  hasProgress,
  onStart,
  onReset,
}: WelcomeScreenProps) {
  const [easterEggOpen, setEasterEggOpen] = useState(false);
  const [tapVisual, setTapVisual] = useState(0);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { tapsRequired, windowMs } = config.easterEgg;

  const handleTitleTap = useCallback(() => {
    if (tapTimerRef.current) clearTimeout(tapTimerRef.current);

    tapCountRef.current += 1;
    const next = tapCountRef.current;

    if (next >= tapsRequired) {
      tapCountRef.current = 0;
      setTapVisual(0);
      setEasterEggOpen(true);
      return;
    }

    setTapVisual(next);
    tapTimerRef.current = setTimeout(() => {
      tapCountRef.current = 0;
      setTapVisual(0);
    }, windowMs);
  }, [tapsRequired, windowMs]);

  async function handleStart() {
    await unlockAudio();
    playSound("click");
    onStart();
  }

  function handleReset() {
    playSound("click");
    onReset();
  }

  const daysTogether = Math.floor(
    (Date.now() - new Date(config.pareja.fechaInicio).getTime()) / 86_400_000,
  );

  // Split title on first comma: "Feliz cumpleaños, Lucía 🎂" → ["Feliz cumpleaños", "Lucía 🎂"]
  const commaIdx = config.welcome.titulo.indexOf(",");
  const titleLine1 =
    commaIdx >= 0
      ? config.welcome.titulo.slice(0, commaIdx)
      : config.welcome.titulo;
  const titleLine2 =
    commaIdx >= 0
      ? config.welcome.titulo.slice(commaIdx + 1).trim()
      : undefined;

  return (
    <>
      <div
        className="no-scrollbar"
        style={{
          position: "relative",
          height: "100%",
          background: TOK.bgDeep,
          overflowX: "hidden",
          overflowY: "auto",
          color: "#fff",
          fontFamily: FONT.sans,
        }}
      >
        {/* Radial gradient overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
            background: `radial-gradient(ellipse at 50% 40%, ${TOK.roseDeep}66 0%, ${TOK.bgDeep} 65%)`,
          }}
        />
        <DecoBackground />

        <div
          style={{
            position: "relative",
            zIndex: 2,
            padding: "70px 26px 40px",
            minHeight: "100%",
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Top label */}
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                fontFamily: FONT.mono,
                fontSize: 9,
                letterSpacing: ".4em",
                textTransform: "uppercase",
                color: TOK.goldBright,
              }}
            >
              <span
                style={{
                  width: 18,
                  height: 0.5,
                  background: TOK.goldBright,
                  display: "inline-block",
                }}
              />
              De {config.pareja.elNombre} para {config.pareja.ellaNombre}
              <span
                style={{
                  width: 18,
                  height: 0.5,
                  background: TOK.goldBright,
                  display: "inline-block",
                }}
              />
            </div>

            <h1
              onClick={handleTitleTap}
              style={{
                fontFamily: FONT.display,
                fontWeight: 400,
                fontSize: 46,
                lineHeight: 0.95,
                margin: "16px 0 0",
                color: "#fff",
                letterSpacing: "-.01em",
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              {titleLine1}
              {titleLine2 && (
                <>
                  <br />
                  <em style={{ color: TOK.goldBright, fontStyle: "italic" }}>
                    {titleLine2}
                  </em>
                </>
              )}
            </h1>

            {tapVisual > 0 && (
              <div
                style={{
                  marginTop: 8,
                  fontFamily: FONT.mono,
                  fontSize: 9,
                  color: TOK.goldBright,
                  opacity: 0.6,
                  letterSpacing: ".3em",
                }}
              >
                {"·".repeat(tapVisual)} {tapVisual}/{tapsRequired}
              </div>
            )}
          </div>

          {/* Polaroid */}
          <div
            style={{ marginTop: 30, display: "flex", justifyContent: "center" }}
          >
            <DecoFrame style={{ padding: 6 }} color={TOK.goldBright}>
              <Polaroid
                src={config.photos.hero}
                rotate={3}
                w={200}
                h={230}
                tone="dark"
              />
            </DecoFrame>
          </div>

          {/* Message */}
          <p
            style={{
              marginTop: 32,
              textAlign: "center",
              color: "#f8e4e0",
              fontSize: 14.5,
              lineHeight: 1.55,
              padding: "0 8px",
            }}
          >
            {config.welcome.subtitulo}
          </p>
          <p
            style={{
              marginTop: 32,
              textAlign: "center",
              color: "#f8e4e0",
              fontSize: 14.5,
              lineHeight: 1.55,
              padding: "0 8px",
            }}
          >
            ¿Estás lista para el gran juego?
          </p>

          {/* Days together */}
          <div
            style={{
              marginTop: 20,
              textAlign: "center",
              fontFamily: FONT.mono,
              fontSize: 10,
              letterSpacing: ".35em",
              textTransform: "uppercase",
              color: TOK.goldBright,
              opacity: 0.75,
            }}
          >
            ✦ {daysTogether} días juntos ✦
          </div>

          <div style={{ flex: 1 }} />

          {/* CTA */}
          <Btn
            variant="primary"
            onClick={handleStart}
            style={{ width: "100%", marginTop: 28 }}
          >
            {config.welcome.ctaLabel}
          </Btn>

          {hasProgress && (
            <button
              onClick={handleReset}
              style={{
                marginTop: 12,
                height: 36,
                background: "transparent",
                border: "none",
                color: TOK.goldBright,
                opacity: 0.55,
                fontFamily: FONT.mono,
                fontSize: 10,
                letterSpacing: ".24em",
                textTransform: "uppercase",
                cursor: "pointer",
                textDecoration: "underline",
                textUnderlineOffset: 4,
              }}
            >
              Empezar de nuevo
            </button>
          )}
        </div>
      </div>

      <EasterEggModal
        isOpen={easterEggOpen}
        easterEgg={config.easterEgg}
        onClose={() => setEasterEggOpen(false)}
      />
    </>
  );
}
