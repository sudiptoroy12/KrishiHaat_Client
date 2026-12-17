import { Container } from "@/components/ui/container";

/**
 * Landing placeholder — layout/branding only.
 * Business sections (hero, open batches, how-it-works) arrive in later phases.
 */
export default function HomePage() {
  return (
    <section className="flex flex-1 items-center bg-gradient-to-b from-green-50 to-white">
      <Container className="py-24 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-green-700">
          Farm-to-Home Harvest Pre-Order
        </p>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-green-950 sm:text-5xl">
          KrishiHaat
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-green-900/70">
          Pre-order this season&apos;s harvest straight from the farmer — mangoes,
          lychees, aromatic rice, honey and more. Fresh from the source, at a
          fair price, with no middlemen.
        </p>
        <p className="mt-10 rounded-lg border border-dashed border-green-300 bg-green-50 px-4 py-3 text-sm text-green-800">
          Scaffold ready — pages and features are added in the next development
          phases.
        </p>
      </Container>
    </section>
  );
}
