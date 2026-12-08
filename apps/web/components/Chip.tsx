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
}: ChipProps) {
  const isClickable = Boolean(onClick);
  const Component = isClickable ? "button" : "span";

  return (
    <Component
      type={isClickable ? "button" : undefined}
      onClick={onClick}
      aria-pressed={isClickable ? active : undefined}
      className={`chip ${active ? "is-active" : ""} ${className}`}
    >
      {label}
    </Component>
  );
}
