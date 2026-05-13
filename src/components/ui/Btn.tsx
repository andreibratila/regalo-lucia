import type { CSSProperties, ReactNode } from "react";
import { TOK, FONT } from "@/lib/tokens";

type BtnVariant = "primary" | "ghost" | "rose" | "dark";

interface BtnProps {
  children: ReactNode;
  variant?: BtnVariant;
  onClick?: () => void;
  disabled?: boolean;
  style?: CSSProperties;
  type?: "button" | "submit" | "reset";
}

const variants: Record<BtnVariant, CSSProperties> = {
  primary: {
    background: `linear-gradient(180deg, ${TOK.goldBright} 0%, ${TOK.gold} 100%)`,
    color: TOK.bgDeep,
    boxShadow: `0 10px 22px ${TOK.gold}44`,
    border: "none",
  },
  ghost: {
    background: "transparent",
    color: TOK.gold,
    border: `1px solid ${TOK.gold}`,
  },
  rose: {
    background: TOK.roseDeep,
    color: "#fff",
    boxShadow: `0 10px 22px ${TOK.roseDeep}44`,
    border: "none",
  },
  dark: {
    background: TOK.bgDeep,
    color: TOK.goldBright,
    border: `1px solid ${TOK.gold}55`,
  },
};

export function Btn({
  children,
  variant = "primary",
  onClick,
  disabled = false,
  style,
  type = "button",
}: BtnProps) {
  const base: CSSProperties = {
    height: 52,
    padding: "0 24px",
    cursor: disabled ? "not-allowed" : "pointer",
    fontFamily: FONT.sans,
    fontSize: 12,
    fontWeight: 600,
    letterSpacing: ".24em",
    textTransform: "uppercase",
    transition: "transform .15s, box-shadow .15s, opacity .15s",
    opacity: disabled ? 0.4 : 1,
    minHeight: 44,
    borderRadius: 0,
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{ ...base, ...variants[variant], ...style }}
      onMouseEnter={(e) => {
        if (!disabled) e.currentTarget.style.transform = "translateY(-1px)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      {children}
    </button>
  );
}
