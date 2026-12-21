import { Hero } from "@/components/sections/hero";
import { OpenBatches } from "@/components/sections/open-batches";
import { HowItWorks } from "@/components/sections/how-it-works";
import { SeasonalCrops } from "@/components/sections/seasonal-crops";
import { WhyBuyDirect } from "@/components/sections/why-buy-direct";
import { CtaBand } from "@/components/sections/cta-band";
import { getOpenBatches } from "@/lib/data/batches";
import { getCrops } from "@/lib/data/crops";

/**
 * KrishiHaat homepage — hero → open batches → how it works → seasonal
 * crops → why buy direct → CTA. Data comes from the live API
 * (GET /api/batches, GET /api/crops); a fetch failure surfaces through
 * the (public)/error.tsx boundary with a retry, and loading.tsx shows
 * the skeleton meanwhile.
 */
export default async function HomePage() {
  const [openBatches, crops] = await Promise.all([
    getOpenBatches(6),
    getCrops({ limit: 8 }),
  ]);

  return (
    <>
      <Hero featured={openBatches[0] ?? null} />
      <OpenBatches batches={openBatches} />
      <HowItWorks />
      <SeasonalCrops crops={crops} />
      <WhyBuyDirect />
      <CtaBand />
    </>
  );
}
