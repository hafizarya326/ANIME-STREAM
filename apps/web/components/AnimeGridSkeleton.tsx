import { SkeletonCard } from "./SkeletonCard";

export function AnimeGridSkeleton({ count = 10 }: { count?: number }) {
  return (
    <div className="editorial-grid">
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} />
      ))}
    </div>
  );
}
