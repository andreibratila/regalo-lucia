"use client";

import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import { GoldRule } from "@/components/ui/GoldRule";
import { Polaroid } from "@/components/ui/Polaroid";
import { Btn } from "@/components/ui/Btn";
import type { RegaloConfig } from "@/config";

interface RevealProps {
  photoSrc: string;
  regalo: RegaloConfig;
}

export function Reveal({ photoSrc, regalo }: RevealProps) {
  const [shown, setShown] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  useEffect(() => {
    const t1 = setTimeout(() => setShown(true), 100);
    const t2 = setTimeout(() => {
      playSound("reveal");
      import("canvas-confetti").then(({ default: confetti }) => {
        const blast = () =>
          void confetti({
            particleCount: 80,
            spread: 100,
            origin: { y: 0.55 },
            colors: [TOK.goldBright, TOK.gold, TOK.roseDeep, TOK.rose, TOK.paper],
          });
        blast();
        setTimeout(blast, 700);
        setTimeout(blast, 1500);
      });
    }, 600);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  const contentStyle = {
    opacity: shown ? 1 : 0,
    transform: shown ? "translateY(0)" : "translateY(20px)",
    transition: "opacity 1s 0.4s, transform 1s 0.4s",
  };

  return (
    <div
      style={{
        position: "relative",
        height: "100%",
        background: `radial-gradient(ellipse at 30% 20%, #b04257 0%, transparent 60%), radial-gradient(ellipse at 80% 80%, #c9a96e44 0%, transparent 50%), radial-gradient(ellipse at 50% 50%, #2a1218 0%, #0a0306 100%)`,
        overflowX: "hidden",
        overflowY: "auto",
        color: "#f3e3c8",
        fontFamily: FONT.sans,
      }}
    >
      {/* Letterbox bars */}
      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 28, background: "linear-gradient(to bottom, #0a0306, transparent)", zIndex: 5 }} />
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 28, background: "linear-gradient(to top, #0a0306, transparent)", zIndex: 5 }} />

      {/* Gold radial glow */}
      <div
        style={{
          position: "absolute",
          inset: 28,
          background: `radial-gradient(ellipse at 50% 50%, rgba(201,169,110,.18) 0%, rgba(176,66,87,.15) 30%, #0a0306 75%)`,
          opacity: shown ? 1 : 0,
          transition: "opacity 1.2s",
        }}
      />

      {/* Fan SVG */}
      <svg
        viewBox="0 0 480 800"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          opacity: shown ? 0.6 : 0,
          transition: "opacity 1.5s 0.3s",
          pointerEvents: "none",
        }}
      >
        <defs>
          <linearGradient id="rgold" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor="#e6c887" stopOpacity="0" />
            <stop offset=".5" stopColor="#e6c887" stopOpacity="1" />
            <stop offset="1" stopColor="#e6c887" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g stroke="url(#rgold)" strokeWidth="0.6" fill="none">
          {Array.from({ length: 22 }, (_, i) => {
            const a = (i / 21) * Math.PI;
            return (
              <line
                key={`t${i}`}
                x1="240" y1="60"
                x2={240 + Math.cos(a + Math.PI) * 700}
                y2={60 + Math.sin(a + Math.PI) * 700}
                opacity={0.5}
              />
            );
          })}
          {Array.from({ length: 22 }, (_, i) => {
            const a = (i / 21) * Math.PI;
            return (
              <line
                key={`b${i}`}
                x1="240" y1="740"
                x2={240 + Math.cos(a) * 700}
                y2={740 + Math.sin(a) * 700}
                opacity={0.5}
              />
            );
          })}
        </g>
        <g stroke="#e6c887" strokeWidth="0.9" fill="none" opacity=".7">
          <path d="M 240 360 L 320 410 L 240 460 L 160 410 Z" />
          <path d="M 240 372 L 308 410 L 240 448 L 172 410 Z" opacity=".5" />
        </g>
      </svg>

      {/* Content */}
      <div
        style={{
          position: "relative",
          zIndex: 4,
          padding: "100px 28px 50px",
          textAlign: "center",
          minHeight: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
        }}
      >
        <div style={contentStyle}>
          <div
            style={{
              fontFamily: FONT.mono,
              fontSize: 10,
              letterSpacing: ".6em",
              color: TOK.goldBright,
              marginBottom: 18,
              textTransform: "uppercase",
            }}
          >
            ◆ El regalo ◆
          </div>

          <h1
            style={{
              fontFamily: FONT.display,
              fontStyle: "italic",
              fontWeight: 400,
              fontSize: 56,
              lineHeight: 1,
              margin: "0 0 4px",
              background: `linear-gradient(180deg, #f1d896 0%, ${TOK.gold} 50%, #8b6e3e 100%)`,
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
            }}
          >
            {regalo.titulo}
          </h1>

          <div style={{ marginTop: 18, marginBottom: 16 }}>
            <GoldRule w={240} color={TOK.goldBright} />
          </div>

          <p
            style={{
              fontFamily: FONT.display,
              fontStyle: "italic",
              fontSize: 18,
              color: "#f3e3c8",
              lineHeight: 1.45,
            }}
          >
            {regalo.mensajePrincipal}
          </p>

          {/* Polaroid */}
          <div style={{ display: "flex", justifyContent: "center", margin: "26px 0 0" }}>
            <Polaroid src={photoSrc} rotate={-3} w={170} h={195} tone="dark" />
          </div>

          {/* Details accordion */}
          <AnimatePresence initial={false}>
            {detailsOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.35, ease: [0.4, 0, 0.2, 1] }}
                style={{ overflow: "hidden", marginTop: 22 }}
              >
                <div
                  style={{
                    padding: 18,
                    border: `1px solid ${TOK.goldBright}`,
                    background: "rgba(0,0,0,.55)",
                    fontFamily: FONT.sans,
                    fontSize: 12,
                    lineHeight: 1.7,
                    color: "#f3e3c8",
                    textAlign: "left",
                  }}
                >
                  {regalo.detalles.map((item) => (
                    <div
                      key={item.label}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: 16,
                        padding: "4px 0",
                        borderBottom: `0.5px solid ${TOK.gold}33`,
                      }}
                    >
                      <span style={{ color: TOK.goldBright, fontWeight: 600 }}>{item.label}</span>
                      <span style={{ color: "#f3e3c8", textAlign: "right" }}>{item.valor}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Buttons */}
          <div
            style={{
              display: "flex",
              gap: 10,
              marginTop: 28,
              justifyContent: "center",
              flexWrap: "wrap",
            }}
          >
            <Btn
              variant="ghost"
              onClick={() => setDetailsOpen((v) => !v)}
              style={{ color: TOK.goldBright, border: `1px solid ${TOK.goldBright}` }}
            >
              {detailsOpen ? regalo.cerrarLabel : regalo.verDetallesLabel}
            </Btn>
            <Btn
              variant="primary"
              onClick={() => {
                playSound("click");
                import("canvas-confetti").then(({ default: confetti }) => {
                  void confetti({
                    particleCount: 120,
                    spread: 120,
                    origin: { y: 0.6 },
                    colors: [TOK.goldBright, TOK.gold, TOK.roseDeep, TOK.rose, TOK.paper],
                  });
                });
              }}
            >
              Te quiero ✦
            </Btn>
          </div>
        </div>
      </div>
    </div>
  );
}
