"use client";

import Image from "next/image";
import { useEffect, useState } from "react";

interface SafeImageProps {
  src: string | null;
  alt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  loading?: "lazy" | "eager";
}

export function SafeImage({
  src,
  alt,
  className = "object-cover",
  sizes = "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw",
  priority = false,
  loading = "lazy",
}: SafeImageProps) {
  const [stage, setStage] = useState<0 | 1 | 2>(0);

  useEffect(() => {
    setStage(0);
  }, [src]);

  if (!src || stage === 2) {
    return (
      <Image
        src="/placeholder.svg"
        alt={alt}
        fill
        sizes={sizes}
        unoptimized
        aria-hidden={alt === "" ? true : undefined}
        className={className}
      />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      loading={priority ? undefined : loading}
      unoptimized={stage === 1}
      aria-hidden={alt === "" ? true : undefined}
      className={className}
      onError={() => setStage((prev) => (prev === 0 ? 1 : 2))}
    />
  );
}
