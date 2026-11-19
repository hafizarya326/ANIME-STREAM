import { AnimeGridSkeleton } from "../components/AnimeGridSkeleton";

export default function Loading() {
  return (
    <div>
      {/* Full-bleed Hero Skeleton */}
      <div className="relative h-[62vh] min-h-[420px] max-h-[640px] w-full bg-ink-2 skeleton clip-diag-b border-b-2 border-accent flex items-end">
        <div className="page-shell pb-16 md:pb-20 space-y-4">
          <div className="h-5 w-36 bg-ink-3" />
          <div className="h-12 sm:h-16 w-3/4 max-w-xl bg-ink-3" />
          <div className="flex gap-3 pt-2">
            <div className="h-11 w-40 bg-ink-3" />
            <div className="h-11 w-36 bg-ink-3" />
          </div>
        </div>
      </div>

      {/* Main Content Skeleton */}
      <div className="page-shell space-y-10 pt-8">
        <div className="h-14 w-full border border-line bg-ink-2 skeleton" />
        <div className="space-y-5">
          <div className="flex items-center gap-3 border-b border-line pb-4">
            <div className="h-8 w-1.5 bg-accent" />
            <div className="h-8 w-56 bg-ink-2 skeleton" />
          </div>
          <AnimeGridSkeleton count={10} />
        </div>
      </div>
    </div>
  );
}
