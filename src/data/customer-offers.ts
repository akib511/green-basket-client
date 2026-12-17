export type OfferCategory =
  | "All"
  | "Fruits & Veg"
  | "Dairy & Eggs"
  | "Bakery"
  | "Pantry"
  | "Bundles";

export type OfferBadgeType =
  | "Flash Deal"
  | "Member Exclusive"
  | "Bundle & Save"
  | "BOGO 50%";

export type CouponVoucher = {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  discountLabel: string;
  minOrder: string;
  expiresAt: string;
  categoryTag: string;
  accent: "emerald" | "amber" | "teal" | "lime";
  estimatedValue: number;
};

export type OfferDeal = {
  id: string;
  title: string;
  subtitle: string;
  category: Exclude<OfferCategory, "All">;
  badge: OfferBadgeType;
  discountPercent: number;
  offerPrice: number;
  originalPrice: number;
  unit: string;
  image: string;
  rating: number;
  reviews: number;
  claimedPercent: number;
  endsInHours: number;
  storeName: string;
  promoCode: string;
  tags: string[];
  description: string;
  terms: string[];
};

export type CuratedBundle = {
  id: string;
  title: string;
  tagline: string;
  image: string;
  items: string[];
  bundlePrice: number;
  regularPrice: number;
  badge: string;
  serves: string;
  deliveryNote: string;
};

export type LoyaltyTierPerk = {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  tierLabel: string;
};

export const OFFER_CATEGORIES: OfferCategory[] = [
  "All",
  "Fruits & Veg",
  "Dairy & Eggs",
  "Bakery",
  "Pantry",
  "Bundles",
];

export const HERO_SPOTLIGHT_OFFER = {
  id: "hero-winter-harvest",
  eyebrow: "GREENCLUB GOLD EXCLUSIVE",
  title: "Winter Organic Harvest",
  highlight: "Extra 35% Off",
  description:
    "Curated farm-fresh berries, crisp greens, artisan sourdough, and cold-pressed juices — delivered chilled in 45 minutes.",
  code: "HARVEST35",
  minSpend: "$40",
  validUntil: "Tonight, 11:59 PM",
  image:
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1600&q=85",
  savingsEstimate: 24.5,
  initialSecondsRemaining: 6 * 3600 + 42 * 60 + 18,
};

export const CUSTOMER_SAVINGS_SUMMARY = [
  {
    id: "saved-month",
    label: "Saved This Month",
    value: "$148.50",
    trend: "+18.4% vs last month",
  },
  {
    id: "active-vouchers",
    label: "Available Vouchers",
    value: "4 Ready",
    trend: "Up to $45 value",
  },
  {
    id: "loyalty-points",
    label: "GreenClub Points",
    value: "1,420 pts",
    trend: "Worth $14.20 credit",
  },
  {
    id: "free-deliveries",
    label: "Free Express Drops",
    value: "Unlimited",
    trend: "Gold Member Benefit",
  },
];

export const COUPON_VOUCHERS: CouponVoucher[] = [
  {
    id: "v-fresh25",
    code: "FRESH25",
    title: "25% Off Fresh Produce",
    subtitle: "Valid on all organic fruits, leafy greens & herbs",
    discountLabel: "25% OFF",
    minOrder: "Min. order $30",
    expiresAt: "Ends in 2 days",
    categoryTag: "Produce",
    accent: "emerald",
    estimatedValue: 12.0,
  },
  {
    id: "v-basket15",
    code: "BASKET15",
    title: "$15 Instant Basket Credit",
    subtitle: "Applies automatically at checkout on weekly stock-ups",
    discountLabel: "$15 OFF",
    minOrder: "Min. order $75",
    expiresAt: "Ends Sunday",
    categoryTag: "Storewide",
    accent: "teal",
    estimatedValue: 15.0,
  },
  {
    id: "v-artisan20",
    code: "BAKE20",
    title: "20% Off Morning Bakery",
    subtitle: "Sourdough loaves, croissants & organic dairy pairings",
    discountLabel: "20% OFF",
    minOrder: "Min. order $18",
    expiresAt: "Ends in 14h",
    categoryTag: "Bakery & Dairy",
    accent: "amber",
    estimatedValue: 6.5,
  },
  {
    id: "v-doublepts",
    code: "GREEN2X",
    title: "2X GreenClub Points",
    subtitle: "Earn double loyalty points on zero-waste eco refills",
    discountLabel: "2X PTS",
    minOrder: "No minimum",
    expiresAt: "This week only",
    categoryTag: "Loyalty",
    accent: "lime",
    estimatedValue: 8.0,
  },
];

export const FLASH_OFFER_DEALS: OfferDeal[] = [
  {
    id: "deal-1",
    title: "Organic Sweet Strawberries",
    subtitle: "Hand-picked sunlit berries, greenhouse fresh",
    category: "Fruits & Veg",
    badge: "Flash Deal",
    discountPercent: 32,
    offerPrice: 4.49,
    originalPrice: 6.6,
    unit: "1 lb punnet",
    image:
      "https://images.unsplash.com/photo-1518635017498-87f514b751ba?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    reviews: 284,
    claimedPercent: 84,
    endsInHours: 4,
    storeName: "Green Valley Farms",
    promoCode: "BERRY32",
    tags: ["USDA Organic", "Same-Day"],
    description:
      "Sweet, juicy, pesticide-free strawberries harvested within 24 hours of dispatch for peak flavor and natural aroma.",
    terms: [
      "Limit 3 punnets per customer order",
      "Valid for same-day chilled delivery",
      "Cannot be combined with BOGO vouchers",
    ],
  },
  {
    id: "deal-2",
    title: "Artisan Country Sourdough",
    subtitle: "36-hour slow-fermented stoneground wheat loaf",
    category: "Bakery",
    badge: "Member Exclusive",
    discountPercent: 25,
    offerPrice: 4.5,
    originalPrice: 6.0,
    unit: "750g loaf",
    image:
      "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?auto=format&fit=crop&w=900&q=80",
    rating: 4.8,
    reviews: 192,
    claimedPercent: 71,
    endsInHours: 8,
    storeName: "Hearth & Crumb Bakehouse",
    promoCode: "LOAF25",
    tags: ["Baked Today", "No Preservatives"],
    description:
      "Crackling golden crust with an airy, tangy crumb. Baked fresh every morning using organic stone-milled flour.",
    terms: [
      "Fresh morning batch while supplies last",
      "Includes complimentary slicing on request",
    ],
  },
  {
    id: "deal-3",
    title: "Pasture-Raised Organic Milk",
    subtitle: "Grass-fed whole A2 milk in recyclable glass",
    category: "Dairy & Eggs",
    badge: "BOGO 50%",
    discountPercent: 25,
    offerPrice: 3.75,
    originalPrice: 5.0,
    unit: "1 Liter bottle",
    image:
      "https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    reviews: 410,
    claimedPercent: 66,
    endsInHours: 12,
    storeName: "Meadowbrook Dairy",
    promoCode: "DAIRY25",
    tags: ["Grass-Fed", "Eco Glass"],
    description:
      "Creamy, non-homogenized whole milk from certified pasture-raised cows with zero synthetic hormones.",
    terms: [
      "Buy 1, get the 2nd at 50% off (averaged to 25% off)",
      "Delivered in insulated cold packs",
    ],
  },
  {
    id: "deal-4",
    title: "Hass Avocados (4-Pack)",
    subtitle: "Perfectly ripened, creamy & rich in healthy fats",
    category: "Fruits & Veg",
    badge: "Flash Deal",
    discountPercent: 30,
    offerPrice: 5.25,
    originalPrice: 7.5,
    unit: "4 pieces",
    image:
      "https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?auto=format&fit=crop&w=900&q=80",
    rating: 4.7,
    reviews: 165,
    claimedPercent: 91,
    endsInHours: 3,
    storeName: "Orchard Direct",
    promoCode: "AVO30",
    tags: ["Eat-Ready", "Zero-Plastic"],
    description:
      "Hand-sorted Hass avocados packed in breathable fiber trays so they arrive ready to slice without bruising.",
    terms: [
      "Limited flash allocation (91% claimed)",
      "Max 2 packs per order",
    ],
  },
  {
    id: "deal-5",
    title: "Cold-Pressed Valencia Orange Juice",
    subtitle: "100% pure orchard squeeze, zero added sugar",
    category: "Pantry",
    badge: "Member Exclusive",
    discountPercent: 22,
    offerPrice: 4.99,
    originalPrice: 6.4,
    unit: "1 Liter",
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?auto=format&fit=crop&w=900&q=80",
    rating: 4.8,
    reviews: 228,
    claimedPercent: 58,
    endsInHours: 18,
    storeName: "SunPress Juicery",
    promoCode: "CITRUS22",
    tags: ["Cold-Pressed", "Vitamin C"],
    description:
      "Pressed daily from sun-ripened Valencia oranges and bottled without pasteurization heat to lock in bright flavor.",
    terms: [
      "Keep refrigerated; best enjoyed within 5 days",
      "Gold tier early access active",
    ],
  },
  {
    id: "deal-6",
    title: "Organic Tenderstem Broccoli",
    subtitle: "Crisp florets harvested at dawn for stir-fries",
    category: "Fruits & Veg",
    badge: "Flash Deal",
    discountPercent: 28,
    offerPrice: 2.89,
    originalPrice: 4.0,
    unit: "400g bunch",
    image:
      "https://images.unsplash.com/photo-1459411552884-841db9b3cc2a?auto=format&fit=crop&w=900&q=80",
    rating: 4.8,
    reviews: 143,
    claimedPercent: 62,
    endsInHours: 9,
    storeName: "Green Valley Farms",
    promoCode: "GREEN28",
    tags: ["Farm Direct", "High Fiber"],
    description:
      "Sweet, slender stems and vibrant dark-green florets grown in mineral-rich organic soil.",
    terms: ["Valid through midnight", "Free swap if freshness isn't 100%"],
  },
  {
    id: "deal-7",
    title: "Extra Virgin Cold-Pressed Olive Oil",
    subtitle: "Single-estate Mediterranean first-press oil",
    category: "Pantry",
    badge: "Bundle & Save",
    discountPercent: 35,
    offerPrice: 12.99,
    originalPrice: 19.99,
    unit: "500 ml",
    image:
      "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    reviews: 319,
    claimedPercent: 74,
    endsInHours: 24,
    storeName: "Olive & Grove Pantry",
    promoCode: "OLIVE35",
    tags: ["Single Origin", "First Press"],
    description:
      "Peppery, aromatic extra virgin olive oil cold-extracted within hours of harvest in UV-shielded dark glass.",
    terms: [
      "Includes complimentary pouring spout",
      "Limit 2 bottles per member",
    ],
  },
  {
    id: "deal-8",
    title: "Organic Pasture Eggs & Butter Duo",
    subtitle: "12 golden-yolk eggs paired with cultured sea-salt butter",
    category: "Bundles",
    badge: "Bundle & Save",
    discountPercent: 27,
    offerPrice: 8.4,
    originalPrice: 11.5,
    unit: "12 eggs + 250g",
    image:
      "https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=900&q=80",
    rating: 4.9,
    reviews: 276,
    claimedPercent: 79,
    endsInHours: 6,
    storeName: "Meadowbrook Dairy",
    promoCode: "MORNING27",
    tags: ["Free-Range", "Chef Favorite"],
    description:
      "Rich amber-yolk pasture-raised eggs bundled with small-batch cultured butter dusted with flaky sea salt.",
    terms: [
      "Combo discount applied automatically",
      "Eligible for Free Express Delivery",
    ],
  },
];

export const CURATED_BUNDLES: CuratedBundle[] = [
  {
    id: "bundle-breakfast",
    title: "Sunday Morning Artisanal Box",
    tagline: "Everything for a slow, café-quality breakfast at home",
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1000&q=80",
    items: [
      "Country Sourdough Loaf",
      "12 Pasture-Raised Eggs",
      "Organic Strawberries (1 lb)",
      "Valencia Orange Juice (1L)",
    ],
    bundlePrice: 18.9,
    regularPrice: 26.4,
    badge: "Save $7.50",
    serves: "Serves 4",
    deliveryNote: "Chilled Morning Slot",
  },
  {
    id: "bundle-salad",
    title: "Chef's Crisp Harvest Salad Kit",
    tagline: "Vibrant seasonal greens, avocados & cold-pressed dressing",
    image:
      "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=1000&q=80",
    items: [
      "Baby Spinach & Arugula",
      "4 Hass Avocados",
      "Heirloom Cherry Tomatoes",
      "Single-Estate Olive Oil",
    ],
    bundlePrice: 21.5,
    regularPrice: 29.8,
    badge: "Save 28%",
    serves: "6 Meals",
    deliveryNote: "Zero-Plastic Pack",
  },
  {
    id: "bundle-weekly",
    title: "Family Smart Pantry Essentials",
    tagline: "High-rotation organic staples curated for weekly savings",
    image:
      "https://images.unsplash.com/photo-1610832958506-aa56368176cf?auto=format&fit=crop&w=1000&q=80",
    items: [
      "Seasonal Fruit Medley (3 kg)",
      "Organic Whole Milk (2L)",
      "Farm Vegetables Assortment",
      "Multi-Grain Bakery Pack",
    ],
    bundlePrice: 34.0,
    regularPrice: 46.5,
    badge: "Best Value",
    serves: "Full Week",
    deliveryNote: "Priority Express",
  },
];

export const LOYALTY_PERKS: LoyaltyTierPerk[] = [
  {
    id: "perk-1",
    title: "Free Express 45-Min Delivery",
    description: "Zero delivery fees on every order over $25.",
    unlocked: true,
    tierLabel: "Gold Active",
  },
  {
    id: "perk-2",
    title: "Early Flash-Sale Access",
    description: "Claim limited harvest boxes 2 hours before public drop.",
    unlocked: true,
    tierLabel: "Gold Active",
  },
  {
    id: "perk-3",
    title: "Freshness Instant Refund",
    description: "One-tap credit if any produce isn't peak quality.",
    unlocked: true,
    tierLabel: "Gold Active",
  },
  {
    id: "perk-4",
    title: "Monthly Chef Mystery Crate",
    description: "Complimentary artisanal tasting box once you reach 2,000 pts.",
    unlocked: false,
    tierLabel: "Emerald VIP (580 pts away)",
  },
];
