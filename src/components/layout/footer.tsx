import Link from "next/link";
import { MapPin } from "lucide-react";
import { Container } from "@/components/ui/container";
import { Logo } from "@/components/layout/logo";

/**
 * Contact details — only information that already exists in the project:
 * the email is this repo's git committer address (both client & server
 * history); the location matches the footer's "Grown in Bangladesh".
 * No phone number exists anywhere valid, so none is shown.
 */
const CONTACT = {
  email: "sudipto1294@gmail.com",
  location: "Bangladesh",
} as const;

const PLATFORM_LINKS = [
  { href: "/", label: "Home" },
  { href: "/batches", label: "Harvest Batches" },
  { href: "/about", label: "About" },
] as const;

const ACCOUNT_LINKS = [
  { href: "/login", label: "Login" },
  { href: "/register", label: "Create account" },
  { href: "/register", label: "Sell your harvest" },
] as const;

const HARVEST_LINKS = [
  { href: "/batches?category=Fruit", label: "Seasonal fruits" },
  { href: "/batches?category=Vegetable", label: "Fresh vegetables" },
  { href: "/batches?category=Rice%20%26%20Grain", label: "Rice & grains" },
  { href: "/batches?category=Fish", label: "River fish" },
  { href: "/batches?category=Honey%20%26%20Dairy", label: "Honey & dairy" },
] as const;

function Column({
  title,
  links,
}: {
  title: string;
  links: readonly { href: string; label: string }[];
}) {
  return (
    <nav aria-label={title} className="flex flex-col gap-2.5">
      <h3 className="text-sm font-bold tracking-wider text-heading uppercase">
        {title}
      </h3>
      {links.map((link) => (
        <Link
          key={`${link.href}-${link.label}`}
          href={link.href}
          className="w-fit text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );
}

function ContactColumn() {
  return (
    <div className="flex flex-col gap-2.5">
      <h3 className="text-sm font-bold tracking-wider text-heading uppercase">
        Contact
      </h3>
      {/* Clickable email (mailto:) and plain-text location. */}
      <a
        href={`mailto:${CONTACT.email}`}
        className="w-fit break-all text-sm text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
      >
        {CONTACT.email}
      </a>
      <p className="flex items-start gap-1.5 text-sm text-muted-foreground">
        <MapPin
          aria-hidden
          className="mt-0.5 size-4 shrink-0 text-primary"
        />
        {CONTACT.location}
      </p>
    </div>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className="grid size-9 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      {children}
    </a>
  );
}

/** Responsive public footer — brand, contact, sitemap columns and social (X first). */
export function Footer() {
  return (
    <footer className="relative mt-auto border-t border-border bg-surface">
      {/* Signature accent rule: harvest gold → brand green. */}
      <div
        aria-hidden
        className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-accent to-transparent"
      />

      <Container className="grid grid-cols-2 gap-10 py-12 md:grid-cols-6 md:py-16">
        <div className="col-span-2 flex flex-col gap-4 md:col-span-2">
          <Logo size="footer" />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Pre-order this season&apos;s harvest straight from verified farmer
            groups across Bangladesh — fresh produce, fair prices, no
            middlemen.
          </p>
          <div className="flex items-center gap-2">
            <SocialLink href="https://x.com/krishihaat" label="KrishiHaat on X">
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </SocialLink>
            <SocialLink
              href="https://facebook.com/krishihaat"
              label="KrishiHaat on Facebook"
            >
              <svg viewBox="0 0 24 24" fill="currentColor" className="size-4" aria-hidden>
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
              </svg>
            </SocialLink>
          </div>
        </div>

        <Column title="Platform" links={PLATFORM_LINKS} />
        <Column title="Account" links={ACCOUNT_LINKS} />
        <Column title="Harvest" links={HARVEST_LINKS} />
        <ContactColumn />
      </Container>

      <div className="border-t border-border">
        <Container className="flex flex-col items-center justify-between gap-2 py-5 text-xs text-muted-foreground sm:flex-row">
          <p>© 2026 KrishiHaat · Farm-to-home harvest pre-orders</p>
          <p>
            Grown in Bangladesh · <span className="text-primary">Pre-order, then harvest</span>
          </p>
        </Container>
      </div>
    </footer>
  );
}
