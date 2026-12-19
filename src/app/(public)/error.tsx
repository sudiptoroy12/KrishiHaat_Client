"use client";

import { ErrorState } from "@/components/ui/error-state";

/**
 * Public-shell error boundary: because it sits inside
 * (public)/layout.tsx, a page error keeps the navbar and footer visible
 * while offering a retry. Errors in the shell itself bubble up to the
 * root error.tsx.
 */
export default function PublicError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorState error={error} retry={retry} />;
}
