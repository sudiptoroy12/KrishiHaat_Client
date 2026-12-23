import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/ui/section-heading";
import { AssistantChat } from "@/components/ai/assistant-chat";

export const metadata = {
  title: "AI Assistant",
  description:
    "Ask the KrishiHaat Harvest Assistant about open harvest batches, crops, districts, prices and delivery — answered from the platform's live data.",
};

/**
 * /ai — the Harvest Assistant (plan 10). Public shell; the chat component
 * itself gates on the session (the endpoint needs verifyToken + verifyUser)
 * and renders a sign-in path for anonymous visitors.
 */
export default function AiPage() {
  return (
    <div className="bg-background">
      <Container className="py-12 sm:py-16">
        <SectionHeading
          eyebrow="Harvest Assistant"
          title="Ask anything about the marketplace"
          description="Answers are grounded in this platform's live open batches and crop list — real prices, real districts, no invented listings."
        />
        <div className="mx-auto mt-8 max-w-3xl">
          <AssistantChat />
        </div>
      </Container>
    </div>
  );
}
