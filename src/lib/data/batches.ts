import type { Batch, BatchStatus, PagedBatches } from "@/types";

/**
 * Temporary mock harvest batches — realistic Bangladeshi data only.
 * All accessors are async functions so the API phase swaps them for
 * api.get("/batches") without touching a single component.
 */
export const MOCK_BATCHES: Batch[] = [
  {
    _id: "b-himsagar-2027",
    cropId: "crop-mango",
    cropName: "Himsagar Mango",
    category: "Fruit",
    title: "Rajshahi Himsagar Mango — First Pick of the Season",
    description:
      "Fibreless Himsagar mangoes from 40-year-old trees in Paba, Rajshahi. Picked at full tree-ripeness and packed in ventilated crates within hours of harvest. No carbide, no ripening chemicals — order now and receive them at peak flavour in early June.",
    image: "/images/mango.jpg",
    district: "Rajshahi",
    harvestDate: "2027-06-05T00:00:00.000Z",
    totalKg: 2000,
    availableKg: 1240,
    pricePerKg: 145,
    minOrderKg: 5,
    deliveryCharge: 120,
    status: "open",
    operatorName: "Nurul Islam",
    operatorEmail: "nurul.rajshahi@example.com",
    farmName: "Rajshahi Mango Growers Cooperative",
    createdAt: "2026-12-14T08:30:00.000Z",
  },
  {
    _id: "b-lychee-2027",
    cropId: "crop-lychee",
    cropName: "Shahi Lychee",
    category: "Fruit",
    title: "Sylhet Shahi Lychee, Tree-Ripened",
    description:
      "Thin-skinned Shahi lychee from family orchards around Sreemangal. Harvested in the cool of early morning and dispatched the same day so the fruit arrives crisp and glassy — never chilled too long.",
    image: "/images/lychee.jpg",
    district: "Sylhet",
    harvestDate: "2027-05-20T00:00:00.000Z",
    totalKg: 800,
    availableKg: 520,
    pricePerKg: 320,
    minOrderKg: 2,
    deliveryCharge: 110,
    status: "open",
    operatorName: "Farhana Rahman",
    operatorEmail: "farhana.sylhet@example.com",
    farmName: "Sylhet Hill Orchard Collective",
    createdAt: "2026-12-12T10:00:00.000Z",
  },
  {
    _id: "b-honey-2027",
    cropId: "crop-honey",
    cropName: "Sundarban Forest Honey",
    category: "Honey & Dairy",
    title: "Sundarban Forest Honey — Mustard Bloom Harvest",
    description:
      "Raw, unfiltered honey collected by licensed gatherers from the Sundarban mangrove blossoms. Cold-extracted and jarred without heating, so the natural aroma of mustard and khalsi flowers stays intact.",
    image: "/images/honey.jpg",
    district: "Khulna",
    harvestDate: "2027-02-15T00:00:00.000Z",
    totalKg: 300,
    availableKg: 96,
    pricePerKg: 750,
    minOrderKg: 1,
    deliveryCharge: 150,
    status: "open",
    operatorName: "Abdul Karim",
    operatorEmail: "karim.khulna@example.com",
    farmName: "Sundarban Honey Collectors Society",
    createdAt: "2026-12-10T07:45:00.000Z",
  },
  {
    _id: "b-potato-2027",
    cropId: "crop-potato",
    cropName: "Diamond Potato",
    category: "Vegetable",
    title: "Bogura Potatoes, Winter Harvest",
    description:
      "Grade-A Diamond potatoes from the sandy fields of Sherpur, Bogura. Dug, graded and jute-sacked the same morning — ideal for restaurants and large households that want a fair farm-gate price.",
    image: "/images/potato.jpg",
    district: "Bogura",
    harvestDate: "2027-02-28T00:00:00.000Z",
    totalKg: 5000,
    availableKg: 3760,
    pricePerKg: 38,
    minOrderKg: 10,
    deliveryCharge: 90,
    status: "open",
    operatorName: "Shafiqul Alam",
    operatorEmail: "shafiq.bogura@example.com",
    farmName: "Alam Agro Farms",
    createdAt: "2026-12-08T09:15:00.000Z",
  },
  {
    _id: "b-onion-2027",
    cropId: "crop-onion",
    cropName: "Rangpur Onion",
    category: "Vegetable",
    title: "Rangpur Onions, Sun-Dried & Sorted",
    description:
      "Deep-red Rangpur onions cured two weeks in the open sun, giving them a firm ring and long shelf life. Sorted by size before bagging so you get uniform 40–50 mm bulbs.",
    image: "/images/onion.jpg",
    district: "Rangpur",
    harvestDate: "2027-03-10T00:00:00.000Z",
    totalKg: 3000,
    availableKg: 2100,
    pricePerKg: 95,
    minOrderKg: 10,
    deliveryCharge: 90,
    status: "open",
    operatorName: "Mizanur Rahman",
    operatorEmail: "mizan.rangpur@example.com",
    farmName: "Rangpur Vegetable Growers Group",
    createdAt: "2026-12-06T06:20:00.000Z",
  },
  {
    _id: "b-rice-2027",
    cropId: "crop-rice",
    cropName: "BR-28 Aman Rice",
    category: "Rice & Grain",
    title: "Cumilla BR-28 Aman Rice, Traditionally Parboiled",
    description:
      "This season's aman paddy from Comilla haors, parboiled and sun-dried by the growers themselves. Aromatic, slightly sticky — the everyday rice of Bengali kitchens, minus the mill middleman.",
    image: "/images/rice-grains.jpg",
    district: "Cumilla",
    harvestDate: "2027-01-20T00:00:00.000Z",
    totalKg: 4000,
    availableKg: 1580,
    pricePerKg: 72,
    minOrderKg: 25,
    deliveryCharge: 150,
    status: "open",
    operatorName: "Debendra Das",
    operatorEmail: "debendra.cumilla@example.com",
    farmName: "Haor Rice Collective",
    createdAt: "2026-12-04T11:00:00.000Z",
  },
  {
    _id: "b-hilsa-2026",
    cropId: "crop-hilsa",
    cropName: "Padma Hilsa",
    category: "Fish",
    title: "Chandpur Hilsa — River Catch, Ice-Packed",
    description:
      "Medium-size hilsa landed at the Chandpur ghat and packed in flake ice within the hour. Cleaned and vacuum-packed on request. This batch has been fully pre-ordered for the December window.",
    image: "/images/hilsa.jpg",
    district: "Chandpur",
    harvestDate: "2026-12-28T00:00:00.000Z",
    totalKg: 400,
    availableKg: 0,
    pricePerKg: 1150,
    minOrderKg: 2,
    deliveryCharge: 250,
    status: "open",
    operatorName: "Jahangir Hossain",
    operatorEmail: "jahangir.chandpur@example.com",
    farmName: "Padma Fishery Collective",
    createdAt: "2026-11-30T05:40:00.000Z",
  },
  {
    _id: "b-chili-2026",
    cropId: "crop-chili",
    cropName: "Green Chili",
    category: "Spice",
    title: "Jashore Green Chilies, Picked at Dawn",
    description:
      "Vivid green chilies from the Jashore spice belt, harvested before sunrise and moved straight to the collection centre. Crisp, glossy and hot enough for the busiest khana rannas.",
    image: "/images/chili.jpg",
    district: "Jashore",
    harvestDate: "2027-01-10T00:00:00.000Z",
    totalKg: 600,
    availableKg: 430,
    pricePerKg: 180,
    minOrderKg: 3,
    deliveryCharge: 90,
    status: "dispatched",
    operatorName: "Rina Begum",
    operatorEmail: "rina.jashore@example.com",
    farmName: "Jashore Spice Farm",
    createdAt: "2026-11-26T08:10:00.000Z",
  },
  {
    _id: "b-tomato-2026",
    cropId: "crop-tomato",
    cropName: "Hybrid Tomato",
    category: "Vegetable",
    title: "Rangpur Tomatoes, Greenhouse First Flush",
    description:
      "First flush of the season from net-house cultivation in Rangpur — firm, deep-red and picked at breaker stage so they ripen evenly on your shelf. Orders close the moment the last crate is reserved.",
    image: "/images/tomato.jpg",
    district: "Rangpur",
    harvestDate: "2026-12-24T00:00:00.000Z",
    totalKg: 1200,
    availableKg: 340,
    pricePerKg: 55,
    minOrderKg: 5,
    deliveryCharge: 90,
    status: "open",
    operatorName: "Ayesha Siddika",
    operatorEmail: "ayesha.rangpur@example.com",
    farmName: "Sidhu Net-House Farm",
    createdAt: "2026-12-16T09:00:00.000Z",
  },
  {
    _id: "b-guava-2026",
    cropId: "crop-guava",
    cropName: "Baijnath Guava",
    category: "Fruit",
    title: "Dinajpur Baijnath Guava, Winter Crisp",
    description:
      "The famous pink-fleshed Baijnath guava of Dinajpur — crunchy, low-seed and naturally sweet after cool nights. Picked to order and packed in pulp-protected cartons.",
    image: "/images/guava.jpg",
    district: "Dinajpur",
    harvestDate: "2026-12-21T00:00:00.000Z",
    totalKg: 900,
    availableKg: 260,
    pricePerKg: 85,
    minOrderKg: 5,
    deliveryCharge: 110,
    status: "delivered",
    operatorName: "Ratan Chandra Das",
    operatorEmail: "ratan.dinajpur@example.com",
    farmName: "Baijnath Guava Garden",
    createdAt: "2026-11-18T07:30:00.000Z",
  },
];

export interface BatchQuery {
  /** Case-insensitive match on title or crop name. */
  search?: string;
  category?: string;
  district?: string;
  /** "latest" | "harvest-asc" | "price-asc" | "price-desc" */
  sort?: string;
  status?: BatchStatus;
  page?: number;
  pageSize?: number;
}

/**
 * Mock of GET /api/batches (Challenge 1: search · filter · sort · paginate).
 * The API phase replaces the body with api.get() — signature stays identical.
 */
export async function getBatches(query: BatchQuery = {}): Promise<PagedBatches> {
  const {
    search,
    category,
    district,
    sort = "latest",
    status,
    page = 1,
    pageSize = 9,
  } = query;

  let list = MOCK_BATCHES.slice();

  if (search) {
    const term = search.trim().toLowerCase();
    list = list.filter(
      (b) =>
        b.title.toLowerCase().includes(term) ||
        b.cropName.toLowerCase().includes(term)
    );
  }
  if (category) list = list.filter((b) => b.category === category);
  if (district) list = list.filter((b) => b.district === district);
  if (status) list = list.filter((b) => b.status === status);

  switch (sort) {
    case "harvest-asc":
      list.sort((a, b) => a.harvestDate.localeCompare(b.harvestDate));
      break;
    case "price-asc":
      list.sort((a, b) => a.pricePerKg - b.pricePerKg);
      break;
    case "price-desc":
      list.sort((a, b) => b.pricePerKg - a.pricePerKg);
      break;
    default:
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  const total = list.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;

  return {
    batches: list.slice(start, start + pageSize),
    total,
    page: safePage,
    totalPages,
  };
}

/** Homepage "Open Harvest Batches" — newest open batches, at most `limit`. */
export async function getOpenBatches(limit = 6): Promise<Batch[]> {
  const { batches } = await getBatches({ status: "open", pageSize: limit });
  return batches;
}

/** Detail page lookup; returns null so the page can call notFound(). */
export async function getBatchById(id: string): Promise<Batch | null> {
  return MOCK_BATCHES.find((b) => b._id === id) ?? null;
}

/**
 * Synchronous existence check — used by src/proxy.ts to answer unknown
 * batch ids with a real 404 *before* streaming starts (Cache Components
 * sends the shell first, which would otherwise fix the status at 200).
 */
export function batchExists(id: string): boolean {
  return MOCK_BATCHES.some((b) => b._id === id);
}

/**
 * Every batch id, for generateStaticParams — prerendering the mock detail
 * pages at build puts their title/meta description into the static shell
 * (streamed metadata lands after </head>, which crawlers/Lighthouse miss).
 */
export function getAllBatchIds(): string[] {
  return MOCK_BATCHES.map((b) => b._id);
}
