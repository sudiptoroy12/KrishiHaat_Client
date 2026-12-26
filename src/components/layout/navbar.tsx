"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { ChevronDown, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { useAuth } from "@/components/auth/auth-provider";
import { dashboardPathFor } from "@/lib/auth";
import { cn } from "@/lib/utils";
import type { User } from "@/types";

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/ai", label: "AI Assistant" },
  { href: "/about", label: "About" },
] as const;

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Up-to-two-letter monogram for users without (or with a broken) photo. */
function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Avatar: photo when available, initials otherwise (and if the photo
 * fails to load). Colors come from theme tokens only.
 */
function Avatar({
  user,
  className,
  initialsClass = "text-sm",
}: {
  user: User;
  className?: string;
  initialsClass?: string;
}) {
  const [broken, setBroken] = useState(false);
  const showImage = Boolean(user.image) && !broken;

  if (showImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- profile photos are remote URLs (ImgBB), not local assets
      <img
        src={user.image}
        alt={user.name}
        onError={() => setBroken(true)}
        className={cn(
          "size-9 shrink-0 rounded-full border border-border object-cover",
          className
        )}
      />
    );
  }

  return (
    <span
      aria-hidden
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary",
        initialsClass,
        className
      )}
    >
      {getInitials(user.name)}
    </span>
  );
}

/**
 * Sticky public navbar: logo, active-route links, theme toggle and the
 * auth area — Login/Register while signed out; while signed in, an avatar
 * button opening an account dropdown (name, email, Dashboard, Profile,
 * Sign out) on desktop, and an account card with the same actions inside
 * the mobile hamburger panel. Loading holds the space without flashing.
 */
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { status, user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [lastPath, setLastPath] = useState(pathname);
  const menuRef = useRef<HTMLDivElement>(null);

  /* Close both panels on route change — adjusted during render
     (React's recommended pattern; avoids a setState-in-effect lint error). */
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setMenuOpen(false);
  }

  const authed = status === "authenticated" && user !== null;

  /* Close the account dropdown on outside click or Escape (registered
     only while open; no state is set inside the effect body). */
  useEffect(() => {
    if (!menuOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setMenuOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setMenuOpen(false);
    setOpen(false);
    await logout();
    toast.success("Signed out — your session was cleared.");
    router.push("/");
    router.refresh();
  }

  const menuItemClass =
    "flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium " +
    "transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <header className="sticky top-0 z-50 border-b border-border bg-surface/85 backdrop-blur-md">
      <Container className="flex h-16 items-center justify-between gap-3">
        <Logo />

        {/* Desktop nav */}
        <nav
          aria-label="Primary"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_LINKS.map((link) => {
            const active = isActivePath(pathname, link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-heading"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="relative hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {authed && user ? (
            <>
              <button
                type="button"
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-controls="account-menu"
                aria-label={
                  menuOpen ? "Close account menu" : `Account menu for ${user.name}`
                }
                className={cn(
                  "flex items-center gap-1.5 rounded-full border border-border p-0.5 pr-1.5",
                  "transition-colors hover:border-primary",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  menuOpen && "border-primary"
                )}
              >
                <Avatar user={user} />
                <ChevronDown
                  aria-hidden
                  className={cn(
                    "size-4 text-muted-foreground transition-transform",
                    menuOpen && "rotate-180 text-primary"
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {menuOpen && (
                  <motion.div
                    id="account-menu"
                    role="menu"
                    aria-label="Account"
                    initial={{ opacity: 0, y: -6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                    className="absolute right-0 top-full mt-2 w-64 overflow-hidden rounded-2xl border border-border bg-surface shadow-lg"
                  >
                    {/* Identity */}
                    <div className="flex items-center gap-3 border-b border-border p-4">
                      <Avatar user={user} className="size-10" initialsClass="text-base" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-heading">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </div>

                    {/* Actions */}
                    <nav className="flex flex-col gap-1 p-2" aria-label="Account actions">
                      <Link
                        href={dashboardPathFor(user)}
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          menuItemClass,
                          "text-muted-foreground hover:bg-muted hover:text-heading"
                        )}
                      >
                        <LayoutDashboard aria-hidden className="size-4" />
                        Dashboard
                      </Link>
                      <Link
                        href="/dashboard/profile"
                        role="menuitem"
                        onClick={() => setMenuOpen(false)}
                        className={cn(
                          menuItemClass,
                          "text-muted-foreground hover:bg-muted hover:text-heading"
                        )}
                      >
                        <UserRound aria-hidden className="size-4" />
                        Profile
                      </Link>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => void handleLogout()}
                        className={cn(
                          menuItemClass,
                          "text-danger hover:bg-danger/15"
                        )}
                      >
                        <LogOut aria-hidden className="size-4" />
                        Sign out
                      </button>
                    </nav>
                  </motion.div>
                )}
              </AnimatePresence>
            </>
          ) : status === "loading" ? (
            /* Session restore running — hold the space, don't flash links. */
            <span aria-hidden className="h-9 w-10" />
          ) : (
            <>
              <Button href="/login" variant="ghost" size="sm">
                Login
              </Button>
              <Button href="/register" variant="primary" size="sm">
                Register
              </Button>
            </>
          )}
        </div>

        {/* Mobile actions */}
        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="grid size-10 place-items-center rounded-lg border border-border text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              className="size-5"
              aria-hidden
            >
              {open ? (
                <>
                  <path d="M18 6 6 18" />
                  <path d="m6 6 12 12" />
                </>
              ) : (
                <>
                  <path d="M4 7h16" />
                  <path d="M4 12h16" />
                  <path d="M4 17h16" />
                </>
              )}
            </svg>
          </button>
        </div>
      </Container>

      {/* Mobile dropdown */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              {NAV_LINKS.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                      active
                        ? "bg-primary/10 font-semibold text-primary"
                        : "text-muted-foreground hover:bg-muted hover:text-heading"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}

              {authed && user ? (
                /* Account card: avatar, name, email + the same actions
                   as the desktop dropdown. */
                <div className="mt-3 flex flex-col gap-3 rounded-xl border border-border bg-background p-3">
                  <div className="flex items-center gap-3">
                    <Avatar
                      user={user}
                      className="size-10"
                      initialsClass="text-base"
                    />
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-heading">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {user.email}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      href={dashboardPathFor(user)}
                      variant="outline"
                      size="md"
                    >
                      Dashboard
                    </Button>
                    <Button
                      href="/dashboard/profile"
                      variant="outline"
                      size="md"
                    >
                      Profile
                    </Button>
                  </div>
                  <Button variant="primary" size="md" onClick={handleLogout}>
                    Sign out
                  </Button>
                </div>
              ) : status === "loading" ? (
                <span aria-hidden className="mt-3 h-36 rounded-xl" />
              ) : (
                <div className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4">
                  <Button href="/login" variant="outline" size="md">
                    Login
                  </Button>
                  <Button href="/register" variant="primary" size="md">
                    Register
                  </Button>
                </div>
              )}
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
