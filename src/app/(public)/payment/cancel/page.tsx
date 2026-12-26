import { Container } from "@/components/ui/container";
import { ResultCard } from "@/components/payment/result-card";

export const metadata = {
  title: "Checkout cancelled",
  description:
    "You cancelled the KrishiHaat checkout — no payment was taken.",
};

/** Stripe cancel_url landing page: honest, no payment state claimed. */
export default function PaymentCancelPage() {
  return (
    <div className="bg-background">
      <Container className="py-16 sm:py-20">
        <ResultCard
          emoji="🤝"
          title="Checkout cancelled"
          description="You closed the payment page before finishing, so no money left your account. Any unfinished checkout expires on its own — you can simply start again whenever you're ready."
          primary={{ label: "Continue browsing", href: "/batches" }}
          secondary={{ label: "View my orders", href: "/dashboard/user/orders" }}
          note="Your kilograms are only reserved once the payment is confirmed."
        />
      </Container>
    </div>
  );
}
