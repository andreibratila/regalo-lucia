import { TOK, FONT } from "@/lib/tokens";
import { ProgressDots } from "./ProgressDots";

interface GameHeaderProps {
  idx: number;
  total: number;
  name: string;
}

export function GameHeader({ idx, total, name }: GameHeaderProps) {
  const idxStr = String(idx).padStart(2, "0");
  const totalStr = String(total).padStart(2, "0");

  return (
    <div
      style={{
        padding: "20px 22px 12px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        borderBottom: `0.5px solid ${TOK.gold}33`,
      }}
    >
      <div
        style={{
          fontFamily: FONT.mono,
          fontSize: 9,
          letterSpacing: ".3em",
          textTransform: "uppercase",
          color: TOK.roseDeep,
        }}
      >
        {idxStr} / {totalStr} · {name}
      </div>
      <ProgressDots current={idx} total={total} />
    </div>
  );
}
