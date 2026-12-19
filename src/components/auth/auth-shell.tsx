import Link from "next/link";
import { Logo } from "@/components/layout/logo";

interface AuthShellProps {
  children: React.ReactNode;
}

/**
 * Shared shell for /login and /register: the form card centred on the
 * page with the brand mark above it — no imagery (per requirement), just
 * a soft token-tinted glow for depth. Stacks cleanly on mobile.
 */
export function AuthShell({ children }: AuthShellProps) {
  return (
    <div className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-background px-4 py-12 sm:px-8">
      {/* Decorative glow — theme tokens only, not an image. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-80 w-[36rem] max-w-full -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute -bottom-24 -right-20 size-64 rounded-full bg-accent/15 blur-3xl" />
        <div className="absolute -bottom-32 -left-24 size-56 rounded-full bg-secondary/20 blur-3xl" />
      </div>

      <div className="relative w-full max-w-md">
        <Logo className="mb-8 justify-center" />
        <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm sm:p-8">
          {children}
        </div>
        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          By continuing you agree to KrishiHaat&apos;s{" "}
          <Link href="/about" className="font-medium text-primary hover:underline">
            terms
          </Link>{" "}
          and{" "}
          <Link href="/about" className="font-medium text-primary hover:underline">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}
