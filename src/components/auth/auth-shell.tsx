import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { SmartImage } from "@/components/ui/smart-image";

interface AuthShellProps {
  /** Supporting copy shown under the form card. */
  blurb: string;
  imageSrc: string;
  imageAlt: string;
  imageCaption: string;
  children: React.ReactNode;
}

/**
 * Shared split-screen shell for /login and /register: form card on the
 * left, brand imagery + blurb on the right (stacks on mobile).
 */
export function AuthShell({
  blurb,
  imageSrc,
  imageAlt,
  imageCaption,
  children,
}: AuthShellProps) {
  return (
    <div className="grid min-h-[calc(100vh-4rem)] lg:grid-cols-2">
      {/* Form side */}
      <div className="flex items-center justify-center bg-background px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Logo className="mb-8" />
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

      {/* Brand side */}
      <div className="relative hidden overflow-hidden bg-secondary lg:block">
        <SmartImage
          src={imageSrc}
          alt={imageAlt}
          className="absolute inset-0 h-full w-full"
          imgClassName="opacity-75"
          fallbackEmoji="🌾"
          sizes="50vw"
        />
        <div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-secondary via-secondary/55 to-secondary/20"
        />
        <div className="relative flex h-full flex-col justify-end p-10 xl:p-14">
          <p className="max-w-md font-display text-3xl leading-snug font-semibold text-secondary-foreground xl:text-4xl">
            {imageCaption}
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-secondary-foreground/80">
            {blurb}
          </p>
        </div>
      </div>
    </div>
  );
}
