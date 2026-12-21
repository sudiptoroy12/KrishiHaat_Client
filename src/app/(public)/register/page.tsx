import { Suspense } from "react";
import { RegisterForm } from "@/components/auth/register-form";
import { AuthShell } from "@/components/auth/auth-shell";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata = {
  title: "Register",
  description:
    "Create a free KrishiHaat account — as a buyer to reserve harvest batches, or as an operator to list your farm's crops.",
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
function RegisterFormFallback() {
  return (
    <div aria-hidden className="flex w-full flex-col gap-4">
      <Skeleton className="h-9 w-64" />
      <Skeleton className="h-24 w-full rounded-xl" />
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
async function RegisterFormWithRedirect({
  searchParams,
}: {
  searchParams: PageProps<"/register">["searchParams"];
}) {
  const sp = await searchParams;
  const redirect = safeRedirect(str(sp.redirect));
  return <RegisterForm redirect={redirect} />;
}

/**
 * Registration page: Buyer / Operator account types, 64-district
 * dropdown, conditional farm-name field and a live password checklist.
 * The real account is created on the existing backend (Better Auth).
 */
export default function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  return (
    <AuthShell>
      <Suspense fallback={<RegisterFormFallback />}>
        <RegisterFormWithRedirect searchParams={searchParams} />
      </Suspense>
    </AuthShell>
  );
}
