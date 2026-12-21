"use client";

/**
 * Pending-verification landing for NEW operator groups. The backend
 * creates every operator with isVerified=false (R3); only an admin can
 * flip it, so this page simply states the honest status — the shell
 * redirects verified operators away and buyers/admins never match it.
 */
import { useAuth } from "@/components/auth/auth-provider";
import { Container } from "@/components/ui/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function PendingVerificationPage() {
  const { user, logout } = useAuth();

  return (
    <Container className="max-w-2xl">
      <div className="rounded-2xl border border-border bg-surface p-8 shadow-sm">
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="grid size-12 place-items-center rounded-2xl bg-warning/15 text-xl"
          >
            🌱
          </span>
          <div>
            <Badge tone="soon" dot>
              Pending verification
            </Badge>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight text-heading">
              {user?.farmName || "Your group"} is awaiting review
            </h1>
          </div>
        </div>

        <p className="mt-5 text-sm leading-relaxed text-muted-foreground">
          Your operator account was created successfully and is signed in as{" "}
          <span className="font-semibold text-heading">{user?.email}</span>.
          A KrishiHaat admin must verify your farmer group before you can
          list harvest batches — verification can&apos;t be granted by the
          account that requests it.
        </p>

        <ol className="mt-6 flex flex-col gap-3 text-sm">
          {[
            "You registered as an operator (group name: " +
              (user?.farmName || "not set") +
              ").",
            "An admin reviews your group in the admin console.",
            "Once verified, sign in again (or refresh) and your operator dashboard unlocks automatically.",
          ].map((step, i) => (
            <li key={i} className="flex items-start gap-3">
              <span className="grid size-6 shrink-0 place-items-center rounded-full bg-primary/15 text-xs font-bold text-primary">
                {i + 1}
              </span>
              <span className="pt-0.5 text-muted-foreground">{step}</span>
            </li>
          ))}
        </ol>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button href="/dashboard/profile" variant="primary" size="md">
            View profile
          </Button>
          <Button href="/" variant="outline" size="md">
            Back to marketplace
          </Button>
          <Button variant="ghost" size="md" onClick={() => void logout()}>
            Sign out
          </Button>
        </div>
      </div>
    </Container>
  );
}
