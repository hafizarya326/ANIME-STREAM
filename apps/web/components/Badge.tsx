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
    yellow: "tag--accent",
    cyan: "tag--signal",
    coral: "tag--accent",
    mint: "border-signal text-signal",
    dark: "tag--ink",
    outline: "bg-transparent",
  };

  const sizeStyles = {
    sm: "text-xs",
    md: "text-sm px-3",
  };

  return (
    <span className={`tag ${variantStyles[variant]} ${sizeStyles[size]} ${className}`}>
      {children}
    </span>
  );
}
