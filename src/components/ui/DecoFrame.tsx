import type { CSSProperties, ReactNode } from "react";
import { TOK } from "@/lib/tokens";

interface DecoFrameProps {
  children: ReactNode;
  style?: CSSProperties;
  color?: string;
}

export function DecoFrame({ children, style, color = TOK.gold }: DecoFrameProps) {
  const corner = (pos: CSSProperties): CSSProperties => ({
    position: "absolute",
    width: 14,
    height: 14,
    zIndex: 1,
    ...pos,
  });

  return (
    <div style={{ position: "relative", ...style }}>
      <div style={corner({ top: -1, left: -1, borderTop: `1.5px solid ${color}`, borderLeft: `1.5px solid ${color}` })} />
      <div style={corner({ top: -1, right: -1, borderTop: `1.5px solid ${color}`, borderRight: `1.5px solid ${color}` })} />
      <div style={corner({ bottom: -1, left: -1, borderBottom: `1.5px solid ${color}`, borderLeft: `1.5px solid ${color}` })} />
      <div style={corner({ bottom: -1, right: -1, borderBottom: `1.5px solid ${color}`, borderRight: `1.5px solid ${color}` })} />
      {children}
    </div>
  );
}
