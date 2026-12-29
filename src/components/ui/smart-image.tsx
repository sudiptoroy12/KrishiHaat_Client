"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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
 * Mirrors `images.remotePatterns` in next.config.ts. Listed https hosts
 * and local /public paths use Next's Image Optimization API. Any other
 * valid http(s) URL (e.g. a manually pasted link on an unlisted host)
 * renders with `unoptimized` — which skips Next's remotePatterns check —
 * so a stored URL can never throw an unconfigured-host runtime error.
 */
function resolveSrc(rawSrc: string): {
  src: string;
  valid: boolean;
  unoptimized: boolean;
} {
  const src = rawSrc.trim();
  if (!src) return { src: "", valid: false, unoptimized: true };

  // Local static assets from /public.
  if (src.startsWith("/") && !src.startsWith("//")) {
    return { src, valid: true, unoptimized: false };
  }

  try {
    const url = new URL(src);
    if (url.protocol !== "https:" && url.protocol !== "http:") {
      return { src: "", valid: false, unoptimized: true };
    }
    if (url.protocol !== "https:" || url.port) {
      return { src, valid: true, unoptimized: true };
    }
    const host = url.hostname;
    const optimizedHost =
      host === "i.ibb.co" ||
      host.endsWith(".ibb.co") ||
      host.endsWith(".gstatic.com") ||
      host === "lh3.googleusercontent.com" ||
      host === "images.unsplash.com" ||
      host === "images.pexels.com" ||
      host === "upload.wikimedia.org" ||
      host === "cdn.pixabay.com";
    return { src, valid: true, unoptimized: !optimizedHost };
  } catch {
    // Malformed URLs go straight to the emoji fallback tile instead of
    // crashing next/image with "Failed to parse src".
    return { src: "", valid: false, unoptimized: true };
  }
}

/**
 * Image with a designed failure state: if the file 404s, errors, or the
 * record has no image (empty or invalid src), we render a brand-tinted
 * gradient tile with an emoji instead of a broken image. Colors come from
 * theme tokens only.
 */
/** Initial try + 1 automatic retry before showing the fallback tile. */
const MAX_ATTEMPTS = 2;
const RETRY_DELAY_MS = 600;

export function SmartImage({
  src,
  alt,
  fallbackEmoji = "🌾",
  sizes = "(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw",
  priority = false,
  className,
  imgClassName,
}: SmartImageProps) {
  const resolved = resolveSrc(src);

  // Track failures per URL so a changed `src` always gets a fresh attempt,
  // and give a transient failure (dev restart, HMR abort, cold optimizer)
  // one silent retry instead of permanently sticking on the fallback.
  const [loadState, setLoadState] = useState<{
    src: string;
    failures: number;
    retrying: boolean;
  }>({ src: "", failures: 0, retrying: false });

  const failures = loadState.src === resolved.src ? loadState.failures : 0;
  const retrying = loadState.src === resolved.src && loadState.retrying;
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Clear any pending retry timer on unmount or when the URL changes.
  useEffect(() => {
    return () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [resolved.src]);

  const showFallback = !resolved.valid || failures >= MAX_ATTEMPTS;

  function handleImageError() {
    if (retryTimerRef.current) return; // retry already scheduled
    if (failures + 1 < MAX_ATTEMPTS) {
      setLoadState({ src: resolved.src, failures, retrying: true });
      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null;
        setLoadState({
          src: resolved.src,
          failures: failures + 1,
          retrying: false,
        });
      }, RETRY_DELAY_MS);
    } else {
      // Handled gracefully by the fallback tile — never console.error here
      // (Next dev overlay turns console.error into a blocking "Console Error").
      setLoadState({
        src: resolved.src,
        failures: failures + 1,
        retrying: false,
      });
    }
  }

  return (
    <div
      className={cn(
        "relative overflow-hidden bg-muted",
        className
      )}
      aria-label={showFallback ? `${alt} (image unavailable)` : undefined}
    >
      {showFallback ? (
        <div
          aria-hidden
          className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-primary/25 via-accent/15 to-secondary/30 text-4xl"
        >
          <span role="img">{fallbackEmoji}</span>
        </div>
      ) : (
        <Image
          key={`${resolved.src}::${failures}`}
          src={resolved.src}
          alt={alt}
          fill
          sizes={sizes}
          priority={priority}
          unoptimized={resolved.unoptimized}
          className={cn(
            "object-cover",
            retrying && "opacity-0",
            imgClassName
          )}
          onError={handleImageError}
        />
      )}
    </div>
  );
}
