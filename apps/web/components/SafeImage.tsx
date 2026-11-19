/* eslint-disable @next/next/no-img-element */
"use client";

import { useState, useEffect } from "react";

interface SafeImageProps {
  src: string | null;
  alt: string;
  className?: string;
  loading?: "lazy" | "eager";
}

export function SafeImage({
  src,
  alt,
  className,
  loading = "lazy",
}: SafeImageProps) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [src]);

  const resolvedSrc = !hasError && src ? src : "/placeholder.svg";

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      aria-hidden={alt === "" ? true : undefined}
      className={className}
      loading={loading}
      decoding="async"
      onError={() => setHasError(true)}
    />
  );
}
