import { Suspense } from "react";
import { Navbar } from "@/components/layout/navbar";
import { NavbarFallback } from "@/components/layout/navbar-fallback";
import { Footer } from "@/components/layout/footer";

/**
 * Public marketing shell (route group — the folder name never appears in
 * the URL): sticky navbar + main content + responsive footer.
 * The navbar owns the auth area: Login/Register while signed out, an
 * avatar account dropdown (Dashboard / Profile / Sign out) while signed in.
 */
export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      {/* Suspense: usePathname() suspends during prerender of dynamic
          routes (see Next docs — blocking-prerender-client-hook). */}
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
