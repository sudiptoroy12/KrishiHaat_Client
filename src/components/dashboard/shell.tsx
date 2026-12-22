"use client";

/**
 * Authenticated chrome for every /dashboard route:
 *  - waits out the boot restore (status "loading") without flashing a
 *    redirect, then bounces anonymous visitors to /login?redirect=…;
 *  - enforces the role gate client-side (admin / verified operator /
 *    pending operator / buyer paths) using the role from the backend —
 *    the API enforces the same rules server-side on every request;
 *  - renders the themed top bar: logo, per-role nav, theme toggle,
 *    identity badge and sign-out.
 *
 * `{children}` is ALWAYS part of the render tree (hidden behind the
 * guard overlay until the session is verified): Next 16 instant-
 * navigation validation drops any segment a layout omits, and returning
 * early without children triggers "instant-unrendered-segment".
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { toast } from "sonner";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useAuth } from "@/components/auth/auth-provider";
import { DashboardReadyContext } from "@/components/dashboard/ready-context";
import { canAccessDashboardPath, dashboardPathFor } from "@/lib/auth";
import type { User } from "@/types";

function roleLabel(user: User): string {
  if (user.role === "admin") return "Admin";
  if (user.role === "operator") return "Operator";
  return "Buyer";
}


function navFor(user: User): { href: string; label: string }[] {
  if (user.role === "admin") {
    return [
      { href: "/dashboard/admin", label: "Overview" },
      { href: "/dashboard/admin/crops", label: "Crop Management" },
      { href: "/dashboard/admin/batches", label: "Batch Oversight" },
      { href: "/dashboard/admin/users", label: "User Management" },
      { href: "/dashboard/admin/payments", label: "Payment " },
      { href: "/dashboard/profile", label: "Profile" },
    ];
  }

  if (user.role === "operator") {
    return user.isVerified
      ? [
          { href: "/dashboard/operator", label: "Overview" },
          { href: "/dashboard/profile", label: "Profile" },
        ]
      : [
          { href: "/dashboard/pending", label: "Verification" },
          { href: "/dashboard/profile", label: "Profile" },
        ];
  }

  return [
    { href: "/dashboard/user", label: "Overview" },
    { href: "/dashboard/profile", label: "Profile" },
  ];
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status, user, logout } = useAuth();

  const authenticated = status === "authenticated" && user !== null;
  const allowed =
    authenticated && canAccessDashboardPath(user, pathname);
  // Session verified AND this role may view the current path.
  const ready = authenticated && allowed;

  // Anonymous → login (with return path); wrong role → own home dashboard.
  // router.replace is idempotent, so repeated effect runs are harmless —
  // no local "redirecting" flag needed (avoids setState-in-effect).
  useEffect(() => {
    if (status === "anonymous") {
      router.replace(`/login?redirect=${encodeURIComponent(pathname)}`);
    } else if (authenticated && !allowed) {
      router.replace(dashboardPathFor(user));
    }
  }, [status, authenticated, allowed, user, pathname, router]);

  async function handleLogout() {
    await logout();
    toast.success("Signed out — your session was cleared.");
    router.push("/login");
    router.refresh();
  }

  const links = ready && user ? navFor(user) : [];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border bg-surface/85 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-3">
          <div className="flex items-center gap-6">
            <Logo />
            <nav aria-label="Dashboard" className="hidden items-center gap-1 md:flex">
              {links.map((link) => {
                const active =
                  pathname === link.href ||
                  (link.href !== "/dashboard/profile" &&
                    pathname.startsWith(`${link.href}/`));
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={
                      active
                        ? "rounded-lg bg-primary/10 px-3.5 py-2 text-sm font-semibold text-primary"
                        : "rounded-lg px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-heading focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                    }
                  >
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <span className="hidden items-center gap-2 sm:flex">
                <span className="max-w-40 truncate text-sm font-semibold text-heading">
                  {user.name}
                </span>
                <Badge tone={user.role === "operator" && !user.isVerified ? "soon" : "open"}>
                  {roleLabel(user)}
                  {user.role === "operator" && !user.isVerified ? " · Pending" : ""}
                </Badge>
              </span>
            )}
            <ThemeToggle />
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              disabled={!ready}
            >
              Sign out
            </Button>
          </div>
        </Container>

        {/* Mobile nav row */}
        <div className="flex items-center gap-1 overflow-x-auto border-t border-border px-4 py-2 md:hidden">
          {links.map((link) => {
            const active =
              pathname === link.href ||
              (link.href !== "/dashboard/profile" && pathname.startsWith(`${link.href}/`));
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={
                  active
                    ? "rounded-lg bg-primary/10 px-3 py-1.5 text-sm font-semibold text-primary"
                    : "rounded-lg px-3 py-1.5 text-sm font-medium text-muted-foreground"
                }
              >
                {link.label}
              </Link>
            );
          })}
        </div>
      </header>

      <main id="main" className="relative flex-1 py-8">
        {/* Guard overlay: shown while the boot restore runs or a redirect
            is in flight, so nothing protected ever paints first. */}
        {!ready && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-4 bg-background">
            <LoadingSpinner className="size-8 text-primary" />
            <p className="text-sm text-muted-foreground">
              {status === "anonymous"
                ? "Redirecting to sign-in…"
                : "Checking your session…"}
            </p>
          </div>
        )}
        {/* `{children}` stays in the render tree in BOTH states (Next 16
            instant-navigation validation drops segments a layout omits);
            it is simply hidden until the session is verified. The pages'
            data hooks wait for the ready flag below, so a hidden tree
            never fires an unauthorized request. */}
        <DashboardReadyContext.Provider value={ready}>
          <div className={ready ? undefined : "hidden"}>{children}</div>
        </DashboardReadyContext.Provider>
      </main>

      <footer className="border-t border-border py-6">
        <Container className="flex flex-col items-center justify-between gap-2 text-xs text-muted-foreground sm:flex-row">
          <span>
            © 2026 KrishiHaat
            {user ? <> — signed in as {user.email}</> : null}
          </span>
          <Link href="/" className="font-semibold text-primary hover:underline">
            Back to marketplace
          </Link>
        </Container>
      </footer>
    </div>
  );
}
