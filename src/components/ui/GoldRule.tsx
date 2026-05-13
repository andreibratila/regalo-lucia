import { TOK } from "@/lib/tokens";

interface GoldRuleProps {
  w?: number;
  color?: string;
  thickness?: number;
}

export function GoldRule({ w = 140, color = TOK.gold, thickness = 0.6 }: GoldRuleProps) {
  return (
    <svg
      width={w}
      height="14"
      viewBox={`0 0 ${w} 14`}
      style={{ display: "block", margin: "0 auto" }}
    >
      <line x1="0" y1="7" x2={w / 2 - 8} y2="7" stroke={color} strokeWidth={thickness} />
      <line x1={w / 2 + 8} y1="7" x2={w} y2="7" stroke={color} strokeWidth={thickness} />
      <g transform={`translate(${w / 2}, 7)`}>
        <path
          d="M -6 0 L 0 -4 L 6 0 L 0 4 Z"
          fill="none"
          stroke={color}
          strokeWidth={thickness + 0.2}
        />
        <circle r="0.9" fill={color} />
      </g>
    </svg>
  );
}
