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
    <div className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex items-stretch gap-3.5">
          <div className="w-1.5 shrink-0 bg-accent -skew-x-12" aria-hidden="true" />
          <div className="space-y-1.5">
            {(jp || badge) && (
              <div className="flex flex-wrap items-center gap-2.5">
                {badge && (
                  <span className="tag -rotate-2 bg-accent text-ink">
                    {badge}
                  </span>
                )}
                {jp && (
                  <span className="label-jp text-xs text-accent">
                    {jp}
                  </span>
                )}
              </div>
            )}
            <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-poster text-paper leading-[0.95]">
              {title}
            </h2>
            {subtitle && (
              <p className="text-xs font-medium text-muted sm:text-sm">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {action && <div className="sm:self-end shrink-0">{action}</div>}
      </div>

      {/* Two-tone manga panel underline */}
      <div className="flex items-center" aria-hidden="true">
        <span className="h-[2px] w-20 bg-accent" />
        <span className="h-px flex-1 bg-line" />
      </div>
    </div>
  );
}
