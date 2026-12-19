import type { CropCategory } from "@/types";

/** The 6 crop categories — single source for filters and forms. */
export const CATEGORIES: CropCategory[] = [
  "Fruit",
  "Vegetable",
  "Rice & Grain",
  "Fish",
  "Honey & Dairy",
  "Spice",
];

export interface SortOption {
  value: string;
  label: string;
}

/** Sort options for GET /api/batches (matches the API contract). */
export const SORT_OPTIONS: SortOption[] = [
  { value: "latest", label: "Newest first" },
  { value: "harvest-asc", label: "Harvest date (soonest)" },
  { value: "price-asc", label: "Price: low to high" },
  { value: "price-desc", label: "Price: high to low" },
];
