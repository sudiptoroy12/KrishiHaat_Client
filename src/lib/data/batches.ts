import { api, ApiError } from "@/lib/api";
import type { Batch, PagedBatches } from "@/types";

/**
 * Harvest batches — real API calls against GET /api/batches(±/:id).
 * The accessors keep the signatures the pages already use; query mapping
 * (frontend `pageSize` → backend `limit`) happens here so components stay
 * API-shaped without knowing wire details.
 *
 * Error contract:
 *  - network / 5xx  → throws ApiError → caught by the route error boundary
 *  - batch not found (404/400) → getBatchById returns null → notFound()
 */
interface BatchesResponse extends PagedBatches {
  success: boolean;
}

interface BatchResponse {
  success: boolean;
  batch: Batch;
}

export interface BatchQuery {
  /** Title / crop name regex search (backend `search`). */
  search?: string;
  category?: string;
  district?: string;
  /** open | dispatched | delivered | cancelled | all (backend default: open). */
  status?: string;
  /** latest | harvest-asc | price-asc | price-desc (backend default: latest). */
  sort?: string;
  page?: number;
  /** Frontend name for the backend's `limit` (max 50, default 9). */
  pageSize?: number;
}

/** Build the backend query string; empty values are omitted. */
function buildQueryString(query: BatchQuery): string {
  const params = new URLSearchParams();
  const search = query.search?.trim();
  if (search) params.set("search", search);
  if (query.category) params.set("category", query.category);
  if (query.district) params.set("district", query.district);
  if (query.status) params.set("status", query.status);
  params.set("sort", query.sort ?? "latest");
  if (query.page && query.page > 1) params.set("page", String(query.page));
  if (query.pageSize) params.set("limit", String(query.pageSize));
  return params.toString();
}

export async function getBatches(query: BatchQuery = {}): Promise<PagedBatches> {
  const qs = buildQueryString(query);
  const data = await api.get<BatchesResponse>(`/batches${qs ? `?${qs}` : ""}`);
  return {
    batches: data.batches,
    total: data.total,
    page: data.page,
    totalPages: data.totalPages,
  };
}

/** Homepage "Open Harvest Batches" — newest open batches, at most `limit`. */
export async function getOpenBatches(limit = 6): Promise<Batch[]> {
  const { batches } = await getBatches({
    status: "open",
    sort: "latest",
    pageSize: limit,
  });
  return batches;
}

/** Single batch for the detail page — null when the backend says 404. */
export async function getBatchById(id: string): Promise<Batch | null> {
  try {
    const data = await api.get<BatchResponse>(
      `/batches/${encodeURIComponent(id)}`
    );
    return data.batch;
  } catch (error) {
    // 404 (missing) / 400 (malformed id) both mean "no such batch page".
    if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
      return null;
    }
    throw error;
  }
}
