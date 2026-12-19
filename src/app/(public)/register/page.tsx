import { RegisterForm } from "@/components/auth/register-form";
import { AuthShell } from "@/components/auth/auth-shell";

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

/**
 * Registration page (UI only): Buyer / Operator account types, 64-district
 * dropdown, conditional farm-name field and a live password checklist.
 * Creating the real account happens in the backend phase.
 */
export default async function RegisterPage({
  searchParams,
}: PageProps<"/register">) {
  const sp = await searchParams;
  const redirect = safeRedirect(str(sp.redirect));

  return (
    <AuthShell
      imageSrc="/images/harvest-workers.jpg"
      imageAlt="Farm workers harvesting a field at dawn"
      imageCaption="Every batch begins with people who grow the food."
      blurb="Buyers get fresh produce at fair farm-gate prices. Operators get demand they can plan the season around. Everyone skips the middlemen."
    >
      <RegisterForm redirect={redirect} />
    </AuthShell>
  );
}
