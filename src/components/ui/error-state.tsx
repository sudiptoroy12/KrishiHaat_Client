"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";

interface ErrorStateProps {
  error: unknown;
  /** Re-renders the failed segment (Next's error boundary prop). */
  retry: () => void;
}

/**
 * Themed fallback shown by error.tsx boundaries. Logs the error once,
 * offers a retry (re-renders the segment) and a way back home.
 * Colors come from theme tokens only.
 */
export function ErrorState({ error, retry }: ErrorStateProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  const message =
    error instanceof Error && error.message ? error.message : "Unexpected error";

  return (
    <section className="flex flex-1 items-center bg-background">
      <Container className="py-20 text-center">
        {/* Wilted-sprout illustration — token colors only. */}
        <span
          aria-hidden
          className="mx-auto grid size-20 place-items-center rounded-2xl bg-danger/10"
        >
          <svg
            viewBox="0 0 48 48"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.2}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="size-11 text-danger"
          >
            <path d="M24 42V22" />
            <path d="M24 26c-1-6-5.5-9.5-12-10 .8 6.6 5.6 10.5 12 10Z" />
            <path d="M24.5 30c3.5.4 6.6-1.6 8.5-5.5-5-1-9.4 1.4-10.5 5.8" />
            <path d="M14 42h20" />
            <path d="M33 12l4-4M37 12l-4-4" />
          </svg>
        </span>

        <p className="mt-6 text-sm font-semibold tracking-widest text-danger uppercase">
          Something went wrong
        </p>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight text-heading sm:text-4xl">
          This crop didn&apos;t grow as expected
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          An unexpected error interrupted the page. Your data is safe —
          try again, or head back to the homepage.
        </p>
        <p
          role="status"
          className="mx-auto mt-3 max-w-lg truncate rounded-lg border border-border bg-surface px-3 py-2 font-mono text-xs text-muted-foreground"
        >
          {message}
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button onClick={retry} variant="primary" size="lg">
            Try again
          </Button>
          <Button href="/" variant="outline" size="lg">
            Back to home
          </Button>
        </div>
        <p className="mt-5 text-sm text-muted-foreground">
          Still stuck?{" "}
          <Link
            href="/about"
            className="font-semibold text-primary hover:underline"
          >
            Contact the KrishiHaat team
          </Link>
          .
        </p>
      </Container>
    </section>
  );
}
