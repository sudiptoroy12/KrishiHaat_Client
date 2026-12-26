"use client";

/**
 * /payment/success result panel — display-only by design.
 *
 * The ONLY source of truth is GET /api/payment/session?session_id=…,
 * which re-reads the Checkout Session from Stripe server-side and joins
 * it to the caller's order. This component never marks anything paid on
 * its own: it reports what the backend says, and when the webhook has
 * not confirmed yet it says exactly that ("awaiting confirmation").
 * No Stripe keys, no client-side payment math, no trust in query params.
 */
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Order } from "@/types";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { formatBDT, formatDate } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

/** Server view of the Checkout Session (payment/session response). */
interface CheckoutSessionView {
  id: string;
  /** "open" | "complete" | "expired" */
  status: string;
  /** "paid" | "unpaid" | "no_payment_required" — Stripe's own field. */
  payment_status: string;
  /** Minor units (BDT × 100) straight from Stripe. */
  amount_total: number;
  currency: string;
  metadata: Record<string, string>;
}

interface SessionLookup {
  success: boolean;
  session: CheckoutSessionView;
  order: Order;
}

interface PaymentSuccessPanelProps {
  /** ?session_id= from Stripe's success_url — an identifier, never proof. */
  sessionId: string;
}

/* ------------------------------- atoms -------------------------------- */

function ResultShell({
  emoji,
  title,
  description,
  children,
}: {
  emoji: string;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center gap-4 rounded-2xl border border-border bg-surface px-6 py-12 text-center shadow-sm">
      <span
        aria-hidden
        className="grid size-16 place-items-center rounded-2xl bg-muted text-3xl"
      >
        {emoji}
      </span>
      <h1 className="text-2xl font-semibold tracking-tight text-heading">
        {title}
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        {description}
      </p>
      {children}
    </div>
  );
}

/** Order facts the buyer is allowed to see — nothing sensitive. */
function OrderSummary({ order }: { order: Order }) {
  return (
    <dl className="w-full space-y-1.5 rounded-xl border border-border bg-background p-4 text-left text-sm">
      <div className="flex justify-between gap-3">
        <dt className="text-muted-foreground">Batch</dt>
        <dd className="truncate font-medium text-heading">{order.batchTitle}</dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-muted-foreground">Quantity</dt>
        <dd className="font-medium text-heading">
          {order.quantityKg} kg × {formatBDT(order.pricePerKg)}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-muted-foreground">Delivery</dt>
        <dd className="font-medium text-heading">
          {formatBDT(order.deliveryCharge)}
        </dd>
      </div>
      <div className="flex justify-between gap-3 border-t border-border pt-2">
        <dt className="font-semibold text-heading">Total</dt>
        <dd className="font-bold text-primary">
          {formatBDT(order.totalAmount)}
        </dd>
      </div>
      <div className="flex justify-between gap-3">
        <dt className="text-muted-foreground">Reference</dt>
        <dd className="font-medium text-heading">{order.tranId}</dd>
      </div>
      <div className="flex items-center justify-between gap-3 pt-1">
        <dt className="text-muted-foreground">Ordered</dt>
        <dd className="flex items-center gap-2">
          <Badge tone="neutral">{formatDate(order.createdAt)}</Badge>
          <Badge tone={order.paymentStatus === "paid" ? "open" : "soon"}>
            {order.paymentStatus === "paid" ? "paid" : "awaiting payment"}
          </Badge>
        </dd>
      </div>
    </dl>
  );
}

function OrderLinks({ batchId }: { batchId?: string }) {
  return (
    <div className="flex flex-col gap-2.5 sm:flex-row">
      <Button href="/dashboard/user/orders" variant="primary" size="md">
        View my orders
      </Button>
      {batchId ? (
        <Button href={`/batches/${batchId}`} variant="outline" size="md">
          Back to this batch
        </Button>
      ) : (
        <Button href="/batches" variant="outline" size="md">
          Browse batches
        </Button>
      )}
    </div>
  );
}

/* ------------------------------- panel -------------------------------- */

export function PaymentSuccessPanel({ sessionId }: PaymentSuccessPanelProps) {
  const { status: authStatus, logout } = useAuth();
  const [result, setResult] = useState<SessionLookup | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [nonce, setNonce] = useState(0);
  const [expired401, setExpired401] = useState(false);

  const signInHref = `/login?redirect=${encodeURIComponent(
    sessionId
      ? `/payment/success?session_id=${sessionId}`
      : "/payment/success"
  )}`;

  useEffect(() => {
    if (authStatus !== "authenticated") return;
    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);
      setExpired401(false);
      try {
        const data = await api.get<SessionLookup>(
          `/payment/session?session_id=${encodeURIComponent(sessionId)}`
        );
        if (!cancelled) {
          setResult(data);
          setLoading(false);
        }
      } catch (err) {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) {
          // Dead token: end it honestly instead of showing stale data.
          toast.error("Your session expired. Please sign in again.");
          await logout();
          setExpired401(true);
          setLoading(false);
          return;
        }
        setError(err);
        setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- logout/logout identity stable enough; nonce drives retries.
  }, [authStatus, sessionId, nonce]);

  /* --- boot restore still running --- */
  if (authStatus === "loading") {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-2xl border border-border bg-surface px-6 py-12 shadow-sm">
        <Skeleton className="mx-auto size-16 rounded-2xl" />
        <Skeleton className="mx-auto h-7 w-64" />
        <Skeleton className="mx-auto h-5 w-80 max-w-full" />
        <Skeleton className="h-32 w-full rounded-xl" />
      </div>
    );
  }

  /* --- anonymous or expired session: sign in to look it up --- */
  if (authStatus === "anonymous" || expired401) {
    return (
      <ResultShell
        emoji="🔐"
        title="Sign in to confirm your payment"
        description="We need your account to look up this checkout session with the server. No payment status is ever read from the page address alone."
      >
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button href={signInHref} variant="primary" size="md">
            Sign in
          </Button>
          <Button href="/batches" variant="outline" size="md">
            Browse batches
          </Button>
        </div>
      </ResultShell>
    );
  }

  /* --- no session id in the URL --- */
  if (!sessionId) {
    return (
      <ResultShell
        emoji="🔎"
        title="No checkout session provided"
        description="This page is reached from Stripe's checkout success link. Open it from the link you were given, or head to your orders to see the latest status."
      >
        <OrderLinks />
      </ResultShell>
    );
  }

  /* --- verifying with the backend --- */
  if (loading && !result) {
    return (
      <div className="mx-auto flex max-w-xl flex-col gap-4 rounded-2xl border border-border bg-surface px-6 py-12 shadow-sm">
        <Skeleton className="mx-auto size-16 rounded-2xl" />
        <Skeleton className="mx-auto h-7 w-72" />
        <Skeleton className="mx-auto h-5 w-96 max-w-full" />
        <Skeleton className="h-32 w-full rounded-xl" />
        <p className="text-center text-sm text-muted-foreground">
          Verifying your checkout with the server…
        </p>
      </div>
    );
  }

  /* --- lookup failed --- */
  if (error) {
    const notFound = error instanceof ApiError && error.status === 404;
    return (
      <ResultShell
        emoji={notFound ? "🤷" : "⚠️"}
        title={
          notFound
            ? "We couldn't find that checkout session"
            : "We couldn't verify your payment right now"
        }
        description={
          notFound
            ? "The session link may be old or belong to another account. Your orders page always shows the current status of every order."
            : error instanceof Error
              ? error.message
              : "Something went wrong while contacting the server."
        }
      >
        <div className="flex flex-col gap-2.5 sm:flex-row">
          <Button
            variant="primary"
            size="md"
            onClick={() => setNonce((n) => n + 1)}
          >
            Try again
          </Button>
          <OrderLinks />
        </div>
      </ResultShell>
    );
  }

  if (!result) return null;

  const { session, order } = result;
  const confirmed = order.paymentStatus === "paid";
  const paidOnStripe = session.payment_status === "paid";
  const expired = session.status === "expired";

  /* --- webhook already confirmed the order --- */
  if (confirmed) {
    return (
      <ResultShell
        emoji="✅"
        title="Payment confirmed"
        description={`Your pre-order for ${order.batchTitle} is confirmed. The operator has been notified and your kilograms are reserved.`}
      >
        <OrderSummary order={order} />
        <OrderLinks batchId={order.batchId} />
      </ResultShell>
    );
  }

  /* --- session expired without payment --- */
  if (expired) {
    return (
      <ResultShell
        emoji="⏳"
        title="Checkout session expired"
        description="This checkout session expired before the payment completed. No payment was captured — you can start again from the batch page."
      >
        <OrderSummary order={order} />
        <OrderLinks batchId={order.batchId} />
      </ResultShell>
    );
  }

  /* --- Stripe says paid, webhook not yet confirmed: say it honestly --- */
  if (paidOnStripe) {
    return (
      <ResultShell
        emoji="🕐"
        title="Payment received — confirming your order"
        description="Stripe has recorded your payment. KrishiHaat confirms it as soon as the signed payment webhook is processed — normally within seconds. Nothing more is needed from you; the order will move to “confirmed” automatically."
      >
        <OrderSummary order={order} />
        <OrderLinks batchId={order.batchId} />
      </ResultShell>
    );
  }

  /* --- no payment recorded yet --- */
  return (
    <ResultShell
      emoji="🌾"
      title="Your payment hasn't been recorded yet"
      description="The checkout didn't complete, or the payment is still processing. If you did pay, confirmation will arrive automatically once Stripe reports it — check your orders in a moment."
    >
      <OrderSummary order={order} />
      <OrderLinks batchId={order.batchId} />
    </ResultShell>
  );
}
