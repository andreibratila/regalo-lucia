import type { CSSProperties } from "react";
import { FONT } from "@/lib/tokens";

type Tone = "warm" | "cream" | "rose" | "dark";

interface PolaroidProps {
  src?: string;
  rotate?: number;
  w?: number;
  h?: number;
  tone?: Tone;
  style?: CSSProperties;
}

const palettes: Record<
  Tone,
  { paper: string; stroke: string; txt: string; glyph: string }
> = {
  warm: {
    paper: "#fbf6ef",
    stroke: "rgba(80,55,40,.12)",
    txt: "#7a5a48",
    glyph: "♡",
  },
  cream: {
    paper: "#ffffff",
    stroke: "rgba(60,50,30,.10)",
    txt: "#7a6a4a",
    glyph: "♡",
  },
  rose: {
    paper: "#f3e3d8",
    stroke: "rgba(80,30,40,.15)",
    txt: "#7a3a4a",
    glyph: "♡",
  },
  dark: {
    paper: "#1f1316",
    stroke: "rgba(201,169,110,.25)",
    txt: "#c9a96e",
    glyph: "♢",
  },
};

export function Polaroid({
  src,
  rotate = -2,
  w = 180,
  h = 210,
  tone = "warm",
  style,
}: PolaroidProps) {
  const p = palettes[tone];
  const isDark = tone === "dark";

  return (
    <div
      style={{
        width: w,
        height: h,
        background: p.paper,
        padding: "10px 10px 28px",
        transform: `rotate(${rotate}deg)`,
        boxShadow: isDark
          ? "0 8px 22px rgba(0,0,0,.5), 0 0 0 1px rgba(201,169,110,.18)"
          : "0 6px 18px rgba(80,40,30,.12), 0 1px 0 rgba(0,0,0,.04)",
        border: `1px solid ${p.stroke}`,
        position: "relative",
        flexShrink: 0,
        ...style,
      }}
    >
      <div
        style={{
          width: "100%",
          height: "calc(100% - 26px)",
          background: src
            ? `url(${src}) center/cover no-repeat`
            : isDark
              ? "#15090c"
              : "#efe5d8",
          position: "relative",
          filter: isDark ? "saturate(.85) brightness(.85)" : "none",
        }}
      >
        {isDark && (
          <div
            style={{
              position: "absolute",
              inset: 0,
              background:
                "linear-gradient(180deg, rgba(15,5,8,.15) 0%, rgba(15,5,8,.5) 100%)",
            }}
          />
        )}
      </div>
      <div
        style={{
          position: "absolute",
          bottom: 6,
          left: 0,
          right: 0,
          textAlign: "center",
          fontFamily: FONT.script,
          fontSize: 14,
          color: p.txt,
          opacity: 0.7,
        }}
      >
        {p.glyph}
      </div>
    </div>
  );
}
