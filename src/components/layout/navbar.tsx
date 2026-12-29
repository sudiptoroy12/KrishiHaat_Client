"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Variants,
} from "framer-motion";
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

const EASE_OUT: [number, number, number, number] = [0.22, 1, 0.36, 1];
const EASE_IN: [number, number, number, number] = [0.4, 0, 1, 1];

const SPRING_TRANSITION = {
  type: "spring",
  stiffness: 420,
  damping: 26,
} as const;

const ZERO_TRANSITION = { duration: 0 } as const;

/* Account dropdown: spring open with staggered items, brisk close. */
const dropdownPanelVariants: Variants = {
  hidden: {
    opacity: 0,
    y: -10,
    scale: 0.96,
    transition: {
      duration: 0.16,
      ease: EASE_IN,
      staggerChildren: 0.02,
      staggerDirection: -1,
    },
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 360,
      damping: 28,
      mass: 0.85,
      staggerChildren: 0.045,
      delayChildren: 0.05,
    },
  },
};

const dropdownItemVariants: Variants = {
  hidden: { opacity: 0, y: -6 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 420, damping: 30 },
  },
};

const dropdownReducedVariants: Variants = {
  hidden: { opacity: 0, transition: ZERO_TRANSITION },
  visible: { opacity: 1, transition: ZERO_TRANSITION },
};

const instantItemVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: { opacity: 1, y: 0, transition: ZERO_TRANSITION },
};

/* Mobile menu: height + opacity reveal with staggered links and cards. */
const mobilePanelVariants: Variants = {
  hidden: {
    height: 0,
    opacity: 0,
    transition: { duration: 0.2, ease: EASE_IN },
  },
  visible: {
    height: "auto",
    opacity: 1,
    transition: {
      height: { type: "spring", stiffness: 320, damping: 34, mass: 0.9 },
      opacity: { duration: 0.2, ease: EASE_OUT },
      staggerChildren: 0.055,
      delayChildren: 0.06,
    },
  },
};

const mobileReducedPanelVariants: Variants = {
  hidden: { height: 0, opacity: 0, transition: ZERO_TRANSITION },
  visible: { height: "auto", opacity: 1, transition: ZERO_TRANSITION },
};

const mobileItemVariants: Variants = {
  hidden: { opacity: 0, y: 12 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 360, damping: 28 },
  },
};

const mobileCardVariants: Variants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring",
      stiffness: 360,
      damping: 28,
      staggerChildren: 0.06,
      delayChildren: 0.05,
    },
  },
};

const mobileCardReducedVariants: Variants = {
  hidden: { opacity: 1, y: 0 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0, staggerChildren: 0 },
  },
};

const mobileCardChildVariants: Variants = {
  hidden: { opacity: 0, y: 8 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 380, damping: 28 },
  },
};

const HAMBURGER_BAR_TRANSITION = {
  type: "spring",
  stiffness: 440,
  damping: 32,
  mass: 0.7,
} as const;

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
 * Sticky glass navbar: logo, magnetic hover links with a shared active
 * underline, theme toggle and the auth area — Login/Register while signed
 * out; while signed in, a spring-animated account dropdown on desktop and
 * an animated account card inside the cinematic mobile menu.
 */
export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { status, user, logout } = useAuth();
  const reduceMotion = Boolean(useReducedMotion());
  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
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

  /* Track the scrolled state via rAF-throttled passive listeners and only
     update state when crossing the threshold (no per-frame re-renders). */
  useEffect(() => {
    let rafId: number | null = null;
    let last = window.scrollY > 8;

    const sync = () => {
      rafId = null;
      const next = window.scrollY > 8;
      if (next !== last) {
        last = next;
        setScrolled(next);
      }
    };
    const onScroll = () => {
      if (rafId === null) rafId = window.requestAnimationFrame(sync);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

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
    "transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  const itemVariants = reduceMotion
    ? instantItemVariants
    : mobileItemVariants;
  const cardVariants = reduceMotion
    ? mobileCardReducedVariants
    : mobileCardVariants;
  const cardChildVariants = reduceMotion
    ? instantItemVariants
    : mobileCardChildVariants;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b backdrop-blur-xl",
        "motion-safe:transition-[background-color,border-color,box-shadow] motion-safe:duration-300 motion-safe:ease-out",
        scrolled
          ? "border-primary/25 bg-surface/90 shadow-lg shadow-primary/10"
          : "border-border bg-surface/80"
      )}
    >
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
                  "group relative block rounded-lg px-3.5 py-2 text-sm font-medium",
                  "transition-all duration-200 ease-out",
                  "motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5",
                  "hover:shadow-md hover:shadow-primary/15",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  active
                    ? "bg-primary/10 font-semibold text-primary"
                    : "text-muted-foreground hover:text-heading focus-visible:text-heading"
                )}
              >
                {!active && (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-0 rounded-lg bg-secondary/25 opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none"
                  />
                )}
                <span className="relative z-10">{link.label}</span>
                {active ? (
                  <motion.span
                    aria-hidden
                    layoutId="navbar-active-underline"
                    className="absolute inset-x-3.5 bottom-1 h-0.5 rounded-full bg-primary"
                    transition={
                      reduceMotion
                        ? ZERO_TRANSITION
                        : { type: "spring", stiffness: 420, damping: 32 }
                    }
                  />
                ) : (
                  <span
                    aria-hidden
                    className="pointer-events-none absolute inset-x-3.5 bottom-1 h-0.5 origin-left scale-x-0 rounded-full bg-primary/60 transition-transform duration-200 group-hover:scale-x-100 group-focus-visible:scale-x-100 motion-reduce:transition-none"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-2 md:flex">
          <ThemeToggle />
          {authed && user ? (
            <div ref={menuRef} className="relative">
              <motion.button
                type="button"
                tabIndex={0}
                onClick={() => setMenuOpen((v) => !v)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                aria-controls="account-menu"
                aria-label={
                  menuOpen ? "Close account menu" : `Account menu for ${user.name}`
                }
                whileHover={reduceMotion ? undefined : { y: -1 }}
                whileTap={reduceMotion ? undefined : { scale: 0.96 }}
                transition={reduceMotion ? ZERO_TRANSITION : SPRING_TRANSITION}
                className={cn(
                  "group relative flex items-center gap-1.5 rounded-full border border-border p-0.5 pr-1.5",
                  "transition-[border-color,background-color,box-shadow] duration-200",
                  "hover:border-primary hover:bg-primary/5 hover:shadow-md hover:shadow-primary/15",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                  menuOpen && "border-primary bg-primary/5"
                )}
              >
                <span className="relative inline-flex">
                  <span
                    aria-hidden
                    className={cn(
                      "pointer-events-none absolute -inset-1 rounded-full border-2 border-primary/50",
                      "transition-[opacity,scale] duration-300 ease-out motion-reduce:transition-none",
                      menuOpen
                        ? "scale-100 opacity-100"
                        : "scale-75 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-focus-visible:scale-100 group-focus-visible:opacity-100"
                    )}
                  />
                  <Avatar user={user} />
                </span>
                <motion.span
                  className="inline-flex"
                  animate={{ rotate: menuOpen ? 180 : 0 }}
                  transition={reduceMotion ? ZERO_TRANSITION : SPRING_TRANSITION}
                >
                  <ChevronDown
                    aria-hidden
                    className={cn(
                      "size-4 transition-colors duration-200",
                      menuOpen ? "text-primary" : "text-muted-foreground"
                    )}
                  />
                </motion.span>
              </motion.button>

              <AnimatePresence initial={false}>
                {menuOpen && (
                  <motion.div
                    id="account-menu"
                    role="menu"
                    aria-label="Account"
                    variants={
                      reduceMotion
                        ? dropdownReducedVariants
                        : dropdownPanelVariants
                    }
                    initial="hidden"
                    animate="visible"
                    exit="hidden"
                    className="absolute right-0 top-full z-20 mt-2 w-64 origin-top-right overflow-hidden rounded-2xl border border-border bg-surface shadow-xl shadow-primary/10"
                  >
                    {/* Identity */}
                    <motion.div
                      variants={
                        reduceMotion
                          ? instantItemVariants
                          : dropdownItemVariants
                      }
                      className="flex items-center gap-3 border-b border-border p-4"
                    >
                      <Avatar user={user} className="size-10" initialsClass="text-base" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-heading">
                          {user.name}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {user.email}
                        </p>
                      </div>
                    </motion.div>

                    {/* Actions */}
                    <nav className="flex flex-col gap-1 p-2" aria-label="Account actions">
                      <motion.div
                        role="none"
                        variants={
                          reduceMotion
                            ? instantItemVariants
                            : dropdownItemVariants
                        }
                        whileHover={reduceMotion ? undefined : { x: 3 }}
                      >
                        <Link
                          href={dashboardPathFor(user)}
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            menuItemClass,
                            "text-muted-foreground hover:bg-secondary/25 hover:text-heading"
                          )}
                        >
                          <LayoutDashboard aria-hidden className="size-4" />
                          Dashboard
                        </Link>
                      </motion.div>
                      <motion.div
                        role="none"
                        variants={
                          reduceMotion
                            ? instantItemVariants
                            : dropdownItemVariants
                        }
                        whileHover={reduceMotion ? undefined : { x: 3 }}
                      >
                        <Link
                          href="/dashboard/profile"
                          role="menuitem"
                          onClick={() => setMenuOpen(false)}
                          className={cn(
                            menuItemClass,
                            "text-muted-foreground hover:bg-secondary/25 hover:text-heading"
                          )}
                        >
                          <UserRound aria-hidden className="size-4" />
                          Profile
                        </Link>
                      </motion.div>
                      <motion.div
                        role="none"
                        variants={
                          reduceMotion
                            ? instantItemVariants
                            : dropdownItemVariants
                        }
                        whileHover={reduceMotion ? undefined : { x: 3 }}
                      >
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
                      </motion.div>
                    </nav>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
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
          <motion.button
            type="button"
            tabIndex={0}
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            whileHover={reduceMotion ? undefined : { scale: 1.04 }}
            whileTap={reduceMotion ? undefined : { scale: 0.94 }}
            transition={reduceMotion ? ZERO_TRANSITION : SPRING_TRANSITION}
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
              <motion.line
                x1={4}
                y1={7}
                x2={20}
                y2={7}
                animate={open ? { y: 5, rotate: 45 } : { y: 0, rotate: 0 }}
                transition={
                  reduceMotion ? ZERO_TRANSITION : HAMBURGER_BAR_TRANSITION
                }
              />
              <motion.line
                x1={4}
                y1={12}
                x2={20}
                y2={12}
                animate={
                  open ? { opacity: 0, scaleX: 0.2 } : { opacity: 1, scaleX: 1 }
                }
                transition={
                  reduceMotion ? ZERO_TRANSITION : HAMBURGER_BAR_TRANSITION
                }
              />
              <motion.line
                x1={4}
                y1={17}
                x2={20}
                y2={17}
                animate={open ? { y: -5, rotate: -45 } : { y: 0, rotate: 0 }}
                transition={
                  reduceMotion ? ZERO_TRANSITION : HAMBURGER_BAR_TRANSITION
                }
              />
            </svg>
          </motion.button>
        </div>
      </Container>

      {/* Mobile dropdown */}
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-menu"
            key="mobile-menu"
            variants={
              reduceMotion ? mobileReducedPanelVariants : mobilePanelVariants
            }
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="overflow-hidden border-t border-border bg-surface md:hidden"
          >
            <Container className="flex flex-col gap-1 py-4">
              {NAV_LINKS.map((link) => {
                const active = isActivePath(pathname, link.href);
                return (
                  <motion.div
                    key={link.href}
                    variants={itemVariants}
                    whileHover={reduceMotion ? undefined : { x: 4 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                    onClick={() => setOpen(false)}
                  >
                    <Link
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
                        active
                          ? "bg-primary/10 font-semibold text-primary"
                          : "text-muted-foreground hover:bg-secondary/25 hover:text-heading"
                      )}
                    >
                      {link.label}
                    </Link>
                  </motion.div>
                );
              })}

              {authed && user ? (
                /* Account card: avatar, name, email + the same actions
                   as the desktop dropdown. */
                <motion.div
                  variants={cardVariants}
                  className="mt-3 flex flex-col gap-3 rounded-xl border border-border bg-background p-3"
                >
                  <motion.div
                    variants={cardChildVariants}
                    className="flex items-center gap-3"
                  >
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
                  </motion.div>

                  <motion.div
                    variants={cardChildVariants}
                    className="grid grid-cols-2 gap-2"
                  >
                    <motion.div
                      whileHover={reduceMotion ? undefined : { y: -1 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                      onClick={() => setOpen(false)}
                    >
                      <Button
                        href={dashboardPathFor(user)}
                        variant="outline"
                        size="md"
                        className="w-full"
                      >
                        Dashboard
                      </Button>
                    </motion.div>
                    <motion.div
                      whileHover={reduceMotion ? undefined : { y: -1 }}
                      whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                      onClick={() => setOpen(false)}
                    >
                      <Button
                        href="/dashboard/profile"
                        variant="outline"
                        size="md"
                        className="w-full"
                      >
                        Profile
                      </Button>
                    </motion.div>
                  </motion.div>
                  <motion.div
                    variants={cardChildVariants}
                    whileHover={reduceMotion ? undefined : { y: -1 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.98 }}
                  >
                    <Button
                      variant="primary"
                      size="md"
                      className="w-full"
                      onClick={handleLogout}
                    >
                      Sign out
                    </Button>
                  </motion.div>
                </motion.div>
              ) : status === "loading" ? (
                <span aria-hidden className="mt-3 h-36 rounded-xl" />
              ) : (
                <motion.div
                  variants={itemVariants}
                  className="mt-3 grid grid-cols-2 gap-2 border-t border-border pt-4"
                >
                  <motion.div
                    whileHover={reduceMotion ? undefined : { y: -1 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => setOpen(false)}
                  >
                    <Button
                      href="/login"
                      variant="outline"
                      size="md"
                      className="w-full"
                    >
                      Login
                    </Button>
                  </motion.div>
                  <motion.div
                    whileHover={reduceMotion ? undefined : { y: -1 }}
                    whileTap={reduceMotion ? undefined : { scale: 0.97 }}
                    onClick={() => setOpen(false)}
                  >
                    <Button
                      href="/register"
                      variant="primary"
                      size="md"
                      className="w-full"
                    >
                      Register
                    </Button>
                  </motion.div>
                </motion.div>
              )}
            </Container>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
