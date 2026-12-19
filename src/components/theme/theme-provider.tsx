"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import { useEffect, useRef } from "react";

/**
 * KrishiHaat theme provider.
 *
 * Wraps `next-themes`, which handles:
 *  - the pre-paint inline script (no theme flash on load),
 *  - localStorage persistence of the user's choice,
 *  - first-visit system preference detection (light/dark),
 *  - keeping `color-scheme` in sync for native scrollbars/inputs.
 *
 * On top of that we add a temporary `.theme-transition` class while the user
 * actively switches themes, so colors cross-fade smoothly — but page loads
 * never animate (requirement: no flash, subtle transitions only).
 */
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange={false}
      storageKey="krishihaat-theme"
    >
      <ThemeTransitionWatcher>{children}</ThemeTransitionWatcher>
    </NextThemesProvider>
  );
}

/**
 * Watches the resolved theme. When it changes *after* mount (a real user
 * toggle), applies `.theme-transition` to <html> briefly so the switch
 * cross-fades instead of snapping.
 */
function ThemeTransitionWatcher({ children }: { children: React.ReactNode }) {
  const previousTheme = useRef<string | null>(null);

  useEffect(() => {
    const html = document.documentElement;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let timer: ReturnType<typeof setTimeout> | undefined;

    // next-themes applies the stored/system theme shortly after mount
    // (parent effects run after child effects). Ignore mutations during this
    // grace window so page load never animates — only explicit toggles do.
    const GRACE_MS = 750;
    const mountedAt = Date.now();

    const currentTheme = () => (html.classList.contains("dark") ? "dark" : "light");

    // next-themes toggles the `class` attribute on <html>; MutationObserver
    // runs before paint, so adding .theme-transition here means the color
    // change itself animates instead of snapping.
    const observer = new MutationObserver(() => {
      const current = currentTheme();
      const isInitialApply =
        previousTheme.current === null || Date.now() - mountedAt < GRACE_MS;

      if (!isInitialApply && previousTheme.current !== current && !media.matches) {
        html.classList.add("theme-transition");
        clearTimeout(timer);
        timer = setTimeout(() => html.classList.remove("theme-transition"), 300);
      }
      previousTheme.current = current;
    });

    previousTheme.current = currentTheme();
    observer.observe(html, { attributes: true, attributeFilter: ["class"] });

    return () => {
      observer.disconnect();
      clearTimeout(timer);
      html.classList.remove("theme-transition");
    };
  }, []);

  return <>{children}</>;
}
