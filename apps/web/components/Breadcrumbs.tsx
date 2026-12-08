import Link from "next/link";

interface Crumb {
  label: string;
  href: string;
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted"
    >
      <Link href="/" className="text-muted transition-colors hover:text-ink">
        Beranda
      </Link>

      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={item.href} className="flex items-center gap-x-2">
            <span className="text-muted" aria-hidden="true">
              /
            </span>
            {isLast ? (
              <span className="max-w-[200px] truncate font-medium text-ink sm:max-w-md">
                {item.label}
              </span>
            ) : (
              <Link
                href={item.href}
                className="max-w-[150px] truncate text-muted transition-colors hover:text-ink sm:max-w-xs"
              >
                {item.label}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
