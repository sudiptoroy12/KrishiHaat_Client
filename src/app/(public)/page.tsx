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
 * crops → why buy direct → CTA. Mock data comes from async accessors
 * that mirror the future API; loading.tsx shows the skeleton meanwhile.
 */
export default async function HomePage() {
  const [openBatches, crops] = await Promise.all([
    getOpenBatches(6),
    getCrops({ limit: 8 }),
  ]);

  return (
    <>
      <Hero />
      <OpenBatches batches={openBatches} />
      <HowItWorks />
      <SeasonalCrops crops={crops} />
      <WhyBuyDirect />
      <CtaBand />
    </>
  );
}
