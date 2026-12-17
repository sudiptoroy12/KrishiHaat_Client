"use client";

import { Toaster } from "sonner";

/**
 * Global client-side providers.
 * Currently: sonner toast host (used for every notification — never alert()).
 * Auth/session and motion providers are added in later phases.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
      <Toaster position="top-center" richColors closeButton />
    </>
  );
}
