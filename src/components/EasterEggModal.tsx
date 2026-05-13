"use client";

import { motion, AnimatePresence } from "framer-motion";
import { TOK, FONT } from "@/lib/tokens";
import { DecoFrame } from "@/components/ui/DecoFrame";
import { GoldRule } from "@/components/ui/GoldRule";
import { Polaroid } from "@/components/ui/Polaroid";
import { Btn } from "@/components/ui/Btn";
import type { EasterEggConfig } from "@/config";

// ─── Types ────────────────────────────────────────────────────────────────────

interface EasterEggModalProps {
  isOpen: boolean;
  easterEgg: EasterEggConfig;
  onClose: () => void;
}

// ─── Component ────────────────────────────────────────────────────────────────

export function EasterEggModal({
  isOpen,
  easterEgg,
  onClose,
}: EasterEggModalProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="easter-egg-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              position: "fixed",
              inset: 0,
              background: "rgba(0,0,0,.8)",
              zIndex: 50,
            }}
            onClick={onClose}
          />

          {/* Panel */}
          <motion.div
            key="easter-egg-modal"
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.92, y: 20 }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            transformTemplate={(_, generated) =>
              `translate(-50%, -50%) ${generated}`
            }
            role="dialog"
            aria-modal="true"
            aria-label={easterEgg.titulo}
            style={{
              position: "fixed",
              left: "50%",
              top: "50%",
              zIndex: 51,
              width: "calc(100% - 48px)",
              maxWidth: 360,
            }}
          >
            <DecoFrame color={TOK.goldBright}>
              <div
                style={{
                  background: TOK.bgDeep,
                  padding: "28px 24px 24px",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 0,
                }}
              >
                {/* Label */}
                <div
                  style={{
                    fontFamily: FONT.mono,
                    fontSize: 9,
                    letterSpacing: ".5em",
                    color: TOK.goldBright,
                    textTransform: "uppercase",
                    marginBottom: 16,
                  }}
                >
                  ◆ Secreto ◆
                </div>

                {/* Photo */}
                <Polaroid
                  src={easterEgg.foto}
                  rotate={-2}
                  w={160}
                  h={180}
                  // tone="dark"
                />

                {/* Title */}
                <h3
                  style={{
                    fontFamily: FONT.display,
                    fontStyle: "italic",
                    fontWeight: 400,
                    fontSize: 22,
                    color: TOK.goldBright,
                    textAlign: "center",
                    margin: "20px 0 12px",
                    lineHeight: 1.2,
                  }}
                >
                  {easterEgg.titulo}
                </h3>

                <GoldRule w={140} color={TOK.goldBright} />

                {/* Message */}
                <p
                  style={{
                    fontFamily: FONT.display,
                    fontStyle: "italic",
                    fontSize: 14,
                    color: "#f3e3c8",
                    textAlign: "center",
                    lineHeight: 1.6,
                    whiteSpace: "pre-line",
                    margin: "16px 0 22px",
                  }}
                >
                  {easterEgg.mensaje}
                </p>

                {/* Close */}
                <Btn
                  variant="ghost"
                  onClick={onClose}
                  style={{
                    width: "100%",
                    color: TOK.goldBright,
                    border: `1px solid ${TOK.goldBright}`,
                  }}
                >
                  {easterEgg.cerrarLabel}
                </Btn>
              </div>
            </DecoFrame>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
