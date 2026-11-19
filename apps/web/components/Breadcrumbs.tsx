import Link from "next/link";
import { Home } from "lucide-react";

interface Crumb {
  label: string;
  href: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider"
    >
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 rounded-[2px] border border-line bg-ink-2 px-2.5 py-1 text-muted hover:border-accent hover:text-paper transition-colors"
      >
        <Home className="h-3.5 w-3.5 text-accent" />
        <span>Beranda</span>
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <div key={item.href} className="flex items-center gap-2">
            <span className="font-display text-sm text-accent" aria-hidden="true">
              /
            </span>
            {isLast ? (
              <span className="max-w-[200px] truncate border-b-2 border-accent px-1 py-0.5 font-extrabold text-paper sm:max-w-md">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="max-w-[150px] truncate rounded-[2px] border border-line bg-ink-2 px-2.5 py-1 text-muted hover:border-accent hover:text-paper transition-colors sm:max-w-xs"
              >
                {item.label}
              </Link>
            )}
          </div>
        );
      })}
    </nav>
  );
}
