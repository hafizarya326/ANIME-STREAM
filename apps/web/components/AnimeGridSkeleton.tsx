import { SkeletonCard } from "./SkeletonCard";

export function AnimeGridSkeleton({
  count = 10,
  editorial = false,
}: {
  count?: number;
  editorial?: boolean;
}) {
  return (
    <div className={editorial ? "koma-grid" : "poster-grid"}>
      {Array.from({ length: count }).map((_, idx) => (
        <SkeletonCard key={idx} featured={editorial && idx === 0} />
      ))}
    </div>
  );
}
