import React from "react";

interface ChipProps {
  label: string;
  active?: boolean;
  onClick?: () => void;
  className?: string;
  color?: "yellow" | "cyan" | "purple" | "neutral";
}

export function Chip({
  label,
  active = false,
  onClick,
  className = "",
  color = "neutral",
}: ChipProps) {
  const isClickable = Boolean(onClick);

  const colorStyles = {
    yellow: active
      ? "bg-accent text-ink border-accent shadow-[3px_3px_0_0_#F2ECE0]"
      : "bg-ink-2 text-muted border-line hover:border-accent hover:text-paper",
    cyan: active
      ? "bg-paper text-ink border-paper shadow-[3px_3px_0_0_#FF3B4A]"
      : "bg-ink-2 text-muted border-line hover:border-paper hover:text-paper",
    purple: active
      ? "bg-ink-3 text-accent border-accent shadow-[3px_3px_0_0_#FF3B4A]"
      : "bg-ink-2 text-muted border-line hover:border-accent hover:text-paper",
    neutral: active
      ? "bg-paper text-ink border-paper shadow-[3px_3px_0_0_#FF3B4A]"
      : "bg-ink-2 text-muted border-line hover:border-paper hover:text-paper",
  };

  const Component = isClickable ? "button" : "span";

  return (
    <Component
      type={isClickable ? "button" : undefined}
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-[2px] border px-3 py-1.5 text-xs font-bold uppercase tracking-wider transition-all duration-150 ${
        colorStyles[color]
      } ${
        isClickable
          ? "cursor-pointer active:translate-x-0.5 active:translate-y-0.5"
          : ""
      } ${className}`}
    >
      {label}
    </Component>
  );
}
