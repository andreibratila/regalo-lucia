import { TOK } from "@/lib/tokens";

interface ProgressDotsProps {
  current: number;
  total: number;
  color?: string;
  dim?: string;
}

export function ProgressDots({
  current,
  total,
  color = TOK.roseDeep,
  dim = `${TOK.rose}55`,
}: ProgressDotsProps) {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center" }}>
      {Array.from({ length: total }, (_, i) => (
        <div
          key={i}
          style={{
            width: i === current - 1 ? 18 : 5,
            height: 5,
            borderRadius: 5,
            background: i < current ? color : dim,
            transition: "width .25s, background .25s",
          }}
        />
      ))}
    </div>
  );
}
