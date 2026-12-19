import type { Crop, CropCategory } from "@/types";

/**
 * Temporary mock crops (master data normally managed by the admin).
 * Every `image` points at a local file in /public/images — no runtime
 * external dependency. Replace this module with api.get() in the API phase.
 */
export const MOCK_CROPS: Crop[] = [
  {
    _id: "crop-mango",
    name: "Himsagar Mango",
    category: "Fruit",
    image: "/images/mango.jpg",
    season: "May – June",
    description:
      "Fibreless, intensely aromatic mango from the Rajshahi orchards.",
    isActive: true,
    createdAt: "2026-10-02T09:00:00.000Z",
  },
  {
    _id: "crop-lychee",
    name: "Shahi Lychee",
    category: "Fruit",
    image: "/images/lychee.jpg",
    season: "Late April – June",
    description: "Thin-skinned, juicy lychee grown along the Sylhet hills.",
    isActive: true,
    createdAt: "2026-10-02T09:05:00.000Z",
  },
  {
    _id: "crop-guava",
    name: "Baijnath Guava",
    category: "Fruit",
    image: "/images/guava.jpg",
    season: "October – February",
    description: "Crisp, pink-fleshed guava from the Dinajpur belt.",
    isActive: true,
    createdAt: "2026-10-02T09:10:00.000Z",
  },
  {
    _id: "crop-papaya",
    name: "Green Papaya",
    category: "Fruit",
    image: "/images/papaya.jpg",
    season: "Year-round",
    description: "Firm-fleshed papaya harvested for kitchen and salad use.",
    isActive: true,
    createdAt: "2026-10-02T09:15:00.000Z",
  },
  {
    _id: "crop-banana",
    name: "Sagor Bananas",
    category: "Fruit",
    image: "/images/banana.jpg",
    season: "Year-round",
    description: "Sweet dessert bananas from the Comilla orchards.",
    isActive: true,
    createdAt: "2026-10-02T09:20:00.000Z",
  },
  {
    _id: "crop-potato",
    name: "Diamond Potato",
    category: "Vegetable",
    image: "/images/potato.jpg",
    season: "January – March",
    description: "Uniform, high-yield potato from the Bogura fields.",
    isActive: true,
    createdAt: "2026-10-02T09:25:00.000Z",
  },
  {
    _id: "crop-onion",
    name: "Rangpur Onion",
    category: "Vegetable",
    image: "/images/onion.jpg",
    season: "February – April",
    description: "Sun-dried red onion with a long shelf life.",
    isActive: true,
    createdAt: "2026-10-02T09:30:00.000Z",
  },
  {
    _id: "crop-tomato",
    name: "Hybrid Tomato",
    category: "Vegetable",
    image: "/images/tomato.jpg",
    season: "December – March",
    description: "Firm, deep-red tomatoes picked at breaker stage.",
    isActive: true,
    createdAt: "2026-10-02T09:35:00.000Z",
  },
  {
    _id: "crop-okra",
    name: "Ladies Finger Okra",
    category: "Vegetable",
    image: "/images/okra.jpg",
    season: "Year-round",
    description: "Tender, dark-green okra harvested every other morning.",
    isActive: true,
    createdAt: "2026-10-02T09:40:00.000Z",
  },
  {
    _id: "crop-rice",
    name: "BR-28 Aman Rice",
    category: "Rice & Grain",
    image: "/images/rice-grains.jpg",
    season: "November – December",
    description: "Aromatic aman paddy parboiled the traditional way.",
    isActive: true,
    createdAt: "2026-10-02T09:45:00.000Z",
  },
  {
    _id: "crop-hilsa",
    name: "Padma Hilsa",
    category: "Fish",
    image: "/images/hilsa.jpg",
    season: "Monsoon & winter",
    description: "The national fish — river-caught, ice-packed within hours.",
    isActive: true,
    createdAt: "2026-10-02T09:50:00.000Z",
  },
  {
    _id: "crop-honey",
    name: "Sundarban Forest Honey",
    category: "Honey & Dairy",
    image: "/images/honey.jpg",
    season: "Winter",
    description: "Raw, unfiltered honey gathered from mangrove blossoms.",
    isActive: true,
    createdAt: "2026-10-02T09:55:00.000Z",
  },
  {
    _id: "crop-chili",
    name: "Green Chili",
    category: "Spice",
    image: "/images/chili.jpg",
    season: "Year-round",
    description: "Sharp, fresh chilies from the Jashore spice belt.",
    isActive: true,
    createdAt: "2026-10-02T10:00:00.000Z",
  },
];

/** Active crops for a given category (used by forms/filters later). */
export async function getCrops(options?: {
  category?: CropCategory;
  limit?: number;
}): Promise<Crop[]> {
  let crops = MOCK_CROPS.filter((c) => c.isActive);
  if (options?.category) {
    crops = crops.filter((c) => c.category === options.category);
  }
  return crops.slice(0, options?.limit ?? crops.length);
}

export async function getCropById(id: string): Promise<Crop | null> {
  return MOCK_CROPS.find((c) => c._id === id) ?? null;
}
