import { api } from "@/lib/api";
import type { Crop } from "@/types";

/**
 * Crop master data — real API calls against GET /api/crops.
 * The accessor keeps the signature the pages already use so no component
 * changes shape; the backend owns filtering (active) and sorting (name).
 */
interface CropsResponse {
  success: boolean;
  crops: Crop[];
  total: number;
}

export interface CropQuery {
  /** Cap the number of tiles returned (backend lists all, we slice). */
  limit?: number;
  /** Only crops an admin can build batches from (default: active only). */
  active?: boolean;
}

export async function getCrops({
  limit,
  active = true,
}: CropQuery = {}): Promise<Crop[]> {
  const params = new URLSearchParams();
  if (active) params.set("active", "true");
  const qs = params.toString();

  const data = await api.get<CropsResponse>(`/crops${qs ? `?${qs}` : ""}`);
  return limit ? data.crops.slice(0, limit) : data.crops;
}
