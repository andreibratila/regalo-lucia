"use client";

import { playSound } from "@/lib/audio";
import { TOK, FONT } from "@/lib/tokens";
import { Btn } from "@/components/ui/Btn";

interface GameCompletionActionsProps {
  title?: string;
  description?: string;
  retryLabel?: string;
  continueLabel?: string;
  disabled?: boolean;
  onRetry?: () => void;
  onContinue: () => void;
}

export function GameCompletionActions({
  title,
  description,
  retryLabel = "Reintentar",
  continueLabel = "Continuar",
  disabled = false,
  onRetry,
  onContinue,
}: GameCompletionActionsProps) {
  function handleRetry() {
    if (disabled || !onRetry) return;
    playSound("click");
    onRetry();
  }

  function handleContinue() {
    if (disabled) return;
    playSound("click");
    onContinue();
  }

  return (
    <div style={{ width: "100%", maxWidth: 320, display: "flex", flexDirection: "column", gap: 12 }}>
      {(title || description) && (
        <div style={{ textAlign: "center", marginBottom: 4 }}>
          {title && (
            <p
              style={{
                fontFamily: FONT.display,
                fontStyle: "italic",
                fontSize: 20,
                color: TOK.ink,
                margin: 0,
                lineHeight: 1.2,
              }}
            >
              {title}
            </p>
          )}
          {description && (
            <p
              style={{
                fontFamily: FONT.sans,
                fontSize: 12,
                color: TOK.inkSoft,
                margin: "6px 0 0",
                lineHeight: 1.5,
              }}
            >
              {description}
            </p>
          )}
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {onRetry && (
          <Btn variant="ghost" onClick={handleRetry} disabled={disabled} style={{ width: "100%" }}>
            {retryLabel}
          </Btn>
        )}
        <Btn variant="primary" onClick={handleContinue} disabled={disabled} style={{ width: "100%" }}>
          {continueLabel}
        </Btn>
      </div>
    </div>
  );
}
