import React from "react";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "yellow" | "cyan" | "coral" | "mint" | "dark" | "outline";
  className?: string;
  size?: "sm" | "md";
}

export function Badge({
  children,
  variant = "yellow",
  className = "",
  size = "sm",
}: BadgeProps) {
  const variantStyles = {
    yellow: "bg-accent text-ink border-accent",
    cyan: "bg-paper text-ink border-paper",
    coral: "bg-accent-deep text-paper border-accent-deep",
    mint: "bg-ink text-accent border-accent",
    dark: "bg-ink-3 text-paper border-line",
    outline: "bg-transparent text-muted border-line",
  };

  const sizeStyles = {
    sm: "px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider",
    md: "px-3 py-1 text-xs font-extrabold uppercase tracking-wider",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[2px] border leading-none ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}
    >
      {children}
    </span>
  );
}
