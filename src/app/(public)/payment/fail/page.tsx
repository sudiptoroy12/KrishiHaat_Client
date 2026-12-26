import { Container } from "@/components/ui/container";
import { ResultCard } from "@/components/payment/result-card";

export const metadata = {
  title: "Payment failed",
  description:
    "Your KrishiHaat pre-order payment could not be completed — what happened and what to do next.",
};

/**
 * Stripe/backend failure landing page. No payment is confirmed here —
 * the page only explains the state and points back to safe actions.
 * (Stripe itself redirects to success/cancel; this route also covers a
 * backend checkout-start failure, where the order is frozen as "failed".)
 */
export default function PaymentFailPage() {
  return (
    <div className="bg-background">
      <Container className="py-16 sm:py-20">
        <ResultCard
          emoji="⚠️"
          title="Payment didn't go through"
          description="Your checkout could not be completed, so no payment was captured for this order. You can try again from the batch page or pick a different harvest batch."
          primary={{ label: "Browse harvest batches", href: "/batches" }}
          secondary={{ label: "View my orders", href: "/dashboard/user/orders" }}
          note="If you were charged for any reason, it will appear in your orders once verified — our support team can help from there."
        />
      </Container>
    </div>
  );
}
