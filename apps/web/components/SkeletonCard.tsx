export function SkeletonCard() {
  return (
    <div className="relative aspect-[2/3] w-full overflow-hidden border border-line bg-ink-2 skeleton">
      <div
        className="halftone halftone-fade-b pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-40"
        aria-hidden="true"
      />
      <div className="absolute top-2.5 left-2.5 h-5 w-14 bg-ink-3" />
      <div className="absolute inset-x-0 bottom-0 p-3 space-y-2">
        <div className="h-4 w-4/5 bg-ink-3" />
        <div className="h-3 w-1/2 bg-ink-3/80" />
      </div>
    </div>
  );
}
