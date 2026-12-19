"use client";

import Image from "next/image";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface SmartImageProps {
  src: string;
  alt: string;
  /** Emoji shown on the gradient fallback if the image fails to load. */
  fallbackEmoji?: string;
  /** Intrinsic size hint for next/image (fill images ignore width/height). */
  sizes?: string;
  priority?: boolean;
  className?: string;
  imgClassName?: string;
}

/**
 * Image with a designed failure state: if the file 404s or errors, we render
 * a brand-tinted gradient tile with an emoji instead of a broken image.
 * Colors come from theme tokens only.
 */
export function SmartImage({
  src,
  alt,
  fallbackEmoji = "🌾",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  className,
  imgClassName,
}: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-muted",
        className
      )}
      aria-label={failed ? `${alt} (image unavailable)` : undefined}
    >
      {failed ? (
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/25 via-accent/15 to-secondary/30 text-4xl"
        >
          <span role="img">{fallbackEmoji}</span>
        </div>
      ) : (
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          className={cn("object-cover", imgClassName)}
          onError={() => setFailed(true)}
        />
      )}
    </div>
  );
}
