import { LoginForm } from "@/components/auth/login-form";
import { AuthShell } from "@/components/auth/auth-shell";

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

/**
 * Login page (UI only). Validation is real; authentication itself lands
 * with the backend phase, so submit shows an honest toast instead of a
 * fake session.
 */
export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const sp = await searchParams;
  const redirect = safeRedirect(str(sp.redirect));

  return (
    <AuthShell
      imageSrc="/images/fruit-basket.jpg"
      imageAlt="Basket of fresh fruit from the harvest"
      imageCaption="Your next meal is already growing."
      blurb="Reserve the harvest while it is still in the field — pay a fair farm-gate price and follow every batch from soil to doorstep."
    >
      <LoginForm redirect={redirect} />
    </AuthShell>
  );
}
