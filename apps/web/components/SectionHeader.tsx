import React from "react";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  badge?: string;
  jp?: string;
  action?: React.ReactNode;
}

export function SectionHeader({
  title,
  subtitle,
  badge,
  jp,
  action,
}: SectionHeaderProps) {
  return (
    <div className="section-head">
      <div className="space-y-2">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <h2>{title}</h2>
          {jp && (
            <span className="font-display text-base text-muted" aria-hidden="true">
              {jp}
            </span>
          )}
        </div>
        {subtitle && <p>{subtitle}</p>}
      </div>

      {(badge || action) && (
        <div className="flex shrink-0 items-center gap-3">
          {badge && (
            <span className="text-sm font-medium tabular-nums text-muted">
              {badge}
            </span>
          )}
          {action}
        </div>
      )}
    </div>
  );
}
