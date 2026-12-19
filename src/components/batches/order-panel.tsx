"use client";

import Link from "next/link";
import { useState } from "react";
import type { Batch } from "@/types";
import { Badge } from "@/components/ui/badge";
import { formatBDT } from "@/lib/format";
import { isSoldOut } from "@/lib/format";

interface OrderPanelProps {
  batch: Batch;
}

/**
 * Pre-order summary panel: quantity stepper with a live
 * `kg × price + delivery = total` calculation (Challenge 1 UI).
 * No fake checkout — the button routes to /login with a return path,
 * exactly like production will; payment arrives with the backend phase.
 */
export function OrderPanel({ batch }: OrderPanelProps) {
  const soldOut = isSoldOut(batch);
  const ordersOpen = batch.status === "open" && !soldOut;

  const [qty, setQty] = useState(batch.minOrderKg);

  const maxQty = Math.max(batch.minOrderKg, batch.availableKg);
  const clamped = Math.min(Math.max(qty, batch.minOrderKg), maxQty);
  const subtotal = clamped * batch.pricePerKg;
  const total = subtotal + batch.deliveryCharge;

  function update(next: number) {
    if (Number.isNaN(next)) return;
    setQty(Math.min(Math.max(next, batch.minOrderKg), maxQty));
  }

  const disabledReason = soldOut
    ? "Sold out"
    : batch.status !== "open"
      ? "Pre-orders closed"
      : null;

  return (
    <div className="rounded-2xl border border-border bg-surface p-5 shadow-sm">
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
        </p>
      </div>

      {/* Live summary: kg × price + delivery = total */}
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

      {/* CTA — routes to login with a return path (no fake ordering). */}
      <div className="mt-4">
        {ordersOpen ? (
          <Link
            href={`/login?redirect=${encodeURIComponent(`/batches/${batch._id}`)}`}
            className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-accent px-6 text-base font-semibold text-accent-foreground transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Pre-order now · {formatBDT(total)}
          </Link>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-muted px-6 text-base font-semibold text-muted-foreground"
          >
            {disabledReason}
          </button>
        )}
        <p className="mt-2.5 text-center text-xs text-muted-foreground">
          {ordersOpen
            ? "You'll sign in first, then pay securely via SSLCommerz."
            : "This batch is no longer taking pre-orders."}
        </p>
      </div>
    </div>
  );
}
