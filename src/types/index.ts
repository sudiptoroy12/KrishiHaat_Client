/**
 * Shared types mirroring the 5 MongoDB collections.
 * Contract source: DEVELOPMENT_PLAN.md §6 (database design).
 * The server is the authority — these describe the shapes it returns.
 */

/* ----------------------------- users ----------------------------- */

export type Role = "user" | "operator" | "admin";

export interface User {
  _id: string;
  name: string;
  email: string;
  image?: string;
  role: Role;
  phone?: string;
  /** One of the 64 districts of Bangladesh. */
  district?: string;
  /** Delivery address (users) or farm address (operators). */
  address?: string;
  /** Operators only. */
  farmName?: string;
  /** Operators only — set to true by the admin. */
  isVerified: boolean;
  createdAt: string;
}

/* ----------------------------- crops ----------------------------- */

export type CropCategory =
  | "Fruit"
  | "Vegetable"
  | "Rice & Grain"
  | "Fish"
  | "Honey & Dairy"
  | "Spice";

export interface Crop {
  _id: string;
  name: string;
  category: CropCategory;
  image: string;
  season: string;
  description: string;
  /** Inactive crops cannot be used for new batches. */
  isActive: boolean;
  createdAt: string;
}

/* ---------------------------- batches ---------------------------- */

export type BatchStatus = "open" | "dispatched" | "delivered" | "cancelled";

export interface Batch {
  _id: string;
  cropId: string;
  /** Copied from the crop at creation. */
  cropName: string;
  category: CropCategory;
  title: string;
  description: string;
  image: string;
  district: string;
  /** Orders close on this date. */
  harvestDate: string;
  totalKg: number;
  /** Decreases only after a validated payment — never below 0. */
  availableKg: number;
  pricePerKg: number;
  minOrderKg: number;
  deliveryCharge: number;
  status: BatchStatus;
  /** Copied from the logged-in operator. */
  operatorName: string;
  operatorEmail: string;
  farmName: string;
  createdAt: string;
}

/** Server response for GET /api/batches (Challenges 1 & 3). */
export interface PagedBatches {
  batches: Batch[];
  total: number;
  page: number;
  totalPages: number;
}

/* ---------------------------- orders ----------------------------- */

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "failed"
  | "cancelled";

/** Mirrors the backend order PAYMENT_STATUSES enum (webhook-driven). */
export type PaymentStatus =
  | "unpaid"
  | "paid"
  | "refund_pending"
  | "refunded"
  | "refund_failed";

export interface Order {
  _id: string;
  batchId: string;
  /** Copied from the batch at order time. */
  batchTitle: string;
  cropName: string;
  image: string;
  harvestDate: string;
  operatorEmail: string;
  farmName: string;
  /** From the logged-in user (token), never from the form. */
  buyerName: string;
  buyerEmail: string;
  /** From the order form. */
  buyerPhone: string;
  deliveryAddress: string;
  deliveryDistrict: string;
  quantityKg: number;
  pricePerKg: number;
  deliveryCharge: number;
  /** Calculated on the server: kg × price + delivery. */
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  /** Unique server-generated reference (KH-…), sent to Stripe metadata. */
  tranId: string;
  createdAt: string;
  updatedAt?: string;
}

/* --------------------------- payments ---------------------------- */

/** Stripe Checkout outcome recorded by the verified webhook (VALID / FAILED / CANCELLED). */
export type PaymentResult = "VALID" | "FAILED" | "CANCELLED";

export type RefundStatus = "none" | "pending" | "succeeded" | "failed";

/**
 * Mirrors the backend's publicPayment() shape — one row per Stripe
 * Checkout Session, written only by the signature-verified webhook.
 */

export interface Payment {
  _id: string;
  orderId: string;
  batchId: string;
  tranId: string;
  /** Stripe Checkout Session id (unique — one row per session). */
  sessionId: string;
  paymentIntentId: string;
  /** BDT, from Stripe session.amount_total / 100 — never client-entered. */
  amount: number;
  /** Lowercase ISO currency code, e.g. "bdt". */
  currency: string;
  status: PaymentResult;
  /** e.g. "card" */
  paymentMethod: string;
  refundStatus: RefundStatus;
  stripeRefundId: string;
  refundedAmount: number;
  refundedAt: string | null;
  buyerEmail: string;
  operatorEmail: string;
  cropName: string;
  createdAt: string;
  updatedAt: string;
  /** Included by GET /api/admin/payments only. */
  orderPaymentStatus?: PaymentStatus | "unknown";
}

/** Response from GET /api/admin/payments. */
export interface AdminPaymentsResponse {
  payments: Payment[];
  total: number;
  revenue: number;
}

