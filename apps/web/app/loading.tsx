import { AnimeGridSkeleton } from "../components/AnimeGridSkeleton";

export default function Loading() {
  return (
    <div className="shell space-y-10 pb-8 pt-8">
      <div className="skeleton h-[44svh] min-h-[280px] w-full border border-frame" />
      <div className="space-y-5">
        <div className="skeleton h-9 w-56 rounded-control" />
        <AnimeGridSkeleton count={10} editorial />
      </div>
    </div>
  );
}
