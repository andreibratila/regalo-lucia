import { TOK } from "@/lib/tokens";

export function DecoBackground() {
  return (
    <svg
      viewBox="0 0 480 800"
      preserveAspectRatio="xMidYMid slice"
      style={{
        position: "absolute",
        inset: 0,
        width: "100%",
        height: "100%",
        opacity: 0.25,
        pointerEvents: "none",
      }}
    >
      <g stroke={TOK.gold} strokeWidth="0.4" fill="none">
        {Array.from({ length: 14 }, (_, i) => {
          const a = (i / 13) * Math.PI - Math.PI;
          return (
            <line
              key={i}
              x1="240"
              y1="-40"
              x2={240 + Math.cos(a) * 700}
              y2={-40 + Math.sin(a) * 700}
            />
          );
        })}
        <path d="M 240 -10 L 360 100 L 240 210 L 120 100 Z" opacity=".5" />
        <path d="M 240 590 L 360 700 L 240 810 L 120 700 Z" opacity=".5" />
      </g>
    </svg>
  );
}
