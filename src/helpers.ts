import type {
  KeepsakeMemory,
  ProductReview,
  PromoMeta,
  Souvenir,
  SubscriptionPlan,
  SubscriptionRequest,
  SubscriptionTierId,
} from "./dataAndTypes";
import {
  DEFAULT_KEEPSAKE_MEMORIES,
  MEMORIES_STORAGE_KEY,
  PROMOS_STORAGE_KEY,
  REVIEWS_STORAGE_KEY,
  SELLER_TIERS_STORAGE_KEY,
  SUB_REQUESTS_STORAGE_KEY,
} from "./dataAndTypes";

export function getPlanAmount(
  plan: SubscriptionPlan,
  cycle: "monthly" | "annual"
): number {
  if (cycle === "monthly") return plan.monthlyPrice;
  const discountedMonthly = Math.round(
    plan.monthlyPrice * (1 - plan.annualDiscountPercent / 100)
  );
  return discountedMonthly * 12;
}

export function getInitials(name?: string): string {
  const clean = (name || "CM").trim();
  if (!clean) return "CM";
  const parts = clean.split(/\s+/);
  return parts.length >= 2
    ? `${parts[0][0]}${parts[1][0]}`.toUpperCase()
    : clean.slice(0, 2).toUpperCase();
}

export function readLocalMemories(): KeepsakeMemory[] {
  try {
    const raw = localStorage.getItem(MEMORIES_STORAGE_KEY);
    if (!raw) return DEFAULT_KEEPSAKE_MEMORIES;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0
      ? parsed
      : DEFAULT_KEEPSAKE_MEMORIES;
  } catch {
    return DEFAULT_KEEPSAKE_MEMORIES;
  }
}

export function writeLocalMemories(list: KeepsakeMemory[]): void {
  try {
    localStorage.setItem(MEMORIES_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage error
  }
}

export function readLocalRequests(): SubscriptionRequest[] {
  try {
    const raw = localStorage.getItem(SUB_REQUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalRequests(list: SubscriptionRequest[]): void {
  try {
    localStorage.setItem(SUB_REQUESTS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota warning
  }
}

export function readLocalReviews(): ProductReview[] {
  try {
    const raw = localStorage.getItem(REVIEWS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function writeLocalReviews(list: ProductReview[]): void {
  try {
    localStorage.setItem(REVIEWS_STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage error
  }
}

export function readLocalPromos(): Record<string, PromoMeta> {
  try {
    const raw = localStorage.getItem(PROMOS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeLocalPromos(map: Record<string, PromoMeta>): void {
  try {
    localStorage.setItem(PROMOS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

export function readLocalSellerTiers(): Record<string, SubscriptionTierId> {
  try {
    const raw = localStorage.getItem(SELLER_TIERS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export function writeLocalSellerTiers(
  map: Record<string, SubscriptionTierId>
): void {
  try {
    localStorage.setItem(SELLER_TIERS_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

export function getEffectivePrice(item: Souvenir): {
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

export function renderStarsString(rating: number): string {
  const rounded = Math.max(0, Math.min(5, Math.round(rating)));
  return "★".repeat(rounded) + "☆".repeat(5 - rounded);
}

export function formatCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ");
}

export function detectCardBrand(value: string): "VISA" | "MASTERCARD" | "CARD" {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("4")) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  return "CARD";
}

export function passesLuhnCheck(value: string): boolean {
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

export function formatExpiry(value: string): string {
  const digits = value.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function isValidExpiry(exp: string): boolean {
  const match = exp.match(/^(\d{2})\/(\d{2})$/);
  if (!match) return false;
  const month = parseInt(match[1], 10);
  const year = 2000 + parseInt(match[2], 10);
  if (month < 1 || month > 12) return false;
  const now = new Date();
  const expDate = new Date(year, month, 0, 23, 59, 59);
  return expDate >= now;
}

export function fileToDataUrl(file: File): Promise<string> {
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

export function toIsoDateInput(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function getWeekStartKey(d: Date): string {
  const copy = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const day = copy.getDay();
  const diff = copy.getDate() - day + (day === 0 ? -6 : 1);
  copy.setDate(diff);
  return toIsoDateInput(copy);
}

export function getMonthKey(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}
