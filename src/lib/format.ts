import type { Batch } from "@/types";

/** ৳ with thousands separators — e.g. ৳1,150 (never "Tk" in UI copy). */
export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString("en-BD")}`;
}

/** "5 Jun 2027" — stable, locale-independent display for all date spots. */
export function formatDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Whole days from now until the order-close date (min 0). */
export function daysUntil(iso: string): number {
  const ms = new Date(iso).getTime() - Date.now();
  return Math.max(0, Math.ceil(ms / 86_400_000));
}

/** 0–100 share of the batch already reserved. */
export function soldPercent(batch: Batch): number {
  if (batch.totalKg <= 0) return 0;
  return Math.round(((batch.totalKg - batch.availableKg) / batch.totalKg) * 100);
}

export function isSoldOut(batch: Batch): boolean {
  return batch.availableKg <= 0;
}

/** A buyer can still pre-order: open status, stock left, harvest in future. */
export function canPreOrder(batch: Batch): boolean {
  return (
    batch.status === "open" &&
    batch.availableKg > 0 &&
    new Date(batch.harvestDate).getTime() > Date.now()
  );
}
