interface SkeletonCardProps {
  featured?: boolean;
}

export function SkeletonCard({ featured = false }: SkeletonCardProps) {
  if (featured) {
    return (
      <div className="koma-lead">
        <div className="koma-lead__media skeleton" />
        <div className="koma-lead__caption space-y-2">
          <div className="h-5 w-4/5 rounded-control bg-paper-3" />
          <div className="h-3.5 w-1/2 rounded-control bg-paper-3" />
        </div>
      </div>
    );
  }

  return (
    <div className="poster-card">
      <div className="poster-card__frame skeleton" />
      <div className="poster-card__body space-y-2">
        <div className="h-4 w-4/5 rounded-control bg-paper-2" />
        <div className="h-3 w-1/2 rounded-control bg-paper-2" />
      </div>
    </div>
  );
}
