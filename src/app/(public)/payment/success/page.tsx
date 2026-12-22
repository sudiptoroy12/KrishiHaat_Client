import { Suspense } from "react";
import { Container } from "@/components/ui/container";
import { Skeleton } from "@/components/ui/skeleton";
import { PaymentSuccessPanel } from "@/components/payment/session-result";

export const metadata = {
  title: "Payment status",
  description:
    "Confirm the status of your KrishiHaat pre-order payment — verified server-side against Stripe.",
};

/** Approximates the result card while ?session_id= streams in. */
function ResultFallback() {
  return (
    <div aria-hidden className="mx-auto flex max-w-xl flex-col gap-4">
      <Skeleton className="mx-auto size-16 rounded-2xl" />
      <Skeleton className="mx-auto h-7 w-64" />
      <Skeleton className="mx-auto h-5 w-80 max-w-full" />
      <Skeleton className="h-32 w-full rounded-xl" />
    </div>
  );
}

/**
 * Stripe success landing page. The `session_id` query param is only an
 * IDENTIFIER sent back to GET /api/payment/session — the backend re-reads
 * the Checkout Session from Stripe and joins it to the caller's order.
 * Nothing here (or in the panel) ever treats the URL as proof of payment.
 */
async function SessionResult({
  searchParams,
}: {
  searchParams: PageProps<"/payment/success">["searchParams"];
}) {
  const sp = await searchParams;
  const sessionId = typeof sp.session_id === "string" ? sp.session_id : "";
  return <PaymentSuccessPanel sessionId={sessionId} />;
}

export default function PaymentSuccessPage({
  searchParams,
}: PageProps<"/payment/success">) {
  return (
    <div className="bg-background">
      <Container className="py-16 sm:py-20">
        <Suspense fallback={<ResultFallback />}>
          <SessionResult searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
