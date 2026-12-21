"use client";

import { Toaster } from "sonner";
import { useTheme } from "next-themes";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { AuthProvider } from "@/components/auth/auth-provider";

/**
 * Global client-side providers.
 * Currently: light/dark theme, auth/session (Better Auth against the
 * existing backend) + sonner toast host (used for every notification —
 * never alert()). Motion providers are added in later phases.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <AuthProvider>
        <ThemedToaster />
        {children}
      </AuthProvider>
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
