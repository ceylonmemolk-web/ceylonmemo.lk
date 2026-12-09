import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

interface CategoryDef {
  name: string;
  examples: string;
  specialNote: string;
  imageUrl: string;
}

const MAIN_10_CATEGORIES: CategoryDef[] = [
  {
    name: "Dry Foods",
    examples: "Dry fruits, cashews, nuts...",
    specialNote: "Sun-ripened Sri Lankan cashews & tropical dried fruits packed fresh for travel.",
    imageUrl:
      "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Preserved Foods",
    examples: "Achcharu, jam, chutney...",
    specialNote: "Bold island pickles, achcharu & fruit preserves crafted with traditional spice blends.",
    imageUrl:
      "https://images.unsplash.com/photo-1589606663923-283e1980079b?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Clothes & Textiles",
    examples: "Batik, handloom, wool...",
    specialNote: "Hand-dyed batik & woven handloom fabrics celebrating Sri Lankan color heritage.",
    imageUrl:
      "https://images.unsplash.com/photo-1528698827591-e19ccd7bc23d?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Memory Items",
    examples: "Coconut shell key tags, wooden items...",
    specialNote: "Eco-friendly keepsakes crafted from reclaimed coconut shells & island hardwoods.",
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Natural Jewelry",
    examples: "Wood, coconut shell & nature-crafted jewelry...",
    specialNote: "Lightweight artisan jewelry shaped from natural seeds, wood & coastal materials.",
    imageUrl:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Ceylon Spices",
    examples: "Pepper, cinnamon, cardamom, cloves...",
    specialNote: "True Ceylon cinnamon & aromatic hill-country spices harvested at peak aroma.",
    imageUrl:
      "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Ceylon Tea",
    examples: "Pure Ceylon black, green & herbal tea...",
    specialNote: "Single-origin highland & low-grown Ceylon teas known worldwide for brisk clarity.",
    imageUrl:
      "https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Traditional Crafts",
    examples: "Wooden masks, වේ වැල් කූඩ, තලකොළ පෙට්ටි...",
    specialNote: "Generational Sri Lankan woodcarving, cane weaving & talipot palm artistry.",
    imageUrl:
      "https://images.unsplash.com/photo-1582582621959-48d27397dc69?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Photos & Paintings",
    examples: "Sri Lankan paintings, fine art & photography...",
    specialNote: "Original island canvases & fine photography capturing misty hills and golden shores.",
    imageUrl:
      "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=800&q=80",
  },
  {
    name: "Ayurveda & Herbal Care",
    examples: "Herbal oils, balms & natural wellness...",
    specialNote: "Time-tested Sri Lankan herbal balms & oils inspired by indigenous wellness.",
    imageUrl:
      "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
  },
];

const GIFT_BOX_CATEGORY: CategoryDef = {
  name: "Curated Gift Boxes",
  examples: "Bundles combining items from 1 or multiple categories above (Platinum & Diamond)",
  specialNote: "Ready-to-gift hampers blending Sri Lanka's finest tea, spices & crafts in one box.",
  imageUrl:
    "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=800&q=80",
};

const ALL_CATEGORIES: CategoryDef[] = [...MAIN_10_CATEGORIES, GIFT_BOX_CATEGORY];
const CATEGORIES: string[] = ALL_CATEGORIES.map((c) => c.name);

const OFF_PLATFORM_NOTICE =
  "Important Notice: CeylonMemo does not take any responsibility or liability for transactions, payments, or deliveries conducted outside the CeylonMemo platform.";

const BANK_ACCOUNT_DETAILS = {
  bankName: "Commercial Bank of Ceylon PLC",
  accountName: "CeylonMemo Marketplace (Pvt) Ltd",
  accountNumber: "8001234567",
  branch: "Colombo Fort Branch",
};

const CONTACT_INFO = {
  email: "support@ceylonmemo.lk",
  phone: "+94 77 000 0000",
  whatsapp: "94770000000",
  location: "Colombo & Kandy, Sri Lanka",
};

interface KeepsakeMemory {
  id: string;
  name: string;
  country: string;
  hotelOrPlace: string;
  memoryNote: string;
  created_at: string;
}

const DEFAULT_KEEPSAKE_MEMORIES: KeepsakeMemory[] = [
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

const ANIMATION_STYLES = `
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
    100% { background-position: 0% 50%; }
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
    .cm-three-grid {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }
  @media (max-width: 540px) {
    .cm-three-grid {
      grid-template-columns: 1fr;
    }
  }
  .cm-two-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  @media (max-width: 640px) {
    .cm-two-grid {
      grid-template-columns: 1fr;
    }
  }
  .cm-compact-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(175px, 1fr));
    gap: 11px;
  }
  .cm-scroll-reveal {
    opacity: 0;
    transform: translateY(24px) scale(0.98);
    transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),
                transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
    will-change: opacity, transform;
  }
  .cm-scroll-reveal.is-visible {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
`;

export type SubscriptionTierId = "silver" | "gold" | "platinum" | "diamond";

interface RoleTheme {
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

interface SubscriptionPlan {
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

const SUBSCRIPTION_PLANS: SubscriptionPlan[] = [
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

interface SubscriptionRequest {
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

interface ProductReview {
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

interface Profile {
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

interface Souvenir {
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

interface CartItem {
  souvenir: Souvenir;
  quantity: number;
}

interface Order {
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

interface ChatMessage {
  id: string;
  thread_key: string;
  sender_role: "buyer" | "seller";
  sender_name: string;
  text: string;
  time: string;
}

interface SlideMediaItem {
  type: "image" | "video";
  url: string;
  label: string;
}

interface AnalyticsBucket {
  key: string;
  label: string;
  dateIso: string;
  salesCount: number;
  revenue: number;
  profit: number;
  payout: number;
}

const BUYER_THEME: RoleTheme = {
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

const DEFAULT_SELLER_THEME: RoleTheme = {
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

const ADMIN_THEME: RoleTheme = {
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

const SUB_REQUESTS_STORAGE_KEY = "ceylonmemo_subscription_requests_v1";
const REVIEWS_STORAGE_KEY = "ceylonmemo_product_reviews_v1";
const PROMOS_STORAGE_KEY = "ceylonmemo_product_promos_v1";
const SELLER_TIERS_STORAGE_KEY = "ceylonmemo_seller_tiers_v1";
const MEMORIES_STORAGE_KEY = "ceylonmemo_sri_lanka_memories_v1";

function readLocalMemories(): KeepsakeMemory[] {
  try {
    const raw = localStorage.getItem(MEMORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_KEEPSAKE_MEMORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_KEEPSAKE_MEMORIES;
  } catch {
    return DEFAULT_KEEPSAKE_MEMORIES;
  }
}

function writeLocalMemories(list: KeepsakeMemory[]) {
  try {
    localStorage.setItem(MEMORIES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage error
  }
}

function getPlanById(tier?: SubscriptionTierId | null): SubscriptionPlan | null {
  if (!tier) return null;
  return SUBSCRIPTION_PLANS.find((p) => p.id === tier) || null;
}

function getPlanAmount(plan: SubscriptionPlan, cycle: "monthly" | "annual"): number {
  if (cycle === "monthly") return plan.monthlyPrice;
  const discountedMonthly = Math.round(
    plan.monthlyPrice * (1 - plan.annualDiscountPercent / 100)
  );
  return discountedMonthly * 12;
}

function getRoleTheme(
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

function getInitials(name?: string) {
  const clean = (name || "CM").trim();
  if (!clean) return "CM";
  const parts = clean.split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase();
}

function readLocalRequests(): SubscriptionRequest[] {
  try {
    const raw = localStorage.getItem(SUB_REQUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRequests(list: SubscriptionRequest[]) {
  try {
    localStorage.setItem(SUB_REQUESTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota warning
  }
}

function readLocalReviews(): ProductReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalReviews(list: ProductReview[]) {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage error
  }
}

interface PromoMeta {
  discount_percent: number;
  offer_label: string;
}

function readLocalPromos(): Record<string, PromoMeta> {
  try {
    const raw = localStorage.getItem(PROMOS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalPromos(map: Record<string, PromoMeta>) {
  try {
    localStorage.setItem(PROMOS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

function readLocalSellerTiers(): Record<string, SubscriptionTierId> {
  try {
    const raw = localStorage.getItem(SELLER_TIERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

function writeLocalSellerTiers(map: Record<string, SubscriptionTierId>) {
  try {
    localStorage.setItem(SELLER_TIERS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

function getEffectivePrice(item: Souvenir): {
  finalPrice: number;
  hasDiscount: boolean;
  discountPercent: number;
} {
  const pct = Math.max(0, Math.min(90, Number(item.discount_percent) || 0));
  if (pct <= 0) {
    return { finalPrice: item.price, hasDiscount: false, discountPercent: 0 };
  }
  const discounted = Math.round(item.price * (1 - pct / 100));
  return { finalPrice: discounted, hasDiscount: true, discountPercent: pct };
}

function renderStarsString(rating: number): string {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

function detectCardBrand(value: string): "VISA" | "MASTERCARD" | "CARD" {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("4")) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  return "CARD";
}

function passesLuhnCheck(value: string): boolean {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 16) return false;
  let sum = 0;
  let shouldDouble = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let digit = parseInt(digits.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sum % 10 === 0;
}

function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

function isValidExpiry(exp: string): boolean {
  const match = exp.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expDate = new Date(year, month, 0, 23, 59, 59);
  return expDate >= now;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read file."));
      }
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}

function toIsoDateInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function getWeekStartKey(d: Date): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  return toIsoDateInput(copy);
}

function getMonthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

export default function App() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [promoMap, setPromoMap] = useState<Record<string, PromoMeta>>(() => readLocalPromos());
  const [sellerTiersMap, setSellerTiersMap] = useState<Record<string, SubscriptionTierId>>(() =>
    readLocalSellerTiers()
  );
  const [subscriptionRequests, setSubscriptionRequests] = useState<SubscriptionRequest[]>([]);

  // Keepsake Memories / Buyer Testimonials (Latest 10 in 2-col grid)
  const [memories, setMemories] = useState<KeepsakeMemory[]>(() => readLocalMemories());
  const [memName, setMemName] = useState("");
  const [memCountry, setMemCountry] = useState("");
  const [memPlace, setMemPlace] = useState("");
  const [memNote, setMemNote] = useState("");
  const [memMsg, setMemMsg] = useState("");

  // Landing Page Category Selection (When null, shows 3-col category cards; when set, shows items in that category)
  const [landingSelectedCategory, setLandingSelectedCategory] = useState<string | null>(null);

  // Buyer Page Category Selection (When null, shows 3-col category cards; when set, shows items in that category)
  const [buyerSelectedCategory, setBuyerSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dataNotice, setDataNotice] = useState<string>("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Shopping Cart & Cart Pop-up Modal States
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [cartTouristName, setCartTouristName] = useState("");
  const [cartTouristContact, setCartTouristContact] = useState("");
  const [cartHotelName, setCartHotelName] = useState("");
  const [cartRoomNumber, setCartRoomNumber] = useState("");
  const [cartDeliveryNotes, setCartDeliveryNotes] = useState("");
  const [cartPaymentMethod, setCartPaymentMethod] = useState<"hotel_cod" | "card">("hotel_cod");
  const [cartCardNumber, setCartCardNumber] = useState("");
  const [cartCardExpiry, setCartCardExpiry] = useState("");
  const [cartCardCvv, setCartCardCvv] = useState("");
  const [cartCheckoutMsg, setCartCheckoutMsg] = useState("");
  const [placingCartOrders, setPlacingCartOrders] = useState(false);

  // Analytics Modal States (Seller & Admin - 10-year range, Daily/Weekly/Monthly, Bar/Line/Pie)
  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [analyticsCadence, setAnalyticsCadence] = useState<"daily" | "weekly" | "monthly">("daily");
  const [analyticsChartType, setAnalyticsChartType] = useState<"line" | "bar" | "pie">("line");
  const [analyticsMetric, setAnalyticsMetric] = useState<"revenue" | "profit" | "payout" | "sales">(
    "revenue"
  );
  const [analyticsStartDate, setAnalyticsStartDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return toIsoDateInput(d);
  });
  const [analyticsEndDate, setAnalyticsEndDate] = useState<string>(() => toIsoDateInput(new Date()));

  // Daraz-style Product Detail Pop-up Modal
  const [detailModalItem, setDetailModalItem] = useState<Souvenir | null>(null);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  // Buyer Review Submission States
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewImageFiles, setReviewImageFiles] = useState<FileList | null>(null);
  const [reviewVideoFile, setReviewVideoFile] = useState<File | null>(null);
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewStatusMsg, setReviewStatusMsg] = useState<string>("");

  // Seller Subscription & Logical Payment States
  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">("monthly");
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<"bank_slip" | "visa_gateway">("bank_slip");
  const [paymentRefNo, setPaymentRefNo] = useState("");
  const [slipFile, setSlipFile] = useState<File | null>(null);
  const [slipPreviewUrl, setSlipPreviewUrl] = useState<string>("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolderName, setCardHolderName] = useState("");
  const [cardStep, setCardStep] = useState<"details" | "otp">("details");
  const [cardOtpInput, setCardOtpInput] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentMsg, setPaymentMsg] = useState("");
  const [showChangePlanModal, setShowChangePlanModal] = useState(false);

  // Admin Slip Preview Modal
  const [viewingSlipReq, setViewingSlipReq] = useState<SubscriptionRequest | null>(null);

  // Profile Modal & Edit States
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editFullName, setEditFullName] = useState("");
  const [editShopName, setEditShopName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatusMsg, setProfileStatusMsg] = useState("");

  // Buyer Notifications (Orders only)
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});

  // Order-Linked Chat States
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [selectedThreadKey, setSelectedThreadKey] = useState<string>("");
  const [chatDraft, setChatDraft] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  // Auth & Profile States
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  // Landing Page vs Auth Modal States
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [selectedRole, setSelectedRole] = useState<"buyer" | "seller">("buyer");
  const [isAdminLogin, setIsAdminLogin] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [agreedOffPlatform, setAgreedOffPlatform] = useState(false);

  const [authError, setAuthError] = useState("");
  const [authSuccess, setAuthSuccess] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  // Seller Create Product Form States
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [giftBoxIncludedCats, setGiftBoxIncludedCats] = useState<string[]>([
    "Ceylon Tea",
    "Ceylon Spices",
  ]);
  const [giftBoxContentsList, setGiftBoxContentsList] = useState("");
  const [price, setPrice] = useState("");
  const [discountPercent, setDiscountPercent] = useState("0");
  const [offerLabel, setOfferLabel] = useState("");
  const [stockQty, setStockQty] = useState("5");
  const [artisanName, setArtisanName] = useState("");
  const [originCity, setOriginCity] = useState("");
  const [description, setDescription] = useState("");
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);
  const [coverPhotoIndex, setCoverPhotoIndex] = useState<number>(0);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [hotelDelivery, setHotelDelivery] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

  // Seller Edit Existing Product Modal States
  const [editingProduct, setEditingProduct] = useState<Souvenir | null>(null);
  const [editProdTitle, setEditProdTitle] = useState("");
  const [editProdCategory, setEditProdCategory] = useState(CATEGORIES[0]);
  const [editProdPrice, setEditProdPrice] = useState("");
  const [editProdDiscount, setEditProdDiscount] = useState("0");
  const [editProdOffer, setEditProdOffer] = useState("");
  const [editProdStock, setEditProdStock] = useState("1");
  const [editProdCity, setEditProdCity] = useState("");
  const [editProdDesc, setEditProdDesc] = useState("");
  const [editExistingImages, setEditExistingImages] = useState<string[]>([]);
  const [editCoverIdx, setEditCoverIdx] = useState<number>(0);
  const [editNewImageFiles, setEditNewImageFiles] = useState<FileList | null>(null);
  const [editNewVideoFile, setEditNewVideoFile] = useState<File | null>(null);
  const [editHotelDelivery, setEditHotelDelivery] = useState(true);
  const [savingEditProduct, setSavingEditProduct] = useState(false);
  const [editProdMsg, setEditProdMsg] = useState("");

  const effectiveSellerTierLookup = useMemo(() => {
    const merged: Record<string, SubscriptionTierId> = { ...sellerTiersMap };
    for (const r of subscriptionRequests) {
      if (r.status === "approved") {
        if (r.seller_id) merged[r.seller_id] = r.plan_tier;
        if (r.shop_name) merged[r.shop_name.toLowerCase()] = r.plan_tier;
      }
    }
    if (
      profile?.role === "seller" &&
      profile.subscription_status === "active" &&
      profile.subscription_tier
    ) {
      merged[profile.id] = profile.subscription_tier;
      if (profile.shop_name) merged[profile.shop_name.toLowerCase()] = profile.subscription_tier;
    }
    return merged;
  }, [sellerTiersMap, subscriptionRequests, profile]);

  function getSellerPlanForItem(item: Souvenir): SubscriptionPlan | null {
    const tier =
      (item.seller_id && effectiveSellerTierLookup[item.seller_id]) ||
      (item.artisan_name && effectiveSellerTierLookup[item.artisan_name.toLowerCase()]) ||
      null;
    return getPlanById(tier);
  }

  function renderSellerTierBadge(plan: SubscriptionPlan | null) {
    if (!plan) return null;
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "3px",
          backgroundColor: plan.theme.primaryDark,
          color: "#ffffff",
          fontSize: "9.5px",
          fontWeight: "bold",
          padding: "2px 7px",
          borderRadius: "999px",
          letterSpacing: "0.2px",
        }}
      >
        <span>{plan.badgeIcon}</span>
        <span>{plan.badgeLabel}</span>
      </span>
    );
  }

  const enrichedSouvenirs = useMemo(() => {
    return souvenirs.map((s) => {
      const localPromo = promoMap[s.id];
      return {
        ...s,
        discount_percent:
          typeof s.discount_percent === "number" && s.discount_percent > 0
            ? s.discount_percent
            : localPromo?.discount_percent || 0,
        offer_label: s.offer_label || localPromo?.offer_label || "",
      };
    });
  }, [souvenirs, promoMap]);

  const ratingStatsMap = useMemo(() => {
    const grouped: Record<string, { sum: number; count: number; items: ProductReview[] }> = {};
    for (const r of reviews) {
      if (!r.souvenir_id) continue;
      if (!grouped[r.souvenir_id]) {
        grouped[r.souvenir_id] = { sum: 0, count: 0, items: [] };
      }
      grouped[r.souvenir_id].sum += Number(r.rating) || 0;
      grouped[r.souvenir_id].count += 1;
      grouped[r.souvenir_id].items.push(r);
    }

    const result: Record<string, { avg: number; count: number; items: ProductReview[] }> = {};
    for (const key of Object.keys(grouped)) {
      const g = grouped[key];
      result[key] = {
        avg: g.count > 0 ? Number((g.sum / g.count).toFixed(1)) : 0,
        count: g.count,
        items: g.items,
      };
    }
    return result;
  }, [reviews]);

  // Cart Actions
  const totalCartUnits = useMemo(
    () => cartItems.reduce((acc, c) => acc + c.quantity, 0),
    [cartItems]
  );

  const cartSubtotalLkr = useMemo(
    () =>
      cartItems.reduce((acc, c) => {
        const { finalPrice } = getEffectivePrice(c.souvenir);
        return acc + finalPrice * c.quantity;
      }, 0),
    [cartItems]
  );

  function addItemToCart(item: Souvenir, qtyToAdd = 1) {
    const maxStock = Math.max(1, item.stock_qty || 1);
    setCartItems((prev) => {
      const idx = prev.findIndex((c) => c.souvenir.id === item.id);
      if (idx >= 0) {
        const next = [...prev];
        const nextQty = Math.min(maxStock, next[idx].quantity + qtyToAdd);
        next[idx] = { ...next[idx], quantity: nextQty };
        return next;
      }
      return [...prev, { souvenir: item, quantity: Math.min(maxStock, Math.max(1, qtyToAdd)) }];
    });
  }

  function updateCartQuantity(souvenirId: string, delta: number) {
    setCartItems((prev) =>
      prev
        .map((c) => {
          if (c.souvenir.id !== souvenirId) return c;
          const maxStock = Math.max(1, c.souvenir.stock_qty || 1);
          const nextQty = c.quantity + delta;
          if (nextQty <= 0) return null;
          return { ...c, quantity: Math.min(maxStock, nextQty) };
        })
        .filter((x): x is CartItem => x !== null)
    );
  }

  function removeCartItem(souvenirId: string) {
    setCartItems((prev) => prev.filter((c) => c.souvenir.id !== souvenirId));
  }

  function openCartPopUpModal() {
    setShowNotifications(false);
    setShowChatDrawer(false);
    setShowProfileModal(false);
    setCartTouristName((prev) => prev || profile?.full_name || "");
    setCartTouristContact((prev) => prev || profile?.phone || "");
    setCartCheckoutMsg("");
    setShowCartModal(true);
  }

  async function handleCartCheckoutSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user) return;
    if (cartItems.length === 0) {
      setCartCheckoutMsg("Your cart is empty.");
      return;
    }
    if (!cartTouristName.trim() || !cartTouristContact.trim() || !cartHotelName.trim()) {
      setCartCheckoutMsg("Please enter your Name, Contact/WhatsApp, and Hotel Name.");
      return;
    }
    if (cartPaymentMethod === "card") {
      if (!passesLuhnCheck(cartCardNumber)) {
        setCartCheckoutMsg("Please enter a valid 16-digit card number.");
        return;
      }
      if (!isValidExpiry(cartCardExpiry)) {
        setCartCheckoutMsg("Please enter a valid expiry date (MM/YY).");
        return;
      }
      if (!/^\d{3,4}$/.test(cartCardCvv.trim())) {
        setCartCheckoutMsg("Please enter a valid 3 or 4 digit CVV.");
        return;
      }
    }

    setPlacingCartOrders(true);
    setCartCheckoutMsg("");

    try {
      const paymentTag =
        cartPaymentMethod === "card"
          ? `[Paid via Card •••• ${cartCardNumber.replace(/\D/g, "").slice(-4)}]`
          : "[Pay on Hotel Delivery]";

      const rowsToInsert = cartItems.map((c) => {
        const { finalPrice } = getEffectivePrice(c.souvenir);
        return {
          souvenir_id: c.souvenir.id,
          buyer_id: session.user.id,
          seller_id: c.souvenir.seller_id,
          item_title: c.souvenir.title,
          artisan_name: c.souvenir.artisan_name,
          unit_price: finalPrice,
          quantity: c.quantity,
          total_price: finalPrice * c.quantity,
          tourist_name: cartTouristName.trim(),
          tourist_contact: cartTouristContact.trim(),
          hotel_name: cartHotelName.trim(),
          room_number: cartRoomNumber.trim(),
          delivery_notes: [cartDeliveryNotes.trim(), paymentTag].filter(Boolean).join(" • "),
          status: cartPaymentMethod === "card" ? "Paid & Confirmed" : "Pending",
        };
      });

      const { error } = await supabase.from("orders").insert(rowsToInsert);
      if (error) {
        setCartCheckoutMsg("Could not complete order: " + error.message);
        return;
      }

      setCartItems([]);
      setCartHotelName("");
      setCartRoomNumber("");
      setCartDeliveryNotes("");
      setCartCardNumber("");
      setCartCardExpiry("");
      setCartCardCvv("");
      setCartCheckoutMsg(
        `Order placed for ${rowsToInsert.length} item(s)! Check My Hotel Delivery Orders below.`
      );
      await loadOrders();
    } finally {
      setPlacingCartOrders(false);
    }
  }

  // Keepsake Memory / Testimonial Submit
  function handleAddKeepsakeMemory(e: React.FormEvent) {
    e.preventDefault();
    setMemMsg("");
    if (!memName.trim() || !memNote.trim()) {
      setMemMsg("කරුණාකර ඔබේ නම සහ ලංකාව ගැන සමරු සටහන ඇතුළත් කරන්න.");
      return;
    }

    const newItem: KeepsakeMemory = {
      id: `mem_${Date.now()}`,
      name: memName.trim(),
      country: memCountry.trim() || "Sri Lanka Guest",
      hotelOrPlace: memPlace.trim() || "Sri Lanka",
      memoryNote: memNote.trim(),
      created_at: new Date().toISOString(),
    };

    const nextList = [newItem, ...memories].slice(0, 10);
    setMemories(nextList);
    writeLocalMemories(nextList);
    setMemName("");
    setMemCountry("");
    setMemPlace("");
    setMemNote("");
    setMemMsg("ඔබේ සුන්දර මතක සටහන සාර්ථකව එකතු කරන ලදී!");
  }

  // Analytics Computation (Supports up to 10 years range, Daily/Weekly/Monthly, Seller & Admin)
  const analyticsData = useMemo(() => {
    const now = new Date();
    const tenYearsAgo = new Date(now.getFullYear() - 10, now.getMonth(), now.getDate());
    const minAllowedIso = toIsoDateInput(tenYearsAgo);
    const maxAllowedIso = toIsoDateInput(now);

    const startIso =
      analyticsStartDate && analyticsStartDate >= minAllowedIso ? analyticsStartDate : minAllowedIso;
    const endIso =
      analyticsEndDate && analyticsEndDate <= maxAllowedIso ? analyticsEndDate : maxAllowedIso;

    const startTime = new Date(`${startIso}T00:00:00`).getTime();
    const endTime = new Date(`${endIso}T23:59:59`).getTime();

    const isSeller = profile?.role === "seller";
    const sellerPlan = isSeller
      ? getPlanById(profile?.subscription_tier) ||
        getPlanById(
          subscriptionRequests.find(
            (r) => r.seller_id === session?.user?.id && r.status === "approved"
          )?.plan_tier
        )
      : null;

    const commissionRate = isSeller
      ? (sellerPlan?.commissionPercent ?? 10) / 100
      : 0.15;

    const filteredOrders = orders.filter((ord) => {
      if (isSeller && session?.user) {
        const matchesSeller =
          ord.seller_id === session.user.id ||
          (profile?.shop_name &&
            ord.artisan_name.toLowerCase() === profile.shop_name.toLowerCase());
        if (!matchesSeller) return false;
      }
      const t = new Date(ord.created_at).getTime();
      if (isNaN(t)) return true;
      return t >= startTime && t <= endTime;
    });

    const bucketMap = new Map<string, AnalyticsBucket>();

    for (const ord of filteredOrders) {
      const d = new Date(ord.created_at);
      const validDate = isNaN(d.getTime()) ? now : d;
      let key = toIsoDateInput(validDate);
      let label = key;

      if (analyticsCadence === "weekly") {
        key = getWeekStartKey(validDate);
        label = `Wk ${key}`;
      } else if (analyticsCadence === "monthly") {
        key = getMonthKey(validDate);
        label = key;
      }

      const gross = Number(ord.total_price) || 0;
      const qty = Number(ord.quantity) || 1;
      const platformFee = gross * commissionRate;
      const netSellerPayout = Math.max(0, gross - platformFee);
      const profitVal = isSeller ? netSellerPayout * 0.65 : platformFee;
      const payoutVal = isSeller ? netSellerPayout : gross;

      const existing = bucketMap.get(key) || {
        key,
        label,
        dateIso: toIsoDateInput(validDate),
        salesCount: 0,
        revenue: 0,
        profit: 0,
        payout: 0,
      };

      existing.salesCount += qty;
      existing.revenue += gross;
      existing.profit += profitVal;
      existing.payout += payoutVal;
      bucketMap.set(key, existing);
    }

    const series = Array.from(bucketMap.values()).sort((a, b) => a.key.localeCompare(b.key));

    const totals = series.reduce(
      (acc, b) => {
        acc.salesCount += b.salesCount;
        acc.revenue += b.revenue;
        acc.profit += b.profit;
        acc.payout += b.payout;
        return acc;
      },
      { salesCount: 0, revenue: 0, profit: 0, payout: 0 }
    );

    // Category breakdown for Pie Chart
    const catTotalsMap = new Map<string, number>();
    for (const ord of filteredOrders) {
      const matchedItem = enrichedSouvenirs.find(
        (s) => s.id === ord.souvenir_id || s.title === ord.item_title
      );
      const catName = matchedItem?.category || "Ceylon Crafts";
      const val = Number(ord.total_price) || 0;
      catTotalsMap.set(catName, (catTotalsMap.get(catName) || 0) + val);
    }
    const categoryBreakdown = Array.from(catTotalsMap.entries()).map(([name, value]) => ({
      name,
      value,
    }));

    return {
      minAllowedIso,
      maxAllowedIso,
      series,
      totals,
      categoryBreakdown,
      orderCount: filteredOrders.length,
    };
  }, [
    orders,
    profile,
    session,
    subscriptionRequests,
    enrichedSouvenirs,
    analyticsCadence,
    analyticsStartDate,
    analyticsEndDate,
  ]);

  function openProductDetailModal(item: Souvenir) {
    setDetailModalItem(item);
    setSlideIndex(0);
  }

  function openEditProductModal(item: Souvenir) {
    setEditingProduct(item);
    setEditProdTitle(item.title);
    setEditProdCategory(item.category);
    setEditProdPrice(String(item.price));
    setEditProdDiscount(String(item.discount_percent || 0));
    setEditProdOffer(item.offer_label || "");
    setEditProdStock(String(item.stock_qty || 1));
    setEditProdCity(item.origin_city || "");
    setEditProdDesc(item.description || "");
    setEditExistingImages(item.image_urls || []);
    setEditCoverIdx(0);
    setEditNewImageFiles(null);
    setEditNewVideoFile(null);
    setEditHotelDelivery(item.hotel_delivery);
    setEditProdMsg("");
  }

  async function handleSaveEditedProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!editingProduct) return;

    const numericPrice = parseFloat(editProdPrice);
    const numericStock = Math.max(0, parseInt(editProdStock, 10) || 0);
    const numericDiscount = Math.max(0, Math.min(90, parseFloat(editProdDiscount) || 0));

    if (!editProdTitle.trim() || isNaN(numericPrice)) {
      setEditProdMsg("Please enter a valid product title and price.");
      return;
    }

    setSavingEditProduct(true);
    setEditProdMsg("Saving changes and sending for Admin approval...");

    try {
      let finalImages = [...editExistingImages];
      if (editNewImageFiles && editNewImageFiles.length > 0) {
        const uploadedNew: string[] = [];
        for (let i = 0; i < Math.min(editNewImageFiles.length, 4); i++) {
          const url = await uploadMediaFile(editNewImageFiles[i], `edit_img${i + 1}`);
          uploadedNew.push(url);
        }
        finalImages = [...uploadedNew, ...finalImages].slice(0, 4);
      }

      if (finalImages.length > 1 && editCoverIdx > 0 && editCoverIdx < finalImages.length) {
        const chosen = finalImages[editCoverIdx];
        finalImages = [chosen, ...finalImages.filter((_, idx) => idx !== editCoverIdx)];
      }

      let finalVideoUrl = editingProduct.video_url || "";
      if (editNewVideoFile) {
        finalVideoUrl = await uploadMediaFile(editNewVideoFile, "edit_vid");
      }

      const nextPromos: Record<string, PromoMeta> = {
        ...promoMap,
        [editingProduct.id]: {
          discount_percent: numericDiscount,
          offer_label: editProdOffer.trim(),
        },
      };
      writeLocalPromos(nextPromos);
      setPromoMap(nextPromos);

      const baseUpdate = {
        title: editProdTitle.trim(),
        category: editProdCategory,
        price: numericPrice,
        stock_qty: numericStock,
        origin_city: editProdCity.trim(),
        description: editProdDesc.trim(),
        image_urls: finalImages,
        video_url: finalVideoUrl,
        hotel_delivery: editHotelDelivery,
        is_verified: false,
      };

      const { error } = await supabase
        .from("souvenirs")
        .update(baseUpdate)
        .eq("id", editingProduct.id);

      if (error) {
        setEditProdMsg("Database error: " + error.message);
        return;
      }

      setEditProdMsg("Changes saved! Sent to Admin for approval before going live.");
      await loadSouvenirs();
      setTimeout(() => {
        setEditingProduct(null);
      }, 900);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to update product";
      setEditProdMsg("Error: " + msg);
    } finally {
      setSavingEditProduct(false);
    }
  }

  function getSouvenirIdForOrder(ord: Order): string | null {
    if (ord.souvenir_id) return ord.souvenir_id;
    const matched = enrichedSouvenirs.find(
      (s) => s.title.toLowerCase() === ord.item_title.toLowerCase()
    );
    return matched ? matched.id : null;
  }

  function openReviewModalForOrder(ord: Order) {
    const existing = reviews.find(
      (r) =>
        r.order_id === ord.id &&
        (!session?.user?.id || r.buyer_id === session.user.id)
    );
    setReviewingOrder(ord);
    setReviewRating(existing ? existing.rating : 5);
    setReviewComment(existing ? existing.comment : "");
    setReviewImageFiles(null);
    setReviewVideoFile(null);
    setReviewStatusMsg("");
  }

  async function handleSubmitProductReview(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile || !reviewingOrder) return;

    const targetSouvenirId = getSouvenirIdForOrder(reviewingOrder);
    if (!targetSouvenirId) {
      setReviewStatusMsg("Could not link this order to a product listing.");
      return;
    }

    if (reviewRating < 1 || reviewRating > 5) {
      setReviewStatusMsg("Please select a star rating between 1 and 5.");
      return;
    }

    setSubmittingReview(true);
    setReviewStatusMsg("Uploading media and saving review...");

    try {
      const existing = reviews.find(
        (r) => r.order_id === reviewingOrder.id && r.buyer_id === session.user.id
      );

      let finalImageUrls: string[] = existing?.image_urls ? [...existing.image_urls] : [];
      if (reviewImageFiles && reviewImageFiles.length > 0) {
        const uploadedImgs: string[] = [];
        for (let i = 0; i < Math.min(reviewImageFiles.length, 3); i++) {
          const url = await uploadMediaFile(reviewImageFiles[i], `rev_img_${i + 1}`);
          uploadedImgs.push(url);
        }
        finalImageUrls = uploadedImgs;
      }

      let finalVideoUrl = existing?.video_url || "";
      if (reviewVideoFile) {
        finalVideoUrl = await uploadMediaFile(reviewVideoFile, "rev_vid");
      }

      const buyerLabel =
        profile.full_name || reviewingOrder.tourist_name || "Verified Buyer";

      const reviewRecord: ProductReview = {
        id: existing ? existing.id : `rev_${Date.now()}`,
        souvenir_id: targetSouvenirId,
        order_id: reviewingOrder.id,
        buyer_id: session.user.id,
        buyer_name: buyerLabel,
        rating: reviewRating,
        comment: reviewComment.trim(),
        image_urls: finalImageUrls,
        video_url: finalVideoUrl,
        created_at: new Date().toISOString(),
      };

      let dbSaved = false;
      if (existing && !existing.id.startsWith("rev_")) {
        const { error } = await supabase
          .from("product_reviews")
          .update({
            rating: reviewRecord.rating,
            comment: reviewRecord.comment,
            image_urls: reviewRecord.image_urls,
            video_url: reviewRecord.video_url,
          })
          .eq("id", existing.id);
        if (!error) dbSaved = true;
      } else {
        const { error } = await supabase.from("product_reviews").insert([
          {
            souvenir_id: reviewRecord.souvenir_id,
            order_id: reviewRecord.order_id,
            buyer_id: reviewRecord.buyer_id,
            buyer_name: reviewRecord.buyer_name,
            rating: reviewRecord.rating,
            comment: reviewRecord.comment,
            image_urls: reviewRecord.image_urls,
            video_url: reviewRecord.video_url,
          },
        ]);
        if (!error) dbSaved = true;
      }

      if (dbSaved) {
        await loadProductReviews();
      } else {
        const currentLocal = readLocalReviews().filter(
          (r) => !(r.order_id === reviewingOrder.id && r.buyer_id === session.user.id)
        );
        const updatedLocal = [reviewRecord, ...currentLocal];
        writeLocalReviews(updatedLocal);
        setReviews(updatedLocal);
      }

      setReviewStatusMsg("Thank you! Your rating and review are now visible in the product pop-up.");
      setTimeout(() => {
        setReviewingOrder(null);
      }, 900);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save review";
      setReviewStatusMsg("Error: " + msg);
    } finally {
      setSubmittingReview(false);
    }
  }

  function toggleGiftBoxCategoryTag(catName: string) {
    setGiftBoxIncludedCats((prev) =>
      prev.includes(catName) ? prev.filter((c) => c !== catName) : [...prev, catName]
    );
  }

  function hydrateProfileForm(p: Profile) {
    setEditFullName(p.full_name || "");
    setEditShopName(p.shop_name || "");
    setEditPhone(p.phone || "");
    setEditCity(p.city || "");
    setEditAvatarUrl(p.avatar_url || "");
    setAvatarFile(null);
    setProfileStatusMsg("");
  }

  function openProfileModal() {
    if (!profile) return;
    hydrateProfileForm(profile);
    setShowNotifications(false);
    setShowChatDrawer(false);
    setShowCartModal(false);
    setShowAnalyticsModal(false);
    setShowChangePlanModal(false);
    setShowProfileModal(true);
  }

  function openAuth(tab: "login" | "register", roleChoice: "buyer" | "seller" = "buyer") {
    setIsAdminLogin(false);
    setAuthTab(tab);
    setSelectedRole(roleChoice);
    setAuthError("");
    setAuthSuccess("");
    setShowAuthModal(true);
  }

  async function loadProductReviews() {
    try {
      const { data, error } = await supabase
        .from("product_reviews")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const dbList = data as ProductReview[];
        setReviews(dbList);
        writeLocalReviews(dbList);
        return;
      }
    } catch {
      // Fallback to localStorage
    }
    setReviews(readLocalReviews());
  }

  async function loadSubscriptionRequests() {
    const localList = readLocalRequests();
    try {
      const { data, error } = await supabase
        .from("subscription_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        const dbList = data as SubscriptionRequest[];
        const mergedMap = new Map<string, SubscriptionRequest>();
        dbList.forEach((item) => mergedMap.set(item.id, item));
        localList.forEach((item) => {
          if (!mergedMap.has(item.id)) {
            mergedMap.set(item.id, item);
          }
        });
        const combined = Array.from(mergedMap.values()).sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        setSubscriptionRequests(combined);
        writeLocalRequests(combined);
        return;
      }
    } catch {
      // Fallback to localStorage
    }
    setSubscriptionRequests(localList);
  }

  function openPlanPaymentModal(plan: SubscriptionPlan) {
    setCheckoutPlan(plan);
    setPaymentMethod("bank_slip");
    setPaymentRefNo("");
    setSlipFile(null);
    setSlipPreviewUrl("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardHolderName(profile?.full_name || "");
    setCardStep("details");
    setCardOtpInput("");
    setPaymentMsg("");
  }

  async function handleSlipFileSelection(file: File | null) {
    setSlipFile(file);
    setPaymentMsg("");
    if (!file) {
      setSlipPreviewUrl("");
      return;
    }
    try {
      const dataUrl = await fileToDataUrl(file);
      setSlipPreviewUrl(dataUrl);
    } catch {
      setSlipPreviewUrl("");
    }
  }

  async function uploadSlipWithFallback(file: File, prefix: string): Promise<string> {
    try {
      const storageUrl = await uploadMediaFile(file, prefix);
      return storageUrl;
    } catch {
      if (slipPreviewUrl) return slipPreviewUrl;
      return await fileToDataUrl(file);
    }
  }

  async function handleSubmitSubscriptionPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile || !checkoutPlan) return;

    const amountLkr = getPlanAmount(checkoutPlan, billingCycle);
    setPaymentMsg("");

    if (paymentMethod === "bank_slip") {
      if (!slipFile) {
        setPaymentMsg("Please select your Bank Transfer / Deposit Slip (Image or PDF).");
        return;
      }
      if (!paymentRefNo.trim()) {
        setPaymentMsg("Please enter the Bank Reference / Slip Number.");
        return;
      }

      setSubmittingPayment(true);
      try {
        const uploadedSlipUrl = await uploadSlipWithFallback(
          slipFile,
          `sub_slip_${checkoutPlan.id}`
        );

        const newReq: SubscriptionRequest = {
          id: `subreq_${Date.now()}`,
          seller_id: session.user.id,
          seller_name: profile.full_name || "Seller",
          shop_name: profile.shop_name || profile.full_name || "Artisan Shop",
          seller_email: session.user.email || "",
          plan_tier: checkoutPlan.id,
          billing_cycle: billingCycle,
          amount_lkr: amountLkr,
          payment_method: "bank_slip",
          reference_no: paymentRefNo.trim(),
          slip_url: uploadedSlipUrl,
          slip_file_name: slipFile.name,
          slip_mime_type: slipFile.type,
          status: "pending",
          created_at: new Date().toISOString(),
        };

        const { data: insertedData, error: reqErr } = await supabase
          .from("subscription_requests")
          .insert([
            {
              seller_id: newReq.seller_id,
              seller_name: newReq.seller_name,
              shop_name: newReq.shop_name,
              seller_email: newReq.seller_email,
              plan_tier: newReq.plan_tier,
              billing_cycle: newReq.billing_cycle,
              amount_lkr: newReq.amount_lkr,
              payment_method: newReq.payment_method,
              reference_no: newReq.reference_no,
              slip_url: newReq.slip_url,
              status: "pending",
            },
          ])
          .select();

        const savedRecord: SubscriptionRequest =
          !reqErr && insertedData?.[0]
            ? {
                ...newReq,
                id: insertedData[0].id || newReq.id,
              }
            : newReq;

        const currentLocal = readLocalRequests();
        const updatedLocal = [savedRecord, ...currentLocal];
        writeLocalRequests(updatedLocal);
        setSubscriptionRequests(updatedLocal);

        const profilePatch = {
          subscription_tier: checkoutPlan.id,
          subscription_billing: billingCycle,
          subscription_status: "pending" as const,
        };

        await supabase.from("profiles").update(profilePatch).eq("id", session.user.id);

        setProfile({
          ...profile,
          ...profilePatch,
        });

        setCheckoutPlan(null);
        setShowChangePlanModal(false);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Slip upload failed";
        setPaymentMsg("Error: " + msg);
      } finally {
        setSubmittingPayment(false);
      }
      return;
    }

    if (cardStep === "details") {
      if (!cardHolderName.trim() || cardHolderName.trim().length < 3) {
        setPaymentMsg("Please enter the Cardholder's full name as printed on the card.");
        return;
      }
      if (!passesLuhnCheck(cardNumber)) {
        setPaymentMsg("Invalid card number. Please check the 16-digit Visa / MasterCard number.");
        return;
      }
      if (!isValidExpiry(cardExpiry)) {
        setPaymentMsg("Card expiry date is invalid or expired (use MM/YY).");
        return;
      }
      if (!/^\d{3,4}$/.test(cardCvv.trim())) {
        setPaymentMsg("Please enter a valid 3 or 4 digit CVV security code.");
        return;
      }

      setCardStep("otp");
      setCardOtpInput("");
      setPaymentMsg("");
      return;
    }

    if (!/^\d{6}$/.test(cardOtpInput.trim())) {
      setPaymentMsg("Please enter the 6-digit One-Time Password (OTP) sent to your mobile.");
      return;
    }

    setSubmittingPayment(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 650));

      const brand = detectCardBrand(cardNumber);
      const last4 = cardNumber.replace(/\D/g, "").slice(-4);
      const authCode = `${brand}-${last4}-${Math.floor(100000 + Math.random() * 900000)}`;

      const approvedReq: SubscriptionRequest = {
        id: `subreq_${Date.now()}`,
        seller_id: session.user.id,
        seller_name: profile.full_name || "Seller",
        shop_name: profile.shop_name || profile.full_name || "Artisan Shop",
        seller_email: session.user.email || "",
        plan_tier: checkoutPlan.id,
        billing_cycle: billingCycle,
        amount_lkr: amountLkr,
        payment_method: "visa_gateway",
        reference_no: authCode,
        slip_url: "",
        status: "approved",
        created_at: new Date().toISOString(),
      };

      const { error: reqErr } = await supabase.from("subscription_requests").insert([
        {
          seller_id: approvedReq.seller_id,
          seller_name: approvedReq.seller_name,
          shop_name: approvedReq.shop_name,
          seller_email: approvedReq.seller_email,
          plan_tier: approvedReq.plan_tier,
          billing_cycle: approvedReq.billing_cycle,
          amount_lkr: approvedReq.amount_lkr,
          payment_method: approvedReq.payment_method,
          reference_no: approvedReq.reference_no,
          slip_url: "",
          status: "approved",
        },
      ]);

      const currentLocal = readLocalRequests();
      const updatedLocal = [approvedReq, ...currentLocal];
      writeLocalRequests(updatedLocal);
      if (!reqErr) {
        await loadSubscriptionRequests();
      } else {
        setSubscriptionRequests(updatedLocal);
      }

      const nextTiers: Record<string, SubscriptionTierId> = {
        ...sellerTiersMap,
        [session.user.id]: checkoutPlan.id,
      };
      if (profile.shop_name) {
        nextTiers[profile.shop_name.toLowerCase()] = checkoutPlan.id;
      }
      writeLocalSellerTiers(nextTiers);
      setSellerTiersMap(nextTiers);

      const profilePatch = {
        subscription_tier: checkoutPlan.id,
        subscription_billing: billingCycle,
        subscription_status: "active" as const,
      };

      await supabase.from("profiles").update(profilePatch).eq("id", session.user.id);

      setProfile({
        ...profile,
        ...profilePatch,
      });

      setCheckoutPlan(null);
      setShowChangePlanModal(false);
    } finally {
      setSubmittingPayment(false);
    }
  }

  async function handleAdminReviewSubscription(
    req: SubscriptionRequest,
    decision: "approved" | "rejected"
  ) {
    const { error } = await supabase
      .from("subscription_requests")
      .update({ status: decision })
      .eq("id", req.id);

    const updatedLocal = readLocalRequests().map((item) =>
      item.id === req.id ? { ...item, status: decision } : item
    );
    writeLocalRequests(updatedLocal);

    if (!error) {
      await loadSubscriptionRequests();
    } else {
      setSubscriptionRequests(updatedLocal);
    }

    if (decision === "approved") {
      const nextTiers: Record<string, SubscriptionTierId> = {
        ...sellerTiersMap,
        [req.seller_id]: req.plan_tier,
      };
      if (req.shop_name) {
        nextTiers[req.shop_name.toLowerCase()] = req.plan_tier;
      }
      writeLocalSellerTiers(nextTiers);
      setSellerTiersMap(nextTiers);
    }

    await supabase
      .from("profiles")
      .update({
        subscription_tier: req.plan_tier,
        subscription_billing: req.billing_cycle,
        subscription_status: decision === "approved" ? "active" : "rejected",
      })
      .eq("id", req.seller_id);
  }

  const chatThreads = useMemo(() => {
    if (!session?.user || !profile) return [];

    if (profile.role === "buyer") {
      const mine = orders.filter((o) => o.buyer_id === session.user.id);
      const map = new Map<
        string,
        { key: string; peerName: string; itemTitle: string; hotelName: string; status: string }
      >();

      for (const o of mine) {
        const sellerLabel = o.artisan_name || "Order Seller";
        const key = `${o.buyer_id || session.user.id}__${o.seller_id || sellerLabel}`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            peerName: sellerLabel,
            itemTitle: o.item_title,
            hotelName: o.hotel_name,
            status: o.status,
          });
        }
      }
      return Array.from(map.values());
    }

    if (profile.role === "seller") {
      const mine = orders.filter(
        (o) =>
          o.seller_id === session.user.id ||
          (profile.shop_name && o.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
      );
      const map = new Map<
        string,
        { key: string; peerName: string; itemTitle: string; hotelName: string; status: string }
      >();

      for (const o of mine) {
        const buyerLabel = o.tourist_name || "Order Buyer";
        const key = `${o.buyer_id || buyerLabel}__${
          o.seller_id || profile.shop_name || session.user.id
        }`;
        if (!map.has(key)) {
          map.set(key, {
            key,
            peerName: buyerLabel,
            itemTitle: o.item_title,
            hotelName: o.hotel_name,
            status: o.status,
          });
        }
      }
      return Array.from(map.values());
    }

    return [];
  }, [orders, profile, session]);

  function openOrderChat(threadKey?: string) {
    const targetKey = threadKey || selectedThreadKey || chatThreads[0]?.key || "";
    setSelectedThreadKey(targetKey);
    setShowNotifications(false);
    setShowCartModal(false);
    setShowAnalyticsModal(false);
    setShowProfileModal(false);
    setShowChangePlanModal(false);
    setShowChatDrawer(true);
  }

  function handleSendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!profile || !selectedThreadKey) return;
    const trimmed = chatDraft.trim();
    if (!trimmed) return;

    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    const senderName =
      profile.role === "seller"
        ? profile.shop_name || profile.full_name || "Seller"
        : profile.full_name || "Buyer";

    const msg: ChatMessage = {
      id: `m-${Date.now()}`,
      thread_key: selectedThreadKey,
      sender_role: profile.role === "seller" ? "seller" : "buyer",
      sender_name: senderName,
      text: trimmed,
      time: nowLabel,
    };

    setChatMessages((prev) => [...prev, msg]);
    setChatDraft("");
  }

  const salesCountMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const ord of orders) {
      if (ord.souvenir_id) {
        map[ord.souvenir_id] = (map[ord.souvenir_id] || 0) + (ord.quantity || 1);
      }
    }
    return map;
  }, [orders]);

  const buyerOrderNotifications = useMemo(() => {
    if (!session?.user) return [];
    const mine = orders.filter((o) => o.buyer_id === session.user.id);
    return mine.map((o) => ({
      id: `ord-${o.id}-${o.status}`,
      title: `Order ${o.status}: ${o.item_title}`,
      detail: `Seller: ${o.artisan_name} • Hotel: ${o.hotel_name}${
        o.room_number ? ` (Room ${o.room_number})` : ""
      } • LKR ${o.total_price.toLocaleString()}`,
      badge: o.status,
    }));
  }, [orders, session]);

  const unreadCount = buyerOrderNotifications.filter((n) => !readNotificationIds[n.id]).length;

  useEffect(() => {
    const rootEl = containerRef.current;
    if (!rootEl) return;

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>("[data-scroll-reveal]"));
    if (targets.length === 0) return;

    const revealIfInView = (el: HTMLElement) => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight;
      if (rect.top < vh - 20 && rect.bottom > 0) {
        el.classList.add("is-visible");
        return true;
      }
      return false;
    };

    if (typeof IntersectionObserver === "undefined") {
      targets.forEach((el) => el.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -20px 0px" }
    );

    targets.forEach((el) => {
      if (!revealIfInView(el)) {
        observer.observe(el);
      }
    });

    const onScrollCheck = () => {
      targets.forEach((el) => {
        if (!el.classList.contains("is-visible") && revealIfInView(el)) {
          observer.unobserve(el);
        }
      });
    };

    window.addEventListener("scroll", onScrollCheck, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollCheck);
    };
  }, [
    session,
    souvenirs.length,
    landingSelectedCategory,
    buyerSelectedCategory,
    searchQuery,
    memories.length,
    profile?.subscription_tier,
    profile?.subscription_status,
  ]);

  async function loadSouvenirs() {
    try {
      const { data, error } = await supabase
        .from("souvenirs")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) {
        setDataNotice("");
        return;
      }
      if (data) {
        setSouvenirs(data);
      }
    } catch {
      // Ignore network fetch errors
    }
  }

  async function loadOrders() {
    try {
      const { data, error } = await supabase
        .from("orders")
        .select("*")
        .order("created_at", { ascending: false });

      if (!error && data) {
        setOrders(data);
      }
    } catch {
      // Ignore network fetch errors
    }
  }

  async function uploadMediaFile(file: File, prefix: string): Promise<string> {
    const extMatch = file.name.match(/\.[a-zA-Z0-9]+$/);
    const ext = extMatch ? extMatch[0].toLowerCase() : "";
    const safeName =
      file.name
        .replace(/\.[a-zA-Z0-9]+$/, "")
        .replace(/[^a-zA-Z0-9]/g, "_")
        .replace(/_+/g, "_")
        .slice(0, 20) || "file";

    const fileName = `${prefix}_${Date.now()}_${safeName}${ext}`;

    const { data, error } = await supabase.storage
      .from("ceylonmemo-media")
      .upload(fileName, file, {
        contentType: file.type || undefined,
        upsert: false,
      });

    if (error) {
      throw new Error(`Upload failed (${fileName}): ${error.message}`);
    }

    const uploadedPath = data?.path || fileName;
    const { data: urlData } = supabase.storage
      .from("ceylonmemo-media")
      .getPublicUrl(uploadedPath);

    if (!urlData?.publicUrl) {
      throw new Error("Failed to get public URL.");
    }

    return urlData.publicUrl;
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile) return;

    setSavingProfile(true);
    setProfileStatusMsg("");

    try {
      let finalAvatar = editAvatarUrl.trim();
      if (avatarFile) {
        finalAvatar = await uploadMediaFile(avatarFile, `avatar_${profile.role}`);
      }

      const basePayload = {
        full_name: editFullName.trim(),
        shop_name: profile.role === "seller" ? editShopName.trim() : profile.shop_name || "",
        phone: editPhone.trim(),
        city: editCity.trim(),
      };

      const fullPayload = {
        ...basePayload,
        avatar_url: finalAvatar,
      };

      let { error } = await supabase
        .from("profiles")
        .update(fullPayload)
        .eq("id", session.user.id);

      if (error && error.message.toLowerCase().includes("avatar_url")) {
        const res = await supabase
          .from("profiles")
          .update(basePayload)
          .eq("id", session.user.id);
        error = res.error;
      }

      if (error) {
        setProfileStatusMsg("Could not update profile: " + error.message);
        return;
      }

      const updatedProfile: Profile = {
        ...profile,
        ...basePayload,
        avatar_url: finalAvatar,
      };
      setProfile(updatedProfile);
      setEditAvatarUrl(finalAvatar);
      setAvatarFile(null);
      if (updatedProfile.shop_name) setArtisanName(updatedProfile.shop_name);
      if (updatedProfile.city) setOriginCity(updatedProfile.city);
      if (updatedProfile.full_name) {
        setCartTouristName(updatedProfile.full_name);
      }
      if (updatedProfile.phone) {
        setCartTouristContact(updatedProfile.phone);
      }
      setProfileStatusMsg("Profile updated successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Update failed";
      setProfileStatusMsg("Error: " + msg);
    } finally {
      setSavingProfile(false);
    }
  }

  function reconcileSellerSubscription(p: Profile): Profile {
    if (p.role !== "seller") return p;
    const allReqs = readLocalRequests();
    const myLatest = allReqs.find((r) => r.seller_id === p.id);
    if (!myLatest) {
      return {
        ...p,
        subscription_status: p.subscription_status || "none",
      };
    }
    if (myLatest.status === "approved") {
      return {
        ...p,
        subscription_tier: myLatest.plan_tier,
        subscription_billing: myLatest.billing_cycle,
        subscription_status: "active",
      };
    }
    if (myLatest.status === "pending") {
      return {
        ...p,
        subscription_tier: myLatest.plan_tier,
        subscription_billing: myLatest.billing_cycle,
        subscription_status: "pending",
      };
    }
    return {
      ...p,
      subscription_tier: myLatest.plan_tier,
      subscription_billing: myLatest.billing_cycle,
      subscription_status: "rejected",
    };
  }

  async function syncUserProfile(currentSession: Session) {
    setProfileLoading(true);
    try {
      const user = currentSession.user;
      const { data: existing, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      if (error) {
        setDataNotice("Profile check notice: " + error.message);
        setProfile(null);
        return;
      }

      if (existing) {
        const p = reconcileSellerSubscription(existing as Profile);
        setProfile(p);
        hydrateProfileForm(p);
        if (p.shop_name) setArtisanName(p.shop_name);
        if (p.city) setOriginCity(p.city);
        if (p.full_name) setCartTouristName(p.full_name);
        if (p.phone) setCartTouristContact(p.phone);
        return;
      }

      const meta = user.user_metadata || {};
      if (meta.role && meta.agreed_off_platform) {
        const newProfile: Profile = reconcileSellerSubscription({
          id: user.id,
          role: meta.role === "seller" ? "seller" : "buyer",
          full_name: meta.full_name || "",
          shop_name: meta.shop_name || "",
          phone: meta.phone || "",
          city: meta.city || "",
          avatar_url: "",
          subscription_tier: null,
          subscription_status: "none",
          agreed_off_platform: true,
        });

        const { error: insertErr } = await supabase.from("profiles").insert([
          {
            id: newProfile.id,
            role: newProfile.role,
            full_name: newProfile.full_name,
            shop_name: newProfile.shop_name,
            phone: newProfile.phone,
            city: newProfile.city,
            agreed_off_platform: true,
          },
        ]);
        if (!insertErr) {
          setProfile(newProfile);
          hydrateProfileForm(newProfile);
          if (newProfile.shop_name) setArtisanName(newProfile.shop_name);
          if (newProfile.city) setOriginCity(newProfile.city);
          if (newProfile.full_name) setCartTouristName(newProfile.full_name);
          if (newProfile.phone) setCartTouristContact(newProfile.phone);
          return;
        }
      }

      setFullName(meta.full_name || meta.name || "");
      setProfile(null);
    } finally {
      setProfileLoading(false);
    }
  }

  useEffect(() => {
    loadSouvenirs();
    loadOrders();
    loadProductReviews();
    loadSubscriptionRequests();

    supabase.auth
      .getSession()
      .then(({ data }) => {
        setSession(data.session);
        if (data.session) {
          syncUserProfile(data.session);
        }
      })
      .catch(() => {
        setSession(null);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
      if (nextSession) {
        syncUserProfile(nextSession);
        loadSouvenirs();
        loadOrders();
        loadProductReviews();
        loadSubscriptionRequests();
      } else {
        setProfile(null);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!email.trim() || !password) {
      setAuthError("Please enter your Email and Password.");
      return;
    }

    setAuthBusy(true);
    try {
      if (isAdminLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setAuthError("Admin login failed: " + error.message);
        } else if (data.user) {
          await supabase.from("profiles").upsert([
            {
              id: data.user.id,
              role: "admin",
              full_name: "CeylonMemo Admin",
              agreed_off_platform: true,
            },
          ]);
          setPassword("");
          setShowAuthModal(false);
        }
        return;
      }

      if (authTab === "register") {
        if (!fullName.trim() || !phone.trim()) {
          setAuthError("Please enter your Full Name and WhatsApp / Phone number.");
          return;
        }
        if (selectedRole === "seller" && !shopName.trim()) {
          setAuthError("Please enter your Artisan / Shop Name.");
          return;
        }
        if (!agreedOffPlatform) {
          setAuthError(
            "You must agree that CeylonMemo is not responsible for transactions outside the platform."
          );
          return;
        }

        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: {
              role: selectedRole,
              full_name: fullName.trim(),
              shop_name: selectedRole === "seller" ? shopName.trim() : "",
              phone: phone.trim(),
              city: city.trim(),
              agreed_off_platform: true,
            },
          },
        });

        if (error) {
          setAuthError("Registration failed: " + error.message);
          return;
        }

        if (data.user && data.session) {
          await supabase.from("profiles").upsert([
            {
              id: data.user.id,
              role: selectedRole,
              full_name: fullName.trim(),
              shop_name: selectedRole === "seller" ? shopName.trim() : "",
              phone: phone.trim(),
              city: city.trim(),
              agreed_off_platform: true,
            },
          ]);
          setShowAuthModal(false);
        } else {
          setAuthSuccess(
            "Registration successful! A verification email has been sent to your inbox. Please verify your email before logging in."
          );
          setPassword("");
          setAuthTab("login");
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

        if (error) {
          setAuthError("Login failed: " + error.message);
          return;
        }

        if (data.user) {
          const { data: prof } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", data.user.id)
            .maybeSingle();

          if (prof && prof.role !== "admin" && prof.role !== selectedRole) {
            await supabase.auth.signOut();
            setAuthError(
              `This account is registered as a ${prof.role.toUpperCase()}. Please select "${
                prof.role === "seller" ? "Seller (Artisan)" : "Buyer (Tourist)"
              }" above and sign in again.`
            );
            return;
          }
          setPassword("");
          setShowAuthModal(false);
        }
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSocialLogin(provider: "google" | "facebook" | "twitter") {
    setAuthError("");
    setAuthSuccess("");
    setAuthBusy(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: window.location.origin,
        },
      });
      if (error) {
        setAuthError(`Social sign-in failed: ${error.message}`);
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleCompleteSocialProfile(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");

    if (!session?.user) return;
    if (!fullName.trim() || !phone.trim()) {
      setAuthError("Please enter your Full Name and WhatsApp / Phone number.");
      return;
    }
    if (selectedRole === "seller" && !shopName.trim()) {
      setAuthError("Please enter your Artisan / Shop Name.");
      return;
    }
    if (!agreedOffPlatform) {
      setAuthError(
        "Please check the box to agree that CeylonMemo is not responsible for off-platform transactions."
      );
      return;
    }

    setAuthBusy(true);
    try {
      const newProfile: Profile = reconcileSellerSubscription({
        id: session.user.id,
        role: selectedRole,
        full_name: fullName.trim(),
        shop_name: selectedRole === "seller" ? shopName.trim() : "",
        phone: phone.trim(),
        city: city.trim(),
        avatar_url: "",
        subscription_tier: null,
        subscription_status: "none",
        agreed_off_platform: true,
      });

      const { error } = await supabase.from("profiles").upsert([
        {
          id: newProfile.id,
          role: newProfile.role,
          full_name: newProfile.full_name,
          shop_name: newProfile.shop_name,
          phone: newProfile.phone,
          city: newProfile.city,
          agreed_off_platform: true,
        },
      ]);
      if (error) {
        setAuthError("Could not save profile: " + error.message);
      } else {
        setProfile(newProfile);
        hydrateProfileForm(newProfile);
        if (newProfile.shop_name) setArtisanName(newProfile.shop_name);
        if (newProfile.city) setOriginCity(newProfile.city);
        if (newProfile.full_name) setCartTouristName(newProfile.full_name);
        if (newProfile.phone) setCartTouristContact(newProfile.phone);
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setProfile(null);
    setAuthError("");
    setAuthSuccess("");
    setShowAuthModal(false);
    setShowProfileModal(false);
    setShowNotifications(false);
    setShowChatDrawer(false);
    setShowCartModal(false);
    setShowAnalyticsModal(false);
    setShowChangePlanModal(false);
    setCheckoutPlan(null);
    setViewingSlipReq(null);
    setReviewingOrder(null);
    setDetailModalItem(null);
    setEditingProduct(null);
  }

  async function handleAddSouvenir(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");

    if (!session?.user || !profile) return;

    const activePlan =
      profile.subscription_status === "active" ? getPlanById(profile.subscription_tier) : null;
    if (!activePlan) {
      setStatusMsg("Your Seller Subscription Plan must be approved by Admin before listing items.");
      return;
    }

    if (
      category === GIFT_BOX_CATEGORY.name &&
      activePlan.id !== "platinum" &&
      activePlan.id !== "diamond"
    ) {
      setStatusMsg(
        "Curated Gift Box bundles are an exclusive benefit for PLATINUM and DIAMOND shops. Upgrade your plan to unlock."
      );
      return;
    }

    const currentCount = souvenirs.filter(
      (s) =>
        s.seller_id === session.user.id ||
        (profile.shop_name && s.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
    ).length;

    if (activePlan.maxItems !== null && currentCount >= activePlan.maxItems) {
      setStatusMsg(
        `Item limit reached (${activePlan.maxItems} items max on ${activePlan.name}). Upgrade your plan to list more items.`
      );
      return;
    }

    const numericPrice = parseFloat(price);
    const numericStock = parseInt(stockQty, 10) || 1;
    const numericDiscount = Math.max(0, Math.min(90, parseFloat(discountPercent) || 0));
    const finalShopName = (artisanName || profile?.shop_name || "").trim();

    if (!title.trim() || !finalShopName || isNaN(numericPrice)) {
      setStatusMsg("Please fill in Title, Price, and Artisan/Shop Name.");
      return;
    }

    if (category === "Curated Gift Boxes" && giftBoxIncludedCats.length === 0) {
      setStatusMsg("Please select at least 1 category included in this Curated Gift Box.");
      return;
    }

    setUploading(true);
    setStatusMsg("Uploading media and saving listing...");

    try {
      const uploadedImageUrls: string[] = [];
      if (imageFiles && imageFiles.length > 0) {
        const count = Math.min(imageFiles.length, 4);
        const orderedIndices: number[] = [];
        const safeCover = coverPhotoIndex >= 0 && coverPhotoIndex < count ? coverPhotoIndex : 0;
        orderedIndices.push(safeCover);
        for (let i = 0; i < count; i++) {
          if (i !== safeCover) orderedIndices.push(i);
        }

        for (const idx of orderedIndices) {
          const url = await uploadMediaFile(imageFiles[idx], `img${uploadedImageUrls.length + 1}`);
          uploadedImageUrls.push(url);
        }
      }

      let uploadedVideoUrl = "";
      if (videoFile) {
        uploadedVideoUrl = await uploadMediaFile(videoFile, "vid");
      }

      let finalDescription = description.trim();
      if (category === "Curated Gift Boxes") {
        const bundleLines: string[] = [
          `[Gift Box Categories: ${giftBoxIncludedCats.join(", ")}]`,
        ];
        if (giftBoxContentsList.trim()) {
          bundleLines.push(`Items inside: ${giftBoxContentsList.trim()}`);
        }
        if (finalDescription) {
          bundleLines.push(finalDescription);
        }
        finalDescription = bundleLines.join(" • ");
      }

      const { data: insertedRows, error } = await supabase
        .from("souvenirs")
        .insert([
          {
            seller_id: session.user.id,
            title: title.trim(),
            category,
            price: numericPrice,
            stock_qty: numericStock,
            artisan_name: finalShopName,
            origin_city: originCity.trim(),
            description: finalDescription,
            image_urls: uploadedImageUrls,
            video_url: uploadedVideoUrl,
            hotel_delivery: hotelDelivery,
            is_verified: false,
          },
        ])
        .select();

      if (error) {
        setStatusMsg("Database error: " + error.message);
      } else {
        const createdId = insertedRows?.[0]?.id;
        if (createdId && (numericDiscount > 0 || offerLabel.trim())) {
          const nextPromos: Record<string, PromoMeta> = {
            ...promoMap,
            [createdId]: {
              discount_percent: numericDiscount,
              offer_label: offerLabel.trim(),
            },
          };
          writeLocalPromos(nextPromos);
          setPromoMap(nextPromos);
        }

        setTitle("");
        setPrice("");
        setDiscountPercent("0");
        setOfferLabel("");
        setStockQty("5");
        setDescription("");
        setGiftBoxContentsList("");
        setImageFiles(null);
        setCoverPhotoIndex(0);
        setVideoFile(null);
        setStatusMsg(`Product listed under ${activePlan.name}! (${activePlan.approvalSla})`);
        loadSouvenirs();
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setStatusMsg("Error: " + msg);
    } finally {
      setUploading(false);
    }
  }

  async function handleToggleVerify(item: Souvenir) {
    const { error } = await supabase
      .from("souvenirs")
      .update({ is_verified: !item.is_verified })
      .eq("id", item.id);

    if (!error) {
      loadSouvenirs();
    }
  }

  async function handleUpdateOrderStatus(orderId: string, newStatus: string) {
    const { error } = await supabase
      .from("orders")
      .update({ status: newStatus })
      .eq("id", orderId);

    if (!error) {
      loadOrders();
    }
  }

  function renderProductRatingBadge(item: Souvenir) {
    const stat = ratingStatsMap[item.id];
    const hasReviews = stat && stat.count > 0;
    return (
      <button
        type="button"
        className="cm-rating-pill"
        onClick={(e) => {
          e.stopPropagation();
          openProductDetailModal(item);
        }}
        title="Open product pop-up & customer reviews"
      >
        <span style={{ color: "#eab308" }}>{hasReviews ? "★" : "☆"}</span>
        <span>{hasReviews ? `${stat.avg.toFixed(1)} (${stat.count})` : "New (0)"}</span>
      </button>
    );
  }

  // Reusable 3-Column Category Card Grid (used on both Landing Page & Buyer Page)
  function renderThreeColCategoryGrid(
    onSelectCategory: (catName: string) => void,
    accentColor = "#0f5278",
    softBg = "#f0f9ff",
    borderColor = "#bae6fd"
  ) {
    return (
      <div className="cm-three-grid">
        {ALL_CATEGORIES.map((catObj) => {
          const countInCat = enrichedSouvenirs.filter(
            (s) => s.is_verified && s.category === catObj.name
          ).length;

          return (
            <div
              key={catObj.name}
              className="cm-card"
              onClick={() => onSelectCategory(catObj.name)}
              style={{
                backgroundColor: "#ffffff",
                border: `1.5px solid ${borderColor}`,
                borderRadius: "14px",
                overflow: "hidden",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                cursor: "pointer",
                boxShadow: "0 6px 16px rgba(15, 82, 120, 0.07)",
              }}
            >
              <div>
                <div style={{ position: "relative", height: "145px", overflow: "hidden" }}>
                  <img
                    src={catObj.imageUrl}
                    alt={catObj.name}
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      display: "block",
                    }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      top: "8px",
                      right: "8px",
                      backgroundColor: "rgba(15, 23, 42, 0.78)",
                      color: "#fde047",
                      fontSize: "10.5px",
                      fontWeight: "bold",
                      padding: "3px 8px",
                      borderRadius: "999px",
                    }}
                  >
                    {countInCat} {countInCat === 1 ? "Item" : "Items"}
                  </span>
                </div>

                <div style={{ padding: "12px" }}>
                  <div
                    style={{
                      fontSize: "15px",
                      fontWeight: "bold",
                      color: accentColor,
                      marginBottom: "4px",
                    }}
                  >
                    {catObj.name}
                  </div>
                  <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "8px" }}>
                    {catObj.examples}
                  </div>

                  {/* Special Note on the card */}
                  <div
                    style={{
                      backgroundColor: softBg,
                      borderLeft: `3px solid ${accentColor}`,
                      borderRadius: "6px",
                      padding: "7px 9px",
                      fontSize: "11.5px",
                      lineHeight: "1.45",
                      color: "#1e293b",
                    }}
                  >
                    <strong>Why it&apos;s special:</strong> {catObj.specialNote}
                  </div>
                </div>
              </div>

              <div style={{ padding: "0 12px 12px" }}>
                <button
                  type="button"
                  className="cm-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectCategory(catObj.name);
                  }}
                  style={{
                    width: "100%",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: accentColor,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  Explore {catObj.name} →
                </button>
              </div>
            </div>
          );
        })}
      </div>
    );
  }

  // Sri Lanka Keepsake Memory Form + 2-Column Grid of Latest 10 Memories
  function renderSriLankaKeepsakeSection() {
    const latestTen = memories.slice(0, 10);

    return (
      <section
        data-scroll-reveal=""
        className="cm-scroll-reveal"
        style={{
          marginTop: "26px",
          marginBottom: "22px",
          backgroundColor: "#ffffff",
          border: "1.5px solid #bae6fd",
          borderRadius: "16px",
          padding: "18px",
          boxShadow: "0 8px 22px rgba(15, 82, 120, 0.07)",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: "16px" }}>
          <h2 style={{ margin: "0 0 6px", color: "#0f5278", fontSize: "21px" }}>
            ලංකාව ගැන ඔබේ සුන්දර මතකය සමරු සටහනක් තියන්න
          </h2>
          <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>
            Leave a keepsake memory of Sri Lanka — your favorite moment, hotel stay, or island
            experience (Latest 10 memories shown in a 2-column grid).
          </p>
        </div>

        <form
          onSubmit={handleAddKeepsakeMemory}
          style={{
            backgroundColor: "#f0f9ff",
            border: "1px solid #bae6fd",
            borderRadius: "12px",
            padding: "14px",
            marginBottom: "18px",
            display: "flex",
            flexDirection: "column",
            gap: "9px",
          }}
        >
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "8px" }}>
            <input
              type="text"
              placeholder="ඔබේ නම / Your Name *"
              value={memName}
              onChange={(e) => setMemName(e.target.value)}
              style={compactInputStyle}
            />
            <input
              type="text"
              placeholder="Country (e.g. Germany, Japan)"
              value={memCountry}
              onChange={(e) => setMemCountry(e.target.value)}
              style={compactInputStyle}
            />
            <input
              type="text"
              placeholder="Place / Hotel in Sri Lanka (e.g. Galle, Kandy)"
              value={memPlace}
              onChange={(e) => setMemPlace(e.target.value)}
              style={compactInputStyle}
            />
          </div>

          <textarea
            rows={2}
            placeholder="ලංකාව ගැන ඔබේ සුන්දර මතකය මෙහි ලියන්න... (Write your sweet memory of Sri Lanka)"
            value={memNote}
            onChange={(e) => setMemNote(e.target.value)}
            style={compactInputStyle}
          />

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px" }}>
            <span style={{ fontSize: "12px", color: "#0369a1", fontWeight: "bold" }}>
              Showing {latestTen.length} / 10 latest memories
            </span>
            <button
              type="submit"
              className="cm-btn"
              style={{
                padding: "9px 18px",
                borderRadius: "9px",
                border: "none",
                backgroundColor: "#0f5278",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              ✦ Save Keepsake Memory
            </button>
          </div>

          {memMsg && (
            <div style={{ fontSize: "12.5px", fontWeight: "bold", color: "#15803d" }}>
              {memMsg}
            </div>
          )}
        </form>

        {/* 2-Column Grid for Latest 10 Memories */}
        <div className="cm-two-grid">
          {latestTen.map((m) => (
            <div
              key={m.id}
              className="cm-card"
              style={{
                backgroundColor: "#fefce8",
                border: "1px solid #fde047",
                borderTop: "4px solid #0284c7",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: "6px",
                  marginBottom: "6px",
                  flexWrap: "wrap",
                }}
              >
                <strong style={{ fontSize: "14px", color: "#0f5278" }}>{m.name}</strong>
                <span
                  style={{
                    backgroundColor: "#e0f2fe",
                    color: "#0f5278",
                    fontSize: "11px",
                    fontWeight: "bold",
                    padding: "2px 8px",
                    borderRadius: "999px",
                  }}
                >
                  {m.country} • {m.hotelOrPlace}
                </span>
              </div>
              <p
                style={{
                  margin: 0,
                  fontSize: "13px",
                  lineHeight: "1.55",
                  color: "#1e293b",
                  fontStyle: "italic",
                }}
              >
                &ldquo;{m.memoryNote}&rdquo;
              </p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Cart Pop-up Modal (Adjust Quantity +/- , Remove, and Checkout/Payment)
  function renderCartPopUpModal() {
    if (!showCartModal) return null;

    return (
      <div
        onClick={() => setShowCartModal(false)}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.68)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          zIndex: 82,
          overflowY: "auto",
        }}
      >
        <div
          className="cm-modal-pop"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "560px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: `2px solid ${BUYER_THEME.primaryDark}`,
            overflow: "hidden",
            boxShadow: "0 22px 50px rgba(0, 0, 0, 0.34)",
            margin: "auto",
          }}
        >
          <div
            style={{
              backgroundColor: BUYER_THEME.primaryDark,
              color: "#ffffff",
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                🛒 My Shopping Cart ({totalCartUnits}{" "}
                {totalCartUnits === 1 ? "item" : "items"})
              </div>
              <div style={{ fontSize: "12px", color: "#bbf7d0" }}>
                Subtotal: <strong>LKR {cartSubtotalLkr.toLocaleString()}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowCartModal(false)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: BUYER_THEME.primaryDark,
                borderRadius: "7px",
                padding: "4px 9px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}>
            {cartItems.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "20px",
                  backgroundColor: BUYER_THEME.pageBg,
                  borderRadius: "10px",
                  border: `1px dashed ${BUYER_THEME.border}`,
                  fontSize: "13px",
                  color: BUYER_THEME.text,
                }}
              >
                Your cart is currently empty. Add souvenirs or curated gift boxes to order.
              </div>
            ) : (
              <>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "14px" }}>
                  {cartItems.map(({ souvenir, quantity }) => {
                    const { finalPrice } = getEffectivePrice(souvenir);
                    const lineTotal = finalPrice * quantity;

                    return (
                      <div
                        key={souvenir.id}
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "10px",
                          padding: "10px",
                          borderRadius: "10px",
                          backgroundColor: BUYER_THEME.pageBg,
                          border: `1px solid ${BUYER_THEME.border}`,
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ flex: "1 1 180px" }}>
                          <div style={{ fontWeight: "bold", fontSize: "13px", color: BUYER_THEME.primaryDark }}>
                            {souvenir.title}
                          </div>
                          <div style={{ fontSize: "11.5px", color: BUYER_THEME.muted }}>
                            {souvenir.artisan_name} • LKR {finalPrice.toLocaleString()} each
                          </div>
                        </div>

                        {/* Quantity +/- Controls */}
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(souvenir.id, -1)}
                            style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "7px",
                              border: `1px solid ${BUYER_THEME.border}`,
                              backgroundColor: "#ffffff",
                              color: BUYER_THEME.primaryDark,
                              fontWeight: "bold",
                              cursor: "pointer",
                            }}
                          >
                            −
                          </button>
                          <span
                            style={{
                              minWidth: "24px",
                              textAlign: "center",
                              fontWeight: "bold",
                              fontSize: "13px",
                            }}
                          >
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(souvenir.id, 1)}
                            style={{
                              width: "28px",
                              height: "28px",
                              borderRadius: "7px",
                              border: `1px solid ${BUYER_THEME.border}`,
                              backgroundColor: "#ffffff",
                              color: BUYER_THEME.primaryDark,
                              fontWeight: "bold",
                              cursor: "pointer",
                            }}
                          >
                            +
                          </button>
                        </div>

                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontWeight: "bold", fontSize: "13px", color: BUYER_THEME.primaryDark }}>
                            LKR {lineTotal.toLocaleString()}
                          </div>
                          <button
                            type="button"
                            onClick={() => removeCartItem(souvenir.id)}
                            style={{
                              background: "none",
                              border: "none",
                              color: "#dc2626",
                              fontSize: "11px",
                              fontWeight: "bold",
                              textDecoration: "underline",
                              cursor: "pointer",
                              padding: 0,
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Hotel Delivery & Payment Form inside Cart Pop-up */}
                <form
                  onSubmit={handleCartCheckoutSubmit}
                  style={{
                    borderTop: `1px solid ${BUYER_THEME.border}`,
                    paddingTop: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <div style={{ fontWeight: "bold", fontSize: "13px", color: BUYER_THEME.primaryDark }}>
                    Hotel Delivery &amp; Payment Details
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Your Full Name *"
                      value={cartTouristName}
                      onChange={(e) => setCartTouristName(e.target.value)}
                      style={compactInputStyle}
                    />
                    <input
                      type="text"
                      placeholder="WhatsApp / Phone *"
                      value={cartTouristContact}
                      onChange={(e) => setCartTouristContact(e.target.value)}
                      style={compactInputStyle}
                    />
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Hotel / Resort Name in Sri Lanka *"
                      value={cartHotelName}
                      onChange={(e) => setCartHotelName(e.target.value)}
                      style={compactInputStyle}
                    />
                    <input
                      type="text"
                      placeholder="Room No."
                      value={cartRoomNumber}
                      onChange={(e) => setCartRoomNumber(e.target.value)}
                      style={compactInputStyle}
                    />
                  </div>

                  <input
                    type="text"
                    placeholder="Delivery instructions (optional)"
                    value={cartDeliveryNotes}
                    onChange={(e) => setCartDeliveryNotes(e.target.value)}
                    style={compactInputStyle}
                  />

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginTop: "2px" }}>
                    <button
                      type="button"
                      onClick={() => setCartPaymentMethod("hotel_cod")}
                      style={{
                        padding: "8px",
                        borderRadius: "8px",
                        border:
                          cartPaymentMethod === "hotel_cod"
                            ? `2px solid ${BUYER_THEME.primaryDark}`
                            : "1px solid #cbd5e1",
                        backgroundColor:
                          cartPaymentMethod === "hotel_cod" ? BUYER_THEME.accentSoft : "#f8fafc",
                        color: BUYER_THEME.primaryDark,
                        fontWeight: "bold",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      Pay on Hotel Delivery
                    </button>
                    <button
                      type="button"
                      onClick={() => setCartPaymentMethod("card")}
                      style={{
                        padding: "8px",
                        borderRadius: "8px",
                        border:
                          cartPaymentMethod === "card"
                            ? `2px solid ${BUYER_THEME.primaryDark}`
                            : "1px solid #cbd5e1",
                        backgroundColor:
                          cartPaymentMethod === "card" ? BUYER_THEME.accentSoft : "#f8fafc",
                        color: BUYER_THEME.primaryDark,
                        fontWeight: "bold",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      Card Payment
                    </button>
                  </div>

                  {cartPaymentMethod === "card" && (
                    <div
                      style={{
                        backgroundColor: "#f8fafc",
                        border: "1px solid #cbd5e1",
                        borderRadius: "9px",
                        padding: "9px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "7px",
                      }}
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Card Number (e.g. 4532 0151 1283 0366)"
                        value={cartCardNumber}
                        onChange={(e) => setCartCardNumber(formatCardNumber(e.target.value))}
                        style={compactInputStyle}
                      />
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="Expiry (MM/YY)"
                          value={cartCardExpiry}
                          onChange={(e) => setCartCardExpiry(formatExpiry(e.target.value))}
                          style={compactInputStyle}
                        />
                        <input
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          placeholder="CVV"
                          value={cartCardCvv}
                          onChange={(e) =>
                            setCartCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))
                          }
                          style={compactInputStyle}
                        />
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="cm-btn"
                    disabled={placingCartOrders}
                    style={{
                      marginTop: "4px",
                      padding: "11px",
                      borderRadius: "9px",
                      border: "none",
                      backgroundColor: BUYER_THEME.primaryDark,
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "13.5px",
                      cursor: "pointer",
                    }}
                  >
                    {placingCartOrders
                      ? "Processing Order..."
                      : `Complete Payment & Order — LKR ${cartSubtotalLkr.toLocaleString()}`}
                  </button>
                </form>
              </>
            )}

            {cartCheckoutMsg && (
              <p style={{ marginTop: "10px", fontSize: "12.5px", fontWeight: "bold", color: "#15803d" }}>
                {cartCheckoutMsg}
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Separate Analytics Window Modal (Seller & Admin - 10-year range, Daily/Weekly/Monthly, Bar/Line/Pie)
  function renderAnalyticsModal() {
    if (!showAnalyticsModal || !profile || (profile.role !== "seller" && profile.role !== "admin")) {
      return null;
    }

    const metricLabelMap: Record<"revenue" | "profit" | "payout" | "sales", string> = {
      revenue: "Revenue (LKR)",
      profit: "Net Profit (LKR)",
      payout: profile.role === "seller" ? "Seller Payout (LKR)" : "Gross Volume (LKR)",
      sales: "Units Sold",
    };

    const getBucketMetricValue = (b: AnalyticsBucket): number => {
      if (analyticsMetric === "sales") return b.salesCount;
      if (analyticsMetric === "profit") return Math.round(b.profit);
      if (analyticsMetric === "payout") return Math.round(b.payout);
      return Math.round(b.revenue);
    };

    const chartPoints = analyticsData.series;
    const maxVal = Math.max(1, ...chartPoints.map((p) => getBucketMetricValue(p)));

    // SVG Line / Bar geometry
    const svgW = 620;
    const svgH = 220;
    const padL = 48;
    const padR = 20;
    const padT = 18;
    const padB = 34;
    const plotW = svgW - padL - padR;
    const plotH = svgH - padT - padB;

    const coords = chartPoints.map((pt, idx) => {
      const val = getBucketMetricValue(pt);
      const x =
        chartPoints.length === 1
          ? padL + plotW / 2
          : padL + (idx / (chartPoints.length - 1)) * plotW;
      const y = padT + plotH - (val / maxVal) * plotH;
      return { x, y, val, label: pt.label };
    });

    const linePath = coords
      .map((c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`)
      .join(" ");

    const areaPath =
      coords.length > 0
        ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(
            1
          )} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`
        : "";

    // Pie chart slices
    const pieColors = ["#0284c7", "#16a34a", "#eab308", "#8b5cf6", "#ec4899", "#06b6d4"];
    const pieTotal = Math.max(
      1,
      analyticsData.categoryBreakdown.reduce((s, c) => s + c.value, 0)
    );
    let cumulativeDeg = 0;
    const pieSlices = analyticsData.categoryBreakdown.map((item, idx) => {
      const deg = (item.value / pieTotal) * 360;
      const startDeg = cumulativeDeg;
      cumulativeDeg += deg;
      return {
        ...item,
        color: pieColors[idx % pieColors.length],
        startDeg,
        endDeg: cumulativeDeg,
        pct: Math.round((item.value / pieTotal) * 100),
      };
    });

    function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
      const rad = ((angleDeg - 90) * Math.PI) / 180;
      return {
        x: cx + r * Math.cos(rad),
        y: cy + r * Math.sin(rad),
      };
    }

    function describePieSlice(cx: number, cy: number, r: number, startAngle: number, endAngle: number) {
      if (endAngle - startAngle >= 359.9) {
        return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
      }
      const start = polarToCartesian(cx, cy, r, endAngle);
      const end = polarToCartesian(cx, cy, r, startAngle);
      const largeArc = endAngle - startAngle > 180 ? 1 : 0;
      return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(
        2
      )} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
    }

    return (
      <div
        onClick={() => setShowAnalyticsModal(false)}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.75)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "14px",
          zIndex: 92,
          overflowY: "auto",
        }}
      >
        <div
          className="cm-modal-pop"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "820px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: "2px solid #0f5278",
            overflow: "hidden",
            boxShadow: "0 24px 56px rgba(0, 0, 0, 0.38)",
            margin: "auto",
          }}
        >
          {/* Analytics Window Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #0f5278 0%, #0284c7 100%)",
              color: "#ffffff",
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div style={{ fontSize: "17px", fontWeight: "bold" }}>
                📊 {profile.role === "admin" ? "Admin" : "Seller"} Performance Analytics Studio
              </div>
              <div style={{ fontSize: "11.5px", color: "#bae6fd" }}>
                Sales, Revenue, Profit &amp; Payout • Up to 10-Year Calendar Range (
                {analyticsData.minAllowedIso} to {analyticsData.maxAllowedIso})
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowAnalyticsModal(false)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: "#0f5278",
                borderRadius: "8px",
                padding: "6px 11px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕ Close
            </button>
          </div>

          <div style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}>
            {/* Top KPI Summary Cards: Sales, Revenue, Profit, Payout */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                gap: "10px",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  backgroundColor: "#f0f9ff",
                  border: "1px solid #bae6fd",
                  borderRadius: "10px",
                  padding: "10px 12px",
                }}
              >
                <div style={{ fontSize: "11px", color: "#0369a1", fontWeight: "bold" }}>
                  TOTAL SALES (UNITS)
                </div>
                <div style={{ fontSize: "19px", fontWeight: "bold", color: "#0f5278" }}>
                  {analyticsData.totals.salesCount.toLocaleString()}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#f0fdf4",
                  border: "1px solid #86efac",
                  borderRadius: "10px",
                  padding: "10px 12px",
                }}
              >
                <div style={{ fontSize: "11px", color: "#15803d", fontWeight: "bold" }}>
                  REVENUE
                </div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: "#14532d" }}>
                  LKR {Math.round(analyticsData.totals.revenue).toLocaleString()}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#fefce8",
                  border: "1px solid #fde047",
                  borderRadius: "10px",
                  padding: "10px 12px",
                }}
              >
                <div style={{ fontSize: "11px", color: "#854d0e", fontWeight: "bold" }}>
                  NET PROFIT
                </div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: "#713f12" }}>
                  LKR {Math.round(analyticsData.totals.profit).toLocaleString()}
                </div>
              </div>

              <div
                style={{
                  backgroundColor: "#eef2ff",
                  border: "1px solid #c7d2fe",
                  borderRadius: "10px",
                  padding: "10px 12px",
                }}
              >
                <div style={{ fontSize: "11px", color: "#4338ca", fontWeight: "bold" }}>
                  {profile.role === "seller" ? "SELLER PAYOUT" : "GROSS VOLUME"}
                </div>
                <div style={{ fontSize: "18px", fontWeight: "bold", color: "#312e81" }}>
                  LKR {Math.round(analyticsData.totals.payout).toLocaleString()}
                </div>
              </div>
            </div>

            {/* Controls: Calendar Range (Up to 10 Years) + Daily/Weekly/Monthly + Metric + Graph Type */}
            <div
              style={{
                backgroundColor: "#f8fafc",
                border: "1px solid #cbd5e1",
                borderRadius: "12px",
                padding: "12px",
                marginBottom: "14px",
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <label style={{ fontSize: "12px", fontWeight: "bold", color: "#0f5278" }}>
                    From:{" "}
                    <input
                      type="date"
                      min={analyticsData.minAllowedIso}
                      max={analyticsEndDate || analyticsData.maxAllowedIso}
                      value={analyticsStartDate}
                      onChange={(e) => setAnalyticsStartDate(e.target.value)}
                      style={compactInputStyle}
                    />
                  </label>
                  <label style={{ fontSize: "12px", fontWeight: "bold", color: "#0f5278" }}>
                    To:{" "}
                    <input
                      type="date"
                      min={analyticsStartDate || analyticsData.minAllowedIso}
                      max={analyticsData.maxAllowedIso}
                      value={analyticsEndDate}
                      onChange={(e) => setAnalyticsEndDate(e.target.value)}
                      style={compactInputStyle}
                    />
                  </label>
                </div>

                {/* Quick 10-Year / Preset Range Buttons */}
                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                  {[
                    { label: "30D", days: 30 },
                    { label: "1Y", days: 365 },
                    { label: "5Y", days: 365 * 5 },
                    { label: "10Y", days: 365 * 10 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        const endD = new Date();
                        const startD = new Date();
                        startD.setDate(startD.getDate() - preset.days);
                        setAnalyticsStartDate(toIsoDateInput(startD));
                        setAnalyticsEndDate(toIsoDateInput(endD));
                      }}
                      style={{
                        padding: "4px 9px",
                        borderRadius: "7px",
                        border: "1px solid #94a3b8",
                        backgroundColor: "#ffffff",
                        color: "#0f5278",
                        fontWeight: "bold",
                        fontSize: "11px",
                        cursor: "pointer",
                      }}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "10px",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                {/* Daily / Weekly / Monthly */}
                <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: "bold", color: "#334155" }}>
                    Trend:
                  </span>
                  {(["daily", "weekly", "monthly"] as const).map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setAnalyticsCadence(c)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        border:
                          analyticsCadence === c ? "2px solid #0f5278" : "1px solid #cbd5e1",
                        backgroundColor: analyticsCadence === c ? "#e0f2fe" : "#ffffff",
                        color: "#0f5278",
                        fontWeight: "bold",
                        fontSize: "11.5px",
                        cursor: "pointer",
                        textTransform: "capitalize",
                      }}
                    >
                      {c}
                    </button>
                  ))}
                </div>

                {/* Metric Switcher */}
                <div style={{ display: "flex", gap: "5px", alignItems: "center", flexWrap: "wrap" }}>
                  <span style={{ fontSize: "12px", fontWeight: "bold", color: "#334155" }}>
                    Metric:
                  </span>
                  {(["revenue", "profit", "payout", "sales"] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setAnalyticsMetric(m)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        border:
                          analyticsMetric === m ? "2px solid #15803d" : "1px solid #cbd5e1",
                        backgroundColor: analyticsMetric === m ? "#dcfce7" : "#ffffff",
                        color: "#14532d",
                        fontWeight: "bold",
                        fontSize: "11.5px",
                        cursor: "pointer",
                        textTransform: "capitalize",
                      }}
                    >
                      {m}
                    </button>
                  ))}
                </div>

                {/* Chart Type: Line / Bar / Pie */}
                <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                  <span style={{ fontSize: "12px", fontWeight: "bold", color: "#334155" }}>
                    Graph:
                  </span>
                  {(["line", "bar", "pie"] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => setAnalyticsChartType(g)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        border:
                          analyticsChartType === g ? "2px solid #4f46e5" : "1px solid #cbd5e1",
                        backgroundColor: analyticsChartType === g ? "#e0e7ff" : "#ffffff",
                        color: "#312e81",
                        fontWeight: "bold",
                        fontSize: "11.5px",
                        cursor: "pointer",
                        textTransform: "uppercase",
                      }}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Chart Canvas Area */}
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1.5px solid #e2e8f0",
                borderRadius: "12px",
                padding: "14px",
                marginBottom: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "13px",
                  fontWeight: "bold",
                  color: "#0f5278",
                  marginBottom: "8px",
                }}
              >
                {analyticsChartType === "pie"
                  ? "Category Share Breakdown (Pie Chart)"
                  : `${metricLabelMap[analyticsMetric]} — ${analyticsCadence.toUpperCase()} (${
                      analyticsChartType === "line" ? "Up/Down Line" : "Bar Chart"
                    })`}
              </div>

              {analyticsChartType !== "pie" ? (
                chartPoints.length === 0 ? (
                  <div
                    style={{
                      padding: "36px 12px",
                      textAlign: "center",
                      color: "#64748b",
                      fontSize: "13px",
                    }}
                  >
                    No transactions recorded inside the selected date range ({analyticsStartDate} to{" "}
                    {analyticsEndDate}). Try expanding the calendar range or place an order.
                  </div>
                ) : (
                  <svg
                    viewBox={`0 0 ${svgW} ${svgH}`}
                    style={{ width: "100%", height: "auto", display: "block" }}
                  >
                    {/* Horizontal grid lines */}
                    {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                      const yLine = padT + plotH - ratio * plotH;
                      const tickVal = Math.round(maxVal * ratio);
                      return (
                        <g key={ratio}>
                          <line
                            x1={padL}
                            y1={yLine}
                            x2={svgW - padR}
                            y2={yLine}
                            stroke="#e2e8f0"
                            strokeWidth="1"
                          />
                          <text
                            x={padL - 6}
                            y={yLine + 4}
                            textAnchor="end"
                            fontSize="9.5"
                            fill="#64748b"
                          >
                            {tickVal >= 1000 ? `${Math.round(tickVal / 1000)}k` : tickVal}
                          </text>
                        </g>
                      );
                    })}

                    {analyticsChartType === "line" ? (
                      <>
                        {areaPath && <path d={areaPath} fill="rgba(2, 132, 199, 0.14)" />}
                        {linePath && (
                          <path
                            d={linePath}
                            fill="none"
                            stroke="#0284c7"
                            strokeWidth="2.8"
                            strokeLinejoin="round"
                            strokeLinecap="round"
                          />
                        )}
                        {coords.map((c, idx) => (
                          <g key={`${c.label}-${idx}`}>
                            <circle cx={c.x} cy={c.y} r="4.5" fill="#0f5278" />
                            <text
                              x={c.x}
                              y={svgH - 10}
                              textAnchor="middle"
                              fontSize="9"
                              fill="#475569"
                            >
                              {c.label}
                            </text>
                          </g>
                        ))}
                      </>
                    ) : (
                      coords.map((c, idx) => {
                        const barWidth = Math.max(
                          14,
                          Math.min(44, (plotW / Math.max(1, coords.length)) * 0.58)
                        );
                        const barH = Math.max(2, padT + plotH - c.y);
                        return (
                          <g key={`${c.label}-${idx}`}>
                            <rect
                              x={c.x - barWidth / 2}
                              y={c.y}
                              width={barWidth}
                              height={barH}
                              rx="4"
                              fill="#0284c7"
                            />
                            <text
                              x={c.x}
                              y={svgH - 10}
                              textAnchor="middle"
                              fontSize="9"
                              fill="#475569"
                            >
                              {c.label}
                            </text>
                          </g>
                        );
                      })
                    )}
                  </svg>
                )
              ) : pieSlices.length === 0 ? (
                <div
                  style={{
                    padding: "36px 12px",
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: "13px",
                  }}
                >
                  No order category data available for this date window.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: "24px",
                    flexWrap: "wrap",
                  }}
                >
                  <svg viewBox="0 0 220 220" style={{ width: "200px", height: "200px" }}>
                    {pieSlices.map((sl) => (
                      <path
                        key={sl.name}
                        d={describePieSlice(110, 110, 92, sl.startDeg, sl.endDeg)}
                        fill={sl.color}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    ))}
                  </svg>

                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {pieSlices.map((sl) => (
                      <div
                        key={sl.name}
                        style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12.5px" }}
                      >
                        <span
                          style={{
                            width: "12px",
                            height: "12px",
                            borderRadius: "3px",
                            backgroundColor: sl.color,
                            display: "inline-block",
                          }}
                        />
                        <strong>{sl.name}:</strong>
                        <span>
                          LKR {Math.round(sl.value).toLocaleString()} ({sl.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Period Breakdown Table */}
            {chartPoints.length > 0 && (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "12px",
                    textAlign: "left",
                  }}
                >
                  <thead>
                    <tr style={{ backgroundColor: "#f1f5f9", color: "#0f5278" }}>
                      <th style={{ padding: "8px", borderBottom: "1px solid #cbd5e1" }}>Period</th>
                      <th style={{ padding: "8px", borderBottom: "1px solid #cbd5e1" }}>Sales</th>
                      <th style={{ padding: "8px", borderBottom: "1px solid #cbd5e1" }}>Revenue</th>
                      <th style={{ padding: "8px", borderBottom: "1px solid #cbd5e1" }}>Profit</th>
                      <th style={{ padding: "8px", borderBottom: "1px solid #cbd5e1" }}>
                        {profile.role === "seller" ? "Payout" : "Volume"}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {chartPoints.map((row) => (
                      <tr key={row.key}>
                        <td style={{ padding: "7px 8px", borderBottom: "1px solid #e2e8f0" }}>
                          <strong>{row.label}</strong>
                        </td>
                        <td style={{ padding: "7px 8px", borderBottom: "1px solid #e2e8f0" }}>
                          {row.salesCount}
                        </td>
                        <td style={{ padding: "7px 8px", borderBottom: "1px solid #e2e8f0" }}>
                          LKR {Math.round(row.revenue).toLocaleString()}
                        </td>
                        <td style={{ padding: "7px 8px", borderBottom: "1px solid #e2e8f0" }}>
                          LKR {Math.round(row.profit).toLocaleString()}
                        </td>
                        <td style={{ padding: "7px 8px", borderBottom: "1px solid #e2e8f0" }}>
                          LKR {Math.round(row.payout).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Daraz-style Product Detail Pop-up Modal (with Quantity +/- & Add to Cart / Order)
  function renderProductDetailModal() {
    if (!detailModalItem) return null;

    const slides: SlideMediaItem[] = [];
    (detailModalItem.image_urls || []).forEach((url, idx) => {
      slides.push({
        type: "image",
        url,
        label: idx === 0 ? "Cover Photo" : `Photo ${idx + 1}`,
      });
    });
    if (detailModalItem.video_url) {
      slides.push({
        type: "video",
        url: detailModalItem.video_url,
        label: "Video",
      });
    }

    const safeSlideIdx =
      slides.length > 0 ? Math.max(0, Math.min(slideIndex, slides.length - 1)) : 0;
    const activeSlide = slides[safeSlideIdx] || null;

    const { finalPrice, hasDiscount, discountPercent } = getEffectivePrice(detailModalItem);
    const stat = ratingStatsMap[detailModalItem.id];
    const itemReviews = stat?.items || [];
    const sellerTierPlan = getSellerPlanForItem(detailModalItem);

    return (
      <div
        onClick={() => setDetailModalItem(null)}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "14px",
          zIndex: 90,
          overflowY: "auto",
        }}
      >
        <div
          className="cm-modal-pop"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "740px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: "2px solid #0284c7",
            overflow: "hidden",
            boxShadow: "0 24px 54px rgba(0, 0, 0, 0.35)",
            margin: "auto",
          }}
        >
          <div
            style={{
              background: "linear-gradient(135deg, #0f5278 0%, #0284c7 100%)",
              color: "#ffffff",
              padding: "12px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              gap: "10px",
            }}
          >
            <div>
              <div style={{ fontSize: "11px", color: "#bae6fd", fontWeight: "bold" }}>
                {detailModalItem.category} • {detailModalItem.artisan_name}
                {detailModalItem.origin_city ? ` (${detailModalItem.origin_city})` : ""}
              </div>
              <div style={{ fontSize: "17px", fontWeight: "bold" }}>{detailModalItem.title}</div>
            </div>
            <button
              type="button"
              onClick={() => setDetailModalItem(null)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: "#0f5278",
                borderRadius: "8px",
                padding: "5px 10px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
                gap: "16px",
                marginBottom: "18px",
              }}
            >
              <div>
                <div
                  style={{
                    position: "relative",
                    backgroundColor: "#0f172a",
                    borderRadius: "12px",
                    overflow: "hidden",
                    height: "240px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {activeSlide ? (
                    activeSlide.type === "image" ? (
                      <img
                        src={activeSlide.url}
                        alt={activeSlide.label}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                          display: "block",
                        }}
                      />
                    ) : (
                      <video
                        src={activeSlide.url}
                        controls
                        autoPlay
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          backgroundColor: "#000000",
                        }}
                      />
                    )
                  ) : (
                    <div style={{ color: "#e2e8f0", fontSize: "13px", fontWeight: "bold" }}>
                      {detailModalItem.category}
                    </div>
                  )}

                  {slides.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length)
                        }
                        style={{
                          position: "absolute",
                          left: "8px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          width: "32px",
                          height: "32px",
                          borderRadius: "999px",
                          border: "none",
                          backgroundColor: "rgba(255,255,255,0.88)",
                          color: "#0f5278",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        ‹
                      </button>
                      <button
                        type="button"
                        onClick={() => setSlideIndex((prev) => (prev + 1) % slides.length)}
                        style={{
                          position: "absolute",
                          right: "8px",
                          top: "50%",
                          transform: "translateY(-50%)",
                          width: "32px",
                          height: "32px",
                          borderRadius: "999px",
                          border: "none",
                          backgroundColor: "rgba(255,255,255,0.88)",
                          color: "#0f5278",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        ›
                      </button>
                    </>
                  )}
                </div>

                {slides.length > 1 && (
                  <div style={{ display: "flex", gap: "7px", marginTop: "8px", flexWrap: "wrap" }}>
                    {slides.map((sl, idx) => {
                      const active = idx === safeSlideIdx;
                      return (
                        <button
                          key={`${sl.url}-${idx}`}
                          type="button"
                          onClick={() => setSlideIndex(idx)}
                          style={{
                            padding: "3px",
                            borderRadius: "8px",
                            border: active ? "2px solid #0284c7" : "1px solid #cbd5e1",
                            backgroundColor: active ? "#e0f2fe" : "#ffffff",
                            cursor: "pointer",
                          }}
                        >
                          {sl.type === "image" ? (
                            <img
                              src={sl.url}
                              alt={sl.label}
                              style={{
                                width: "42px",
                                height: "42px",
                                objectFit: "cover",
                                borderRadius: "5px",
                                display: "block",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "42px",
                                height: "42px",
                                borderRadius: "5px",
                                backgroundColor: "#0f172a",
                                color: "#fde047",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "11px",
                                fontWeight: "bold",
                              }}
                            >
                              ▶ VID
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "8px" }}>
                    {detailModalItem.is_verified ? (
                      <span className="cm-verified-badge">
                        <span className="cm-pulse-dot" />
                        Verified Artisan Item
                      </span>
                    ) : (
                      <span className="cm-pending-badge">Pending Approval</span>
                    )}
                    {renderSellerTierBadge(sellerTierPlan)}
                    {hasDiscount && (
                      <span className="cm-discount-badge">{discountPercent}% OFF</span>
                    )}
                    {detailModalItem.offer_label && (
                      <span className="cm-offer-badge">★ {detailModalItem.offer_label}</span>
                    )}
                  </div>

                  <div style={{ marginBottom: "10px" }}>
                    <span style={{ fontSize: "22px", fontWeight: "bold", color: "#0f5278" }}>
                      LKR {finalPrice.toLocaleString()}
                    </span>
                    {hasDiscount && (
                      <span
                        style={{
                          marginLeft: "8px",
                          fontSize: "13.5px",
                          color: "#64748b",
                          textDecoration: "line-through",
                        }}
                      >
                        LKR {detailModalItem.price.toLocaleString()}
                      </span>
                    )}
                  </div>

                  <div
                    style={{
                      fontSize: "12.5px",
                      color: "#854d0e",
                      backgroundColor: "#fef9c3",
                      border: "1px solid #fde047",
                      borderRadius: "8px",
                      padding: "6px 10px",
                      marginBottom: "10px",
                      fontWeight: "bold",
                    }}
                  >
                    {stat && stat.count > 0
                      ? `${renderStarsString(stat.avg)} ${stat.avg.toFixed(1)} / 5 (${
                          stat.count
                        } customer ${stat.count === 1 ? "review" : "reviews"})`
                      : "☆ No customer ratings yet"}
                  </div>

                  <div style={{ fontSize: "12px", color: "#475569", marginBottom: "8px" }}>
                    Available Stock: <strong>{detailModalItem.stock_qty}</strong> •{" "}
                    {detailModalItem.hotel_delivery
                      ? "Direct Hotel Delivery Available"
                      : "Pickup / Arrangement"}
                  </div>

                  <div
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "10px 12px",
                      fontSize: "13px",
                      lineHeight: "1.55",
                      color: "#1e293b",
                      marginBottom: "12px",
                    }}
                  >
                    {detailModalItem.description ||
                      "Authentic Sri Lankan craft item prepared by a local maker."}
                  </div>
                </div>

                {session && profile?.role === "buyer" ? (
                  <div style={{ display: "flex", gap: "8px" }}>
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => {
                        addItemToCart(detailModalItem, 1);
                        setDetailModalItem(null);
                        openCartPopUpModal();
                      }}
                      style={{
                        flex: 1,
                        padding: "11px",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: BUYER_THEME.primaryDark,
                        color: "#ffffff",
                        fontWeight: "bold",
                        fontSize: "13px",
                        cursor: "pointer",
                      }}
                    >
                      🛒 Add to Cart &amp; Checkout
                    </button>
                  </div>
                ) : !session ? (
                  <button
                    type="button"
                    className="cm-btn"
                    onClick={() => {
                      setDetailModalItem(null);
                      openAuth("login", "buyer");
                    }}
                    style={{
                      width: "100%",
                      padding: "11px",
                      borderRadius: "10px",
                      border: "none",
                      backgroundColor: "#0f5278",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "13.5px",
                      cursor: "pointer",
                    }}
                  >
                    Sign In to Buy This Item
                  </button>
                ) : null}
              </div>
            </div>

            <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
              <h4 style={{ margin: "0 0 10px", color: "#0f5278", fontSize: "15px" }}>
                Customer Reviews ({itemReviews.length})
              </h4>

              {itemReviews.length === 0 ? (
                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px dashed #cbd5e1",
                    borderRadius: "10px",
                    padding: "14px",
                    textAlign: "center",
                    fontSize: "12.5px",
                    color: "#475569",
                  }}
                >
                  No customer reviews yet for this product.
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {itemReviews.map((rev) => (
                    <div
                      key={rev.id}
                      style={{
                        backgroundColor: "#fefce8",
                        border: "1px solid #fde047",
                        borderRadius: "11px",
                        padding: "11px 13px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: "6px",
                          marginBottom: "5px",
                        }}
                      >
                        <strong style={{ fontSize: "13px", color: "#0f5278" }}>
                          {rev.buyer_name}
                        </strong>
                        <span style={{ color: "#eab308", fontSize: "13.5px", fontWeight: "bold" }}>
                          {renderStarsString(rev.rating)} ({rev.rating}/5)
                        </span>
                      </div>
                      {rev.comment && (
                        <p style={{ margin: 0, fontSize: "12.5px", color: "#1e293b" }}>
                          {rev.comment}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  function renderSellerEditProductModal() {
    if (!editingProduct) return null;

    return (
      <div
        onClick={() => setEditingProduct(null)}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.68)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          zIndex: 88,
          overflowY: "auto",
        }}
      >
        <div
          className="cm-modal-pop"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "520px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: "2px solid #0f5278",
            overflow: "hidden",
            boxShadow: "0 22px 48px rgba(0,0,0,0.32)",
            margin: "auto",
          }}
        >
          <div
            style={{
              backgroundColor: "#0f5278",
              color: "#ffffff",
              padding: "13px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: "bold", fontSize: "15.5px" }}>
                Edit Product (Requires Admin Approval)
              </div>
              <div style={{ fontSize: "11.5px", color: "#bae6fd" }}>
                Saved edits move the item to Pending until Admin approves
              </div>
            </div>
            <button
              type="button"
              onClick={() => setEditingProduct(null)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: "#0f5278",
                borderRadius: "7px",
                padding: "4px 9px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={handleSaveEditedProduct}
            style={{
              padding: "16px 18px",
              maxHeight: "78vh",
              overflowY: "auto",
              display: "flex",
              flexDirection: "column",
              gap: "9px",
            }}
          >
            <input
              type="text"
              placeholder="Product Title"
              value={editProdTitle}
              onChange={(e) => setEditProdTitle(e.target.value)}
              style={compactInputStyle}
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <select
                value={editProdCategory}
                onChange={(e) => setEditProdCategory(e.target.value)}
                style={compactInputStyle}
              >
                {ALL_CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Origin City"
                value={editProdCity}
                onChange={(e) => setEditProdCity(e.target.value)}
                style={compactInputStyle}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
              <input
                type="number"
                placeholder="Price (LKR)"
                value={editProdPrice}
                onChange={(e) => setEditProdPrice(e.target.value)}
                style={compactInputStyle}
              />
              <input
                type="number"
                placeholder="Stock Qty"
                value={editProdStock}
                onChange={(e) => setEditProdStock(e.target.value)}
                style={compactInputStyle}
              />
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "110px 1fr", gap: "8px" }}>
              <input
                type="number"
                min="0"
                max="90"
                placeholder="Discount %"
                value={editProdDiscount}
                onChange={(e) => setEditProdDiscount(e.target.value)}
                style={compactInputStyle}
              />
              <input
                type="text"
                placeholder="Special Offer Tag"
                value={editProdOffer}
                onChange={(e) => setEditProdOffer(e.target.value)}
                style={compactInputStyle}
              />
            </div>

            <textarea
              rows={2}
              placeholder="Product Description..."
              value={editProdDesc}
              onChange={(e) => setEditProdDesc(e.target.value)}
              style={compactInputStyle}
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", fontSize: "12px" }}>
              <label style={{ fontWeight: "bold", color: "#0f5278" }}>
                Add / Replace Photos:
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setEditNewImageFiles(e.target.files)}
                  style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
                />
              </label>

              <label style={{ fontWeight: "bold", color: "#0f5278" }}>
                Replace Video (optional):
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setEditNewVideoFile(e.target.files?.[0] || null)}
                  style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
                />
              </label>
            </div>

            <button
              type="submit"
              className="cm-btn"
              disabled={savingEditProduct}
              style={{
                padding: "10px",
                borderRadius: "9px",
                border: "none",
                backgroundColor: "#0f5278",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              {savingEditProduct ? "Saving Edit..." : "Save Edit & Request Admin Approval"}
            </button>

            {editProdMsg && (
              <p
                style={{
                  margin: 0,
                  fontSize: "12px",
                  fontWeight: "bold",
                  color:
                    editProdMsg.startsWith("Error") || editProdMsg.startsWith("Database")
                      ? "#991b1b"
                      : "#15803d",
                }}
              >
                {editProdMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  function renderWriteReviewModal() {
    if (!reviewingOrder) return null;

    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.65)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          zIndex: 85,
          overflowY: "auto",
        }}
      >
        <div
          className="cm-modal-pop"
          style={{
            width: "100%",
            maxWidth: "470px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: `2px solid ${BUYER_THEME.primaryDark}`,
            overflow: "hidden",
            boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
            margin: "auto",
          }}
        >
          <div
            style={{
              backgroundColor: BUYER_THEME.primaryDark,
              color: "#ffffff",
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: "bold", fontSize: "15.5px" }}>Rate &amp; Review Order</div>
              <div style={{ fontSize: "12px", opacity: 0.9 }}>{reviewingOrder.item_title}</div>
            </div>
            <button
              type="button"
              onClick={() => setReviewingOrder(null)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: BUYER_THEME.primaryDark,
                borderRadius: "7px",
                padding: "4px 9px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <form
            onSubmit={handleSubmitProductReview}
            style={{
              padding: "16px 18px",
              display: "flex",
              flexDirection: "column",
              gap: "11px",
            }}
          >
            <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  style={{
                    fontSize: "22px",
                    padding: "5px 9px",
                    borderRadius: "8px",
                    border: reviewRating >= star ? "2px solid #eab308" : "1px solid #cbd5e1",
                    backgroundColor: reviewRating >= star ? "#fef9c3" : "#f8fafc",
                    color: reviewRating >= star ? "#eab308" : "#94a3b8",
                    cursor: "pointer",
                  }}
                >
                  ★
                </button>
              ))}
              <span style={{ fontWeight: "bold", fontSize: "13px" }}>{reviewRating} / 5</span>
            </div>

            <textarea
              rows={3}
              placeholder="Write your review..."
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              style={compactInputStyle}
            />

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", fontSize: "12px" }}>
              <label style={{ fontWeight: "bold" }}>
                Photos (up to 3):
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setReviewImageFiles(e.target.files)}
                  style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
                />
              </label>
              <label style={{ fontWeight: "bold" }}>
                Video (optional):
                <input
                  type="file"
                  accept="video/*"
                  onChange={(e) => setReviewVideoFile(e.target.files?.[0] || null)}
                  style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
                />
              </label>
            </div>

            <button
              type="submit"
              className="cm-btn"
              disabled={submittingReview}
              style={{
                padding: "10px",
                borderRadius: "9px",
                border: "none",
                backgroundColor: BUYER_THEME.primaryDark,
                color: "#ffffff",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {submittingReview ? "Uploading Review..." : "Submit Review"}
            </button>

            {reviewStatusMsg && (
              <p style={{ margin: 0, fontSize: "12.5px", fontWeight: "bold", color: "#15803d" }}>
                {reviewStatusMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  function renderSubscriptionPlansGrid(currentTier?: SubscriptionTierId | null) {
    return (
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            gap: "8px",
            marginBottom: "16px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: billingCycle === "monthly" ? "2px solid #0f5278" : "1px solid #cbd5e1",
              backgroundColor: billingCycle === "monthly" ? "#0f5278" : "#ffffff",
              color: billingCycle === "monthly" ? "#ffffff" : "#334155",
              fontWeight: "bold",
              fontSize: "12.5px",
              cursor: "pointer",
            }}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("annual")}
            style={{
              padding: "8px 16px",
              borderRadius: "999px",
              border: billingCycle === "annual" ? "2px solid #15803d" : "1px solid #cbd5e1",
              backgroundColor: billingCycle === "annual" ? "#dcfce7" : "#ffffff",
              color: billingCycle === "annual" ? "#14532d" : "#334155",
              fontWeight: "bold",
              fontSize: "12.5px",
              cursor: "pointer",
            }}
          >
            Annual Plan (Save 10% – 25%)
          </button>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
            gap: "12px",
          }}
        >
          {SUBSCRIPTION_PLANS.map((plan) => {
            const isCurrent = currentTier === plan.id;
            const discountedMonthly = Math.round(
              plan.monthlyPrice * (1 - plan.annualDiscountPercent / 100)
            );
            const annualTotal = discountedMonthly * 12;

            return (
              <div
                key={plan.id}
                className="cm-card"
                style={{
                  backgroundColor: plan.theme.pageBg,
                  border: `2px solid ${plan.theme.border}`,
                  borderRadius: "14px",
                  padding: "14px",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "6px",
                      marginBottom: "8px",
                    }}
                  >
                    <span
                      style={{
                        backgroundColor: plan.theme.primaryDark,
                        color: "#ffffff",
                        fontSize: "11.5px",
                        fontWeight: "bold",
                        padding: "4px 10px",
                        borderRadius: "999px",
                      }}
                    >
                      {plan.badgeIcon} {plan.name}
                    </span>
                    {isCurrent && (
                      <span
                        style={{
                          backgroundColor: "#dcfce7",
                          color: "#14532d",
                          fontSize: "10.5px",
                          fontWeight: "bold",
                          padding: "2px 8px",
                          borderRadius: "999px",
                        }}
                      >
                        Active
                      </span>
                    )}
                  </div>

                  {billingCycle === "monthly" ? (
                    <div style={{ marginBottom: "8px" }}>
                      <div
                        style={{
                          fontSize: "21px",
                          fontWeight: "bold",
                          color: plan.theme.primaryDark,
                        }}
                      >
                        LKR {plan.monthlyPrice.toLocaleString()}
                        <span style={{ fontSize: "12px", fontWeight: "normal" }}> / month</span>
                      </div>
                    </div>
                  ) : (
                    <div style={{ marginBottom: "8px" }}>
                      <div
                        style={{
                          fontSize: "20px",
                          fontWeight: "bold",
                          color: plan.theme.primaryDark,
                        }}
                      >
                        LKR {discountedMonthly.toLocaleString()}
                        <span style={{ fontSize: "11.5px", fontWeight: "normal" }}> / mo</span>
                      </div>
                      <div style={{ fontSize: "11px", color: plan.theme.muted, fontWeight: "bold" }}>
                        LKR {annualTotal.toLocaleString()}/yr ({plan.annualDiscountPercent}% OFF)
                      </div>
                    </div>
                  )}

                  <ul
                    style={{
                      margin: "0 0 12px",
                      paddingLeft: "16px",
                      fontSize: "11.5px",
                      color: plan.theme.text,
                      lineHeight: "1.55",
                    }}
                  >
                    {plan.specialBenefits.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => openPlanPaymentModal(plan)}
                  style={{
                    width: "100%",
                    padding: "9px 10px",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: plan.theme.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  {isCurrent ? `Renew / Switch (${plan.name})` : `Pay & Activate ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  function renderPlanPaymentModal() {
    if (!checkoutPlan) return null;
    const totalDue = getPlanAmount(checkoutPlan, billingCycle);
    const cardBrand = detectCardBrand(cardNumber);

    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.65)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          zIndex: 80,
          overflowY: "auto",
        }}
      >
        <div
          className="cm-modal-pop"
          style={{
            width: "100%",
            maxWidth: "490px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            border: `2px solid ${checkoutPlan.theme.border}`,
            overflow: "hidden",
            boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
            margin: "auto",
          }}
        >
          <div
            style={{
              backgroundColor: checkoutPlan.theme.primaryDark,
              color: "#ffffff",
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <div>
              <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                {checkoutPlan.badgeIcon} {checkoutPlan.name}
              </div>
              <div style={{ fontSize: "12.5px", opacity: 0.92 }}>
                Total Payable: <strong>LKR {totalDue.toLocaleString()}</strong>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setCheckoutPlan(null)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: checkoutPlan.theme.primaryDark,
                borderRadius: "7px",
                padding: "4px 9px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>

          <div style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "14px" }}>
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("bank_slip");
                  setCardStep("details");
                  setPaymentMsg("");
                }}
                style={{
                  padding: "9px",
                  borderRadius: "9px",
                  border:
                    paymentMethod === "bank_slip"
                      ? `2px solid ${checkoutPlan.theme.primaryDark}`
                      : "1px solid #cbd5e1",
                  backgroundColor:
                    paymentMethod === "bank_slip" ? checkoutPlan.theme.accentSoft : "#f8fafc",
                  color: checkoutPlan.theme.primaryDark,
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Bank Transfer + Slip
              </button>
              <button
                type="button"
                onClick={() => {
                  setPaymentMethod("visa_gateway");
                  setCardStep("details");
                  setPaymentMsg("");
                }}
                style={{
                  padding: "9px",
                  borderRadius: "9px",
                  border:
                    paymentMethod === "visa_gateway"
                      ? `2px solid ${checkoutPlan.theme.primaryDark}`
                      : "1px solid #cbd5e1",
                  backgroundColor:
                    paymentMethod === "visa_gateway" ? checkoutPlan.theme.accentSoft : "#f8fafc",
                  color: checkoutPlan.theme.primaryDark,
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Visa / MasterCard
              </button>
            </div>

            <form
              onSubmit={handleSubmitSubscriptionPayment}
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {paymentMethod === "bank_slip" ? (
                <>
                  <div
                    style={{
                      backgroundColor: checkoutPlan.theme.pageBg,
                      border: `1px solid ${checkoutPlan.theme.border}`,
                      borderRadius: "10px",
                      padding: "10px 12px",
                      fontSize: "12px",
                      color: checkoutPlan.theme.text,
                      lineHeight: "1.6",
                    }}
                  >
                    <div>
                      <strong>Bank:</strong> {BANK_ACCOUNT_DETAILS.bankName}
                    </div>
                    <div>
                      <strong>Account Name:</strong> {BANK_ACCOUNT_DETAILS.accountName}
                    </div>
                    <div>
                      <strong>Account No:</strong> {BANK_ACCOUNT_DETAILS.accountNumber} (
                      {BANK_ACCOUNT_DETAILS.branch})
                    </div>
                  </div>

                  <input
                    type="text"
                    placeholder="Bank Slip / Transfer Reference Number"
                    value={paymentRefNo}
                    onChange={(e) => setPaymentRefNo(e.target.value)}
                    style={compactInputStyle}
                  />

                  <div
                    style={{
                      border: `1.5px dashed ${checkoutPlan.theme.border}`,
                      borderRadius: "10px",
                      padding: "10px",
                      backgroundColor: "#f8fafc",
                    }}
                  >
                    <label
                      style={{
                        display: "block",
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: checkoutPlan.theme.primaryDark,
                      }}
                    >
                      Select Slip (JPG, PNG, or PDF):
                      <input
                        type="file"
                        accept="image/*,application/pdf,.pdf"
                        onChange={(e) => handleSlipFileSelection(e.target.files?.[0] || null)}
                        style={{ display: "block", marginTop: "6px", fontSize: "12px" }}
                      />
                    </label>
                    {slipFile && (
                      <div style={{ marginTop: "6px", fontSize: "11.5px", fontWeight: "bold", color: "#15803d" }}>
                        ✓ {slipFile.name}
                      </div>
                    )}
                  </div>
                </>
              ) : cardStep === "details" ? (
                <>
                  <input
                    type="text"
                    placeholder="Cardholder Name"
                    value={cardHolderName}
                    onChange={(e) => setCardHolderName(e.target.value)}
                    style={compactInputStyle}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="Card Number (e.g. 4532 0151 1283 0366)"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                    style={compactInputStyle}
                  />
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Expiry (MM/YY)"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiry(e.target.value))}
                      style={compactInputStyle}
                    />
                    <input
                      type="password"
                      inputMode="numeric"
                      maxLength={4}
                      placeholder="CVV"
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      style={compactInputStyle}
                    />
                  </div>
                </>
              ) : (
                <div
                  style={{
                    backgroundColor: "#f0f9ff",
                    border: "1.5px solid #0284c7",
                    borderRadius: "12px",
                    padding: "12px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <div style={{ fontWeight: "bold", fontSize: "13px", color: "#0f5278" }}>
                    3D Secure OTP ({cardBrand}) — Enter 6-digit OTP (e.g. 123456)
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="123456"
                    value={cardOtpInput}
                    onChange={(e) => setCardOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    style={compactInputStyle}
                  />
                </div>
              )}

              <button
                type="submit"
                className="cm-btn"
                disabled={submittingPayment}
                style={{
                  padding: "10px",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: checkoutPlan.theme.primaryDark,
                  color: "#ffffff",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                {submittingPayment
                  ? "Processing..."
                  : paymentMethod === "bank_slip"
                  ? "Upload Slip & Send for Admin Verification"
                  : cardStep === "details"
                  ? "Proceed to 3D Secure OTP"
                  : `Confirm & Activate ${checkoutPlan.name}`}
              </button>

              {paymentMsg && (
                <p style={{ margin: 0, fontSize: "12px", fontWeight: "bold", color: "#991b1b" }}>
                  {paymentMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      </div>
    );
  }

  function renderAdminSlipViewerModal() {
    if (!viewingSlipReq) return null;
    const isPdf =
      viewingSlipReq.slip_mime_type === "application/pdf" ||
      viewingSlipReq.slip_url.startsWith("data:application/pdf") ||
      viewingSlipReq.slip_url.toLowerCase().endsWith(".pdf");

    return (
      <div
        onClick={() => setViewingSlipReq(null)}
        style={{
          position: "fixed",
          inset: 0,
          backgroundColor: "rgba(15, 23, 42, 0.72)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "16px",
          zIndex: 95,
        }}
      >
        <div
          className="cm-modal-pop"
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: "620px",
            backgroundColor: "#ffffff",
            borderRadius: "14px",
            border: "2px solid #0284c7",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              backgroundColor: "#0f5278",
              color: "#ffffff",
              padding: "12px 16px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <strong>Payment Slip — {viewingSlipReq.shop_name}</strong>
            <button
              type="button"
              onClick={() => setViewingSlipReq(null)}
              style={{
                border: "none",
                backgroundColor: "#ffffff",
                color: "#0f5278",
                borderRadius: "7px",
                padding: "4px 9px",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              ✕
            </button>
          </div>
          <div style={{ padding: "14px" }}>
            {isPdf ? (
              <iframe
                src={viewingSlipReq.slip_url}
                title="Slip PDF"
                style={{ width: "100%", height: "380px", border: "1px solid #cbd5e1" }}
              />
            ) : (
              <img
                src={viewingSlipReq.slip_url}
                alt="Payment Slip"
                style={{ width: "100%", maxHeight: "400px", objectFit: "contain" }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 1. PUBLIC LANDING PAGE (Categories in 3-col cards + Sri Lanka Memories 2-col grid)
  // =========================================================================
  if (!session) {
    const activeCatObj = landingSelectedCategory
      ? ALL_CATEGORIES.find((c) => c.name === landingSelectedCategory)
      : null;

    const categoryItems = landingSelectedCategory
      ? enrichedSouvenirs.filter(
          (s) => s.is_verified && s.category === landingSelectedCategory
        )
      : [];

    return (
      <div
        ref={containerRef}
        style={{
          minHeight: "100vh",
          backgroundColor: "#f0f9ff",
          fontFamily: "sans-serif",
          color: "#0c3b57",
        }}
      >
        <style>{ANIMATION_STYLES}</style>

        <header
          style={{
            backgroundColor: "#0f5278",
            color: "#ffffff",
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            position: "sticky",
            top: 0,
            zIndex: 10,
            boxShadow: "0 2px 10px rgba(15, 82, 120, 0.25)",
          }}
        >
          <div>
            <div style={{ fontSize: "20px", fontWeight: "bold", letterSpacing: "0.4px" }}>
              CeylonMemo
            </div>
            <div style={{ fontSize: "11px", color: "#bae6fd" }}>
              Sri Lankan Artisan &amp; Hotel Delivery
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px" }}>
            <button
              type="button"
              className="cm-btn"
              onClick={() => openAuth("login", "buyer")}
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "1px solid #7dd3fc",
                backgroundColor: "transparent",
                color: "#ffffff",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Login
            </button>
            <button
              type="button"
              className="cm-btn"
              onClick={() => openAuth("register", "buyer")}
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "none",
                backgroundColor: "#fde047",
                color: "#0f5278",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Register
            </button>
          </div>
        </header>

        <section
          className="cm-hero-bg"
          style={{
            color: "#ffffff",
            padding: "44px 20px",
            textAlign: "center",
          }}
        >
          <div style={{ maxWidth: "740px", margin: "0 auto" }}>
            <span
              className="cm-float"
              style={{
                display: "inline-flex",
                alignItems: "center",
                backgroundColor: "#fef9c3",
                color: "#713f12",
                fontWeight: "bold",
                fontSize: "12px",
                padding: "6px 14px",
                borderRadius: "999px",
                marginBottom: "14px",
              }}
            >
              <span className="cm-pulse-dot" />
              Verified Local Artisans • Direct Hotel Delivery
            </span>

            <h1 className="cm-fade-up" style={{ margin: "0 0 10px", fontSize: "29px", lineHeight: "1.25" }}>
              Take Home Authentic Sri Lankan Craftsmanship Without the Hassle
            </h1>

            <p
              className="cm-fade-up cm-delay-1"
              style={{
                margin: "0 auto 22px",
                maxWidth: "580px",
                fontSize: "14.5px",
                lineHeight: "1.6",
                color: "#e0f2fe",
              }}
            >
              Choose a category below to explore Sri Lankan treasures or leave a keepsake memory of
              your stay in Sri Lanka.
            </p>

            <div
              className="cm-fade-up cm-delay-2"
              style={{ display: "flex", justifyContent: "center", gap: "12px", flexWrap: "wrap" }}
            >
              <button
                type="button"
                className="cm-btn"
                onClick={() => openAuth("register", "buyer")}
                style={{
                  padding: "12px 22px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#fde047",
                  color: "#0f5278",
                  fontWeight: "bold",
                  fontSize: "14.5px",
                  cursor: "pointer",
                }}
              >
                Register as a Buyer
              </button>
              <button
                type="button"
                className="cm-btn"
                onClick={() => openAuth("register", "seller")}
                style={{
                  padding: "12px 22px",
                  borderRadius: "10px",
                  border: "2px solid #e0f2fe",
                  backgroundColor: "rgba(15, 82, 120, 0.55)",
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "14.5px",
                  cursor: "pointer",
                }}
              >
                Become a Seller
              </button>
            </div>
          </div>
        </section>

        <main style={{ maxWidth: "960px", margin: "0 auto", padding: "24px 16px" }}>
          {/* Categories Section: 3 cards per row, no raw product list on landing */}
          <section style={{ marginBottom: "28px" }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
              <div>
                <h2 style={{ margin: 0, color: "#0f5278", fontSize: "20px" }}>
                  {landingSelectedCategory
                    ? `${landingSelectedCategory} — Items`
                    : "Explore Sri Lankan Categories"}
                </h2>
                <div style={{ fontSize: "12.5px", color: "#0284c7", marginTop: "2px" }}>
                  {activeCatObj
                    ? activeCatObj.specialNote
                    : "Click any category card to view its items"}
                </div>
              </div>

              {landingSelectedCategory && (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => setLandingSelectedCategory(null)}
                  style={{
                    padding: "7px 14px",
                    borderRadius: "8px",
                    border: "1px solid #0f5278",
                    backgroundColor: "#ffffff",
                    color: "#0f5278",
                    fontWeight: "bold",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  ← Back to All Categories
                </button>
              )}
            </div>

            {!landingSelectedCategory ? (
              renderThreeColCategoryGrid((catName) => setLandingSelectedCategory(catName))
            ) : categoryItems.length === 0 ? (
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px dashed #7dd3fc",
                  borderRadius: "12px",
                  padding: "24px",
                  textAlign: "center",
                  fontSize: "13px",
                }}
              >
                No verified items listed in <strong>{landingSelectedCategory}</strong> yet.
              </div>
            ) : (
              <div className="cm-compact-grid">
                {categoryItems.map((item) => {
                  const { finalPrice } = getEffectivePrice(item);
                  const sellerTierPlan = getSellerPlanForItem(item);
                  return (
                    <div
                      key={item.id}
                      className="cm-card"
                      onClick={() => openProductDetailModal(item)}
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #bae6fd",
                        borderRadius: "10px",
                        padding: "8px",
                        cursor: "pointer",
                      }}
                    >
                      {item.image_urls?.[0] && (
                        <img
                          src={item.image_urls[0]}
                          alt={item.title}
                          style={{
                            width: "100%",
                            height: "115px",
                            objectFit: "cover",
                            borderRadius: "7px",
                            marginBottom: "6px",
                            display: "block",
                          }}
                        />
                      )}
                      <div style={{ fontWeight: "bold", fontSize: "12.5px", marginBottom: "3px" }}>
                        {item.title}
                      </div>
                      <div style={{ fontWeight: "bold", fontSize: "13px", color: "#0284c7", marginBottom: "3px" }}>
                        LKR {finalPrice.toLocaleString()}
                      </div>
                      <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "4px" }}>
                        {item.artisan_name}
                      </div>
                      {sellerTierPlan && renderSellerTierBadge(sellerTierPlan)}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          <div
            data-scroll-reveal=""
            className="cm-scroll-reveal"
            style={{
              backgroundColor: "#fef9c3",
              border: "1px solid #fde047",
              borderRadius: "12px",
              padding: "12px 16px",
              fontSize: "13px",
              color: "#713f12",
              marginBottom: "22px",
            }}
          >
            <strong>Platform Safety Notice:</strong> {OFF_PLATFORM_NOTICE}
          </div>

          {/* Sri Lanka Keepsake Memories Section (Latest 10 in 2-col grid) */}
          {renderSriLankaKeepsakeSection()}
        </main>

        <footer
          style={{
            backgroundColor: "#0f5278",
            color: "#e0f2fe",
            padding: "22px 18px",
            fontSize: "13px",
          }}
        >
          <div
            style={{
              maxWidth: "860px",
              margin: "0 auto",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: "12px",
            }}
          >
            <div>
              <strong>CeylonMemo</strong> • {CONTACT_INFO.email} • {CONTACT_INFO.phone}
            </div>
            <button
              type="button"
              onClick={() => {
                setIsAdminLogin(true);
                setAuthError("");
                setAuthSuccess("");
                setShowAuthModal(true);
              }}
              style={{
                background: "none",
                border: "none",
                color: "#fde047",
                textDecoration: "underline",
                fontSize: "12.5px",
                cursor: "pointer",
              }}
            >
              Admin Portal
            </button>
          </div>
        </footer>

        {renderProductDetailModal()}

        {showAuthModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(12, 59, 87, 0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
              zIndex: 50,
              overflowY: "auto",
            }}
          >
            <div
              className="cm-modal-pop"
              style={{
                width: "100%",
                maxWidth: "460px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                border: "2px solid #bae6fd",
                overflow: "hidden",
                margin: "auto",
              }}
            >
              <div
                style={{
                  background: "linear-gradient(135deg, #0f5278 0%, #0284c7 100%)",
                  color: "#ffffff",
                  padding: "16px 20px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <div>
                  <div style={{ fontWeight: "bold", fontSize: "18px" }}>CeylonMemo</div>
                  <div style={{ fontSize: "12px", color: "#e0f2fe" }}>
                    {isAdminLogin
                      ? "Admin Verification Portal"
                      : authTab === "login"
                      ? "Welcome Back"
                      : "Create Your Account"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAuthModal(false)}
                  style={{
                    backgroundColor: "#fef9c3",
                    color: "#0f5278",
                    border: "none",
                    borderRadius: "8px",
                    padding: "6px 10px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>

              <div style={{ padding: "18px 20px" }}>
                {!isAdminLogin ? (
                  <>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "8px",
                        backgroundColor: "#e0f2fe",
                        padding: "4px",
                        borderRadius: "10px",
                        marginBottom: "12px",
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab("login");
                          setAuthError("");
                          setAuthSuccess("");
                        }}
                        style={{
                          padding: "8px",
                          borderRadius: "8px",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: "bold",
                          backgroundColor: authTab === "login" ? "#0f5278" : "transparent",
                          color: authTab === "login" ? "#ffffff" : "#0f5278",
                        }}
                      >
                        Login
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAuthTab("register");
                          setAuthError("");
                          setAuthSuccess("");
                        }}
                        style={{
                          padding: "8px",
                          borderRadius: "8px",
                          border: "none",
                          cursor: "pointer",
                          fontWeight: "bold",
                          backgroundColor: authTab === "register" ? "#0f5278" : "transparent",
                          color: authTab === "register" ? "#ffffff" : "#0f5278",
                        }}
                      >
                        Register
                      </button>
                    </div>

                    <div style={{ marginBottom: "12px" }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                        <button
                          type="button"
                          onClick={() => setSelectedRole("buyer")}
                          style={{
                            padding: "9px",
                            borderRadius: "10px",
                            cursor: "pointer",
                            fontWeight: "bold",
                            border:
                              selectedRole === "buyer" ? "2px solid #0f5278" : "1px solid #bae6fd",
                            backgroundColor: selectedRole === "buyer" ? "#fef08a" : "#f0f9ff",
                            color: "#0f5278",
                          }}
                        >
                          Buyer (Tourist)
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedRole("seller")}
                          style={{
                            padding: "9px",
                            borderRadius: "10px",
                            cursor: "pointer",
                            fontWeight: "bold",
                            border:
                              selectedRole === "seller" ? "2px solid #0f5278" : "1px solid #bae6fd",
                            backgroundColor: selectedRole === "seller" ? "#fef08a" : "#f0f9ff",
                            color: "#0f5278",
                          }}
                        >
                          Seller (Artisan)
                        </button>
                      </div>
                    </div>

                    <form
                      onSubmit={handleEmailAuth}
                      style={{ display: "flex", flexDirection: "column", gap: "9px" }}
                    >
                      {authTab === "register" && (
                        <>
                          <input
                            type="text"
                            placeholder="Full Name"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            style={inputStyle}
                          />
                          {selectedRole === "seller" && (
                            <input
                              type="text"
                              placeholder="Artisan / Shop Name"
                              value={shopName}
                              onChange={(e) => setShopName(e.target.value)}
                              style={inputStyle}
                            />
                          )}
                          <input
                            type="text"
                            placeholder="WhatsApp / Phone Number"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            style={inputStyle}
                          />
                          {selectedRole === "seller" && (
                            <input
                              type="text"
                              placeholder="City / Town (e.g. Kandy, Galle)"
                              value={city}
                              onChange={(e) => setCity(e.target.value)}
                              style={inputStyle}
                            />
                          )}
                        </>
                      )}

                      <input
                        type="email"
                        placeholder="Email Address"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="password"
                        placeholder="Password (min 6 characters)"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        style={inputStyle}
                      />

                      {authTab === "register" && (
                        <label
                          style={{
                            display: "flex",
                            alignItems: "flex-start",
                            gap: "8px",
                            backgroundColor: "#fef9c3",
                            border: "1px solid #fde047",
                            padding: "9px",
                            borderRadius: "8px",
                            fontSize: "12px",
                            color: "#713f12",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={agreedOffPlatform}
                            onChange={(e) => setAgreedOffPlatform(e.target.checked)}
                            style={{ marginTop: "2px" }}
                          />
                          <span>
                            I agree that CeylonMemo is not responsible for transactions outside the
                            platform.
                          </span>
                        </label>
                      )}

                      <button
                        type="submit"
                        className="cm-btn"
                        disabled={authBusy}
                        style={{
                          padding: "11px",
                          borderRadius: "10px",
                          border: "none",
                          backgroundColor: "#0f5278",
                          color: "#ffffff",
                          fontWeight: "bold",
                          fontSize: "14px",
                          cursor: "pointer",
                        }}
                      >
                        {authBusy
                          ? "Please wait..."
                          : authTab === "login"
                          ? `Sign In as ${selectedRole === "seller" ? "Seller" : "Buyer"}`
                          : `Register as ${selectedRole === "seller" ? "Seller" : "Buyer"}`}
                      </button>
                    </form>

                    <div style={{ marginTop: "12px", display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => handleSocialLogin("google")}
                        style={socialBtnStyle}
                      >
                        Google
                      </button>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => handleSocialLogin("facebook")}
                        style={socialBtnStyle}
                      >
                        Facebook
                      </button>
                      <button
                        type="button"
                        disabled={authBusy}
                        onClick={() => handleSocialLogin("twitter")}
                        style={socialBtnStyle}
                      >
                        X
                      </button>
                    </div>
                  </>
                ) : (
                  <form
                    onSubmit={handleEmailAuth}
                    style={{ display: "flex", flexDirection: "column", gap: "10px" }}
                  >
                    <input
                      type="email"
                      placeholder="Admin Email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      style={inputStyle}
                    />
                    <input
                      type="password"
                      placeholder="Admin Password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      style={inputStyle}
                    />
                    <button
                      type="submit"
                      disabled={authBusy}
                      style={{
                        padding: "11px",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: "#0f5278",
                        color: "#ffffff",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      {authBusy ? "Signing in..." : "Sign In as Admin"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsAdminLogin(false)}
                      style={{
                        background: "none",
                        border: "none",
                        color: "#0284c7",
                        textDecoration: "underline",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      Back to Buyer / Seller Login
                    </button>
                  </form>
                )}

                {authError && (
                  <p style={{ marginTop: "10px", padding: "9px", borderRadius: "8px", backgroundColor: "#fee2e2", color: "#991b1b", fontSize: "12.5px" }}>
                    {authError}
                  </p>
                )}
                {authSuccess && (
                  <p style={{ marginTop: "10px", padding: "9px", borderRadius: "8px", backgroundColor: "#dcfce7", color: "#166534", fontSize: "12.5px" }}>
                    {authSuccess}
                  </p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. COMPLETE SOCIAL PROFILE SCREEN
  // =========================================================================
  if (profileLoading) {
    return (
      <div style={{ padding: "40px", textAlign: "center", fontFamily: "sans-serif", color: "#0f5278" }}>
        Loading your CeylonMemo profile...
      </div>
    );
  }

  if (!profile) {
    return (
      <div
        style={{
          minHeight: "100vh",
          background: "linear-gradient(160deg, #0f5278 0%, #38bdf8 55%, #fef9c3 100%)",
          padding: "24px 16px",
          fontFamily: "sans-serif",
          color: "#0c3b57",
        }}
      >
        <div
          style={{
            maxWidth: "460px",
            margin: "0 auto",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "20px",
            border: "2px solid #bae6fd",
          }}
        >
          <h3 style={{ marginTop: 0, color: "#0f5278" }}>Complete Your CeylonMemo Profile</h3>
          <form
            onSubmit={handleCompleteSocialProfile}
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            <input
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              style={inputStyle}
            />
            {selectedRole === "seller" && (
              <input
                type="text"
                placeholder="Artisan / Shop Name"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                style={inputStyle}
              />
            )}
            <input
              type="text"
              placeholder="WhatsApp / Phone Number"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              style={inputStyle}
            />
            <label style={{ fontSize: "12.5px" }}>
              <input
                type="checkbox"
                checked={agreedOffPlatform}
                onChange={(e) => setAgreedOffPlatform(e.target.checked)}
              />{" "}
              I agree that CeylonMemo is not responsible for transactions outside the platform.
            </label>
            <button
              type="submit"
              disabled={authBusy}
              style={{
                padding: "11px",
                borderRadius: "10px",
                border: "none",
                backgroundColor: "#0f5278",
                color: "#ffffff",
                fontWeight: "bold",
              }}
            >
              {authBusy ? "Saving..." : "Continue to CeylonMemo"}
            </button>
          </form>
          {authError && <p style={{ color: "#991b1b", fontSize: "13px" }}>{authError}</p>}
          <button type="button" onClick={handleLogout} style={{ marginTop: "12px", fontSize: "12px" }}>
            Sign Out
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 2B. MANDATORY SELLER SUBSCRIPTION PAYMENT + ADMIN APPROVAL GATE
  // =========================================================================
  const mySellerRequests =
    profile.role === "seller"
      ? subscriptionRequests.filter((r) => r.seller_id === session.user.id)
      : [];
  const latestSellerReq = mySellerRequests[0] || null;
  const isSellerPlanApproved =
    profile.role === "seller" &&
    (profile.subscription_status === "active" || latestSellerReq?.status === "approved");
  const activeSellerPlan = isSellerPlanApproved
    ? getPlanById(latestSellerReq?.plan_tier || profile.subscription_tier)
    : null;

  if (profile.role === "seller" && !activeSellerPlan) {
    const isPendingApproval =
      profile.subscription_status === "pending" || latestSellerReq?.status === "pending";
    const pendingPlan = getPlanById(latestSellerReq?.plan_tier || profile.subscription_tier);

    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: pendingPlan ? pendingPlan.theme.pageBg : "#f8fafc",
          fontFamily: "sans-serif",
          padding: "20px 16px",
        }}
      >
        <div style={{ maxWidth: "980px", margin: "0 auto" }}>
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "14px",
              padding: "14px 18px",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: "18px",
            }}
          >
            <div>
              <h2 style={{ margin: 0, color: "#0f5278", fontSize: "20px" }}>
                CeylonMemo — Seller Subscription &amp; Verification
              </h2>
              <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "#475569" }}>
                {profile.shop_name || profile.full_name}
              </p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                backgroundColor: "#ffffff",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>

          {isPendingApproval && (
            <div
              style={{
                backgroundColor: "#fef9c3",
                border: "2px solid #eab308",
                borderRadius: "14px",
                padding: "14px 16px",
                marginBottom: "18px",
                color: "#713f12",
                fontSize: "13px",
              }}
            >
              <strong>Pending Admin Verification:</strong> Slip submitted for{" "}
              <strong>{pendingPlan?.name}</strong> (Ref: {latestSellerReq?.reference_no}).
            </div>
          )}

          {renderSubscriptionPlansGrid(null)}
          {renderPlanPaymentModal()}
        </div>
      </div>
    );
  }

  // =========================================================================
  // 3. AUTHENTICATED MARKETPLACE DASHBOARD (Buyer / Approved Seller / Admin)
  // =========================================================================
  const theme = getRoleTheme(
    profile.role,
    activeSellerPlan?.id || profile.subscription_tier,
    isSellerPlanApproved ? "active" : profile.subscription_status
  );
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const allVerifiedSouvenirs = enrichedSouvenirs.filter((s) => s.is_verified);

  const searchedVerifiedSouvenirs = allVerifiedSouvenirs.filter((s) => {
    if (!normalizedQuery) return true;
    const hay = `${s.title} ${s.category} ${s.artisan_name} ${s.origin_city} ${
      s.description
    } ${s.offer_label || ""}`.toLowerCase();
    return hay.includes(normalizedQuery);
  });

  function sortByTierPriorityAndSales(list: Souvenir[]) {
    return [...list].sort((a, b) => {
      const tierDiff =
        (getSellerPlanForItem(b)?.priorityWeight || 0) -
        (getSellerPlanForItem(a)?.priorityWeight || 0);
      if (tierDiff !== 0) return tierDiff;
      return (salesCountMap[b.id] || 0) - (salesCountMap[a.id] || 0);
    });
  }

  const activeBuyerCategoryObj = buyerSelectedCategory
    ? ALL_CATEGORIES.find((c) => c.name === buyerSelectedCategory)
    : null;

  const buyerDisplayedItems = sortByTierPriorityAndSales(
    searchedVerifiedSouvenirs.filter((s) =>
      buyerSelectedCategory ? s.category === buyerSelectedCategory : false
    )
  );

  const myBuyerOrders = orders.filter((ord) => ord.buyer_id === session.user.id);
  const mySellerProducts = enrichedSouvenirs.filter(
    (s) =>
      s.seller_id === session.user.id ||
      (profile.shop_name && s.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
  );
  const mySellerOrders = orders.filter(
    (ord) =>
      ord.seller_id === session.user.id ||
      (profile.shop_name && ord.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
  );

  const isSellerAtItemLimit =
    profile.role === "seller" &&
    activeSellerPlan !== null &&
    activeSellerPlan.maxItems !== null &&
    mySellerProducts.length >= activeSellerPlan.maxItems;

  const isGiftBoxRestrictedForSeller =
    profile.role === "seller" &&
    activeSellerPlan !== null &&
    category === GIFT_BOX_CATEGORY.name &&
    activeSellerPlan.id !== "platinum" &&
    activeSellerPlan.id !== "diamond";

  const pendingSubscriptionRequests = subscriptionRequests.filter((r) => r.status === "pending");

  const activeThread =
    chatThreads.find((t) => t.key === selectedThreadKey) || chatThreads[0] || null;
  const activeThreadMessages = activeThread
    ? chatMessages.filter((m) => m.thread_key === activeThread.key)
    : [];

  const previewAvatar = avatarFile
    ? URL.createObjectURL(avatarFile)
    : editAvatarUrl.trim() || profile.avatar_url || "";

  const currentSellerCatDef = ALL_CATEGORIES.find((c) => c.name === category);

  function renderCompactBuyerCard(item: Souvenir) {
    const soldCount = salesCountMap[item.id] || 0;
    const { finalPrice, hasDiscount, discountPercent } = getEffectivePrice(item);
    const sellerTierPlan = getSellerPlanForItem(item);

    return (
      <div
        key={item.id}
        className="cm-card"
        onClick={() => openProductDetailModal(item)}
        style={{
          backgroundColor: "#ffffff",
          border: `1px solid ${BUYER_THEME.border}`,
          borderRadius: "10px",
          padding: "8px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          cursor: "pointer",
        }}
      >
        <div>
          <div style={{ marginBottom: "7px", position: "relative" }}>
            {item.image_urls?.[0] ? (
              <img
                src={item.image_urls[0]}
                alt={item.title}
                style={{
                  width: "100%",
                  height: "120px",
                  objectFit: "cover",
                  borderRadius: "7px",
                  backgroundColor: BUYER_THEME.pageBg,
                  display: "block",
                }}
              />
            ) : (
              <div
                style={{
                  width: "100%",
                  height: "120px",
                  borderRadius: "7px",
                  backgroundColor: BUYER_THEME.accentSoft,
                  color: BUYER_THEME.primaryDark,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: "11px",
                  fontWeight: "bold",
                }}
              >
                {item.category}
              </div>
            )}
            {hasDiscount && (
              <span
                className="cm-discount-badge"
                style={{ position: "absolute", top: "6px", left: "6px" }}
              >
                -{discountPercent}%
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: "12.5px",
              fontWeight: "bold",
              color: BUYER_THEME.text,
              lineHeight: "1.35",
              marginBottom: "4px",
            }}
          >
            {item.title}
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              marginBottom: "4px",
            }}
          >
            <span style={{ fontSize: "13.5px", fontWeight: "bold", color: BUYER_THEME.primary }}>
              LKR {finalPrice.toLocaleString()}
            </span>
            {soldCount > 0 && (
              <span style={{ fontSize: "10.5px", fontWeight: "bold", color: BUYER_THEME.muted }}>
                {soldCount} sold
              </span>
            )}
          </div>

          <div style={{ fontSize: "11px", color: BUYER_THEME.muted, marginBottom: "4px" }}>
            {item.artisan_name}
          </div>

          {sellerTierPlan && (
            <div style={{ marginBottom: "5px" }}>{renderSellerTierBadge(sellerTierPlan)}</div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "7px" }}>
            <span className="cm-verified-badge">
              <span className="cm-pulse-dot" />
              Verified
            </span>
            {renderProductRatingBadge(item)}
          </div>
        </div>

        <button
          type="button"
          className="cm-btn"
          onClick={(e) => {
            e.stopPropagation();
            addItemToCart(item, 1);
            openCartPopUpModal();
          }}
          style={{
            width: "100%",
            padding: "6px 8px",
            borderRadius: "7px",
            border: "none",
            backgroundColor: BUYER_THEME.primaryDark,
            color: "#ffffff",
            fontWeight: "bold",
            fontSize: "11.5px",
            cursor: "pointer",
          }}
        >
          🛒 Add to Cart
        </button>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: "100vh",
        backgroundColor: theme.pageBg,
        fontFamily: "sans-serif",
        padding: "16px",
        color: theme.text,
      }}
    >
      <style>{ANIMATION_STYLES}</style>

      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
        {/* Top Navigation Bar with Icon Buttons for Chat, Notification & Cart + Analyze for Seller/Admin */}
        <div
          style={{
            backgroundColor: "#ffffff",
            border: `2px solid ${theme.border}`,
            borderRadius: "14px",
            padding: "12px 16px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: "10px",
            marginBottom: "14px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "999px",
                  objectFit: "cover",
                  border: `2px solid ${theme.primary}`,
                }}
              />
            ) : (
              <div
                style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "999px",
                  backgroundColor: theme.badgeBg,
                  color: theme.badgeText,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: "bold",
                  fontSize: "14px",
                  border: `2px solid ${theme.primary}`,
                }}
              >
                {getInitials(profile.full_name || profile.shop_name)}
              </div>
            )}
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "7px", flexWrap: "wrap" }}>
                <h2 style={{ margin: 0, color: theme.primaryDark, fontSize: "18px" }}>
                  CeylonMemo
                </h2>
                <span
                  style={{
                    backgroundColor: theme.badgeBg,
                    color: theme.badgeText,
                    fontSize: "10.5px",
                    fontWeight: "bold",
                    padding: "2px 8px",
                    borderRadius: "999px",
                  }}
                >
                  {profile.role.toUpperCase()}
                </span>
                {profile.role === "seller" && activeSellerPlan && (
                  <span
                    style={{
                      backgroundColor: activeSellerPlan.theme.primaryDark,
                      color: "#ffffff",
                      fontSize: "10.5px",
                      fontWeight: "bold",
                      padding: "2px 9px",
                      borderRadius: "999px",
                    }}
                  >
                    {activeSellerPlan.badgeIcon} {activeSellerPlan.badgeLabel}
                  </span>
                )}
              </div>
              <div style={{ fontSize: "12px", color: theme.muted }}>
                <strong>{profile.shop_name || profile.full_name || session.user.email}</strong>
              </div>
            </div>
          </div>

          {/* Right Nav Icons: Chat, Notification, Cart (Buyer) / Analyze (Seller & Admin) */}
          <div style={{ display: "flex", gap: "7px", flexWrap: "wrap", alignItems: "center" }}>
            {profile.role === "buyer" && (
              <>
                <button
                  type="button"
                  title="Order Chat"
                  onClick={() => openOrderChat()}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "7px 11px",
                    borderRadius: "9px",
                    border: `1px solid ${BUYER_THEME.border}`,
                    backgroundColor: BUYER_THEME.accentSoft,
                    color: BUYER_THEME.primaryDark,
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  <span>💬</span>
                  <span>{chatThreads.length}</span>
                </button>

                <button
                  type="button"
                  title="Order Notifications"
                  onClick={() => {
                    setShowCartModal(false);
                    setShowChatDrawer(false);
                    setShowNotifications((prev) => !prev);
                  }}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    padding: "7px 11px",
                    borderRadius: "9px",
                    border: `1px solid ${BUYER_THEME.border}`,
                    backgroundColor: BUYER_THEME.accentSoft,
                    color: BUYER_THEME.primaryDark,
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  <span>🔔</span>
                  <span>{unreadCount}</span>
                </button>

                <button
                  type="button"
                  title="Shopping Cart & Checkout"
                  onClick={openCartPopUpModal}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "7px 12px",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: BUYER_THEME.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  <span>🛒</span>
                  <span>{totalCartUnits}</span>
                </button>
              </>
            )}

            {(profile.role === "seller" || profile.role === "admin") && (
              <>
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => setShowAnalyticsModal(true)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "7px 13px",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: "#0f5278",
                    color: "#fde047",
                    fontWeight: "bold",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  <span>📊</span>
                  <span>Analyze</span>
                </button>

                {profile.role === "seller" && (
                  <button
                    type="button"
                    title="Order Chat"
                    onClick={() => openOrderChat()}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "4px",
                      padding: "7px 11px",
                      borderRadius: "9px",
                      border: `1px solid ${theme.border}`,
                      backgroundColor: theme.accentSoft,
                      color: theme.primaryDark,
                      fontWeight: "bold",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    <span>💬</span>
                    <span>{chatThreads.length}</span>
                  </button>
                )}
              </>
            )}

            {profile.role === "seller" && activeSellerPlan && (
              <button
                type="button"
                onClick={() => setShowChangePlanModal(true)}
                style={{
                  padding: "7px 11px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: activeSellerPlan.theme.primaryDark,
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "11.5px",
                  cursor: "pointer",
                }}
              >
                Plan
              </button>
            )}

            <button
              type="button"
              onClick={openProfileModal}
              style={{
                padding: "7px 12px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.accentSoft,
                color: theme.primaryDark,
                fontWeight: "bold",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Profile
            </button>

            <button
              type="button"
              onClick={handleLogout}
              style={{
                padding: "7px 12px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: "#ffffff",
                color: theme.primaryDark,
                fontWeight: "bold",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>

        {/* ===================================================================== */}
        {/* BUYER PAGE (3-col Category Cards -> Click to view items + Cart + Memories) */}
        {/* ===================================================================== */}
        {profile.role === "buyer" && (
          <div>
            {showNotifications && (
              <div
                className="cm-modal-pop"
                style={{
                  marginBottom: "14px",
                  border: `1.5px solid ${BUYER_THEME.border}`,
                  backgroundColor: "#ffffff",
                  borderRadius: "12px",
                  padding: "12px",
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px" }}>
                  <strong style={{ color: BUYER_THEME.primaryDark, fontSize: "13px" }}>
                    🔔 Order Notifications ({unreadCount} unread)
                  </strong>
                  <button
                    type="button"
                    onClick={() => setShowNotifications(false)}
                    style={{ background: "none", border: "none", fontWeight: "bold", cursor: "pointer" }}
                  >
                    ✕
                  </button>
                </div>
                {buyerOrderNotifications.length === 0 ? (
                  <div style={{ fontSize: "12.5px", color: BUYER_THEME.muted }}>
                    No order notifications yet.
                  </div>
                ) : (
                  <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                    {buyerOrderNotifications.map((n) => (
                      <div
                        key={n.id}
                        onClick={() =>
                          setReadNotificationIds((prev) => ({ ...prev, [n.id]: true }))
                        }
                        style={{
                          padding: "8px 10px",
                          borderRadius: "8px",
                          backgroundColor: BUYER_THEME.pageBg,
                          border: `1px solid ${BUYER_THEME.border}`,
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        <strong>{n.title}</strong> — {n.detail}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Search Bar */}
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `1px solid ${BUYER_THEME.border}`,
                borderRadius: "12px",
                padding: "11px 14px",
                marginBottom: "16px",
                display: "flex",
                gap: "8px",
                alignItems: "center",
              }}
            >
              <input
                type="text"
                placeholder="Search Ceylon tea, spices, batik, masks, dry foods, gift boxes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ ...compactInputStyle, flex: 1 }}
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  style={{
                    padding: "8px 12px",
                    borderRadius: "8px",
                    border: `1px solid ${BUYER_THEME.border}`,
                    backgroundColor: BUYER_THEME.accentSoft,
                    fontWeight: "bold",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  Clear
                </button>
              )}
            </div>

            {/* If a category card is clicked OR a search query is typed, show items; otherwise show 3-col category cards */}
            {!buyerSelectedCategory && !normalizedQuery ? (
              <section style={{ marginBottom: "22px" }}>
                <div style={{ marginBottom: "12px" }}>
                  <h3 style={{ margin: 0, color: BUYER_THEME.primaryDark, fontSize: "17px" }}>
                    Select a Category to Browse Items
                  </h3>
                  <div style={{ fontSize: "12px", color: BUYER_THEME.muted }}>
                    3 cards per row • Click any card to view items &amp; add to cart
                  </div>
                </div>
                {renderThreeColCategoryGrid(
                  (catName) => setBuyerSelectedCategory(catName),
                  BUYER_THEME.primaryDark,
                  BUYER_THEME.pageBg,
                  BUYER_THEME.border
                )}
              </section>
            ) : (
              <section style={{ marginBottom: "22px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <h3 style={{ margin: 0, color: BUYER_THEME.primaryDark, fontSize: "17px" }}>
                      {buyerSelectedCategory || `Search: "${searchQuery}"`} (
                      {buyerDisplayedItems.length})
                    </h3>
                    {activeBuyerCategoryObj && (
                      <div style={{ fontSize: "12px", color: BUYER_THEME.muted }}>
                        {activeBuyerCategoryObj.specialNote}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="cm-btn"
                    onClick={() => {
                      setBuyerSelectedCategory(null);
                      setSearchQuery("");
                    }}
                    style={{
                      padding: "7px 13px",
                      borderRadius: "8px",
                      border: `1px solid ${BUYER_THEME.border}`,
                      backgroundColor: "#ffffff",
                      color: BUYER_THEME.primaryDark,
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    ← Back to Categories
                  </button>
                </div>

                {buyerDisplayedItems.length === 0 ? (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: `1px dashed ${BUYER_THEME.border}`,
                      borderRadius: "12px",
                      padding: "20px",
                      textAlign: "center",
                      fontSize: "13px",
                    }}
                  >
                    No verified items found in this selection yet.
                  </div>
                ) : (
                  <div className="cm-compact-grid">
                    {buyerDisplayedItems.map((item) => renderCompactBuyerCard(item))}
                  </div>
                )}
              </section>
            )}

            {/* Sri Lanka Keepsake Memory Form + 2-Column Latest 10 Grid */}
            {renderSriLankaKeepsakeSection()}

            {myBuyerOrders.length > 0 && (
              <div style={{ marginTop: "20px" }}>
                <h4 style={{ margin: "0 0 10px", color: BUYER_THEME.primaryDark }}>
                  My Hotel Delivery Orders
                </h4>
                <div className="cm-compact-grid">
                  {myBuyerOrders.map((ord) => {
                    const myReviewForOrder = reviews.find(
                      (r) => r.order_id === ord.id && r.buyer_id === session.user.id
                    );
                    return (
                      <div
                        key={ord.id}
                        style={{
                          backgroundColor: "#ffffff",
                          border: `1px solid ${BUYER_THEME.border}`,
                          padding: "9px",
                          borderRadius: "10px",
                          fontSize: "12px",
                        }}
                      >
                        <div style={{ fontWeight: "bold", color: BUYER_THEME.primaryDark }}>
                          {ord.item_title} × {ord.quantity}
                        </div>
                        <div style={{ fontWeight: "bold", margin: "2px 0" }}>
                          LKR {ord.total_price.toLocaleString()}
                        </div>
                        <div>Hotel: {ord.hotel_name}</div>
                        <div style={{ marginBottom: "6px" }}>
                          Status: <strong>{ord.status}</strong>
                        </div>
                        <button
                          type="button"
                          onClick={() => openReviewModalForOrder(ord)}
                          style={{
                            width: "100%",
                            padding: "5px 8px",
                            borderRadius: "7px",
                            border: "1px solid #eab308",
                            backgroundColor: "#fef08a",
                            color: "#713f12",
                            fontWeight: "bold",
                            fontSize: "11px",
                            cursor: "pointer",
                          }}
                        >
                          {myReviewForOrder ? "★ Edit Review" : "★ Write Review"}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* SELLER VIEW                                                           */}
        {/* ===================================================================== */}
        {profile.role === "seller" && activeSellerPlan && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `2px solid ${activeSellerPlan.theme.border}`,
                borderRadius: "14px",
                padding: "14px",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: activeSellerPlan.theme.primaryDark }}>
                List a New Product or Multi-Item Gift Box
              </h4>

              <form
                onSubmit={handleAddSouvenir}
                style={{ display: "flex", flexDirection: "column", gap: "8px" }}
              >
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Product or Gift Box Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{ ...compactInputStyle, flex: "2 1 200px" }}
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 180px" }}
                  >
                    {ALL_CATEGORIES.map((catObj, i) => (
                      <option key={catObj.name} value={catObj.name}>
                        {i < 10
                          ? `${i + 1}. ${catObj.name}`
                          : `✦ ${catObj.name} (Platinum/Diamond)`}
                      </option>
                    ))}
                  </select>
                </div>

                {currentSellerCatDef && (
                  <div style={{ fontSize: "11.5px", color: activeSellerPlan.theme.muted }}>
                    Category Examples: <strong>{currentSellerCatDef.examples}</strong>
                  </div>
                )}

                {category === GIFT_BOX_CATEGORY.name && !isGiftBoxRestrictedForSeller && (
                  <div
                    style={{
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      border: `1.5px dashed ${activeSellerPlan.theme.border}`,
                      borderRadius: "10px",
                      padding: "10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    <div style={{ fontSize: "12px", fontWeight: "bold" }}>
                      Select categories inside this Gift Box:
                    </div>
                    <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                      {MAIN_10_CATEGORIES.map((c) => {
                        const checked = giftBoxIncludedCats.includes(c.name);
                        return (
                          <button
                            key={c.name}
                            type="button"
                            onClick={() => toggleGiftBoxCategoryTag(c.name)}
                            style={{
                              padding: "4px 9px",
                              borderRadius: "999px",
                              border: `1px solid ${activeSellerPlan.theme.border}`,
                              backgroundColor: checked ? activeSellerPlan.theme.primaryDark : "#ffffff",
                              color: checked ? "#ffffff" : activeSellerPlan.theme.text,
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            {checked ? "✓ " : "+ "}
                            {c.name}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      placeholder="List items inside gift box"
                      value={giftBoxContentsList}
                      onChange={(e) => setGiftBoxContentsList(e.target.value)}
                      style={compactInputStyle}
                    />
                  </div>
                )}

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="number"
                    placeholder="Price (LKR)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 110px" }}
                  />
                  <input
                    type="number"
                    min="0"
                    max="90"
                    placeholder="Discount %"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 100px" }}
                  />
                  <input
                    type="text"
                    placeholder="Offer Tag (optional)"
                    value={offerLabel}
                    onChange={(e) => setOfferLabel(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 130px" }}
                  />
                  <input
                    type="number"
                    placeholder="Stock Qty"
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 95px" }}
                  />
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Artisan / Shop Name"
                    value={artisanName}
                    onChange={(e) => setArtisanName(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 160px" }}
                  />
                  <input
                    type="text"
                    placeholder="Origin City"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 140px" }}
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Short description..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={compactInputStyle}
                />

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", fontSize: "12px" }}>
                  <label>
                    Photos (up to 4):{" "}
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => {
                        setImageFiles(e.target.files);
                        setCoverPhotoIndex(0);
                      }}
                    />
                  </label>
                  <label>
                    Video (optional):{" "}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                    />
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={hotelDelivery}
                      onChange={(e) => setHotelDelivery(e.target.checked)}
                    />{" "}
                    Hotel Delivery
                  </label>
                </div>

                <button
                  type="submit"
                  className="cm-btn"
                  disabled={uploading || isSellerAtItemLimit || isGiftBoxRestrictedForSeller}
                  style={{
                    padding: "10px",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: activeSellerPlan.theme.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {uploading ? "Uploading..." : "List Item"}
                </button>
              </form>

              {statusMsg && (
                <p style={{ margin: "8px 0 0", fontSize: "12.5px", fontWeight: "bold" }}>
                  {statusMsg}
                </p>
              )}
            </div>

            <div>
              <h4 style={{ margin: "0 0 10px", color: activeSellerPlan.theme.primaryDark }}>
                My Listed Items ({mySellerProducts.length})
              </h4>
              <div className="cm-compact-grid">
                {mySellerProducts.map((item) => {
                  const { finalPrice } = getEffectivePrice(item);
                  return (
                    <div
                      key={item.id}
                      style={{
                        backgroundColor: "#ffffff",
                        border: `1px solid ${activeSellerPlan.theme.border}`,
                        borderRadius: "10px",
                        padding: "9px",
                        fontSize: "12px",
                      }}
                    >
                      <div style={{ fontWeight: "bold", marginBottom: "3px" }}>{item.title}</div>
                      <div style={{ fontWeight: "bold", color: activeSellerPlan.theme.primaryDark }}>
                        LKR {finalPrice.toLocaleString()} • Stock: {item.stock_qty}
                      </div>
                      <div style={{ margin: "4px 0 7px" }}>
                        {item.is_verified ? (
                          <span className="cm-verified-badge">Verified</span>
                        ) : (
                          <span className="cm-pending-badge">Pending Approval</span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => openEditProductModal(item)}
                        style={{
                          width: "100%",
                          padding: "5px 8px",
                          borderRadius: "7px",
                          border: `1px solid ${activeSellerPlan.theme.border}`,
                          backgroundColor: activeSellerPlan.theme.accentSoft,
                          color: activeSellerPlan.theme.primaryDark,
                          fontWeight: "bold",
                          fontSize: "11px",
                          cursor: "pointer",
                        }}
                      >
                        ✎ Edit Item
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div>
              <h4 style={{ margin: "0 0 10px", color: activeSellerPlan.theme.primaryDark }}>
                Incoming Hotel Delivery Orders ({mySellerOrders.length})
              </h4>
              <div className="cm-compact-grid">
                {mySellerOrders.map((ord) => (
                  <div
                    key={ord.id}
                    style={{
                      backgroundColor: "#ffffff",
                      border: `1px solid ${activeSellerPlan.theme.border}`,
                      borderRadius: "10px",
                      padding: "9px",
                      fontSize: "12px",
                    }}
                  >
                    <div style={{ fontWeight: "bold" }}>
                      {ord.item_title} × {ord.quantity}
                    </div>
                    <div>Hotel: {ord.hotel_name}</div>
                    <div>Guest: {ord.tourist_name}</div>
                    <div style={{ marginTop: "6px" }}>
                      <select
                        value={ord.status}
                        onChange={(e) => handleUpdateOrderStatus(ord.id, e.target.value)}
                        style={{ ...compactInputStyle, width: "100%", padding: "5px" }}
                      >
                        <option value="Pending">Pending</option>
                        <option value="Packed for Hotel">Packed for Hotel</option>
                        <option value="Delivered to Hotel">Delivered to Hotel</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* ADMIN VIEW                                                            */}
        {/* ===================================================================== */}
        {profile.role === "admin" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `2px solid ${ADMIN_THEME.border}`,
                borderRadius: "14px",
                padding: "14px",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: ADMIN_THEME.primaryDark }}>
                Seller Subscription Payment Approvals ({pendingSubscriptionRequests.length} Pending)
              </h4>
              {pendingSubscriptionRequests.length === 0 ? (
                <p style={{ fontSize: "12.5px", color: ADMIN_THEME.muted, margin: 0 }}>
                  No pending subscription payment requests.
                </p>
              ) : (
                <div className="cm-compact-grid">
                  {pendingSubscriptionRequests.map((req) => {
                    const planObj = getPlanById(req.plan_tier);
                    return (
                      <div
                        key={req.id}
                        style={{
                          backgroundColor: ADMIN_THEME.pageBg,
                          border: `1px solid ${ADMIN_THEME.border}`,
                          borderRadius: "10px",
                          padding: "9px",
                          fontSize: "12px",
                        }}
                      >
                        <div style={{ fontWeight: "bold" }}>{req.shop_name}</div>
                        <div>
                          {planObj?.name} • LKR {req.amount_lkr.toLocaleString()}
                        </div>
                        <div>Ref: {req.reference_no}</div>
                        {req.slip_url && (
                          <button
                            type="button"
                            onClick={() => setViewingSlipReq(req)}
                            style={{
                              marginTop: "6px",
                              width: "100%",
                              padding: "4px",
                              borderRadius: "6px",
                              border: `1px solid ${ADMIN_THEME.border}`,
                              backgroundColor: "#ffffff",
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            View Slip
                          </button>
                        )}
                        <div style={{ display: "flex", gap: "5px", marginTop: "6px" }}>
                          <button
                            type="button"
                            onClick={() => handleAdminReviewSubscription(req, "approved")}
                            style={{
                              flex: 1,
                              padding: "5px",
                              borderRadius: "6px",
                              border: "none",
                              backgroundColor: "#16a34a",
                              color: "#ffffff",
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => handleAdminReviewSubscription(req, "rejected")}
                            style={{
                              flex: 1,
                              padding: "5px",
                              borderRadius: "6px",
                              border: "none",
                              backgroundColor: "#dc2626",
                              color: "#ffffff",
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h4 style={{ margin: "0 0 10px", color: ADMIN_THEME.primaryDark }}>
                Product Listings Moderation ({enrichedSouvenirs.length})
              </h4>
              <div className="cm-compact-grid">
                {enrichedSouvenirs.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      backgroundColor: "#ffffff",
                      border: `1px solid ${ADMIN_THEME.border}`,
                      borderRadius: "10px",
                      padding: "9px",
                      fontSize: "12px",
                    }}
                  >
                    <div style={{ fontWeight: "bold" }}>{item.title}</div>
                    <div>
                      {item.artisan_name} • LKR {item.price.toLocaleString()}
                    </div>
                    <div style={{ margin: "4px 0 6px" }}>
                      {item.is_verified ? (
                        <span className="cm-verified-badge">Verified</span>
                      ) : (
                        <span className="cm-pending-badge">Pending</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleToggleVerify(item)}
                      style={{
                        width: "100%",
                        padding: "5px 8px",
                        borderRadius: "7px",
                        border: "none",
                        backgroundColor: item.is_verified ? "#eab308" : "#16a34a",
                        color: item.is_verified ? "#0f172a" : "#ffffff",
                        fontWeight: "bold",
                        fontSize: "11px",
                        cursor: "pointer",
                      }}
                    >
                      {item.is_verified ? "Unverify" : "Verify & Publish"}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {dataNotice && (
          <p style={{ fontSize: "12px", color: theme.muted, marginTop: "12px" }}>{dataNotice}</p>
        )}

        {/* Order-Linked Chat Drawer */}
        {showChatDrawer && profile.role !== "admin" && (
          <div
            style={{
              position: "fixed",
              right: "16px",
              bottom: "16px",
              width: "min(370px, calc(100vw - 32px))",
              backgroundColor: "#ffffff",
              border: `2px solid ${theme.primaryDark}`,
              borderRadius: "14px",
              boxShadow: "0 16px 36px rgba(0, 0, 0, 0.25)",
              zIndex: 75,
              overflow: "hidden",
            }}
          >
            <div
              style={{
                backgroundColor: theme.primaryDark,
                color: "#ffffff",
                padding: "10px 14px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <strong style={{ fontSize: "13.5px" }}>💬 Order Messages</strong>
              <button
                type="button"
                onClick={() => setShowChatDrawer(false)}
                style={{
                  background: "none",
                  border: "none",
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {chatThreads.length === 0 ? (
              <div style={{ padding: "16px", fontSize: "12.5px", color: theme.muted }}>
                No order threads available yet.
              </div>
            ) : (
              <div style={{ padding: "10px 12px" }}>
                <div style={{ display: "flex", gap: "5px", flexWrap: "wrap", marginBottom: "8px" }}>
                  {chatThreads.map((t) => (
                    <button
                      key={t.key}
                      type="button"
                      onClick={() => setSelectedThreadKey(t.key)}
                      style={{
                        padding: "4px 8px",
                        borderRadius: "999px",
                        border: `1px solid ${theme.border}`,
                        backgroundColor:
                          activeThread?.key === t.key ? theme.primaryDark : theme.accentSoft,
                        color: activeThread?.key === t.key ? "#ffffff" : theme.primaryDark,
                        fontSize: "11px",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      {t.peerName}
                    </button>
                  ))}
                </div>

                <div
                  style={{
                    height: "180px",
                    overflowY: "auto",
                    backgroundColor: theme.pageBg,
                    border: `1px solid ${theme.border}`,
                    borderRadius: "9px",
                    padding: "8px",
                    marginBottom: "8px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  {activeThreadMessages.length === 0 ? (
                    <div style={{ fontSize: "11.5px", color: theme.muted, textAlign: "center", marginTop: "55px" }}>
                      Send a message about this hotel order.
                    </div>
                  ) : (
                    activeThreadMessages.map((m) => (
                      <div
                        key={m.id}
                        style={{
                          alignSelf:
                            m.sender_role === profile.role ? "flex-end" : "flex-start",
                          maxWidth: "82%",
                          backgroundColor:
                            m.sender_role === profile.role ? theme.accentSoft : "#ffffff",
                          border: `1px solid ${theme.border}`,
                          borderRadius: "9px",
                          padding: "6px 9px",
                          fontSize: "12px",
                        }}
                      >
                        <div>{m.text}</div>
                        <div style={{ fontSize: "10px", opacity: 0.7, marginTop: "2px" }}>
                          {m.sender_name} • {m.time}
                        </div>
                      </div>
                    ))
                  )}
                </div>

                <form onSubmit={handleSendChatMessage} style={{ display: "flex", gap: "6px" }}>
                  <input
                    type="text"
                    placeholder="Type a message..."
                    value={chatDraft}
                    onChange={(e) => setChatDraft(e.target.value)}
                    style={{ ...compactInputStyle, flex: 1, padding: "7px 9px" }}
                  />
                  <button
                    type="submit"
                    style={{
                      padding: "7px 12px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: theme.primaryDark,
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Send
                  </button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Profile Modal */}
        {showProfileModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.55)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
              zIndex: 60,
              overflowY: "auto",
            }}
          >
            <div
              className="cm-modal-pop"
              style={{
                width: "100%",
                maxWidth: "440px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                border: `2px solid ${theme.border}`,
                overflow: "hidden",
                margin: "auto",
              }}
            >
              <div
                style={{
                  backgroundColor: theme.primaryDark,
                  color: "#ffffff",
                  padding: "14px 18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong>Edit Profile</strong>
                <button
                  type="button"
                  onClick={() => setShowProfileModal(false)}
                  style={{
                    backgroundColor: "#ffffff",
                    color: theme.primaryDark,
                    border: "none",
                    borderRadius: "7px",
                    padding: "4px 9px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>

              <form
                onSubmit={handleSaveProfile}
                style={{ padding: "16px 18px", display: "flex", flexDirection: "column", gap: "10px" }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  {previewAvatar ? (
                    <img
                      src={previewAvatar}
                      alt="Avatar"
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "999px",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: "48px",
                        height: "48px",
                        borderRadius: "999px",
                        backgroundColor: theme.badgeBg,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: "bold",
                      }}
                    >
                      {getInitials(editFullName || profile.full_name)}
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                    style={{ fontSize: "12px" }}
                  />
                </div>

                <input
                  type="text"
                  placeholder="Full Name"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  style={compactInputStyle}
                />
                {profile.role === "seller" && (
                  <input
                    type="text"
                    placeholder="Artisan / Shop Name"
                    value={editShopName}
                    onChange={(e) => setEditShopName(e.target.value)}
                    style={compactInputStyle}
                  />
                )}
                <input
                  type="text"
                  placeholder="WhatsApp / Phone"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  style={compactInputStyle}
                />
                <input
                  type="text"
                  placeholder="City / Town"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  style={compactInputStyle}
                />

                <button
                  type="submit"
                  disabled={savingProfile}
                  style={{
                    padding: "10px",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: theme.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {savingProfile ? "Saving..." : "Save Profile"}
                </button>

                {profileStatusMsg && (
                  <p style={{ margin: 0, fontSize: "12.5px", fontWeight: "bold", color: "#15803d" }}>
                    {profileStatusMsg}
                  </p>
                )}
              </form>
            </div>
          </div>
        )}

        {showChangePlanModal && profile.role === "seller" && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(15, 23, 42, 0.65)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "16px",
              zIndex: 70,
              overflowY: "auto",
            }}
          >
            <div
              className="cm-modal-pop"
              style={{
                width: "100%",
                maxWidth: "920px",
                backgroundColor: "#ffffff",
                borderRadius: "16px",
                border: `2px solid ${theme.border}`,
                overflow: "hidden",
                margin: "auto",
              }}
            >
              <div
                style={{
                  backgroundColor: theme.primaryDark,
                  color: "#ffffff",
                  padding: "14px 18px",
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <strong>Seller Subscription Plans</strong>
                <button
                  type="button"
                  onClick={() => setShowChangePlanModal(false)}
                  style={{
                    backgroundColor: "#ffffff",
                    color: theme.primaryDark,
                    border: "none",
                    borderRadius: "7px",
                    padding: "4px 9px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✕
                </button>
              </div>
              <div style={{ padding: "18px", maxHeight: "82vh", overflowY: "auto" }}>
                {renderSubscriptionPlansGrid(activeSellerPlan?.id || profile.subscription_tier)}
              </div>
            </div>
          </div>
        )}

        {renderCartPopUpModal()}
        {renderAnalyticsModal()}
        {renderProductDetailModal()}
        {renderSellerEditProductModal()}
        {renderWriteReviewModal()}
        {renderPlanPaymentModal()}
        {renderAdminSlipViewerModal()}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #bae6fd",
  fontSize: "14px",
  outline: "none",
  backgroundColor: "#ffffff",
  color: "#0c3b57",
};

const compactInputStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #cbd5e1",
  fontSize: "13px",
  outline: "none",
  backgroundColor: "#ffffff",
  color: "#0f172a",
};

const socialBtnStyle: React.CSSProperties = {
  padding: "9px 8px",
  borderRadius: "8px",
  border: "1px solid #bae6fd",
  backgroundColor: "#f0f9ff",
  color: "#0f5278",
  fontWeight: "bold",
  fontSize: "12.5px",
  cursor: "pointer",
};
