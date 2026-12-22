"use client";

import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";
import type { Batch, Order } from "@/types";
import { Badge } from "@/components/ui/badge";
import { FormField, inputClasses } from "@/components/ui/form-field";
import { formatBDT } from "@/lib/format";
import { isSoldOut } from "@/lib/format";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "@/components/auth/auth-provider";
import { DISTRICTS } from "@/lib/districts";

interface OrderPanelProps {
  batch: Batch;
}

/** POST /api/orders response — the backend's Stripe Checkout redirect. */
interface CreateOrderResponse {
  success: boolean;
  url: string;
  order: Order;
}

type FieldErrors = Partial<Record<"phone" | "district" | "address", string>>;

/**
 * Pre-order panel wired to the real backend:
 *  - anonymous → CTA links to /login?redirect=… (return path preserved);
 *  - buyer (role "user") → delivery form + submit to POST /api/orders with
 *    the JWT, then a full-page redirect to the Stripe Checkout URL the
 *    server created;
 *  - other roles are told buyers only — the backend's verifyUser would
 *    accept them, so the role gate lives here per the product rule;
 *  - the summary (kg × price + delivery = total) is DISPLAY ONLY: the
 *    server recomputes totalAmount from the batch document (R2) and is
 *    the only authority on the charged amount.
 *
 * Duplicate submits are blocked by the `submitting` flag; all API errors
 * surface through Sonner toasts with the backend's real message.
 */
export function OrderPanel({ batch }: OrderPanelProps) {
  const { status: authStatus, user } = useAuth();

  const soldOut = isSoldOut(batch);
  // Below the minimum stock the backend would reject every order (400).
  const belowMinimum = !soldOut && batch.availableKg < batch.minOrderKg;
  const ordersOpen = batch.status === "open" && !soldOut && !belowMinimum;

  const [qty, setQty] = useState(batch.minOrderKg);
  // null = untouched → fall back to the profile once the session boots.
  const [phoneRaw, setPhoneRaw] = useState<string | null>(null);
  const [districtRaw, setDistrictRaw] = useState<string | null>(null);
  const [addressRaw, setAddressRaw] = useState<string | null>(null);
  const phone = phoneRaw ?? user?.phone ?? "";
  const district = districtRaw ?? user?.district ?? "";
  const address = addressRaw ?? user?.address ?? "";
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const maxQty = Math.max(batch.minOrderKg, batch.availableKg);
  const clamped = Math.min(Math.max(qty, batch.minOrderKg), maxQty);
  const subtotal = clamped * batch.pricePerKg;
  const total = subtotal + batch.deliveryCharge;

  const isBuyer = authStatus === "authenticated" && user?.role === "user";
  const authLoading = authStatus === "loading";

  function update(next: number) {
    if (Number.isNaN(next)) return;
    setQty(Math.min(Math.max(next, batch.minOrderKg), maxQty));
  }

  const disabledReason = soldOut
    ? "Sold out"
    : belowMinimum
      ? "Not enough stock left"
      : batch.status !== "open"
        ? "Pre-orders closed"
        : null;

  /* ------------------------- delivery validation ------------------------- */

  function validate(): FieldErrors {
    const errors: FieldErrors = {};
    const trimmedPhone = phone.trim();
    if (!trimmedPhone) errors.phone = "Enter a contact phone number.";
    else if (trimmedPhone.length > 20)
      errors.phone = "Phone number must be at most 20 characters.";

    if (!district) errors.district = "Choose your delivery district.";

    const trimmedAddress = address.trim();
    if (!trimmedAddress) errors.address = "Enter a delivery address.";
    else if (trimmedAddress.length < 5)
      errors.address = "Address must be at least 5 characters.";
    else if (trimmedAddress.length > 300)
      errors.address = "Address must be at most 300 characters.";

    return errors;
  }

  /* ----------------------------- submission ------------------------------ */

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // Duplicate-submit guard: an in-flight request owns the button.
    if (submitting || !ordersOpen || !isBuyer) return;

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      toast.error("Please fix the highlighted fields.");
      return;
    }
    if (clamped < batch.minOrderKg) {
      toast.error(`Minimum order for this batch is ${batch.minOrderKg} kg.`);
      return;
    }
    if (clamped > batch.availableKg) {
      toast.error(`Only ${batch.availableKg} kg is still available.`);
      return;
    }

    setSubmitting(true);
    try {
      const result = await api.post<CreateOrderResponse>("/orders", {
        batchId: batch._id,
        quantityKg: clamped,
        phone: phone.trim(),
        district,
        address: address.trim(),
      });
      if (!result.url) {
        throw new ApiError("Checkout did not start — please try again.", 500);
      }
      toast.success("Order created — opening secure checkout…");
      // Full-page navigation to Stripe's hosted Checkout (no Stripe keys
      // ever touch this page; the session was created server-side).
      window.location.assign(result.url);
    } catch (err) {
      toast.error(
        err instanceof ApiError
          ? err.message
          : "Could not place your order. Please try again."
      );
      setSubmitting(false); // keep the form values for a retry
    }
  }

  /* -------------------------------- CTA ---------------------------------- */

  function renderCta() {
    if (!ordersOpen) {
      return (
        <button
          type="button"
          disabled
          className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-muted px-6 text-base font-semibold text-muted-foreground"
        >
          {disabledReason}
        </button>
      );
    }
    if (authLoading) {
      return (
        <button
          type="button"
          disabled
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-muted px-6 text-base font-semibold text-muted-foreground"
        >
          Checking your session…
        </button>
      );
    }
    if (!user) {
      // Logged-out visitor → login, return path preserved.
      return (
        <Link
          href={`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`}
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 text-base font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Pre-order now · {formatBDT(total)}
        </Link>
      );
    }
    if (!isBuyer) {
      // Signed in, but not a buyer account — never submit for them.
      return (
        <button
          type="button"
          onClick={() =>
            toast.info("Pre-orders are for buyer accounts.", {
              description: `You're signed in as ${user.role}. Switch to a buyer account to reserve kilograms.`,
            })
          }
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-muted px-6 text-base font-semibold text-muted-foreground transition-colors hover:bg-muted/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          Buyer accounts only
        </button>
      );
    }
    return (
      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 text-base font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-60"
      >
        {submitting
          ? "Opening Stripe Checkout…"
          : `Pre-order now · ${formatBDT(total)}`}
      </button>
    );
  }

  const caption = !ordersOpen
    ? "This batch is no longer taking pre-orders."
    : authLoading
      ? "One moment while we check your session."
      : !user
        ? "You'll sign in first, then pay securely via Stripe Checkout."
        : !isBuyer
          ? "Switch to a buyer account to reserve kilograms."
          : "You'll review and pay on Stripe's secure checkout. The final amount is confirmed by our server.";

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-border bg-surface p-5 shadow-sm"
      noValidate
    >
      {/* Price + stock */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-3xl font-bold text-heading">
            {formatBDT(batch.pricePerKg)}
            <span className="text-base font-medium text-muted-foreground">
              /kg
            </span>
          </p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {soldOut ? (
              <span className="font-semibold text-danger">No kg left</span>
            ) : (
              <>
                <span className="font-semibold text-heading">
                  {batch.availableKg} kg
                </span>{" "}
                available of {batch.totalKg} kg
              </>
            )}
          </p>
        </div>
        {soldOut ? (
          <Badge tone="closed">Sold out</Badge>
        ) : batch.status === "open" ? (
          <Badge tone="open" dot>
            Orders open
          </Badge>
        ) : (
          <Badge tone="soon">{batch.status === "dispatched" ? "Dispatched" : "Delivered"}</Badge>
        )}
      </div>

      {/* Quantity stepper */}
      <div className="mt-5">
        <label
          htmlFor="order-qty"
          className="text-xs font-bold tracking-wider text-muted-foreground uppercase"
        >
          Quantity (kg)
        </label>
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={() => update(clamped - 1)}
            disabled={!ordersOpen || clamped <= batch.minOrderKg}
            aria-label="Decrease quantity"
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-border text-lg font-semibold text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40"
          >
            −
          </button>
          <input
            id="order-qty"
            type="number"
            inputMode="numeric"
            value={clamped}
            onChange={(e) => update(parseInt(e.target.value, 10))}
            disabled={!ordersOpen}
            min={batch.minOrderKg}
            max={maxQty}
            step={1}
            className="h-11 w-full rounded-lg border border-border bg-background px-3 text-center text-sm font-semibold text-heading focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-1 focus:ring-offset-background disabled:opacity-60"
          />
          <button
            type="button"
            onClick={() => update(clamped + 1)}
            disabled={!ordersOpen || clamped >= maxQty}
            aria-label="Increase quantity"
            className="grid size-11 shrink-0 place-items-center rounded-lg border border-border text-lg font-semibold text-heading transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:pointer-events-none disabled:opacity-40"
          >
            +
          </button>
        </div>
        <p className="mt-1.5 text-xs text-muted-foreground">
          Minimum order {batch.minOrderKg} kg
          {ordersOpen && batch.availableKg > 0 && (
            <> · at most {batch.availableKg} kg available</>
          )}
        </p>
      </div>

      {/* Delivery details — required by POST /api/orders; only a signed-in
          buyer ever sees (and submits) these fields. */}
      {isBuyer && (
        <div className="mt-4 flex flex-col gap-4 border-t border-border pt-4">
          <p className="text-xs font-bold tracking-wider text-muted-foreground uppercase">
            Delivery details
          </p>
          <FormField
            label="Contact phone"
            required
            error={fieldErrors.phone}
            hint="So the operator can coordinate delivery."
          >
            {(id) => (
              <input
                id={id}
                type="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => {
                  setPhoneRaw(e.target.value);
                  if (fieldErrors.phone)
                    setFieldErrors((f) => ({ ...f, phone: undefined }));
                }}
                placeholder="01XXXXXXXXX"
                maxLength={20}
                aria-invalid={Boolean(fieldErrors.phone)}
                className={inputClasses}
              />
            )}
          </FormField>
          <FormField
            label="Delivery district"
            required
            error={fieldErrors.district}
          >
            {(id) => (
              <select
                id={id}
                value={district}
                onChange={(e) => {
                  setDistrictRaw(e.target.value);
                  if (fieldErrors.district)
                    setFieldErrors((f) => ({ ...f, district: undefined }));
                }}
                aria-invalid={Boolean(fieldErrors.district)}
                className={inputClasses}
              >
                <option value="">Select a district (64)</option>
                {DISTRICTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            )}
          </FormField>
          <FormField
            label="Delivery address"
            required
            error={fieldErrors.address}
            hint="House, road and area — as specific as you can."
          >
            {(id) => (
              <textarea
                id={id}
                value={address}
                onChange={(e) => {
                  setAddressRaw(e.target.value);
                  if (fieldErrors.address)
                    setFieldErrors((f) => ({ ...f, address: undefined }));
                }}
                rows={2}
                maxLength={300}
                aria-invalid={Boolean(fieldErrors.address)}
                className={`${inputClasses} h-auto min-h-20 resize-y py-2.5`}
              />
            )}
          </FormField>
        </div>
      )}

      {/* Live summary: kg × price + delivery = total (display only —
          the server recalculates the charged amount from the batch). */}
      <dl className="mt-4 space-y-1.5 border-t border-border pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted-foreground">
            {clamped} kg × {formatBDT(batch.pricePerKg)}
          </dt>
          <dd className="font-medium text-heading">{formatBDT(subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-muted-foreground">Delivery</dt>
          <dd className="font-medium text-heading">
            {formatBDT(batch.deliveryCharge)}
          </dd>
        </div>
        <div className="flex justify-between border-t border-border pt-2 text-base">
          <dt className="font-semibold text-heading">Total</dt>
          <dd className="font-bold text-primary">{formatBDT(total)}</dd>
        </div>
      </dl>

      {/* CTA */}
      <div className="mt-4">{renderCta()}</div>
      <p className="mt-2.5 text-center text-xs text-muted-foreground">
        {caption}
      </p>
    </form>
  );
}
