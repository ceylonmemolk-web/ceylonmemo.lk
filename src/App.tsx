import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

interface CategoryDef {
  name: string;
  examples: string;
}

const MAIN_10_CATEGORIES: CategoryDef[] = [
  { name: "Dry Foods", examples: "Dry fruits, cashews, nuts..." },
  { name: "Preserved Foods", examples: "Achcharu, jam, chutney..." },
  { name: "Clothes & Textiles", examples: "Batik, handloom, wool..." },
  { name: "Memory Items", examples: "Coconut shell key tags, wooden items..." },
  { name: "Natural Jewelry", examples: "Wood, coconut shell & nature-crafted jewelry..." },
  { name: "Ceylon Spices", examples: "Pepper, cinnamon, cardamom, cloves..." },
  { name: "Ceylon Tea", examples: "Pure Ceylon black, green & herbal tea..." },
  { name: "Traditional Crafts", examples: "Wooden masks, වේ වැල් කූඩ, තලකොළ පෙට්ටි..." },
  { name: "Photos & Paintings", examples: "Sri Lankan paintings, fine art & photography..." },
  { name: "Ayurveda & Herbal Care", examples: "Herbal oils, balms & natural wellness..." },
];

const GIFT_BOX_CATEGORY: CategoryDef = {
  name: "Curated Gift Boxes",
  examples: "Bundles combining items from 1 or multiple categories above (Platinum & Diamond)",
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

const TESTIMONIALS = [
  {
    name: "Hannah Lindqvist",
    country: "Sweden",
    rating: 5,
    review:
      "Ordered hand-carved masks and Ceylon tea to our resort in Bentota. Everything arrived neatly packed and matched the full description.",
  },
  {
    name: "Daniel Brooks",
    country: "United Kingdom",
    rating: 5,
    review:
      "So convenient for travelers! No extra luggage stress, and we got genuine spices straight from local Sri Lankan makers.",
  },
  {
    name: "Meera Nair",
    country: "India",
    rating: 5,
    review:
      "Clear product details, honest artisans, and smooth hotel delivery updates. Loved our curated gift box from Kandy.",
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
  .cm-bestseller-badge {
    display: inline-flex;
    align-items: center;
    background-color: #fef08a;
    border: 1px solid #facc15;
    color: #713f12;
    font-size: 10.5px;
    font-weight: bold;
    padding: 2px 8px;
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
    box-shadow: 0 10px 20px rgba(15, 82, 120, 0.12);
  }
  .cm-pill {
    transition: transform 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
  }
  .cm-pill:hover { transform: translateY(-1px) scale(1.02); }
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

// Card Number formatting & Luhn validation helpers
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

export default function App() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [promoMap, setPromoMap] = useState<Record<string, PromoMeta>>(() => readLocalPromos());
  const [sellerTiersMap, setSellerTiersMap] = useState<Record<string, SubscriptionTierId>>(() =>
    readLocalSellerTiers()
  );
  const [subscriptionRequests, setSubscriptionRequests] = useState<SubscriptionRequest[]>([]);
  const [landingCategory, setLandingCategory] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [expandedGiftBoxes, setExpandedGiftBoxes] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dataNotice, setDataNotice] = useState<string>("");
  const containerRef = useRef<HTMLDivElement | null>(null);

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

  // Hotel Delivery Order States
  const [orderingItem, setOrderingItem] = useState<Souvenir | null>(null);
  const [touristName, setTouristName] = useState("");
  const [touristContact, setTouristContact] = useState("");
  const [hotelName, setHotelName] = useState("");
  const [roomNumber, setRoomNumber] = useState("");
  const [orderQty, setOrderQty] = useState("1");
  const [deliveryNotes, setDeliveryNotes] = useState("");
  const [orderStatusMsg, setOrderStatusMsg] = useState("");
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Merge approved seller tier map from both subscriptionRequests & localStorage
  const effectiveSellerTierLookup = useMemo(() => {
    const merged: Record<string, SubscriptionTierId> = { ...sellerTiersMap };
    for (const r of subscriptionRequests) {
      if (r.status === "approved") {
        if (r.seller_id) merged[r.seller_id] = r.plan_tier;
        if (r.shop_name) merged[r.shop_name.toLowerCase()] = r.plan_tier;
      }
    }
    if (profile?.role === "seller" && profile.subscription_status === "active" && profile.subscription_tier) {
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

  // Merge DB/Local promo metadata onto souvenirs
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

  // Rating statistics map per souvenir_id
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

  function toggleSeeMoreCategory(cat: string) {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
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

  // Resilient upload: tries Supabase Storage first, falls back to Data URL if bucket/MIME blocks PDF or image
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

    // 1. BANK SLIP PAYMENT -> ALWAYS GOES TO ADMIN FOR VERIFICATION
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
          status: "pending", // Must be verified by Admin!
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

    // 2. LOGICAL VISA / MASTERCARD PAYMENT FLOW (Step 1: Validate Card -> Step 2: 3D Secure OTP)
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

      // Move to 3D Secure OTP Verification step
      setCardStep("otp");
      setCardOtpInput("");
      setPaymentMsg("");
      return;
    }

    // Step 2: Verify 6-digit 3D Secure OTP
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

      // Persist approved seller badge tier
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
        const key = `${o.buyer_id || buyerLabel}__${o.seller_id || profile.shop_name || session.user.id}`;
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
    landingCategory,
    selectedCategory,
    searchQuery,
    expandedCategories,
    expandedGiftBoxes,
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
      if (updatedProfile.full_name) setTouristName(updatedProfile.full_name);
      if (updatedProfile.phone) setTouristContact(updatedProfile.phone);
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
        if (p.full_name) setTouristName(p.full_name);
        if (p.phone) setTouristContact(p.phone);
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
          if (newProfile.full_name) setTouristName(newProfile.full_name);
          if (newProfile.phone) setTouristContact(newProfile.phone);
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
        if (newProfile.full_name) setTouristName(newProfile.full_name);
        if (newProfile.phone) setTouristContact(newProfile.phone);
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

    // Platinum & Diamond Special Benefit check for Curated Gift Boxes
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

  function openOrderForm(item: Souvenir) {
    setDetailModalItem(null);
    setOrderingItem(item);
    setOrderQty("1");
    setOrderStatusMsg("");
  }

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!orderingItem || !session?.user) return;

    const qty = Math.max(1, parseInt(orderQty, 10) || 1);
    if (!touristName.trim() || !touristContact.trim() || !hotelName.trim()) {
      setOrderStatusMsg("Please enter your name, contact/WhatsApp, and hotel name.");
      return;
    }

    setSubmittingOrder(true);
    setOrderStatusMsg("");

    try {
      const { finalPrice } = getEffectivePrice(orderingItem);
      const totalPrice = finalPrice * qty;
      const { error } = await supabase.from("orders").insert([
        {
          souvenir_id: orderingItem.id,
          buyer_id: session.user.id,
          seller_id: orderingItem.seller_id,
          item_title: orderingItem.title,
          artisan_name: orderingItem.artisan_name,
          unit_price: finalPrice,
          quantity: qty,
          total_price: totalPrice,
          tourist_name: touristName.trim(),
          tourist_contact: touristContact.trim(),
          hotel_name: hotelName.trim(),
          room_number: roomNumber.trim(),
          delivery_notes: deliveryNotes.trim(),
          status: "Pending",
        },
      ]);

      if (error) {
        setOrderStatusMsg("Error placing order: " + error.message);
      } else {
        const threadKey = `${session.user.id}__${
          orderingItem.seller_id || orderingItem.artisan_name
        }`;
        setSelectedThreadKey(threadKey);
        setOrderStatusMsg(
          `Hotel delivery order placed for ${hotelName.trim()}! You can now chat or write a review in My Orders.`
        );
        setHotelName("");
        setRoomNumber("");
        setOrderQty("1");
        setDeliveryNotes("");
        loadOrders();
      }
    } finally {
      setSubmittingOrder(false);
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

  // Shared Star Rating Badge displayed on every Product Card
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
        <span>
          {hasReviews ? `${stat.avg.toFixed(1)} (${stat.count})` : "New (0)"}
        </span>
      </button>
    );
  }

  // Daraz-style Product Detail Pop-up Modal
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
              {/* Photo & Video Slideshow */}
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

                  <span
                    style={{
                      position: "absolute",
                      bottom: "8px",
                      right: "8px",
                      backgroundColor: "rgba(15, 23, 42, 0.78)",
                      color: "#ffffff",
                      fontSize: "11px",
                      fontWeight: "bold",
                      padding: "2px 8px",
                      borderRadius: "999px",
                    }}
                  >
                    {slides.length > 0
                      ? `${safeSlideIdx + 1}/${slides.length} • ${activeSlide?.label}`
                      : "No Media"}
                  </span>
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
                            display: "flex",
                            alignItems: "center",
                            gap: "4px",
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

              {/* Price, Badges, Description & Buy */}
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
                    <span
                      style={{
                        fontSize: "22px",
                        fontWeight: "bold",
                        color: "#0f5278",
                      }}
                    >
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

                  <div
                    style={{
                      fontSize: "12px",
                      color: "#475569",
                      marginBottom: "8px",
                    }}
                  >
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
                    <div
                      style={{
                        fontSize: "11.5px",
                        fontWeight: "bold",
                        color: "#0f5278",
                        marginBottom: "4px",
                      }}
                    >
                      Product Description
                    </div>
                    {detailModalItem.description ||
                      "Authentic Sri Lankan craft item prepared by a local maker."}
                  </div>
                </div>

                {session && profile?.role === "buyer" ? (
                  detailModalItem.hotel_delivery && (
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => openOrderForm(detailModalItem)}
                      style={{
                        width: "100%",
                        padding: "11px",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: BUYER_THEME.primaryDark,
                        color: "#ffffff",
                        fontWeight: "bold",
                        fontSize: "13.5px",
                        cursor: "pointer",
                      }}
                    >
                      Order for Hotel Delivery — LKR {finalPrice.toLocaleString()}
                    </button>
                  )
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
                    Sign In to Order This Item
                  </button>
                ) : null}
              </div>
            </div>

            {/* Bottom Section: Customer Reviews */}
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
                  No customer reviews yet for this product. Buyers can add star ratings, photos, and
                  videos from their <strong>My Hotel Delivery Orders</strong> section after ordering.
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
                          flexWrap: "wrap",
                          gap: "6px",
                          marginBottom: "5px",
                        }}
                      >
                        <div>
                          <strong style={{ fontSize: "13px", color: "#0f5278" }}>
                            {rev.buyer_name}
                          </strong>{" "}
                          <span className="cm-verified-badge" style={{ marginLeft: "4px" }}>
                            Verified Buyer
                          </span>
                        </div>
                        <div style={{ color: "#eab308", fontSize: "13.5px", fontWeight: "bold" }}>
                          {renderStarsString(rev.rating)}{" "}
                          <span style={{ color: "#713f12", fontSize: "12px" }}>
                            ({rev.rating}/5)
                          </span>
                        </div>
                      </div>

                      {rev.comment && (
                        <p
                          style={{
                            margin: "0 0 8px",
                            fontSize: "12.5px",
                            lineHeight: "1.5",
                            color: "#1e293b",
                          }}
                        >
                          {rev.comment}
                        </p>
                      )}

                      {rev.image_urls && rev.image_urls.length > 0 && (
                        <div
                          style={{
                            display: "flex",
                            gap: "7px",
                            flexWrap: "wrap",
                            marginBottom: rev.video_url ? "8px" : 0,
                          }}
                        >
                          {rev.image_urls.map((imgUrl, i) => (
                            <img
                              key={i}
                              src={imgUrl}
                              alt={`Customer review ${i + 1}`}
                              style={{
                                width: "74px",
                                height: "74px",
                                objectFit: "cover",
                                borderRadius: "8px",
                                border: "1px solid #eab308",
                              }}
                            />
                          ))}
                        </div>
                      )}

                      {rev.video_url && (
                        <video
                          src={rev.video_url}
                          controls
                          style={{
                            width: "100%",
                            maxHeight: "190px",
                            borderRadius: "8px",
                            backgroundColor: "#000000",
                            marginTop: "4px",
                          }}
                        />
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

  // Seller Edit Product Modal (Changes require Admin Approval)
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
                placeholder="Special Offer Tag (e.g. Hotel Guest Deal)"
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

            {editExistingImages.length > 0 && (
              <div>
                <div style={{ fontSize: "12px", fontWeight: "bold", color: "#0f5278", marginBottom: "5px" }}>
                  Select Front / Cover Image:
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {editExistingImages.map((imgUrl, idx) => {
                    const isCover = editCoverIdx === idx;
                    return (
                      <button
                        key={`${imgUrl}-${idx}`}
                        type="button"
                        onClick={() => setEditCoverIdx(idx)}
                        style={{
                          padding: "3px",
                          borderRadius: "8px",
                          border: isCover ? "2px solid #16a34a" : "1px solid #cbd5e1",
                          backgroundColor: isCover ? "#dcfce7" : "#ffffff",
                          cursor: "pointer",
                          textAlign: "center",
                        }}
                      >
                        <img
                          src={imgUrl}
                          alt={`Option ${idx + 1}`}
                          style={{
                            width: "54px",
                            height: "54px",
                            objectFit: "cover",
                            borderRadius: "6px",
                            display: "block",
                          }}
                        />
                        <div style={{ fontSize: "10px", fontWeight: "bold", color: "#14532d", marginTop: "2px" }}>
                          {isCover ? "★ Cover" : `Img ${idx + 1}`}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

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

            <label style={{ fontSize: "12px", fontWeight: "bold", color: "#0f5278" }}>
              <input
                type="checkbox"
                checked={editHotelDelivery}
                onChange={(e) => setEditHotelDelivery(e.target.checked)}
              />{" "}
              Hotel Delivery Available
            </label>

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
                  color: editProdMsg.startsWith("Error") || editProdMsg.startsWith("Database")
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

  // Modal for Buyer to submit Star Rating + Photo + Video + Text Review for an Order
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
              <div style={{ fontWeight: "bold", fontSize: "15.5px" }}>
                Rate &amp; Review Your Order
              </div>
              <div style={{ fontSize: "12px", opacity: 0.9 }}>
                {reviewingOrder.item_title} • Seller: {reviewingOrder.artisan_name}
              </div>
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
            <div>
              <div
                style={{
                  fontSize: "12.5px",
                  fontWeight: "bold",
                  color: BUYER_THEME.primaryDark,
                  marginBottom: "6px",
                }}
              >
                Select Star Rating:
              </div>
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    style={{
                      fontSize: "24px",
                      lineHeight: 1,
                      padding: "6px 10px",
                      borderRadius: "8px",
                      border:
                        reviewRating >= star
                          ? "2px solid #eab308"
                          : "1px solid #cbd5e1",
                      backgroundColor: reviewRating >= star ? "#fef9c3" : "#f8fafc",
                      color: reviewRating >= star ? "#eab308" : "#94a3b8",
                      cursor: "pointer",
                    }}
                  >
                    ★
                  </button>
                ))}
                <span
                  style={{
                    marginLeft: "6px",
                    fontSize: "13px",
                    fontWeight: "bold",
                    color: "#854d0e",
                  }}
                >
                  {reviewRating} / 5
                </span>
              </div>
            </div>

            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: BUYER_THEME.primaryDark,
                  marginBottom: "4px",
                }}
              >
                Write Your Review:
              </label>
              <textarea
                rows={3}
                placeholder="Share your experience with the product quality, packaging, and hotel delivery..."
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                style={{
                  ...compactInputStyle,
                  width: "100%",
                  boxSizing: "border-box",
                  borderColor: BUYER_THEME.border,
                  backgroundColor: BUYER_THEME.pageBg,
                  color: BUYER_THEME.text,
                }}
              />
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "10px",
                fontSize: "12px",
              }}
            >
              <label style={{ fontWeight: "bold", color: BUYER_THEME.primaryDark }}>
                Add Photos (up to 3):
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => setReviewImageFiles(e.target.files)}
                  style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
                />
              </label>

              <label style={{ fontWeight: "bold", color: BUYER_THEME.primaryDark }}>
                Add Video (optional):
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
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              {submittingReview ? "Uploading Review..." : "Submit Star Rating & Review"}
            </button>

            {reviewStatusMsg && (
              <p
                style={{
                  margin: 0,
                  fontSize: "12.5px",
                  fontWeight: "bold",
                  color: reviewStatusMsg.startsWith("Error") ? "#991b1b" : "#15803d",
                }}
              >
                {reviewStatusMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    );
  }

  // Helper to render the 4 subscription cards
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
                          border: "1px solid #86efac",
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
                      <div style={{ fontSize: "11px", color: plan.theme.muted, fontWeight: "bold" }}>
                        {plan.annualDiscountPercent}% off on annual plan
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

                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: `1px solid ${plan.theme.border}`,
                      borderRadius: "9px",
                      padding: "8px 10px",
                      fontSize: "12px",
                      color: plan.theme.text,
                      marginBottom: "10px",
                      lineHeight: "1.6",
                    }}
                  >
                    <div>
                      <strong>Items Limit:</strong>{" "}
                      {plan.maxItems === null ? "Unlimited Items" : `Only ${plan.maxItems} Items`}
                    </div>
                    <div>
                      <strong>Commission:</strong>{" "}
                      {plan.commissionPercent < 10
                        ? `0${plan.commissionPercent}%`
                        : `${plan.commissionPercent}%`}
                    </div>
                    <div>
                      <strong>Speed:</strong> {plan.approvalSla}
                    </div>
                  </div>

                  <div style={{ marginBottom: "12px" }}>
                    <div
                      style={{
                        fontSize: "11px",
                        fontWeight: "bold",
                        color: plan.theme.primaryDark,
                        marginBottom: "4px",
                      }}
                    >
                      {plan.id === "platinum" || plan.id === "diamond"
                        ? "Special VIP Benefits:"
                        : "Included Features:"}
                    </div>
                    <ul
                      style={{
                        margin: 0,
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
                  {isCurrent
                    ? `Renew / Switch (${plan.name})`
                    : `Pay & Activate ${plan.name}`}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Subscription Checkout Modal (Bank Slip Upload + Admin Verification OR Logical Visa/MasterCard + 3DS OTP)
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
                {checkoutPlan.badgeIcon} {checkoutPlan.name} (
                {billingCycle === "annual" ? "Annual" : "Monthly"})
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
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "8px",
                marginBottom: "14px",
              }}
            >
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
                    <div style={{ fontWeight: "bold", marginBottom: "3px" }}>
                      Deposit / Transfer LKR {totalDue.toLocaleString()} to:
                    </div>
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
                    style={{
                      ...compactInputStyle,
                      borderColor: checkoutPlan.theme.border,
                      backgroundColor: checkoutPlan.theme.pageBg,
                    }}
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
                        cursor: "pointer",
                      }}
                    >
                      Select Payment Receipt / Slip (JPG, PNG, or PDF):
                      <input
                        type="file"
                        accept="image/*,application/pdf,.pdf"
                        onChange={(e) => handleSlipFileSelection(e.target.files?.[0] || null)}
                        style={{ display: "block", marginTop: "6px", fontSize: "12px" }}
                      />
                    </label>

                    {slipFile && (
                      <div style={{ marginTop: "8px" }}>
                        <div
                          style={{
                            fontSize: "11.5px",
                            fontWeight: "bold",
                            color: "#15803d",
                            marginBottom: "6px",
                          }}
                        >
                          ✓ Selected: {slipFile.name} ({Math.round(slipFile.size / 1024)} KB)
                        </div>
                        {slipPreviewUrl && slipFile.type.startsWith("image/") && (
                          <img
                            src={slipPreviewUrl}
                            alt="Selected payment slip preview"
                            style={{
                              width: "100%",
                              maxHeight: "140px",
                              objectFit: "contain",
                              borderRadius: "8px",
                              border: "1px solid #cbd5e1",
                              backgroundColor: "#ffffff",
                            }}
                          />
                        )}
                        {slipFile.type === "application/pdf" && (
                          <div
                            style={{
                              padding: "8px 10px",
                              borderRadius: "7px",
                              backgroundColor: "#e0f2fe",
                              color: "#0f5278",
                              fontSize: "11.5px",
                              fontWeight: "bold",
                            }}
                          >
                            PDF Slip Ready for Admin Verification
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div style={{ fontSize: "11.5px", color: "#475569" }}>
                    Your slip is sent directly to <strong>Admin Verification</strong>. Your{" "}
                    <strong>{checkoutPlan.name}</strong> badge &amp; features activate as soon as
                    Admin approves it.
                  </div>
                </>
              ) : cardStep === "details" ? (
                <>
                  {/* Virtual Card Preview */}
                  <div
                    style={{
                      background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 60%, #0284c7 100%)",
                      color: "#ffffff",
                      borderRadius: "12px",
                      padding: "14px 16px",
                      boxShadow: "0 8px 20px rgba(15, 23, 42, 0.25)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: "14px",
                      }}
                    >
                      <span style={{ fontSize: "11px", opacity: 0.85 }}>SECURED CARD GATEWAY</span>
                      <span
                        style={{
                          backgroundColor: "#fde047",
                          color: "#0f172a",
                          fontWeight: "bold",
                          fontSize: "11px",
                          padding: "2px 8px",
                          borderRadius: "5px",
                        }}
                      >
                        {cardBrand}
                      </span>
                    </div>
                    <div
                      style={{
                        fontFamily: "monospace",
                        fontSize: "16px",
                        letterSpacing: "1.5px",
                        marginBottom: "12px",
                      }}
                    >
                      {cardNumber || "•••• •••• •••• ••••"}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        fontSize: "11px",
                        opacity: 0.9,
                      }}
                    >
                      <span>{(cardHolderName || "CARDHOLDER NAME").toUpperCase()}</span>
                      <span>EXP: {cardExpiry || "MM/YY"}</span>
                    </div>
                  </div>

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
                      placeholder="CVV (3 digits)"
                      maxLength={4}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, "").slice(0, 4))}
                      style={compactInputStyle}
                    />
                  </div>
                </>
              ) : (
                /* Step 2: 3D Secure Bank OTP Verification */
                <div
                  style={{
                    backgroundColor: "#f0f9ff",
                    border: "1.5px solid #0284c7",
                    borderRadius: "12px",
                    padding: "14px",
                    display: "flex",
                    flexDirection: "column",
                    gap: "9px",
                  }}
                >
                  <div style={{ fontWeight: "bold", fontSize: "14px", color: "#0f5278" }}>
                    3D Secure Bank OTP Verification
                  </div>
                  <div style={{ fontSize: "12px", color: "#334155", lineHeight: "1.5" }}>
                    Authorizing <strong>LKR {totalDue.toLocaleString()}</strong> on{" "}
                    <strong>
                      {cardBrand} •••• {cardNumber.replace(/\D/g, "").slice(-4)}
                    </strong>
                    . Enter the 6-digit OTP sent to your bank-registered phone (use{" "}
                    <strong>123456</strong> to test).
                  </div>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="Enter 6-Digit OTP (e.g. 123456)"
                    value={cardOtpInput}
                    onChange={(e) => setCardOtpInput(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    style={{
                      ...compactInputStyle,
                      textAlign: "center",
                      fontSize: "16px",
                      fontWeight: "bold",
                      letterSpacing: "4px",
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setCardStep("details");
                      setPaymentMsg("");
                    }}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#0284c7",
                      textDecoration: "underline",
                      fontSize: "11.5px",
                      cursor: "pointer",
                      alignSelf: "flex-start",
                    }}
                  >
                    ← Change Card Details
                  </button>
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
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {submittingPayment
                  ? "Verifying & Activating..."
                  : paymentMethod === "bank_slip"
                  ? "Upload Slip & Send to Admin for Verification"
                  : cardStep === "details"
                  ? `Proceed to 3D Secure Verification (LKR ${totalDue.toLocaleString()})`
                  : `Confirm OTP & Activate ${checkoutPlan.name}`}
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

  // Admin Slip Viewer Modal (Supports both Image & PDF Data URLs or Storage URLs)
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
            boxShadow: "0 20px 45px rgba(0,0,0,0.35)",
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
            <div>
              <div style={{ fontWeight: "bold", fontSize: "15px" }}>
                Payment Slip — {viewingSlipReq.shop_name}
              </div>
              <div style={{ fontSize: "11.5px", color: "#bae6fd" }}>
                Ref: {viewingSlipReq.reference_no} • Amount: LKR{" "}
                {viewingSlipReq.amount_lkr.toLocaleString()}
              </div>
            </div>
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

          <div style={{ padding: "14px", maxHeight: "75vh", overflowY: "auto" }}>
            {isPdf ? (
              <iframe
                src={viewingSlipReq.slip_url}
                title="Payment Slip PDF"
                style={{ width: "100%", height: "420px", border: "1px solid #cbd5e1", borderRadius: "8px" }}
              />
            ) : (
              <img
                src={viewingSlipReq.slip_url}
                alt="Payment Slip"
                style={{
                  width: "100%",
                  maxHeight: "440px",
                  objectFit: "contain",
                  borderRadius: "8px",
                  backgroundColor: "#f8fafc",
                }}
              />
            )}

            {viewingSlipReq.status === "pending" && (
              <div style={{ display: "flex", gap: "8px", marginTop: "12px" }}>
                <button
                  type="button"
                  onClick={() => {
                    handleAdminReviewSubscription(viewingSlipReq, "approved");
                    setViewingSlipReq(null);
                  }}
                  style={{
                    flex: 1,
                    padding: "9px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#15803d",
                    color: "#ffffff",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  ✓ Approve &amp; Activate Seller Badge
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleAdminReviewSubscription(viewingSlipReq, "rejected");
                    setViewingSlipReq(null);
                  }}
                  style={{
                    padding: "9px 14px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#dc2626",
                    color: "#ffffff",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Reject Slip
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // 1. PUBLIC LANDING PAGE + REGISTER / LOGIN MODAL
  // =========================================================================
  if (!session) {
    const allVerifiedTreasures = enrichedSouvenirs
      .filter((s) => s.is_verified)
      .sort((a, b) => {
        const tierDiff =
          (getSellerPlanForItem(b)?.priorityWeight || 0) -
          (getSellerPlanForItem(a)?.priorityWeight || 0);
        if (tierDiff !== 0) return tierDiff;
        return (salesCountMap[b.id] || 0) - (salesCountMap[a.id] || 0);
      });

    const listedTreasures =
      landingCategory === "All"
        ? allVerifiedTreasures
        : allVerifiedTreasures.filter((s) => s.category === landingCategory);
    const activeLandingCatObj = ALL_CATEGORIES.find((c) => c.name === landingCategory);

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
            padding: "46px 20px",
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
                marginBottom: "16px",
                boxShadow: "0 4px 12px rgba(15, 82, 120, 0.2)",
              }}
            >
              <span className="cm-pulse-dot" />
              Verified Local Artisans • Direct Hotel Delivery
            </span>

            <h1
              className="cm-fade-up"
              style={{ margin: "0 0 12px", fontSize: "30px", lineHeight: "1.25" }}
            >
              Take Home Authentic Sri Lankan Craftsmanship Without the Hassle
            </h1>

            <p
              className="cm-fade-up cm-delay-1"
              style={{
                margin: "0 auto 24px",
                maxWidth: "580px",
                fontSize: "15px",
                lineHeight: "1.6",
                color: "#e0f2fe",
              }}
            >
              Connect directly with verified Sri Lankan woodcarvers, tea makers, spice growers, and
              gift-box curators — delivered straight to your hotel or resort room.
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
                  padding: "13px 22px",
                  borderRadius: "10px",
                  border: "none",
                  backgroundColor: "#fde047",
                  color: "#0f5278",
                  fontWeight: "bold",
                  fontSize: "15px",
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
                  padding: "13px 22px",
                  borderRadius: "10px",
                  border: "2px solid #e0f2fe",
                  backgroundColor: "rgba(15, 82, 120, 0.55)",
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "15px",
                  cursor: "pointer",
                }}
              >
                Become a Seller
              </button>
            </div>
          </div>
        </section>

        <main style={{ maxWidth: "960px", margin: "0 auto", padding: "24px 16px" }}>
          <section
            id="landing-catalog"
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #bae6fd",
              borderRadius: "14px",
              padding: "14px",
              marginBottom: "28px",
              boxShadow: "0 6px 18px rgba(15, 82, 120, 0.06)",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "8px",
                marginBottom: "8px",
              }}
            >
              <div>
                <h3 style={{ margin: 0, color: "#0f5278", fontSize: "17px" }}>
                  {landingCategory === "All"
                    ? "Browse Sri Lankan Treasures (Click any card for Photos, Video & Reviews)"
                    : landingCategory}
                </h3>
                {activeLandingCatObj && (
                  <div style={{ fontSize: "12px", color: "#0284c7", marginTop: "2px" }}>
                    {activeLandingCatObj.examples}
                  </div>
                )}
              </div>
              <span
                style={{
                  backgroundColor: "#fef9c3",
                  border: "1px solid #fde047",
                  color: "#713f12",
                  fontSize: "11.5px",
                  fontWeight: "bold",
                  padding: "3px 10px",
                  borderRadius: "999px",
                }}
              >
                {listedTreasures.length} {listedTreasures.length === 1 ? "Item" : "Items"}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                gap: "7px",
                flexWrap: "wrap",
                marginBottom: "14px",
              }}
            >
              <button
                type="button"
                className="cm-pill"
                onClick={() => setLandingCategory("All")}
                style={{
                  padding: "5px 12px",
                  borderRadius: "999px",
                  border:
                    landingCategory === "All" ? "2px solid #0f5278" : "1px solid #7dd3fc",
                  backgroundColor: landingCategory === "All" ? "#fef08a" : "#e0f2fe",
                  color: "#0f5278",
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                All
              </button>
              {ALL_CATEGORIES.map((catObj) => {
                const active = landingCategory === catObj.name;
                const isGiftBox = catObj.name === GIFT_BOX_CATEGORY.name;
                return (
                  <button
                    key={catObj.name}
                    type="button"
                    className="cm-pill"
                    onClick={() => setLandingCategory(catObj.name)}
                    title={catObj.examples}
                    style={{
                      padding: "5px 12px",
                      borderRadius: "999px",
                      border: active
                        ? "2px solid #0f5278"
                        : isGiftBox
                        ? "1px solid #eab308"
                        : "1px solid #7dd3fc",
                      backgroundColor: active
                        ? "#fef08a"
                        : isGiftBox
                        ? "#fef9c3"
                        : "#e0f2fe",
                      color: isGiftBox ? "#713f12" : "#0f5278",
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    {catObj.name}
                  </button>
                );
              })}
            </div>

            {listedTreasures.length === 0 ? (
              <div
                style={{
                  textAlign: "center",
                  padding: "22px 12px",
                  backgroundColor: "#f8fcff",
                  borderRadius: "10px",
                  border: "1px dashed #bae6fd",
                  fontSize: "13px",
                  color: "#475569",
                }}
              >
                No verified items in <strong>{landingCategory}</strong> yet.{" "}
                {landingCategory !== "All" && (
                  <button
                    type="button"
                    onClick={() => setLandingCategory("All")}
                    style={{
                      background: "none",
                      border: "none",
                      color: "#0284c7",
                      fontWeight: "bold",
                      textDecoration: "underline",
                      cursor: "pointer",
                    }}
                  >
                    View All Categories
                  </button>
                )}
              </div>
            ) : (
              <div className="cm-compact-grid">
                {listedTreasures.map((item) => {
                  const { finalPrice, hasDiscount, discountPercent } = getEffectivePrice(item);
                  const sellerTierPlan = getSellerPlanForItem(item);
                  return (
                    <div
                      key={item.id}
                      className="cm-card"
                      onClick={() => openProductDetailModal(item)}
                      style={{
                        backgroundColor: "#ffffff",
                        border:
                          sellerTierPlan?.id === "diamond"
                            ? "1.5px solid #818cf8"
                            : "1px solid #e2e8f0",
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
                                backgroundColor: "#f0f9ff",
                                display: "block",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "100%",
                                height: "120px",
                                borderRadius: "7px",
                                backgroundColor: "#e0f2fe",
                                color: "#0f5278",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "11px",
                                fontWeight: "bold",
                                textAlign: "center",
                                padding: "6px",
                              }}
                            >
                              {item.category}
                            </div>
                          )}
                          {hasDiscount && (
                            <span
                              className="cm-discount-badge"
                              style={{
                                position: "absolute",
                                top: "6px",
                                left: "6px",
                              }}
                            >
                              -{discountPercent}%
                            </span>
                          )}
                        </div>

                        <div
                          style={{
                            fontSize: "12.5px",
                            fontWeight: "bold",
                            color: "#0c3b57",
                            lineHeight: "1.35",
                            marginBottom: "4px",
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {item.title}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            alignItems: "baseline",
                            gap: "5px",
                            marginBottom: "3px",
                            flexWrap: "wrap",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "13.5px",
                              fontWeight: "bold",
                              color: "#0284c7",
                            }}
                          >
                            LKR {finalPrice.toLocaleString()}
                          </span>
                          {hasDiscount && (
                            <span
                              style={{
                                fontSize: "11px",
                                color: "#94a3b8",
                                textDecoration: "line-through",
                              }}
                            >
                              {item.price.toLocaleString()}
                            </span>
                          )}
                        </div>

                        {item.offer_label && (
                          <div style={{ marginBottom: "4px" }}>
                            <span className="cm-offer-badge">★ {item.offer_label}</span>
                          </div>
                        )}

                        <div
                          style={{
                            fontSize: "11px",
                            color: "#64748b",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            marginBottom: "4px",
                          }}
                        >
                          {item.artisan_name}
                          {item.origin_city ? ` • ${item.origin_city}` : ""}
                        </div>

                        {sellerTierPlan && (
                          <div style={{ marginBottom: "5px" }}>
                            {renderSellerTierBadge(sellerTierPlan)}
                          </div>
                        )}

                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "4px",
                            flexWrap: "wrap",
                            marginBottom: "7px",
                          }}
                        >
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
                          openProductDetailModal(item);
                        }}
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          borderRadius: "7px",
                          border: "none",
                          backgroundColor: "#0f5278",
                          color: "#ffffff",
                          fontWeight: "bold",
                          fontSize: "11.5px",
                          cursor: "pointer",
                        }}
                      >
                        View Details &amp; Reviews
                      </button>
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
              marginBottom: "30px",
              lineHeight: "1.5",
            }}
          >
            <strong>Platform Safety Notice:</strong> {OFF_PLATFORM_NOTICE}
          </div>

          <section data-scroll-reveal="" className="cm-scroll-reveal" style={{ marginBottom: "34px" }}>
            <h2 style={{ textAlign: "center", color: "#0f5278", marginBottom: "18px" }}>
              How CeylonMemo Works
            </h2>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: "14px",
              }}
            >
              <div
                className="cm-card"
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #bae6fd",
                  borderRadius: "12px",
                  padding: "16px",
                }}
              >
                <div style={{ fontWeight: "bold", color: "#0284c7", marginBottom: "6px" }}>
                  1. Verified Artisans Only
                </div>
                <p style={{ margin: 0, fontSize: "13.5px", lineHeight: "1.5", color: "#334155" }}>
                  Every seller and souvenir listing is reviewed and verified by CeylonMemo before
                  going live.
                </p>
              </div>

              <div
                className="cm-card"
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #bae6fd",
                  borderRadius: "12px",
                  padding: "16px",
                  transitionDelay: "90ms",
                }}
              >
                <div style={{ fontWeight: "bold", color: "#0284c7", marginBottom: "6px" }}>
                  2. Order to Your Hotel
                </div>
                <p style={{ margin: 0, fontSize: "13.5px", lineHeight: "1.5", color: "#334155" }}>
                  Enter your Sri Lankan hotel or resort name and room number — no heavy luggage
                  carrying during your trip.
                </p>
              </div>

              <div
                className="cm-card"
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #bae6fd",
                  borderRadius: "12px",
                  padding: "16px",
                  transitionDelay: "180ms",
                }}
              >
                <div style={{ fontWeight: "bold", color: "#0284c7", marginBottom: "6px" }}>
                  3. Live Delivery &amp; Photo Reviews
                </div>
                <p style={{ margin: 0, fontSize: "13.5px", lineHeight: "1.5", color: "#334155" }}>
                  Track your hotel delivery and share star ratings, photos, and videos after
                  receiving your order.
                </p>
              </div>
            </div>
          </section>

          <section data-scroll-reveal="" className="cm-scroll-reveal" style={{ marginBottom: "20px" }}>
            <h2 style={{ textAlign: "center", color: "#0f5278", marginBottom: "6px" }}>
              What Travelers &amp; Customers Say
            </h2>
            <p
              style={{
                textAlign: "center",
                fontSize: "13.5px",
                color: "#475569",
                marginTop: 0,
                marginBottom: "18px",
              }}
            >
              Real experiences from visitors enjoying authentic Sri Lankan crafts delivered to
              their stay.
            </p>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                gap: "14px",
              }}
            >
              {TESTIMONIALS.map((t, idx) => (
                <div
                  key={t.name}
                  data-scroll-reveal=""
                  className="cm-card cm-scroll-reveal"
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #bae6fd",
                    borderTop: "4px solid #fde047",
                    borderRadius: "12px",
                    padding: "16px",
                    transitionDelay: `${idx * 100}ms`,
                  }}
                >
                  <div style={{ color: "#eab308", fontSize: "15px", marginBottom: "8px" }}>
                    {"★".repeat(t.rating)}
                  </div>
                  <p
                    style={{
                      margin: "0 0 12px",
                      fontSize: "13.5px",
                      lineHeight: "1.55",
                      color: "#334155",
                      fontStyle: "italic",
                    }}
                  >
                    &ldquo;{t.review}&rdquo;
                  </p>
                  <div style={{ fontWeight: "bold", fontSize: "13.5px", color: "#0f5278" }}>
                    {t.name}
                  </div>
                  <div style={{ fontSize: "12px", color: "#0284c7" }}>{t.country} • Traveler</div>
                </div>
              ))}
            </div>
          </section>
        </main>

        <footer
          data-scroll-reveal=""
          className="cm-scroll-reveal"
          style={{
            backgroundColor: "#0f5278",
            color: "#e0f2fe",
            padding: "24px 18px",
            fontSize: "13px",
          }}
        >
          <div
            style={{
              maxWidth: "860px",
              margin: "0 auto",
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
              gap: "18px",
              paddingBottom: "16px",
              borderBottom: "1px solid rgba(186, 230, 253, 0.25)",
            }}
          >
            <div>
              <div
                style={{
                  fontSize: "17px",
                  fontWeight: "bold",
                  color: "#ffffff",
                  marginBottom: "6px",
                }}
              >
                CeylonMemo
              </div>
              <div style={{ lineHeight: "1.5", color: "#bae6fd" }}>
                Authentic Sri Lankan artisan marketplace connecting local craft makers with
                hotel guests across Sri Lanka.
              </div>
            </div>

            <div>
              <div style={{ fontWeight: "bold", color: "#fde047", marginBottom: "6px" }}>
                Contact CeylonMemo
              </div>
              <div style={{ lineHeight: "1.7" }}>
                <div>
                  <strong>Email:</strong> {CONTACT_INFO.email}
                </div>
                <div>
                  <strong>Phone / WhatsApp:</strong> {CONTACT_INFO.phone}
                </div>
                <div>
                  <strong>Location:</strong> {CONTACT_INFO.location}
                </div>
              </div>
            </div>

            <div>
              <div style={{ fontWeight: "bold", color: "#fde047", marginBottom: "6px" }}>
                Quick Access
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "7px",
                  alignItems: "flex-start",
                }}
              >
                <button
                  type="button"
                  onClick={() => openAuth("register", "seller")}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#e0f2fe",
                    textDecoration: "underline",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Become a Seller
                </button>
                <button
                  type="button"
                  onClick={() => openAuth("register", "buyer")}
                  style={{
                    background: "none",
                    border: "none",
                    padding: 0,
                    color: "#e0f2fe",
                    textDecoration: "underline",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  Register as a Buyer
                </button>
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
                    padding: 0,
                    color: "#fde047",
                    textDecoration: "underline",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  Admin Portal
                </button>
              </div>
            </div>
          </div>

          <div
            style={{
              maxWidth: "860px",
              margin: "12px auto 0",
              textAlign: "center",
              fontSize: "12px",
              color: "#bae6fd",
            }}
          >
            © {new Date().getFullYear()} CeylonMemo. All rights reserved.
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
                boxShadow: "0 16px 40px rgba(0, 0, 0, 0.3)",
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
                <div
                  style={{
                    backgroundColor: "#fef9c3",
                    border: "1px solid #fde047",
                    borderRadius: "10px",
                    padding: "9px 12px",
                    fontSize: "12px",
                    color: "#713f12",
                    marginBottom: "14px",
                    lineHeight: "1.45",
                  }}
                >
                  <strong>Disclaimer:</strong> {OFF_PLATFORM_NOTICE}
                </div>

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
                      <div
                        style={{
                          fontSize: "12px",
                          fontWeight: "bold",
                          color: "#0f5278",
                          marginBottom: "6px",
                        }}
                      >
                        I am a:
                      </div>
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
                            cursor: "pointer",
                          }}
                        >
                          <input
                            type="checkbox"
                            checked={agreedOffPlatform}
                            onChange={(e) => setAgreedOffPlatform(e.target.checked)}
                            style={{ marginTop: "2px" }}
                          />
                          <span>
                            I agree that CeylonMemo is not responsible or liable for any
                            transactions, payments, or deliveries done outside the CeylonMemo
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
                          fontSize: "14.5px",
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

                    <div style={{ marginTop: "14px", textAlign: "center" }}>
                      <div style={{ fontSize: "12px", color: "#0284c7", marginBottom: "8px" }}>
                        — Or continue with —
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
                        <button
                          type="button"
                          className="cm-btn"
                          disabled={authBusy}
                          onClick={() => handleSocialLogin("google")}
                          style={socialBtnStyle}
                        >
                          Google
                        </button>
                        <button
                          type="button"
                          className="cm-btn"
                          disabled={authBusy}
                          onClick={() => handleSocialLogin("facebook")}
                          style={socialBtnStyle}
                        >
                          Facebook
                        </button>
                        <button
                          type="button"
                          className="cm-btn"
                          disabled={authBusy}
                          onClick={() => handleSocialLogin("twitter")}
                          style={socialBtnStyle}
                        >
                          X
                        </button>
                      </div>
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
                      className="cm-btn"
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
                  <p
                    style={{
                      marginTop: "10px",
                      padding: "9px",
                      borderRadius: "8px",
                      backgroundColor: "#fee2e2",
                      color: "#991b1b",
                      fontSize: "12.5px",
                    }}
                  >
                    {authError}
                  </p>
                )}

                {authSuccess && (
                  <p
                    style={{
                      marginTop: "10px",
                      padding: "9px",
                      borderRadius: "8px",
                      backgroundColor: "#dcfce7",
                      color: "#166534",
                      fontSize: "12.5px",
                    }}
                  >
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
          <p style={{ fontSize: "13px", color: "#555" }}>
            Signed in as <strong>{session.user.email}</strong>. Choose your role and accept the
            platform notice to continue.
          </p>
          {dataNotice && <p style={{ fontSize: "12px", color: "#b45309" }}>{dataNotice}</p>}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px", marginBottom: "12px" }}>
            <button
              type="button"
              onClick={() => setSelectedRole("buyer")}
              style={{
                padding: "10px",
                borderRadius: "10px",
                fontWeight: "bold",
                border: selectedRole === "buyer" ? "2px solid #0f5278" : "1px solid #bae6fd",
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
                padding: "10px",
                borderRadius: "10px",
                fontWeight: "bold",
                border: selectedRole === "seller" ? "2px solid #0f5278" : "1px solid #bae6fd",
                backgroundColor: selectedRole === "seller" ? "#fef08a" : "#f0f9ff",
                color: "#0f5278",
              }}
            >
              Seller (Artisan)
            </button>
          </div>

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
            {selectedRole === "seller" && (
              <input
                type="text"
                placeholder="City / Town (e.g. Kandy)"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                style={inputStyle}
              />
            )}

            <label
              style={{
                display: "flex",
                alignItems: "flex-start",
                gap: "8px",
                backgroundColor: "#fef9c3",
                border: "1px solid #fde047",
                padding: "10px",
                borderRadius: "8px",
                fontSize: "12.5px",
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
                I agree that CeylonMemo is not responsible or liable for any transactions,
                payments, or deliveries done outside the CeylonMemo platform.
              </span>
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

          <button
            type="button"
            onClick={handleLogout}
            style={{ marginTop: "12px", fontSize: "12px" }}
          >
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
    const isRejected =
      profile.subscription_status === "rejected" || latestSellerReq?.status === "rejected";
    const pendingPlan = getPlanById(latestSellerReq?.plan_tier || profile.subscription_tier);

    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: pendingPlan ? pendingPlan.theme.pageBg : "#f8fafc",
          fontFamily: "sans-serif",
          padding: "20px 16px",
          color: "#1e293b",
        }}
      >
        <style>{ANIMATION_STYLES}</style>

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
              flexWrap: "wrap",
              gap: "10px",
              marginBottom: "18px",
            }}
          >
            <div>
              <h2 style={{ margin: 0, color: "#0f5278", fontSize: "20px" }}>
                CeylonMemo — Seller Subscription &amp; Payment Verification
              </h2>
              <p style={{ margin: "3px 0 0", fontSize: "12.5px", color: "#475569" }}>
                Signed in as <strong>{profile.shop_name || profile.full_name}</strong> • Pay via
                Bank Transfer Slip (for Admin verification) or Visa/MasterCard to unlock your shop.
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
                color: "#334155",
                fontWeight: "bold",
                fontSize: "12.5px",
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
                padding: "16px",
                marginBottom: "18px",
                color: "#713f12",
              }}
            >
              <div style={{ fontWeight: "bold", fontSize: "15px", marginBottom: "4px" }}>
                Subscription Payment Slip Submitted — Pending Admin Verification
              </div>
              <div style={{ fontSize: "13px", lineHeight: "1.6" }}>
                Plan Requested: <strong>{pendingPlan?.name || "Seller Plan"}</strong> (
                {latestSellerReq?.billing_cycle === "annual" ? "Annual" : "Monthly"} • LKR{" "}
                {latestSellerReq?.amount_lkr.toLocaleString()}) • Reference:{" "}
                <strong>{latestSellerReq?.reference_no}</strong>
              </div>
              <div style={{ fontSize: "12px", marginTop: "6px" }}>
                Your Seller dashboard and <strong>{pendingPlan?.badgeLabel}</strong> badge will
                unlock automatically once Admin verifies your slip and approves the request.
              </div>
            </div>
          )}

          {isRejected && (
            <div
              style={{
                backgroundColor: "#fee2e2",
                border: "2px solid #ef4444",
                borderRadius: "14px",
                padding: "14px 16px",
                marginBottom: "18px",
                color: "#991b1b",
                fontSize: "13px",
              }}
            >
              <strong>Previous Slip Rejected:</strong> Please upload a clear payment receipt (Image
              or PDF) or pay with Visa/MasterCard below.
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

  // Platinum & Diamond Special Benefit: Priority Search & Category Placement
  function sortByTierPriorityAndSales(list: Souvenir[]) {
    return [...list].sort((a, b) => {
      const tierDiff =
        (getSellerPlanForItem(b)?.priorityWeight || 0) -
        (getSellerPlanForItem(a)?.priorityWeight || 0);
      if (tierDiff !== 0) return tierDiff;
      const salesDiff = (salesCountMap[b.id] || 0) - (salesCountMap[a.id] || 0);
      if (salesDiff !== 0) return salesDiff;
      return (b.stock_qty || 0) - (a.stock_qty || 0);
    });
  }

  const diamondSpotlightItems = sortByTierPriorityAndSales(
    searchedVerifiedSouvenirs.filter((s) => getSellerPlanForItem(s)?.id === "diamond")
  );

  const categorySections = ALL_CATEGORIES.map((catObj) => {
    const items = sortByTierPriorityAndSales(
      searchedVerifiedSouvenirs.filter((s) => s.category === catObj.name)
    );
    return { category: catObj.name, examples: catObj.examples, items };
  }).filter((group) =>
    selectedCategory === "All" ? group.items.length > 0 : group.category === selectedCategory
  );

  const popularGiftBoxes = sortByTierPriorityAndSales(
    searchedVerifiedSouvenirs.filter(
      (s) =>
        s.category === GIFT_BOX_CATEGORY.name ||
        s.title.toLowerCase().includes("gift box") ||
        s.description.toLowerCase().includes("gift box")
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
    const itemThreadKey = `${session?.user.id || ""}__${item.seller_id || item.artisan_name}`;
    const hasOrderedThisSeller = chatThreads.some(
      (t) => t.key === itemThreadKey || t.peerName === item.artisan_name
    );

    return (
      <div
        key={item.id}
        className="cm-card"
        onClick={() => openProductDetailModal(item)}
        style={{
          backgroundColor: "#ffffff",
          border:
            sellerTierPlan?.id === "diamond"
              ? "1.5px solid #818cf8"
              : sellerTierPlan?.id === "platinum"
              ? "1.5px solid #22d3ee"
              : `1px solid ${BUYER_THEME.border}`,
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
                  textAlign: "center",
                  padding: "6px",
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
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {item.title}
          </div>

          {item.offer_label && (
            <div style={{ marginBottom: "4px" }}>
              <span className="cm-offer-badge">★ {item.offer_label}</span>
            </div>
          )}

          {item.category === GIFT_BOX_CATEGORY.name && item.description && (
            <div
              style={{
                fontSize: "10.5px",
                color: "#713f12",
                backgroundColor: "#fef9c3",
                border: "1px solid #fde047",
                borderRadius: "6px",
                padding: "3px 6px",
                marginBottom: "4px",
                display: "-webkit-box",
                WebkitLineClamp: 2,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              {item.description}
            </div>
          )}

          <div
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "4px",
              marginBottom: "3px",
              flexWrap: "wrap",
            }}
          >
            <div>
              <span style={{ fontSize: "13.5px", fontWeight: "bold", color: BUYER_THEME.primary }}>
                LKR {finalPrice.toLocaleString()}
              </span>
              {hasDiscount && (
                <span
                  style={{
                    marginLeft: "5px",
                    fontSize: "10.5px",
                    color: "#94a3b8",
                    textDecoration: "line-through",
                  }}
                >
                  {item.price.toLocaleString()}
                </span>
              )}
            </div>
            {soldCount > 0 && (
              <span style={{ fontSize: "10.5px", fontWeight: "bold", color: BUYER_THEME.muted }}>
                {soldCount} sold
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: "11px",
              color: BUYER_THEME.muted,
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              marginBottom: "4px",
            }}
          >
            {item.artisan_name}
            {item.origin_city ? ` • ${item.origin_city}` : ""}
          </div>

          {sellerTierPlan && (
            <div style={{ marginBottom: "5px" }}>{renderSellerTierBadge(sellerTierPlan)}</div>
          )}

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "4px",
              flexWrap: "wrap",
              marginBottom: "7px",
            }}
          >
            <span className="cm-verified-badge">
              <span className="cm-pulse-dot" />
              Verified
            </span>
            {renderProductRatingBadge(item)}
          </div>
        </div>

        <div style={{ display: "flex", gap: "5px" }}>
          {item.hotel_delivery && (
            <button
              type="button"
              className="cm-btn"
              onClick={(e) => {
                e.stopPropagation();
                openOrderForm(item);
              }}
              style={{
                flex: 1,
                padding: "6px 7px",
                borderRadius: "7px",
                border: "none",
                backgroundColor: BUYER_THEME.primaryDark,
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "11.5px",
                cursor: "pointer",
              }}
            >
              Order
            </button>
          )}
          {hasOrderedThisSeller && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                const matched = chatThreads.find(
                  (t) => t.key === itemThreadKey || t.peerName === item.artisan_name
                );
                openOrderChat(matched?.key || itemThreadKey);
              }}
              style={{
                padding: "6px 8px",
                borderRadius: "7px",
                border: `1px solid ${BUYER_THEME.border}`,
                backgroundColor: BUYER_THEME.accentSoft,
                color: BUYER_THEME.primaryDark,
                fontWeight: "bold",
                fontSize: "11.5px",
                cursor: "pointer",
              }}
            >
              Chat
            </button>
          )}
        </div>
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
        {/* Top Role / Tier Header with Shop Tier Badge */}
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
            marginBottom: "12px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                style={{
                  width: "42px",
                  height: "42px",
                  borderRadius: "999px",
                  objectFit: "cover",
                  border: `2px solid ${theme.primary}`,
                }}
              />
            ) : (
              <div
                style={{
                  width: "42px",
                  height: "42px",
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
              <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                <h2 style={{ margin: 0, color: theme.primaryDark, fontSize: "19px" }}>
                  CeylonMemo
                </h2>
                <span
                  style={{
                    backgroundColor: theme.badgeBg,
                    color: theme.badgeText,
                    fontSize: "11px",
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
                      fontSize: "11px",
                      fontWeight: "bold",
                      padding: "3px 10px",
                      borderRadius: "999px",
                    }}
                  >
                    {activeSellerPlan.badgeIcon} {activeSellerPlan.badgeLabel}
                  </span>
                )}
              </div>
              <p style={{ margin: "2px 0 0", fontSize: "12.5px", color: theme.muted }}>
                Signed in as{" "}
                <strong>{profile.shop_name || profile.full_name || session.user.email}</strong>
              </p>
            </div>
          </div>

          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            {profile.role === "seller" && activeSellerPlan && (
              <button
                type="button"
                className="cm-btn"
                onClick={() => setShowChangePlanModal(true)}
                style={{
                  padding: "7px 12px",
                  borderRadius: "8px",
                  border: "none",
                  backgroundColor: activeSellerPlan.theme.primaryDark,
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                Upgrade / Change Plan
              </button>
            )}
            <button
              type="button"
              className="cm-btn"
              onClick={openProfileModal}
              style={{
                padding: "7px 13px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: theme.accentSoft,
                color: theme.primaryDark,
                fontWeight: "bold",
                fontSize: "12.5px",
                cursor: "pointer",
              }}
            >
              Edit Profile
            </button>
            <button
              type="button"
              className="cm-btn"
              onClick={handleLogout}
              style={{
                padding: "7px 14px",
                borderRadius: "8px",
                border: `1px solid ${theme.border}`,
                backgroundColor: "#ffffff",
                color: theme.primaryDark,
                fontWeight: "bold",
                fontSize: "12.5px",
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>

        <div
          data-scroll-reveal=""
          className="cm-scroll-reveal"
          style={{
            backgroundColor: "#fef9c3",
            border: "1px solid #fde047",
            borderRadius: "10px",
            padding: "9px 14px",
            fontSize: "12.5px",
            color: "#713f12",
            marginBottom: "18px",
          }}
        >
          {OFF_PLATFORM_NOTICE}
        </div>

        {/* ===================================================================== */}
        {/* BUYER PAGE                                                            */}
        {/* ===================================================================== */}
        {profile.role === "buyer" && (
          <div>
            <div
              className="cm-fade-up"
              style={{
                backgroundColor: "#ffffff",
                border: `1px solid ${BUYER_THEME.border}`,
                borderRadius: "14px",
                padding: "14px",
                marginBottom: "20px",
                boxShadow: "0 4px 14px rgba(22, 163, 74, 0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: "10px",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <div style={{ flex: "1 1 250px", display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Search cashews, achcharu, batik, masks, Ceylon tea, spices, gift boxes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      width: "100%",
                      borderColor: BUYER_THEME.border,
                      backgroundColor: BUYER_THEME.pageBg,
                      color: BUYER_THEME.text,
                    }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      style={{
                        padding: "8px 11px",
                        borderRadius: "8px",
                        border: `1px solid ${BUYER_THEME.border}`,
                        backgroundColor: BUYER_THEME.accentSoft,
                        color: BUYER_THEME.primaryDark,
                        fontWeight: "bold",
                        fontSize: "12px",
                        cursor: "pointer",
                      }}
                    >
                      Clear
                    </button>
                  )}
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
                  <button
                    type="button"
                    className="cm-btn"
                    onClick={() => {
                      setShowChatDrawer(false);
                      setShowProfileModal(false);
                      setShowNotifications((prev) => !prev);
                    }}
                    style={{
                      position: "relative",
                      padding: "8px 13px",
                      borderRadius: "9px",
                      border: `1px solid ${BUYER_THEME.border}`,
                      backgroundColor: BUYER_THEME.accentSoft,
                      color: BUYER_THEME.primaryDark,
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    Order Notifications
                    {unreadCount > 0 && (
                      <span
                        style={{
                          marginLeft: "6px",
                          backgroundColor: BUYER_THEME.primaryDark,
                          color: "#ffffff",
                          borderRadius: "999px",
                          padding: "1px 7px",
                          fontSize: "11px",
                        }}
                      >
                        {unreadCount}
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    className="cm-btn"
                    onClick={() => openOrderChat()}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "9px",
                      border: "none",
                      backgroundColor: BUYER_THEME.primaryDark,
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    Order Chat ({chatThreads.length})
                  </button>
                </div>
              </div>

              {showNotifications && (
                <div
                  className="cm-modal-pop"
                  style={{
                    marginTop: "12px",
                    border: `1px solid ${BUYER_THEME.border}`,
                    backgroundColor: BUYER_THEME.pageBg,
                    borderRadius: "10px",
                    padding: "12px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "8px",
                    }}
                  >
                    <strong style={{ color: BUYER_THEME.primaryDark, fontSize: "13px" }}>
                      My Order Notifications ({unreadCount} unread)
                    </strong>
                    <div style={{ display: "flex", gap: "8px" }}>
                      {buyerOrderNotifications.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            const allMap: Record<string, boolean> = {};
                            buyerOrderNotifications.forEach((n) => {
                              allMap[n.id] = true;
                            });
                            setReadNotificationIds(allMap);
                          }}
                          style={{
                            background: "none",
                            border: "none",
                            color: BUYER_THEME.primary,
                            textDecoration: "underline",
                            fontSize: "12px",
                            cursor: "pointer",
                          }}
                        >
                          Mark all read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowNotifications(false)}
                        style={{
                          background: "none",
                          border: "none",
                          color: BUYER_THEME.primaryDark,
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  {buyerOrderNotifications.length === 0 ? (
                    <div style={{ fontSize: "12.5px", color: BUYER_THEME.muted }}>
                      No order notifications yet. Place a hotel delivery order to get updates here.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                      {buyerOrderNotifications.map((n) => {
                        const isRead = !!readNotificationIds[n.id];
                        return (
                          <div
                            key={n.id}
                            onClick={() =>
                              setReadNotificationIds((prev) => ({ ...prev, [n.id]: true }))
                            }
                            style={{
                              padding: "8px 10px",
                              borderRadius: "8px",
                              backgroundColor: isRead ? "#ffffff" : BUYER_THEME.accentSoft,
                              border: `1px solid ${BUYER_THEME.border}`,
                              cursor: "pointer",
                            }}
                          >
                            <div
                              style={{
                                fontSize: "12.5px",
                                fontWeight: "bold",
                                color: BUYER_THEME.primaryDark,
                              }}
                            >
                              {n.title}{" "}
                              <span style={{ fontSize: "11px", color: BUYER_THEME.primary }}>
                                [{n.badge}]
                              </span>
                            </div>
                            <div style={{ fontSize: "12px", color: "#334155" }}>{n.detail}</div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              <div style={{ marginTop: "12px" }}>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: BUYER_THEME.primaryDark,
                    marginBottom: "7px",
                  }}
                >
                  Select Category (Platinum &amp; Diamond Artisans appear first):
                </div>
                <div style={{ display: "flex", gap: "7px", flexWrap: "wrap" }}>
                  <button
                    type="button"
                    className="cm-pill"
                    onClick={() => setSelectedCategory("All")}
                    style={{
                      padding: "5px 12px",
                      borderRadius: "999px",
                      border:
                        selectedCategory === "All"
                          ? `2px solid ${BUYER_THEME.primaryDark}`
                          : `1px solid ${BUYER_THEME.border}`,
                      backgroundColor:
                        selectedCategory === "All" ? BUYER_THEME.accentHover : BUYER_THEME.accentSoft,
                      color: BUYER_THEME.primaryDark,
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    All Categories
                  </button>
                  {ALL_CATEGORIES.map((catObj) => {
                    const active = selectedCategory === catObj.name;
                    const isGiftBox = catObj.name === GIFT_BOX_CATEGORY.name;
                    return (
                      <button
                        key={catObj.name}
                        type="button"
                        className="cm-pill"
                        onClick={() => setSelectedCategory(catObj.name)}
                        title={catObj.examples}
                        style={{
                          padding: "5px 12px",
                          borderRadius: "999px",
                          border: active
                            ? `2px solid ${BUYER_THEME.primaryDark}`
                            : isGiftBox
                            ? "1px solid #eab308"
                            : `1px solid ${BUYER_THEME.border}`,
                          backgroundColor: active
                            ? BUYER_THEME.accentHover
                            : isGiftBox
                            ? "#fef9c3"
                            : BUYER_THEME.accentSoft,
                          color: isGiftBox ? "#713f12" : BUYER_THEME.primaryDark,
                          fontWeight: "bold",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        {catObj.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* DIAMOND CROWN SPOTLIGHT (Diamond Shop Special Benefit) */}
            {diamondSpotlightItems.length > 0 && selectedCategory === "All" && (
              <section
                className="cm-fade-up"
                style={{
                  backgroundColor: "#eef2ff",
                  border: "2px solid #818cf8",
                  borderRadius: "14px",
                  padding: "13px",
                  marginBottom: "18px",
                  boxShadow: "0 8px 20px rgba(79, 70, 229, 0.12)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "10px",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <h4 style={{ margin: 0, color: "#312e81", fontSize: "15.5px" }}>
                        ♛ Diamond Crown Spotlight
                      </h4>
                      <span
                        style={{
                          backgroundColor: "#312e81",
                          color: "#ffffff",
                          fontSize: "10.5px",
                          fontWeight: "bold",
                          padding: "2px 9px",
                          borderRadius: "999px",
                        }}
                      >
                        Top Featured Artisans
                      </span>
                    </div>
                    <div style={{ fontSize: "11.5px", color: "#4338ca", marginTop: "2px" }}>
                      Flagship Sri Lankan collections from Diamond Crown verified shops
                    </div>
                  </div>
                </div>

                <div className="cm-compact-grid">
                  {diamondSpotlightItems.slice(0, 4).map((item) => renderCompactBuyerCard(item))}
                </div>
              </section>
            )}

            {orderingItem && (
              <div
                className="cm-modal-pop"
                style={{
                  border: `2px solid ${BUYER_THEME.primaryDark}`,
                  borderRadius: "12px",
                  padding: "14px",
                  marginBottom: "20px",
                  backgroundColor: "#ffffff",
                  color: BUYER_THEME.text,
                  boxShadow: "0 10px 24px rgba(22, 163, 74, 0.14)",
                }}
              >
                {(() => {
                  const { finalPrice } = getEffectivePrice(orderingItem);
                  const qtyNum = Math.max(1, parseInt(orderQty, 10) || 1);
                  return (
                    <>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <h4 style={{ margin: 0, color: BUYER_THEME.primaryDark }}>
                          Hotel Delivery Order: {orderingItem.title}
                        </h4>
                        <button
                          type="button"
                          onClick={() => setOrderingItem(null)}
                          style={{
                            padding: "4px 10px",
                            borderRadius: "6px",
                            border: `1px solid ${BUYER_THEME.border}`,
                            backgroundColor: BUYER_THEME.accentSoft,
                            color: BUYER_THEME.primaryDark,
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                        >
                          Close
                        </button>
                      </div>
                      <p style={{ fontSize: "12.5px", margin: "6px 0 10px" }}>
                        Unit Price: <strong>LKR {finalPrice.toLocaleString()}</strong> • Seller:{" "}
                        <strong>{orderingItem.artisan_name}</strong>
                      </p>

                      <form
                        onSubmit={handlePlaceOrder}
                        style={{ display: "flex", flexDirection: "column", gap: "8px" }}
                      >
                        <input
                          type="text"
                          placeholder="Your Full Name (Tourist)"
                          value={touristName}
                          onChange={(e) => setTouristName(e.target.value)}
                          style={{
                            ...compactInputStyle,
                            borderColor: BUYER_THEME.border,
                            backgroundColor: BUYER_THEME.pageBg,
                            color: BUYER_THEME.text,
                          }}
                        />
                        <input
                          type="text"
                          placeholder="WhatsApp / Phone / Email"
                          value={touristContact}
                          onChange={(e) => setTouristContact(e.target.value)}
                          style={{
                            ...compactInputStyle,
                            borderColor: BUYER_THEME.border,
                            backgroundColor: BUYER_THEME.pageBg,
                            color: BUYER_THEME.text,
                          }}
                        />
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <input
                            type="text"
                            placeholder="Hotel / Resort Name in Sri Lanka"
                            value={hotelName}
                            onChange={(e) => setHotelName(e.target.value)}
                            style={{
                              ...compactInputStyle,
                              flex: "2 1 190px",
                              borderColor: BUYER_THEME.border,
                              backgroundColor: BUYER_THEME.pageBg,
                              color: BUYER_THEME.text,
                            }}
                          />
                          <input
                            type="text"
                            placeholder="Room No. (optional)"
                            value={roomNumber}
                            onChange={(e) => setRoomNumber(e.target.value)}
                            style={{
                              ...compactInputStyle,
                              flex: "1 1 100px",
                              borderColor: BUYER_THEME.border,
                              backgroundColor: BUYER_THEME.pageBg,
                              color: BUYER_THEME.text,
                            }}
                          />
                        </div>
                        <input
                          type="number"
                          min="1"
                          max={Math.max(1, orderingItem.stock_qty)}
                          placeholder="Quantity"
                          value={orderQty}
                          onChange={(e) => setOrderQty(e.target.value)}
                          style={{
                            ...compactInputStyle,
                            borderColor: BUYER_THEME.border,
                            backgroundColor: BUYER_THEME.pageBg,
                            color: BUYER_THEME.text,
                          }}
                        />
                        <input
                          type="text"
                          placeholder="Delivery time or gift note (optional)"
                          value={deliveryNotes}
                          onChange={(e) => setDeliveryNotes(e.target.value)}
                          style={{
                            ...compactInputStyle,
                            borderColor: BUYER_THEME.border,
                            backgroundColor: BUYER_THEME.pageBg,
                            color: BUYER_THEME.text,
                          }}
                        />
                        <button
                          type="submit"
                          className="cm-btn"
                          disabled={submittingOrder}
                          style={{
                            padding: "9px",
                            borderRadius: "8px",
                            border: "none",
                            backgroundColor: BUYER_THEME.primaryDark,
                            color: "#ffffff",
                            fontWeight: "bold",
                            fontSize: "13px",
                            cursor: "pointer",
                          }}
                        >
                          {submittingOrder
                            ? "Placing Order..."
                            : `Confirm Hotel Order (LKR ${(finalPrice * qtyNum).toLocaleString()})`}
                        </button>
                      </form>
                    </>
                  );
                })()}
                {orderStatusMsg && (
                  <p style={{ marginTop: "8px", fontSize: "12.5px", fontWeight: "bold", color: "#15803d" }}>
                    {orderStatusMsg}
                  </p>
                )}
              </div>
            )}

            {categorySections.length === 0 ? (
              <div
                data-scroll-reveal=""
                className="cm-scroll-reveal"
                style={{
                  backgroundColor: "#ffffff",
                  border: `1px solid ${BUYER_THEME.border}`,
                  borderRadius: "12px",
                  padding: "20px",
                  textAlign: "center",
                  marginBottom: "24px",
                  fontSize: "13px",
                }}
              >
                No verified products match your search or category selection yet.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                {categorySections.map((group) => {
                  const isExpanded = !!expandedCategories[group.category];
                  const shownItems = isExpanded ? group.items : group.items.slice(0, 4);
                  const hasMoreItems = group.items.length > 4;

                  return (
                    <section
                      key={group.category}
                      data-scroll-reveal=""
                      className="cm-scroll-reveal"
                      style={{
                        backgroundColor: "#ffffff",
                        border: `1px solid ${BUYER_THEME.border}`,
                        borderRadius: "14px",
                        padding: "12px",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          marginBottom: "10px",
                          gap: "8px",
                          flexWrap: "wrap",
                        }}
                      >
                        <div>
                          <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                            <h4 style={{ margin: 0, color: BUYER_THEME.primaryDark, fontSize: "15px" }}>
                              {group.category}
                            </h4>
                            <span className="cm-bestseller-badge">Priority &amp; Best Selling</span>
                          </div>
                          <div style={{ fontSize: "11px", color: BUYER_THEME.muted, marginTop: "2px" }}>
                            {group.examples}
                          </div>
                        </div>

                        {hasMoreItems && (
                          <button
                            type="button"
                            className="cm-btn"
                            onClick={() => toggleSeeMoreCategory(group.category)}
                            style={{
                              padding: "5px 11px",
                              borderRadius: "7px",
                              border: `1px solid ${BUYER_THEME.border}`,
                              backgroundColor: BUYER_THEME.accentSoft,
                              color: BUYER_THEME.primaryDark,
                              fontWeight: "bold",
                              fontSize: "11.5px",
                              cursor: "pointer",
                            }}
                          >
                            {isExpanded ? "Show Less" : `See More (${group.items.length - 4} more)`}
                          </button>
                        )}
                      </div>

                      <div className="cm-compact-grid">
                        {shownItems.map((item) => renderCompactBuyerCard(item))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}

            {popularGiftBoxes.length > 0 && (
              <section
                data-scroll-reveal=""
                className="cm-scroll-reveal"
                style={{
                  marginTop: "22px",
                  backgroundColor: "#ffffff",
                  border: `2px solid ${BUYER_THEME.border}`,
                  borderRadius: "14px",
                  padding: "14px",
                  boxShadow: "0 8px 20px rgba(22, 163, 74, 0.08)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "10px",
                  }}
                >
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <h4 style={{ margin: 0, color: BUYER_THEME.primaryDark, fontSize: "15px" }}>
                        Most Popular Curated Gift Boxes
                      </h4>
                      <span className="cm-bestseller-badge">Platinum &amp; Diamond Bundles</span>
                    </div>
                    <div style={{ fontSize: "11px", color: BUYER_THEME.muted, marginTop: "2px" }}>
                      Handpicked gift boxes combining items across Ceylon Tea, Spices, Crafts, Dry Foods &amp; more
                    </div>
                  </div>

                  {popularGiftBoxes.length > 4 && (
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => setExpandedGiftBoxes((prev) => !prev)}
                      style={{
                        padding: "5px 11px",
                        borderRadius: "7px",
                        border: `1px solid ${BUYER_THEME.border}`,
                        backgroundColor: BUYER_THEME.accentSoft,
                        color: BUYER_THEME.primaryDark,
                        fontWeight: "bold",
                        fontSize: "11.5px",
                        cursor: "pointer",
                      }}
                    >
                      {expandedGiftBoxes
                        ? "Show Less"
                        : `See More (${popularGiftBoxes.length - 4} more)`}
                    </button>
                  )}
                </div>

                <div className="cm-compact-grid">
                  {(expandedGiftBoxes ? popularGiftBoxes : popularGiftBoxes.slice(0, 4)).map(
                    (giftItem) => renderCompactBuyerCard(giftItem)
                  )}
                </div>
              </section>
            )}

            {myBuyerOrders.length > 0 && (
              <div data-scroll-reveal="" className="cm-scroll-reveal" style={{ marginTop: "22px" }}>
                <h4 style={{ margin: "0 0 10px", color: BUYER_THEME.primaryDark }}>
                  My Hotel Delivery Orders (Rate &amp; Review Your Purchases)
                </h4>
                <div className="cm-compact-grid">
                  {myBuyerOrders.map((ord) => {
                    const tKey = `${ord.buyer_id || session.user.id}__${ord.seller_id || ord.artisan_name}`;
                    const myReviewForOrder = reviews.find(
                      (r) => r.order_id === ord.id && r.buyer_id === session.user.id
                    );

                    return (
                      <div
                        key={ord.id}
                        className="cm-card"
                        style={{
                          backgroundColor: "#ffffff",
                          border: `1px solid ${BUYER_THEME.border}`,
                          padding: "9px",
                          borderRadius: "10px",
                          fontSize: "12px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: "6px",
                        }}
                      >
                        <div>
                          <div style={{ fontWeight: "bold", color: BUYER_THEME.primaryDark, marginBottom: "3px" }}>
                            {ord.item_title} × {ord.quantity}
                          </div>
                          <div style={{ fontWeight: "bold", color: BUYER_THEME.primary, marginBottom: "3px" }}>
                            LKR {ord.total_price.toLocaleString()}
                          </div>
                          <div style={{ color: "#334155", marginBottom: "2px" }}>
                            Seller: <strong>{ord.artisan_name}</strong>
                          </div>
                          <div style={{ color: "#334155", marginBottom: "3px" }}>
                            Hotel: <strong>{ord.hotel_name}</strong>
                            {ord.room_number ? ` (${ord.room_number})` : ""}
                          </div>
                          <div style={{ marginBottom: "4px" }}>
                            Status: <strong>{ord.status}</strong>
                          </div>
                          {myReviewForOrder && (
                            <div
                              style={{
                                fontSize: "11px",
                                color: "#854d0e",
                                backgroundColor: "#fef9c3",
                                border: "1px solid #fde047",
                                borderRadius: "6px",
                                padding: "2px 6px",
                              }}
                            >
                              Your Rating: <strong>{renderStarsString(myReviewForOrder.rating)}</strong>
                            </div>
                          )}
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                          <button
                            type="button"
                            className="cm-btn"
                            onClick={() => openReviewModalForOrder(ord)}
                            style={{
                              padding: "6px 8px",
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

                          <button
                            type="button"
                            onClick={() => openOrderChat(tKey)}
                            style={{
                              padding: "5px 8px",
                              borderRadius: "7px",
                              border: `1px solid ${BUYER_THEME.border}`,
                              backgroundColor: BUYER_THEME.accentSoft,
                              color: BUYER_THEME.primaryDark,
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            Chat Seller
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* SELLER VIEW (Tier Badge + Special Benefits + Product Listing & Edit)  */}
        {/* ===================================================================== */}
        {profile.role === "seller" && activeSellerPlan && (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `2px solid ${activeSellerPlan.theme.border}`,
                borderRadius: "14px",
                padding: "12px 14px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "10px",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    flexWrap: "wrap",
                    marginBottom: "3px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: activeSellerPlan.theme.primaryDark,
                      color: "#ffffff",
                      fontSize: "11.5px",
                      fontWeight: "bold",
                      padding: "3px 10px",
                      borderRadius: "999px",
                    }}
                  >
                    {activeSellerPlan.badgeIcon} {activeSellerPlan.badgeLabel}
                  </span>
                  <span
                    style={{
                      fontWeight: "bold",
                      fontSize: "13.5px",
                      color: activeSellerPlan.theme.primaryDark,
                    }}
                  >
                    {activeSellerPlan.maxItems === null
                      ? `${mySellerProducts.length} Items Listed (Unlimited)`
                      : `${mySellerProducts.length} / ${activeSellerPlan.maxItems} Items Used`}
                  </span>
                </div>
                <div style={{ fontSize: "12px", color: activeSellerPlan.theme.muted }}>
                  Commission:{" "}
                  <strong>
                    {activeSellerPlan.commissionPercent < 10
                      ? `0${activeSellerPlan.commissionPercent}%`
                      : `${activeSellerPlan.commissionPercent}%`}
                  </strong>{" "}
                  • <strong>{activeSellerPlan.approvalSla}</strong>
                </div>
              </div>

              {/* Dedicated WhatsApp VIP Support for Diamond Sellers */}
              {activeSellerPlan.id === "diamond" && (
                <a
                  href={`https://wa.me/${CONTACT_INFO.whatsapp}?text=${encodeURIComponent(
                    `Hello CeylonMemo VIP Support, I am ${
                      profile.shop_name || profile.full_name
                    } (Diamond Crown Shop).`
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="cm-btn"
                  style={{
                    padding: "8px 13px",
                    borderRadius: "9px",
                    backgroundColor: "#15803d",
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "12px",
                    textDecoration: "none",
                  }}
                >
                  ♛ Dedicated VIP WhatsApp Support
                </a>
              )}
            </div>

            {/* Active Special Benefits Strip */}
            <div
              style={{
                backgroundColor: activeSellerPlan.theme.accentSoft,
                border: `1px solid ${activeSellerPlan.theme.border}`,
                borderRadius: "12px",
                padding: "10px 14px",
                display: "flex",
                gap: "8px",
                flexWrap: "wrap",
                alignItems: "center",
              }}
            >
              <strong style={{ fontSize: "12px", color: activeSellerPlan.theme.primaryDark }}>
                Active {activeSellerPlan.name} Perks:
              </strong>
              {activeSellerPlan.specialBenefits.map((benefit) => (
                <span
                  key={benefit}
                  style={{
                    backgroundColor: "#ffffff",
                    border: `1px solid ${activeSellerPlan.theme.border}`,
                    color: activeSellerPlan.theme.primaryDark,
                    fontSize: "11px",
                    fontWeight: "bold",
                    padding: "3px 9px",
                    borderRadius: "999px",
                  }}
                >
                  ✓ {benefit}
                </span>
              ))}
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                border: `1px solid ${activeSellerPlan.theme.border}`,
                borderRadius: "14px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  marginBottom: "10px",
                }}
              >
                <h4 style={{ margin: 0, color: activeSellerPlan.theme.primaryDark, fontSize: "15px" }}>
                  List a New Product or Multi-Item Gift Box
                </h4>
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => openOrderChat()}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: activeSellerPlan.theme.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "12px",
                    cursor: "pointer",
                  }}
                >
                  Buyer Order Chat ({chatThreads.length})
                </button>
              </div>

              {isSellerAtItemLimit && (
                <div
                  style={{
                    backgroundColor: "#fee2e2",
                    border: "1px solid #fca5a5",
                    color: "#991b1b",
                    padding: "9px 12px",
                    borderRadius: "9px",
                    fontSize: "12.5px",
                    marginBottom: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <span>
                    You have reached the <strong>{activeSellerPlan.maxItems}-item limit</strong> for{" "}
                    <strong>{activeSellerPlan.name}</strong>.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowChangePlanModal(true)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "7px",
                      border: "none",
                      backgroundColor: "#991b1b",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "11.5px",
                      cursor: "pointer",
                    }}
                  >
                    Upgrade Plan
                  </button>
                </div>
              )}

              {isGiftBoxRestrictedForSeller && (
                <div
                  style={{
                    backgroundColor: "#fef9c3",
                    border: "1.5px solid #eab308",
                    color: "#713f12",
                    padding: "9px 12px",
                    borderRadius: "9px",
                    fontSize: "12.5px",
                    marginBottom: "10px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "8px",
                  }}
                >
                  <span>
                    <strong>Curated Gift Boxes</strong> is a special benefit for{" "}
                    <strong>PLATINUM</strong> and <strong>DIAMOND</strong> shops.
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowChangePlanModal(true)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "7px",
                      border: "none",
                      backgroundColor: "#854d0e",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "11.5px",
                      cursor: "pointer",
                    }}
                  >
                    Upgrade to Platinum / Diamond
                  </button>
                </div>
              )}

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
                    style={{
                      ...compactInputStyle,
                      flex: "2 1 200px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      flex: "1 1 180px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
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
                    <div
                      style={{
                        fontSize: "12px",
                        fontWeight: "bold",
                        color: activeSellerPlan.theme.primaryDark,
                      }}
                    >
                      Select 1 or more categories included inside this Gift Box:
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
                              border: checked
                                ? `2px solid ${activeSellerPlan.theme.primaryDark}`
                                : `1px solid ${activeSellerPlan.theme.border}`,
                              backgroundColor: checked
                                ? activeSellerPlan.theme.primaryDark
                                : "#ffffff",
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
                      placeholder="List the exact items inside this gift box (e.g. 100g Ceylon Tea + Cinnamon Sticks + Coconut Shell Key Tag)"
                      value={giftBoxContentsList}
                      onChange={(e) => setGiftBoxContentsList(e.target.value)}
                      style={{
                        ...compactInputStyle,
                        borderColor: activeSellerPlan.theme.border,
                        backgroundColor: "#ffffff",
                        color: activeSellerPlan.theme.text,
                      }}
                    />
                  </div>
                )}

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="number"
                    placeholder="Price (LKR)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      flex: "1 1 120px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                  <input
                    type="number"
                    placeholder="Stock Qty"
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      width: "95px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                  <input
                    type="number"
                    min="0"
                    max="90"
                    placeholder="Discount % (e.g. 15)"
                    value={discountPercent}
                    onChange={(e) => setDiscountPercent(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      width: "120px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                  <input
                    type="text"
                    placeholder="Offer Label (e.g. Hotel Guest Deal)"
                    value={offerLabel}
                    onChange={(e) => setOfferLabel(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      flex: "1 1 160px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Artisan / Shop Name"
                    value={artisanName}
                    onChange={(e) => setArtisanName(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      flex: "1 1 150px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                  <input
                    type="text"
                    placeholder="City (e.g. Kandy)"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      flex: "1 1 130px",
                      borderColor: activeSellerPlan.theme.border,
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      color: activeSellerPlan.theme.text,
                    }}
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Story of this craft / item..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{
                    ...compactInputStyle,
                    borderColor: activeSellerPlan.theme.border,
                    backgroundColor: activeSellerPlan.theme.pageBg,
                    color: activeSellerPlan.theme.text,
                  }}
                />

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", fontSize: "12px" }}>
                  <label>
                    <strong>Photos (up to 4):</strong>{" "}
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
                    <strong>Video (optional):</strong>{" "}
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                {imageFiles && imageFiles.length > 1 && (
                  <div
                    style={{
                      backgroundColor: activeSellerPlan.theme.pageBg,
                      border: `1px solid ${activeSellerPlan.theme.border}`,
                      borderRadius: "9px",
                      padding: "8px",
                    }}
                  >
                    <div
                      style={{
                        fontSize: "11.5px",
                        fontWeight: "bold",
                        color: activeSellerPlan.theme.primaryDark,
                        marginBottom: "6px",
                      }}
                    >
                      Choose which photo appears first (Front Cover Image):
                    </div>
                    <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                      {Array.from(imageFiles)
                        .slice(0, 4)
                        .map((file, idx) => {
                          const isSelected = coverPhotoIndex === idx;
                          return (
                            <button
                              key={`${file.name}-${idx}`}
                              type="button"
                              onClick={() => setCoverPhotoIndex(idx)}
                              style={{
                                padding: "4px 8px",
                                borderRadius: "7px",
                                border: isSelected
                                  ? `2px solid ${activeSellerPlan.theme.primaryDark}`
                                  : "1px solid #cbd5e1",
                                backgroundColor: isSelected
                                  ? activeSellerPlan.theme.accentSoft
                                  : "#ffffff",
                                color: activeSellerPlan.theme.primaryDark,
                                fontWeight: "bold",
                                fontSize: "11px",
                                cursor: "pointer",
                              }}
                            >
                              {isSelected ? `★ Cover: ${file.name}` : `Photo ${idx + 1}: ${file.name}`}
                            </button>
                          );
                        })}
                    </div>
                  </div>
                )}

                <label style={{ fontSize: "12px" }}>
                  <input
                    type="checkbox"
                    checked={hotelDelivery}
                    onChange={(e) => setHotelDelivery(e.target.checked)}
                  />{" "}
                  Direct Hotel Delivery Available
                </label>

                <button
                  type="submit"
                  className="cm-btn"
                  disabled={uploading || isSellerAtItemLimit || isGiftBoxRestrictedForSeller}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor:
                      isSellerAtItemLimit || isGiftBoxRestrictedForSeller
                        ? "#94a3b8"
                        : activeSellerPlan.theme.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor:
                      isSellerAtItemLimit || isGiftBoxRestrictedForSeller
                        ? "not-allowed"
                        : "pointer",
                  }}
                >
                  {uploading
                    ? "Uploading & Saving..."
                    : isSellerAtItemLimit
                    ? "Item Limit Reached"
                    : isGiftBoxRestrictedForSeller
                    ? "Upgrade to Platinum / Diamond for Curated Gift Boxes"
                    : "Publish Product / Gift Box"}
                </button>
              </form>

              {statusMsg && (
                <p style={{ marginTop: "8px", fontSize: "12.5px", fontWeight: "bold" }}>
                  {statusMsg}
                </p>
              )}
            </div>

            <div>
              <h4 style={{ margin: "0 0 10px", color: activeSellerPlan.theme.primaryDark }}>
                My Listed Products ({mySellerProducts.length}
                {activeSellerPlan.maxItems !== null ? ` / ${activeSellerPlan.maxItems}` : ""})
              </h4>
              {mySellerProducts.length === 0 ? (
                <p style={{ fontSize: "13px" }}>You haven&apos;t added any products yet.</p>
              ) : (
                <div className="cm-compact-grid">
                  {mySellerProducts.map((item) => {
                    const { finalPrice, hasDiscount, discountPercent } = getEffectivePrice(item);
                    return (
                      <div
                        key={item.id}
                        className="cm-card"
                        onClick={() => openProductDetailModal(item)}
                        style={{
                          backgroundColor: "#ffffff",
                          border: `1px solid ${activeSellerPlan.theme.border}`,
                          padding: "8px",
                          borderRadius: "10px",
                          fontSize: "12px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          cursor: "pointer",
                        }}
                      >
                        <div>
                          {item.image_urls?.[0] ? (
                            <img
                              src={item.image_urls[0]}
                              alt={item.title}
                              style={{
                                width: "100%",
                                height: "110px",
                                objectFit: "cover",
                                borderRadius: "7px",
                                marginBottom: "6px",
                                display: "block",
                              }}
                            />
                          ) : (
                            <div
                              style={{
                                width: "100%",
                                height: "110px",
                                borderRadius: "7px",
                                backgroundColor: activeSellerPlan.theme.accentSoft,
                                color: activeSellerPlan.theme.primaryDark,
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontWeight: "bold",
                                fontSize: "11px",
                                marginBottom: "6px",
                              }}
                            >
                              {item.category}
                            </div>
                          )}

                          <div
                            style={{
                              fontWeight: "bold",
                              color: activeSellerPlan.theme.text,
                              marginBottom: "3px",
                              display: "-webkit-box",
                              WebkitLineClamp: 2,
                              WebkitBoxOrient: "vertical",
                              overflow: "hidden",
                            }}
                          >
                            {item.title}
                          </div>

                          <div style={{ marginBottom: "3px" }}>
                            <span
                              style={{
                                fontWeight: "bold",
                                color: activeSellerPlan.theme.primaryDark,
                              }}
                            >
                              LKR {finalPrice.toLocaleString()}
                            </span>
                            {hasDiscount && (
                              <span
                                style={{
                                  marginLeft: "5px",
                                  fontSize: "10.5px",
                                  color: "#b91c1c",
                                  fontWeight: "bold",
                                }}
                              >
                                (-{discountPercent}%)
                              </span>
                            )}
                          </div>

                          <div
                            style={{
                              color: activeSellerPlan.theme.muted,
                              fontSize: "11px",
                              marginBottom: "4px",
                            }}
                          >
                            Stock: {item.stock_qty} • {item.category}
                          </div>

                          <div style={{ marginBottom: "5px" }}>
                            {renderSellerTierBadge(activeSellerPlan)}
                          </div>

                          <div
                            style={{
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "space-between",
                              gap: "4px",
                              flexWrap: "wrap",
                              marginBottom: "7px",
                            }}
                          >
                            <span
                              className={
                                item.is_verified ? "cm-verified-badge" : "cm-pending-badge"
                              }
                            >
                              {item.is_verified && <span className="cm-pulse-dot" />}
                              {item.is_verified ? "Approved" : "Pending"}
                            </span>
                            {renderProductRatingBadge(item)}
                          </div>
                        </div>

                        <button
                          type="button"
                          className="cm-btn"
                          onClick={(e) => {
                            e.stopPropagation();
                            openEditProductModal(item);
                          }}
                          style={{
                            width: "100%",
                            padding: "6px 8px",
                            borderRadius: "7px",
                            border: `1px solid ${activeSellerPlan.theme.border}`,
                            backgroundColor: activeSellerPlan.theme.accentSoft,
                            color: activeSellerPlan.theme.primaryDark,
                            fontWeight: "bold",
                            fontSize: "11.5px",
                            cursor: "pointer",
                          }}
                        >
                          Edit Product
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h4 style={{ margin: "0 0 10px", color: activeSellerPlan.theme.primaryDark }}>
                Incoming Hotel Delivery Orders ({mySellerOrders.length})
              </h4>
              {mySellerOrders.length === 0 ? (
                <p style={{ fontSize: "13px" }}>No hotel orders received yet.</p>
              ) : (
                <div className="cm-compact-grid">
                  {mySellerOrders.map((ord) => {
                    const tKey = `${ord.buyer_id || ord.tourist_name}__${
                      ord.seller_id || profile.shop_name || session.user.id
                    }`;
                    return (
                      <div
                        key={ord.id}
                        className="cm-card"
                        style={{
                          backgroundColor: "#ffffff",
                          border: `1px solid ${activeSellerPlan.theme.border}`,
                          padding: "9px",
                          borderRadius: "10px",
                          fontSize: "12px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          gap: "6px",
                        }}
                      >
                        <div>
                          <div
                            style={{
                              fontWeight: "bold",
                              color: activeSellerPlan.theme.primaryDark,
                              marginBottom: "3px",
                            }}
                          >
                            {ord.item_title} × {ord.quantity}
                          </div>
                          <div style={{ fontWeight: "bold", marginBottom: "3px" }}>
                            LKR {ord.total_price.toLocaleString()}
                          </div>
                          <div style={{ marginBottom: "2px" }}>
                            Tourist: <strong>{ord.tourist_name}</strong>
                          </div>
                          <div style={{ marginBottom: "2px" }}>
                            Hotel: <strong>{ord.hotel_name}</strong>
                            {ord.room_number ? ` (${ord.room_number})` : ""}
                          </div>
                          <div>
                            Status: <strong>{ord.status}</strong>
                          </div>
                        </div>

                        <div style={{ display: "flex", flexDirection: "column", gap: "5px" }}>
                          <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                            <button
                              type="button"
                              onClick={() => handleUpdateOrderStatus(ord.id, "Preparing")}
                              style={{
                                flex: 1,
                                padding: "4px",
                                borderRadius: "6px",
                                border: `1px solid ${activeSellerPlan.theme.border}`,
                                backgroundColor: activeSellerPlan.theme.accentSoft,
                                color: activeSellerPlan.theme.primaryDark,
                                fontWeight: "bold",
                                fontSize: "10.5px",
                                cursor: "pointer",
                              }}
                            >
                              Prep
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateOrderStatus(ord.id, "Out for Delivery")}
                              style={{
                                flex: 1,
                                padding: "4px",
                                borderRadius: "6px",
                                border: `1px solid ${activeSellerPlan.theme.border}`,
                                backgroundColor: activeSellerPlan.theme.accentSoft,
                                color: activeSellerPlan.theme.primaryDark,
                                fontWeight: "bold",
                                fontSize: "10.5px",
                                cursor: "pointer",
                              }}
                            >
                              Sent
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                              style={{
                                flex: 1,
                                padding: "4px",
                                borderRadius: "6px",
                                border: "none",
                                backgroundColor: activeSellerPlan.theme.primaryDark,
                                color: "#ffffff",
                                fontWeight: "bold",
                                fontSize: "10.5px",
                                cursor: "pointer",
                              }}
                            >
                              Done
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => openOrderChat(tKey)}
                            style={{
                              padding: "5px 8px",
                              borderRadius: "7px",
                              border: `1px solid ${activeSellerPlan.theme.border}`,
                              backgroundColor: "#ffffff",
                              color: activeSellerPlan.theme.primaryDark,
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            Chat Buyer
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* ADMIN VIEW (Subscription Slip Verification + Product Approval)        */}
        {/* ===================================================================== */}
        {profile.role === "admin" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: `2px solid ${ADMIN_THEME.border}`,
                borderRadius: "14px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  marginBottom: "10px",
                }}
              >
                <h4 style={{ margin: 0, color: ADMIN_THEME.primaryDark }}>
                  Seller Subscription &amp; Payment Verification ({pendingSubscriptionRequests.length}{" "}
                  Pending)
                </h4>
              </div>

              {subscriptionRequests.length === 0 ? (
                <p style={{ fontSize: "13px", color: ADMIN_THEME.muted, margin: 0 }}>
                  No seller subscription payments submitted yet.
                </p>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                  {subscriptionRequests.map((req) => {
                    const planObj = getPlanById(req.plan_tier);
                    return (
                      <div
                        key={req.id}
                        style={{
                          backgroundColor: planObj ? planObj.theme.pageBg : "#f8fafc",
                          border: `1.5px solid ${planObj ? planObj.theme.border : "#cbd5e1"}`,
                          borderRadius: "10px",
                          padding: "11px 13px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "10px",
                        }}
                      >
                        <div style={{ fontSize: "12.5px", lineHeight: "1.6" }}>
                          <div>
                            <strong>{req.shop_name}</strong> ({req.seller_name}) •{" "}
                            <span
                              style={{
                                backgroundColor: planObj ? planObj.theme.primaryDark : "#0f5278",
                                color: "#ffffff",
                                fontWeight: "bold",
                                fontSize: "11px",
                                padding: "2px 8px",
                                borderRadius: "999px",
                              }}
                            >
                              {planObj?.name || req.plan_tier.toUpperCase()} (
                              {req.billing_cycle === "annual" ? "Annual" : "Monthly"})
                            </span>
                          </div>
                          <div>
                            Amount: <strong>LKR {req.amount_lkr.toLocaleString()}</strong> •
                            Method:{" "}
                            <strong>
                              {req.payment_method === "bank_slip"
                                ? "Bank Slip Upload"
                                : "Visa / MasterCard"}
                            </strong>{" "}
                            • Ref: <strong>{req.reference_no}</strong>
                          </div>
                          <div>
                            Status:{" "}
                            <strong
                              style={{
                                color:
                                  req.status === "approved"
                                    ? "#15803d"
                                    : req.status === "rejected"
                                    ? "#991b1b"
                                    : "#b45309",
                              }}
                            >
                              {req.status.toUpperCase()}
                            </strong>
                            {req.slip_url && (
                              <>
                                {" "}
                                •{" "}
                                <button
                                  type="button"
                                  onClick={() => setViewingSlipReq(req)}
                                  style={{
                                    background: "none",
                                    border: "none",
                                    padding: 0,
                                    color: "#0284c7",
                                    fontWeight: "bold",
                                    textDecoration: "underline",
                                    cursor: "pointer",
                                  }}
                                >
                                  View Uploaded Slip ({req.slip_file_name || "Receipt"})
                                </button>
                              </>
                            )}
                          </div>
                        </div>

                        {req.status === "pending" && (
                          <div style={{ display: "flex", gap: "7px" }}>
                            <button
                              type="button"
                              className="cm-btn"
                              onClick={() => handleAdminReviewSubscription(req, "approved")}
                              style={{
                                padding: "7px 12px",
                                borderRadius: "8px",
                                border: "none",
                                backgroundColor: "#15803d",
                                color: "#ffffff",
                                fontWeight: "bold",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Approve Plan &amp; Badge
                            </button>
                            <button
                              type="button"
                              className="cm-btn"
                              onClick={() => handleAdminReviewSubscription(req, "rejected")}
                              style={{
                                padding: "7px 12px",
                                borderRadius: "8px",
                                border: "none",
                                backgroundColor: "#dc2626",
                                color: "#ffffff",
                                fontWeight: "bold",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <h4 style={{ margin: "0 0 10px", color: ADMIN_THEME.primaryDark }}>
                Admin Product Verification (New &amp; Edited Listings)
              </h4>
              <div className="cm-compact-grid">
                {enrichedSouvenirs.map((item) => {
                  const { finalPrice, hasDiscount, discountPercent } = getEffectivePrice(item);
                  const sellerTierPlan = getSellerPlanForItem(item);
                  return (
                    <div
                      key={item.id}
                      className="cm-card"
                      onClick={() => openProductDetailModal(item)}
                      style={{
                        backgroundColor: "#ffffff",
                        border: `1px solid ${ADMIN_THEME.border}`,
                        padding: "8px",
                        borderRadius: "10px",
                        fontSize: "12px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        cursor: "pointer",
                      }}
                    >
                      <div>
                        {item.image_urls?.[0] ? (
                          <img
                            src={item.image_urls[0]}
                            alt={item.title}
                            style={{
                              width: "100%",
                              height: "110px",
                              objectFit: "cover",
                              borderRadius: "7px",
                              marginBottom: "6px",
                              display: "block",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "100%",
                              height: "110px",
                              borderRadius: "7px",
                              backgroundColor: ADMIN_THEME.accentSoft,
                              color: ADMIN_THEME.primaryDark,
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontWeight: "bold",
                              fontSize: "11px",
                              marginBottom: "6px",
                            }}
                          >
                            {item.category}
                          </div>
                        )}
                        <div style={{ fontWeight: "bold", marginBottom: "3px" }}>{item.title}</div>
                        <div style={{ color: ADMIN_THEME.muted, marginBottom: "3px" }}>
                          LKR {finalPrice.toLocaleString()}
                          {hasDiscount ? ` (-${discountPercent}%)` : ""} • {item.artisan_name}
                        </div>
                        {sellerTierPlan && (
                          <div style={{ marginBottom: "5px" }}>
                            {renderSellerTierBadge(sellerTierPlan)}
                          </div>
                        )}
                        <div
                          style={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: "4px",
                            flexWrap: "wrap",
                            marginBottom: "7px",
                          }}
                        >
                          <span
                            className={item.is_verified ? "cm-verified-badge" : "cm-pending-badge"}
                          >
                            {item.is_verified && <span className="cm-pulse-dot" />}
                            {item.is_verified ? "Verified" : "Pending"}
                          </span>
                          {renderProductRatingBadge(item)}
                        </div>
                      </div>

                      <button
                        type="button"
                        className="cm-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleVerify(item);
                        }}
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          borderRadius: "7px",
                          border: "none",
                          backgroundColor: item.is_verified ? "#facc15" : "#0284c7",
                          color: item.is_verified ? "#713f12" : "#ffffff",
                          fontWeight: "bold",
                          fontSize: "11.5px",
                          cursor: "pointer",
                        }}
                      >
                        {item.is_verified ? "Unverify" : "Approve"}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Product Detail Pop-up Modal */}
      {renderProductDetailModal()}

      {/* Seller Edit Product Modal */}
      {renderSellerEditProductModal()}

      {/* Write Review Modal */}
      {renderWriteReviewModal()}

      {/* Admin Slip Viewer Modal */}
      {renderAdminSlipViewerModal()}

      {/* Change / Upgrade Subscription Plan Modal */}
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
              maxWidth: "960px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              padding: "18px",
              boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
              margin: "auto",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: "12px",
              }}
            >
              <h3 style={{ margin: 0, color: "#0f5278" }}>
                Upgrade or Switch Seller Subscription Plan
              </h3>
              <button
                type="button"
                onClick={() => setShowChangePlanModal(false)}
                style={{
                  border: "1px solid #cbd5e1",
                  backgroundColor: "#f8fafc",
                  borderRadius: "8px",
                  padding: "5px 10px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>
            {renderSubscriptionPlansGrid(activeSellerPlan?.id || null)}
          </div>
        </div>
      )}

      {renderPlanPaymentModal()}

      {/* ===================================================================== */}
      {/* ORDER-LINKED CHAT MODAL                                               */}
      {/* ===================================================================== */}
      {showChatDrawer && profile.role !== "admin" && (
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
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "460px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: `2px solid ${theme.primaryDark}`,
              overflow: "hidden",
              boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
            }}
          >
            <div
              style={{
                backgroundColor: theme.primaryDark,
                color: "#ffffff",
                padding: "14px 16px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <div style={{ fontWeight: "bold", fontSize: "15.5px" }}>
                  Order Delivery Chat (Buyer ↔ Seller)
                </div>
                <div style={{ fontSize: "11.5px", opacity: 0.9 }}>
                  Available only for active hotel delivery orders
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChatDrawer(false)}
                style={{
                  border: "none",
                  backgroundColor: "#ffffff",
                  color: theme.primaryDark,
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
              {chatThreads.length === 0 ? (
                <div
                  style={{
                    backgroundColor: theme.pageBg,
                    border: `1px solid ${theme.border}`,
                    borderRadius: "10px",
                    padding: "14px",
                    fontSize: "13px",
                    color: theme.text,
                    textAlign: "center",
                  }}
                >
                  {profile.role === "buyer"
                    ? "You have no active orders yet. Place a hotel delivery order first to chat with that seller."
                    : "No buyer orders received yet. Once a buyer orders from your shop, you can chat with them here."}
                </div>
              ) : (
                <>
                  <div style={{ marginBottom: "10px" }}>
                    <label
                      style={{
                        display: "block",
                        fontSize: "11.5px",
                        fontWeight: "bold",
                        color: theme.primaryDark,
                        marginBottom: "4px",
                      }}
                    >
                      Select Order Conversation:
                    </label>
                    <select
                      value={activeThread?.key || ""}
                      onChange={(e) => setSelectedThreadKey(e.target.value)}
                      style={{
                        ...compactInputStyle,
                        width: "100%",
                        borderColor: theme.border,
                        backgroundColor: theme.pageBg,
                        color: theme.text,
                      }}
                    >
                      {chatThreads.map((t) => (
                        <option key={t.key} value={t.key}>
                          {t.peerName} — {t.itemTitle} ({t.hotelName})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div
                    style={{
                      height: "210px",
                      overflowY: "auto",
                      backgroundColor: theme.pageBg,
                      border: `1px solid ${theme.border}`,
                      borderRadius: "10px",
                      padding: "10px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                      marginBottom: "10px",
                    }}
                  >
                    {activeThreadMessages.length === 0 ? (
                      <div
                        style={{
                          fontSize: "12.5px",
                          color: theme.muted,
                          textAlign: "center",
                          marginTop: "65px",
                        }}
                      >
                        Start chatting with <strong>{activeThread?.peerName}</strong> about hotel
                        delivery timing or room drop-off.
                      </div>
                    ) : (
                      activeThreadMessages.map((m) => {
                        const isMine = m.sender_role === profile.role;
                        return (
                          <div
                            key={m.id}
                            style={{
                              alignSelf: isMine ? "flex-end" : "flex-start",
                              maxWidth: "82%",
                              backgroundColor: isMine ? theme.primaryDark : "#ffffff",
                              color: isMine ? "#ffffff" : theme.text,
                              border: `1px solid ${theme.border}`,
                              borderRadius: "10px",
                              padding: "7px 10px",
                              fontSize: "12.5px",
                            }}
                          >
                            <div style={{ fontSize: "10.5px", opacity: 0.85, marginBottom: "2px" }}>
                              <strong>{m.sender_name}</strong> • {m.time}
                            </div>
                            <div>{m.text}</div>
                          </div>
                        );
                      })
                    )}
                  </div>

                  <form onSubmit={handleSendChatMessage} style={{ display: "flex", gap: "8px" }}>
                    <input
                      type="text"
                      placeholder="Write a message about your order..."
                      value={chatDraft}
                      onChange={(e) => setChatDraft(e.target.value)}
                      style={{
                        ...compactInputStyle,
                        flex: 1,
                        borderColor: theme.border,
                        backgroundColor: theme.pageBg,
                        color: theme.text,
                      }}
                    />
                    <button
                      type="submit"
                      className="cm-btn"
                      style={{
                        padding: "8px 14px",
                        borderRadius: "8px",
                        border: "none",
                        backgroundColor: theme.primaryDark,
                        color: "#ffffff",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      Send
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* PROFILE VIEW & EDIT MODAL (Buyer / Seller / Admin)                    */}
      {/* ===================================================================== */}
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
            zIndex: 65,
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
              border: `2px solid ${theme.primaryDark}`,
              overflow: "hidden",
              boxShadow: "0 18px 40px rgba(0,0,0,0.28)",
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
              <div>
                <div style={{ fontWeight: "bold", fontSize: "16px" }}>
                  My {profile.role.toUpperCase()} Profile
                </div>
                <div style={{ fontSize: "12px", opacity: 0.9 }}>{session.user.email}</div>
              </div>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                style={{
                  border: "none",
                  backgroundColor: "#ffffff",
                  color: theme.primaryDark,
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
              style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "10px" }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
                {previewAvatar ? (
                  <img
                    src={previewAvatar}
                    alt="Profile preview"
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "999px",
                      objectFit: "cover",
                      border: `2px solid ${theme.primary}`,
                    }}
                  />
                ) : (
                  <div
                    style={{
                      width: "60px",
                      height: "60px",
                      borderRadius: "999px",
                      backgroundColor: theme.badgeBg,
                      color: theme.badgeText,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: "bold",
                      fontSize: "18px",
                      border: `2px solid ${theme.primary}`,
                    }}
                  >
                    {getInitials(editFullName || editShopName)}
                  </div>
                )}

                <div style={{ flex: 1 }}>
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: theme.primaryDark,
                      marginBottom: "4px",
                    }}
                  >
                    Upload Profile Photo:
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                    style={{ fontSize: "12px", width: "100%" }}
                  />
                </div>
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11.5px",
                    fontWeight: "bold",
                    color: theme.primaryDark,
                    marginBottom: "3px",
                  }}
                >
                  Full Name
                </label>
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  style={{
                    ...compactInputStyle,
                    width: "100%",
                    boxSizing: "border-box",
                    borderColor: theme.border,
                    backgroundColor: theme.pageBg,
                    color: theme.text,
                  }}
                />
              </div>

              {profile.role === "seller" && (
                <div>
                  <label
                    style={{
                      display: "block",
                      fontSize: "11.5px",
                      fontWeight: "bold",
                      color: theme.primaryDark,
                      marginBottom: "3px",
                    }}
                  >
                    Artisan / Shop Name
                  </label>
                  <input
                    type="text"
                    value={editShopName}
                    onChange={(e) => setEditShopName(e.target.value)}
                    style={{
                      ...compactInputStyle,
                      width: "100%",
                      boxSizing: "border-box",
                      borderColor: theme.border,
                      backgroundColor: theme.pageBg,
                      color: theme.text,
                    }}
                  />
                </div>
              )}

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11.5px",
                    fontWeight: "bold",
                    color: theme.primaryDark,
                    marginBottom: "3px",
                  }}
                >
                  WhatsApp / Phone Number
                </label>
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  style={{
                    ...compactInputStyle,
                    width: "100%",
                    boxSizing: "border-box",
                    borderColor: theme.border,
                    backgroundColor: theme.pageBg,
                    color: theme.text,
                  }}
                />
              </div>

              <div>
                <label
                  style={{
                    display: "block",
                    fontSize: "11.5px",
                    fontWeight: "bold",
                    color: theme.primaryDark,
                    marginBottom: "3px",
                  }}
                >
                  City / Location
                </label>
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  style={{
                    ...compactInputStyle,
                    width: "100%",
                    boxSizing: "border-box",
                    borderColor: theme.border,
                    backgroundColor: theme.pageBg,
                    color: theme.text,
                  }}
                />
              </div>

              <button
                type="submit"
                className="cm-btn"
                disabled={savingProfile}
                style={{
                  marginTop: "4px",
                  padding: "10px",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: theme.primaryDark,
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                {savingProfile ? "Saving Profile..." : "Save Profile Changes"}
              </button>

              {profileStatusMsg && (
                <p
                  style={{
                    margin: 0,
                    fontSize: "12.5px",
                    fontWeight: "bold",
                    color: profileStatusMsg.startsWith("Error") ? "#991b1b" : "#15803d",
                  }}
                >
                  {profileStatusMsg}
                </p>
              )}
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #7dd3fc",
  fontSize: "14px",
  backgroundColor: "#f8fcff",
  color: "#0c3b57",
};

const compactInputStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #7dd3fc",
  fontSize: "12.5px",
  backgroundColor: "#f8fcff",
  color: "#0c3b57",
};

const socialBtnStyle: React.CSSProperties = {
  padding: "8px",
  borderRadius: "8px",
  border: "1px solid #7dd3fc",
  backgroundColor: "#f0f9ff",
  color: "#0f5278",
  fontWeight: "bold",
  fontSize: "12px",
  cursor: "pointer",
};
