import type React from "react";

export type SubscriptionTierId = "silver" | "gold" | "platinum" | "diamond";

export interface CategoryDef {
  name: string;
  examples: string;
  specialNote: string;
  imageUrl: string;
}

export interface KeepsakeMemory {
  id: string;
  name: string;
  country: string;
  hotelOrPlace: string;
  memoryNote: string;
  created_at: string;
}

export interface RoleTheme {
  pageBg: string;
  primary: string;
  primaryDark: string;
  accentSoft: string;
  accentHover: string;
  border: string;
  text: string;
  muted: string;
  badgeBg: string;
  badgeText: string;
}

export interface SubscriptionPlan {
  id: SubscriptionTierId;
  name: string;
  badgeLabel: string;
  badgeIcon: string;
  priorityWeight: number;
  monthlyPrice: number;
  annualDiscountPercent: number;
  maxItems: number | null;
  commissionPercent: number;
  approvalSla: string;
  specialBenefits: string[];
  theme: RoleTheme;
}

export interface SubscriptionRequest {
  id: string;
  seller_id: string;
  seller_name: string;
  shop_name: string;
  seller_email: string;
  plan_tier: SubscriptionTierId;
  billing_cycle: "monthly" | "annual";
  amount_lkr: number;
  payment_method: "bank_slip" | "visa_gateway";
  reference_no: string;
  slip_url: string;
  slip_file_name?: string;
  slip_mime_type?: string;
  status: "pending" | "approved" | "rejected";
  admin_note?: string;
  created_at: string;
}

export interface ProductReview {
  id: string;
  souvenir_id: string;
  order_id: string;
  buyer_id: string;
  buyer_name: string;
  rating: number;
  comment: string;
  image_urls: string[];
  video_url: string;
  created_at: string;
}

export interface Profile {
  id: string;
  role: "buyer" | "seller" | "admin";
  full_name: string;
  shop_name: string;
  phone: string;
  city: string;
  avatar_url?: string;
  subscription_tier?: SubscriptionTierId | null;
  subscription_billing?: "monthly" | "annual";
  subscription_status?: "none" | "pending" | "active" | "rejected";
  agreed_off_platform: boolean;
}

export interface Souvenir {
  id: string;
  seller_id: string | null;
  title: string;
  category: string;
  price: number;
  discount_percent?: number;
  offer_label?: string;
  artisan_name: string;
  origin_city: string;
  stock_qty: number;
  description: string;
  image_urls: string[];
  video_url: string;
  hotel_delivery: boolean;
  is_verified: boolean;
}

export interface CartItem {
  souvenir: Souvenir;
  quantity: number;
}

export interface Order {
  id: string;
  souvenir_id: string | null;
  buyer_id: string | null;
  seller_id: string | null;
  item_title: string;
  artisan_name: string;
  unit_price: number;
  quantity: number;
  total_price: number;
  tourist_name: string;
  tourist_contact: string;
  hotel_name: string;
  room_number: string;
  delivery_notes: string;
  status: string;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  thread_key: string;
  sender_role: "buyer" | "seller";
  sender_name: string;
  text: string;
  time: string;
}

export interface SlideMediaItem {
  type: "image" | "video";
  url: string;
  label: string;
}

export interface AnalyticsBucket {
  key: string;
  label: string;
  dateIso: string;
  salesCount: number;
  revenue: number;
  profit: number;
  payout: number;
}

export interface PromoMeta {
  discount_percent: number;
  offer_label: string;
}

export const MAIN_10_CATEGORIES: CategoryDef[] = [
  {
    name: "Dry Foods",
    examples: "Dry fruits, cashews, nuts...",
    specialNote:
      "Sun-ripened Sri Lankan cashews & tropical dried fruits packed fresh for travel.",
    imageUrl:
      "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Preserved Foods",
    examples: "Achcharu, jam, chutney...",
    specialNote:
      "Bold island pickles, achcharu & fruit preserves crafted with traditional spice blends.",
    imageUrl:
      "https://images.unsplash.com/photo-1589606663923-283e1980079b?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Clothes & Textiles",
    examples: "Batik, handloom, wool...",
    specialNote:
      "Hand-dyed batik & woven handloom fabrics celebrating Sri Lankan color heritage.",
    imageUrl:
      "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Memory Items",
    examples: "Coconut shell key tags, wooden items...",
    specialNote:
      "Eco-friendly keepsakes crafted from reclaimed coconut shells & island hardwoods.",
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Natural Jewelry",
    examples: "Wood, coconut shell & nature-crafted jewelry...",
    specialNote:
      "Lightweight artisan jewelry shaped from natural seeds, wood & coastal materials.",
    imageUrl:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Ceylon Spices",
    examples: "Pepper, cinnamon, cardamom, cloves...",
    specialNote:
      "True Ceylon cinnamon & aromatic hill-country spices harvested at peak aroma.",
    imageUrl:
      "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Ceylon Tea",
    examples: "Pure Ceylon black, green & herbal tea...",
    specialNote:
      "Single-origin highland & low-grown Ceylon teas known worldwide for brisk clarity.",
    imageUrl:
      "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Traditional Crafts",
    examples: "Wooden masks, වේ වැල් කූඩ, තලකොළ පෙට්ටි...",
    specialNote:
      "Generational Sri Lankan woodcarving, cane weaving & talipot palm artistry.",
    imageUrl:
      "https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Photos & Paintings",
    examples: "Sri Lankan paintings, fine art & photography...",
    specialNote:
      "Original island canvases & fine photography capturing misty hills and golden shores.",
    imageUrl:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Ayurveda & Herbal Care",
    examples: "Herbal oils, balms & natural wellness...",
    specialNote:
      "Time-tested Sri Lankan herbal balms & oils inspired by indigenous wellness.",
    imageUrl:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
  },
];

export const GIFT_BOX_CATEGORY: CategoryDef = {
  name: "Curated Gift Boxes",
  examples:
    "Bundles combining items from 1 or multiple categories above (Platinum & Diamond)",
  specialNote:
    "Ready-to-gift hampers blending Sri Lanka's finest tea, spices & crafts in one box.",
  imageUrl:
    "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
};

export const ALL_CATEGORIES: CategoryDef[] = [
  ...MAIN_10_CATEGORIES,
  GIFT_BOX_CATEGORY,
];

export const CATEGORIES: string[] = ALL_CATEGORIES.map((c) => c.name);

export const OFF_PLATFORM_NOTICE =
  "Important Notice: CeylonMemo does not take any responsibility or liability for transactions, payments, or deliveries conducted outside the CeylonMemo platform.";

export const BANK_ACCOUNT_DETAILS = {
  bankName: "Commercial Bank of Ceylon PLC",
  accountName: "CeylonMemo Marketplace (Pvt) Ltd",
  accountNumber: "8001234567",
  branch: "Colombo Fort Branch",
};

export const CONTACT_INFO = {
  email: "support@ceylonmemo.lk",
  phone: "+94 77 000 0000",
  whatsapp: "94770000000",
  location: "Colombo & Kandy, Sri Lanka",
};

export const DEFAULT_KEEPSAKE_MEMORIES: KeepsakeMemory[] = [
  {
    id: "mem_1",
    name: "Hannah Lindqvist",
    country: "Sweden",
    hotelOrPlace: "Bentota Coast",
    memoryNote:
      "Watching golden sunsets by the Bentota river and receiving authentic Ceylon tea & wooden crafts right at our hotel made our trip unforgettable.",
    created_at: "2026-11-18T10:00:00Z",
  },
  {
    id: "mem_2",
    name: "Daniel Brooks",
    country: "United Kingdom",
    hotelOrPlace: "Ella & Kandy Hills",
    memoryNote:
      "Morning mist over the tea plantations and real hill-country spices delivered smoothly without carrying extra bags on the train.",
    created_at: "2026-11-22T14:20:00Z",
  },
];

export const BUYER_THEME: RoleTheme = {
  pageBg: "#f0fdf4",
  primary: "#16a34a",
  primaryDark: "#14532d",
  accentSoft: "#dcfce7",
  accentHover: "#bbf7d0",
  border: "#86efac",
  text: "#14532d",
  muted: "#3f6212",
  badgeBg: "#bbf7d0",
  badgeText: "#14532d",
};

export const DEFAULT_SELLER_THEME: RoleTheme = {
  pageBg: "#fefce8",
  primary: "#eab308",
  primaryDark: "#854d0e",
  accentSoft: "#fef9c3",
  accentHover: "#fef08a",
  border: "#fde047",
  text: "#713f12",
  muted: "#854d0e",
  badgeBg: "#fef08a",
  badgeText: "#713f12",
};

export const ADMIN_THEME: RoleTheme = {
  pageBg: "#f0f9ff",
  primary: "#0284c7",
  primaryDark: "#0f5278",
  accentSoft: "#e0f2fe",
  accentHover: "#bae6fd",
  border: "#7dd3fc",
  text: "#0c3b57",
  muted: "#0369a1",
  badgeBg: "#bae6fd",
  badgeText: "#0f5278",
};

export const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
  {
    id: "silver",
    name: "SILVER SHOP",
    badgeLabel: "SILVER SHOP",
    badgeIcon: "◈",
    priorityWeight: 1,
    monthlyPrice: 499,
    annualDiscountPercent: 10,
    maxItems: 3,
    commissionPercent: 5,
    approvalSla: "Approval within 3 working days",
    specialBenefits: [
      "Up to 3 active souvenir listings",
      "Lowest 05% platform commission",
      "Silver Shop Badge on profile & listings",
    ],
    theme: {
      pageBg: "#f8fafc",
      primary: "#64748b",
      primaryDark: "#334155",
      accentSoft: "#e2e8f0",
      accentHover: "#cbd5e1",
      border: "#94a3b8",
      text: "#1e293b",
      muted: "#475569",
      badgeBg: "#cbd5e1",
      badgeText: "#1e293b",
    },
  },
  {
    id: "gold",
    name: "GOLD SHOP",
    badgeLabel: "GOLD SHOP",
    badgeIcon: "★",
    priorityWeight: 2,
    monthlyPrice: 1999,
    annualDiscountPercent: 15,
    maxItems: 10,
    commissionPercent: 10,
    approvalSla: "Approval within 2 working days",
    specialBenefits: [
      "Up to 10 active souvenir listings",
      "10% platform commission",
      "Gold Shop Badge & 2-day verification queue",
    ],
    theme: {
      pageBg: "#fefce8",
      primary: "#ca8a04",
      primaryDark: "#854d0e",
      accentSoft: "#fef08a",
      accentHover: "#fde047",
      border: "#eab308",
      text: "#713f12",
      muted: "#a16207",
      badgeBg: "#fde047",
      badgeText: "#713f12",
    },
  },
  {
    id: "platinum",
    name: "PLATINUM SHOP",
    badgeLabel: "PLATINUM VERIFIED",
    badgeIcon: "✦",
    priorityWeight: 3,
    monthlyPrice: 4999,
    annualDiscountPercent: 20,
    maxItems: 20,
    commissionPercent: 15,
    approvalSla: "Approval within 1 working day",
    specialBenefits: [
      "Up to 20 active souvenir listings",
      "15% platform commission",
      "Priority Search Placement in categories",
      "Eligible for Curated Gift Box bundles",
      "Platinum Verified Artisan Badge",
    ],
    theme: {
      pageBg: "#ecfeff",
      primary: "#0891b2",
      primaryDark: "#155e75",
      accentSoft: "#cffafe",
      accentHover: "#a5f3fc",
      border: "#22d3ee",
      text: "#164e63",
      muted: "#0e7490",
      badgeBg: "#a5f3fc",
      badgeText: "#164e63",
    },
  },
  {
    id: "diamond",
    name: "DIAMOND SHOP",
    badgeLabel: "DIAMOND CROWN",
    badgeIcon: "♛",
    priorityWeight: 4,
    monthlyPrice: 14999,
    annualDiscountPercent: 25,
    maxItems: null,
    commissionPercent: 20,
    approvalSla: "Approval within 12 hours",
    specialBenefits: [
      "Unlimited souvenir & gift box listings",
      "20% platform commission",
      "Express 12-hour priority verification",
      "Top Spotlight on Buyer Homepage & Best Sellers",
      "Featured placement in Most Popular Gift Boxes",
      "Diamond Crown Badge & Dedicated WhatsApp Support",
    ],
    theme: {
      pageBg: "#eef2ff",
      primary: "#4f46e5",
      primaryDark: "#312e81",
      accentSoft: "#e0e7ff",
      accentHover: "#c7d2fe",
      border: "#818cf8",
      text: "#1e1b4b",
      muted: "#4338ca",
      badgeBg: "#c7d2fe",
      badgeText: "#1e1b4b",
    },
  },
];

export const SUB_REQUESTS_STORAGE_KEY = "ceylonmemo_subscription_requests_v1";
export const REVIEWS_STORAGE_KEY = "ceylonmemo_product_reviews_v1";
export const PROMOS_STORAGE_KEY = "ceylonmemo_product_promos_v1";
export const SELLER_TIERS_STORAGE_KEY = "ceylonmemo_seller_tiers_v1";
export const MEMORIES_STORAGE_KEY = "ceylonmemo_sri_lanka_memories_v1";

export const ANIMATION_STYLES = `
  @keyframes cmFadeUp {
    0% { opacity: 0; transform: translateY(18px); }
    100% { opacity: 1; transform: translateY(0); }
  }
  @keyframes cmFloat {
    0%, 100% { transform: translateY(0px); }
    50% { transform: translateY(-5px); }
  }
  @keyframes cmPulseDot {
    0%, 100% { transform: scale(1); opacity: 1; }
    50% { transform: scale(1.45); opacity: 0.55; }
  }
  @keyframes cmModalPop {
    0% { opacity: 0; transform: scale(0.94) translateY(10px); }
    100% { opacity: 1; transform: scale(1) translateY(0); }
  }
  @keyframes cmShimmer {
    0% { background-position: 0% 50%; }
    50% { background-position: 100% 50%; }
  }
  .cm-hero-bg {
    background: linear-gradient(135deg, #0f5278 0%, #0284c7 50%, #38bdf8 100%);
    background-size: 200% 200%;
    animation: cmShimmer 12s ease infinite;
  }
  .cm-fade-up { animation: cmFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .cm-delay-1 { animation-delay: 0.08s; }
  .cm-delay-2 { animation-delay: 0.16s; }
  .cm-float { animation: cmFloat 3.4s ease-in-out infinite; }
  .cm-pulse-dot {
    display: inline-block;
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background-color: #16a34a;
    margin-right: 5px;
    animation: cmPulseDot 1.8s ease-in-out infinite;
  }
  .cm-verified-badge {
    display: inline-flex;
    align-items: center;
    background-color: #dcfce7;
    border: 1px solid #86efac;
    color: #15803d;
    font-size: 10px;
    font-weight: bold;
    padding: 2px 7px;
    border-radius: 999px;
  }
  .cm-pending-badge {
    display: inline-flex;
    align-items: center;
    background-color: #fef9c3;
    border: 1px solid #fde047;
    color: #713f12;
    font-size: 10px;
    font-weight: bold;
    padding: 2px 7px;
    border-radius: 999px;
  }
  .cm-discount-badge {
    display: inline-flex;
    align-items: center;
    background-color: #fee2e2;
    border: 1px solid #fca5a5;
    color: #b91c1c;
    font-size: 10px;
    font-weight: bold;
    padding: 2px 7px;
    border-radius: 999px;
  }
  .cm-offer-badge {
    display: inline-flex;
    align-items: center;
    background-color: #fef08a;
    border: 1px solid #facc15;
    color: #713f12;
    font-size: 10px;
    font-weight: bold;
    padding: 2px 7px;
    border-radius: 999px;
  }
  .cm-rating-pill {
    display: inline-flex;
    align-items: center;
    gap: 3px;
    background-color: #fef9c3;
    border: 1px solid #fde047;
    color: #854d0e;
    font-size: 10.5px;
    font-weight: bold;
    padding: 2px 7px;
    border-radius: 999px;
    cursor: pointer;
  }
  .cm-card {
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
  }
  .cm-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 22px rgba(15, 82, 120, 0.14);
  }
  .cm-btn {
    transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
  }
  .cm-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 14px rgba(0, 0, 0, 0.15);
    filter: brightness(1.04);
  }
  .cm-btn:active { transform: scale(0.98); }
  .cm-modal-pop { animation: cmModalPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both; }
  .cm-three-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 14px;
  }
  @media (max-width: 820px) {
    .cm-three-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  }
  @media (max-width: 540px) {
    .cm-three-grid { grid-template-columns: 1fr; }
  }
  .cm-two-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  @media (max-width: 640px) {
    .cm-two-grid { grid-template-columns: 1fr; }
  }
  .cm-compact-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
    gap: 11px;
  }
  .cm-scroll-reveal {
    opacity: 0;
    transform: translateY(24px) scale(0.98);
    transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1), transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
  }
  .cm-scroll-reveal.is-visible { opacity: 1; transform: translateY(0) scale(1); }
`;

export const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #bae6fd",
  fontSize: "14px",
  outline: "none",
  backgroundColor: "#ffffff",
  color: "#0c3b57",
};

export const compactInputStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "13px",
  outline: "none",
  backgroundColor: "#ffffff",
  color: "#0f172a",
};

export const socialBtnStyle: React.CSSProperties = {
  padding: "9px 8px",
  borderRadius: "8px",
  border: "1px solid #bae6fd",
  backgroundColor: "#f0f9ff",
  color: "#0f5278",
  fontWeight: "bold",
  fontSize: "12.5px",
  cursor: "pointer",
};

export function getPlanById(
  tier?: SubscriptionTierId | null
): SubscriptionPlan | null {
  if (!tier) return null;
  return SUBSCRIPTION_PLANS.find((p) => p.id === tier) || null;
}

export function getRoleTheme(
  role: Profile["role"],
  tier?: SubscriptionTierId | null,
  status?: Profile["subscription_status"]
): RoleTheme {
  if (role === "buyer") return BUYER_THEME;
  if (role === "seller") {
    if (status === "active") {
      const plan = getPlanById(tier);
      return plan ? plan.theme : DEFAULT_SELLER_THEME;
    }
    return DEFAULT_SELLER_THEME;
  }
  return ADMIN_THEME;
}
