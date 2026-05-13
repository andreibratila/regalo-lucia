import type { CSSProperties, ReactNode } from "react";
import { TOK, FONT } from "@/lib/tokens";
import { DecoBackground } from "./DecoBackground";

interface ScreenProps {
  children: ReactNode;
  bg?: string;
  deco?: boolean;
  padBottom?: boolean;
  style?: CSSProperties;
}

export function Screen({
  children,
  bg = TOK.bg,
  deco = true,
  padBottom = false,
  style,
}: ScreenProps) {
  return (
    <div
      style={{
        height: "100%",
        width: "100%",
        background: bg,
        position: "relative",
        overflowX: "hidden",
        overflowY: "auto",
        color: TOK.ink,
        fontFamily: FONT.sans,
        paddingBottom: padBottom ? 24 : 0,
        ...style,
      }}
    >
      {deco && <DecoBackground />}
      <div style={{ position: "relative", zIndex: 1, width: "100%", minHeight: "100%" }}>
        {children}
      </div>
    </div>
  );
}
