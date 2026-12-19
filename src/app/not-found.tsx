import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

/** Themed 404 page — uses centralized tokens so it matches both themes. */
export default function NotFound() {
  return (
    <section className="flex flex-1 items-center bg-background">
      <Container className="py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">
          404 — Page not found
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-heading sm:text-5xl">
          This page is out of season
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>
        <div className="mt-10">
          <Button href="/" variant="primary">
            Back to home
          </Button>
        </div>
      </Container>
    </section>
  );
}
