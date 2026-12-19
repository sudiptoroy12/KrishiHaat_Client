"use client";

import { Toaster } from "sonner";
import { useTheme } from "next-themes";
import { ThemeProvider } from "@/components/theme/theme-provider";

/**
 * Global client-side providers.
 * Currently: light/dark theme + sonner toast host (used for every
 * notification — never alert()). Auth/session and motion providers are
 * added in later phases.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ThemedToaster />
      {children}
    </ThemeProvider>
  );
}

/** Sonner toast host that follows the active theme. */
function ThemedToaster() {
  const { resolvedTheme } = useTheme();

  return (
    <Toaster
      position="top-center"
      richColors
      closeButton
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
