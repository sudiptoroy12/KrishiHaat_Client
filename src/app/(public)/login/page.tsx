import { Suspense } from "react";
import { LoginForm } from "@/components/auth/login-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Login",
  description:
    "Sign in to KrishiHaat to reserve kilograms from open harvest batches and follow your orders.",
};

function str(value: string | string[] | undefined): string {
  return typeof value === "string" ? value : "";
}

/** Only allow same-site return paths — never an absolute/external URL. */
function safeRedirect(value: string): string | undefined {
  if (!value.startsWith("/") || value.startsWith("//")) return undefined;
  return value;
}

/** Approximates the form card while ?redirect= streams in. */
function LoginFormFallback() {
  return (
    <div aria-hidden className="flex w-full flex-col gap-4">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-12 w-full rounded-lg" />
      <Skeleton className="h-12 w-full rounded-lg" />
      <Skeleton className="h-12 w-full rounded-lg" />
    </div>
  );
}

/**
 * Reads ?redirect= inside its own <Suspense> boundary so the App Shell
 * stays shared across links (Next 16 instant-navigation validation —
 * URL data must not be awaited above the boundary).
 */
async function LoginFormWithRedirect({
  searchParams,
}: {
  searchParams: PageProps<"/login">["searchParams"];
}) {
  const sp = await searchParams;
  const redirect = safeRedirect(str(sp.redirect));
  return <LoginForm redirect={redirect} />;
}

/**
 * Login page: inline validation is client-side; authentication itself
 * runs through the existing backend (Better Auth → JWT exchange).
 */
export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthShell>
      <Suspense fallback={<LoginFormFallback />}>
        <LoginFormWithRedirect searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
