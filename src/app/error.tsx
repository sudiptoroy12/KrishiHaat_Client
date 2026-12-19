"use client";

import { ErrorState } from "@/components/ui/error-state";

/**
 * Root error boundary — catches failures outside the public shell
 * (e.g. inside the root layout). The `retry` prop re-renders the failed
 * segment. See (public)/error.tsx for the shell-preserving version.
 */
export default function RootError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  return <ErrorState error={error} retry={retry} />;
}
