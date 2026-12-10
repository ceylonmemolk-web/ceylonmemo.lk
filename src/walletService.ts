import { supabase } from "./supabaseClient";
import type {
  Order,
  Profile,
  SubscriptionPlan,
  SubscriptionRequest,
  SubscriptionTierId,
} from "./dataAndTypes";
import { getPlanById } from "./dataAndTypes";

export interface PayoutRequest {
  id: string;
  seller_id: string;
  seller_name: string;
  shop_name: string;
  amount_lkr: number;
  bank_name: string;
  account_number: string;
  account_holder: string;
  note?: string;
  status: "pending" | "paid" | "rejected";
  created_at: string;
  processed_at?: string;
}

export interface SellerWalletSummary {
  sellerId: string;
  sellerName: string;
  shopName: string;
  tierId: SubscriptionTierId | null;
  planName: string;
  commissionPercent: number;
  grossSalesLkr: number;
  platformChargesLkr: number;
  receivedEarningsLkr: number;
  pendingPaymentLkr: number;
  alreadyPaidOutLkr: number;
  lockedInPendingPayoutLkr: number;
  availableForPayoutLkr: number;
}

export interface AdminWalletSummary {
  periodStart: string;
  periodEnd: string;
  totalGrossSalesLkr: number;
  totalCommissionEarnedLkr: number;
  totalSubscriptionCollectedLkr: number;
  totalPlatformIncomeLkr: number;
  totalSellerNetEarningsLkr: number;
  totalPendingPaymentsLkr: number;
  totalPaidOutToSellersLkr: number;
  totalPendingPayoutRequestsLkr: number;
  bySeller: SellerWalletSummary[];
  subscriptionByTier: {
    tier: string;
    label: string;
    amountLkr: number;
    count: number;
  }[];
  subscriptionByCycle: {
    monthlyLkr: number;
    annualLkr: number;
  };
}

export const PAYOUT_REQUESTS_STORAGE_KEY = "ceylonmemo_payout_requests_v1";

export function readLocalPayoutRequests(): PayoutRequest[] {
  try {
    const raw = localStorage.getItem(PAYOUT_REQUESTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PayoutRequest[]) : [];
  } catch {
    return [];
  }
}

export function writeLocalPayoutRequests(items: PayoutRequest[]): void {
  try {
    localStorage.setItem(PAYOUT_REQUESTS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadPayoutRequests(): Promise<PayoutRequest[]> {
  const localItems = readLocalPayoutRequests();
  try {
    const { data, error } = await supabase
      .from("payout_requests")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && Array.isArray(data)) {
      const dbItems = data as PayoutRequest[];
      const map = new Map<string, PayoutRequest>();
      for (const item of [...dbItems, ...localItems]) {
        map.set(item.id, item);
      }
      const merged = Array.from(map.values()).sort((a, b) =>
        b.created_at.localeCompare(a.created_at)
      );
      writeLocalPayoutRequests(merged);
      return merged;
    }
  } catch {
    // Fallback to localStorage if table is not created yet
  }
  return localItems;
}

export async function createPayoutRequest(params: {
  sellerId: string;
  sellerName: string;
  shopName: string;
  amountLkr: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  note?: string;
}): Promise<PayoutRequest[]> {
  const newReq: PayoutRequest = {
    id: `payout_${Date.now()}`,
    seller_id: params.sellerId,
    seller_name: params.sellerName.trim() || "Seller",
    shop_name: params.shopName.trim() || params.sellerName.trim() || "Shop",
    amount_lkr: Number(params.amountLkr),
    bank_name: params.bankName.trim(),
    account_number: params.accountNumber.trim(),
    account_holder: params.accountHolder.trim(),
    note: params.note?.trim() || "",
    status: "pending",
    created_at: new Date().toISOString(),
  };

  try {
    await supabase.from("payout_requests").insert([
      {
        id: newReq.id,
        seller_id: newReq.seller_id,
        seller_name: newReq.seller_name,
        shop_name: newReq.shop_name,
        amount_lkr: newReq.amount_lkr,
        bank_name: newReq.bank_name,
        account_number: newReq.account_number,
        account_holder: newReq.account_holder,
        note: newReq.note,
        status: newReq.status,
        created_at: newReq.created_at,
      },
    ]);
  } catch {
    // Continue with local persistence
  }

  const next = [newReq, ...readLocalPayoutRequests()];
  writeLocalPayoutRequests(next);
  return next;
}

export async function updatePayoutRequestStatus(
  payoutId: string,
  status: "paid" | "rejected"
): Promise<PayoutRequest[]> {
  const processedAt = new Date().toISOString();
  try {
    await supabase
      .from("payout_requests")
      .update({ status, processed_at: processedAt })
      .eq("id", payoutId);
  } catch {
    // Continue with local persistence
  }

  const next = readLocalPayoutRequests().map((r) =>
    r.id === payoutId ? { ...r, status, processed_at: processedAt } : r
  );
  writeLocalPayoutRequests(next);
  return next;
}

function isWithinDateRange(
  isoDate: string,
  startIso?: string,
  endIso?: string
): boolean {
  if (!startIso && !endIso) return true;
  const t = new Date(isoDate).getTime();
  if (isNaN(t)) return true;
  if (startIso) {
    const startMs = new Date(`${startIso}T00:00:00`).getTime();
    if (!isNaN(startMs) && t < startMs) return false;
  }
  if (endIso) {
    const endMs = new Date(`${endIso}T23:59:59.999`).getTime();
    if (!isNaN(endMs) && t > endMs) return false;
  }
  return true;
}

function resolveSellerCommissionPercent(params: {
  sellerId: string | null;
  shopName: string;
  profile?: Profile | null;
  sellerTiersMap?: Record<string, SubscriptionTierId>;
  subscriptionRequests?: SubscriptionRequest[];
}): {
  tierId: SubscriptionTierId | null;
  plan: SubscriptionPlan | null;
  commissionPercent: number;
} {
  const {
    sellerId,
    shopName,
    profile,
    sellerTiersMap,
    subscriptionRequests,
  } = params;

  let tierId: SubscriptionTierId | null = null;
  if (profile && profile.id === sellerId && profile.subscription_tier) {
    tierId = profile.subscription_tier;
  }
  if (!tierId && subscriptionRequests) {
    const approvedReq = subscriptionRequests.find(
      (r) =>
        r.status === "approved" &&
        ((sellerId && r.seller_id === sellerId) ||
          (shopName && r.shop_name.toLowerCase() === shopName.toLowerCase()))
    );
    if (approvedReq) tierId = approvedReq.plan_tier;
  }
  if (!tierId && sellerTiersMap) {
    if (sellerId && sellerTiersMap[sellerId]) {
      tierId = sellerTiersMap[sellerId];
    } else if (shopName && sellerTiersMap[shopName.toLowerCase()]) {
      tierId = sellerTiersMap[shopName.toLowerCase()];
    }
  }

  const plan = getPlanById(tierId);
  const commissionPercent = plan ? plan.commissionPercent : 10;
  return { tierId, plan, commissionPercent };
}

function isSettledOrderStatus(status: string): boolean {
  const normalized = (status || "").toLowerCase();
  return (
    normalized.includes("delivered") ||
    normalized.includes("paid") ||
    normalized.includes("completed")
  );
}

export function calculateSellerWallet(params: {
  sellerId: string;
  sellerName: string;
  shopName: string;
  orders: Order[];
  payoutRequests: PayoutRequest[];
  profile?: Profile | null;
  sellerTiersMap?: Record<string, SubscriptionTierId>;
  subscriptionRequests?: SubscriptionRequest[];
  startDate?: string;
  endDate?: string;
}): SellerWalletSummary {
  const {
    sellerId,
    sellerName,
    shopName,
    orders,
    payoutRequests,
    profile,
    sellerTiersMap,
    subscriptionRequests,
    startDate,
    endDate,
  } = params;

  const { tierId, plan, commissionPercent } = resolveSellerCommissionPercent({
    sellerId,
    shopName,
    profile,
    sellerTiersMap,
    subscriptionRequests,
  });

  const rate = commissionPercent / 100;

  const sellerOrders = orders.filter((ord) => {
    const matchesSeller =
      (sellerId && ord.seller_id === sellerId) ||
      (shopName &&
        ord.artisan_name.toLowerCase() === shopName.toLowerCase()) ||
      (sellerName &&
        ord.artisan_name.toLowerCase() === sellerName.toLowerCase());
    if (!matchesSeller) return false;
    return isWithinDateRange(ord.created_at, startDate, endDate);
  });

  let grossSalesLkr = 0;
  let platformChargesLkr = 0;
  let receivedEarningsLkr = 0;
  let pendingPaymentLkr = 0;

  for (const ord of sellerOrders) {
    const gross = Number(ord.total_price) || 0;
    const fee = gross * rate;
    const net = Math.max(0, gross - fee);

    grossSalesLkr += gross;
    platformChargesLkr += fee;

    if (isSettledOrderStatus(ord.status)) {
      receivedEarningsLkr += net;
    } else {
      pendingPaymentLkr += net;
    }
  }

  const sellerPayouts = payoutRequests.filter((p) => p.seller_id === sellerId);
  let alreadyPaidOutLkr = 0;
  let lockedInPendingPayoutLkr = 0;

  for (const p of sellerPayouts) {
    const amt = Number(p.amount_lkr) || 0;
    if (p.status === "paid") {
      alreadyPaidOutLkr += amt;
    } else if (p.status === "pending") {
      lockedInPendingPayoutLkr += amt;
    }
  }

  const availableForPayoutLkr = Math.max(
    0,
    receivedEarningsLkr - alreadyPaidOutLkr - lockedInPendingPayoutLkr
  );

  return {
    sellerId,
    sellerName,
    shopName,
    tierId,
    planName: plan ? plan.name : "SILVER SHOP (Default)",
    commissionPercent,
    grossSalesLkr,
    platformChargesLkr,
    receivedEarningsLkr,
    pendingPaymentLkr,
    alreadyPaidOutLkr,
    lockedInPendingPayoutLkr,
    availableForPayoutLkr,
  };
}

export function calculateAdminWallet(params: {
  orders: Order[];
  payoutRequests: PayoutRequest[];
  subscriptionRequests: SubscriptionRequest[];
  sellerTiersMap?: Record<string, SubscriptionTierId>;
  startDate: string;
  endDate: string;
}): AdminWalletSummary {
  const {
    orders,
    payoutRequests,
    subscriptionRequests,
    sellerTiersMap,
    startDate,
    endDate,
  } = params;

  const sellerKeys = new Map<
    string,
    { sellerId: string; sellerName: string; shopName: string }
  >();

  for (const ord of orders) {
    if (!isWithinDateRange(ord.created_at, startDate, endDate)) continue;
    const key = ord.seller_id || ord.artisan_name.toLowerCase();
    if (!sellerKeys.has(key)) {
      sellerKeys.set(key, {
        sellerId: ord.seller_id || key,
        sellerName: ord.artisan_name || "Seller",
        shopName: ord.artisan_name || "Artisan Shop",
      });
    }
  }

  for (const req of subscriptionRequests) {
    const key = req.seller_id || req.shop_name.toLowerCase();
    if (!sellerKeys.has(key)) {
      sellerKeys.set(key, {
        sellerId: req.seller_id || key,
        sellerName: req.seller_name || req.shop_name || "Seller",
        shopName: req.shop_name || req.seller_name || "Artisan Shop",
      });
    }
  }

  for (const p of payoutRequests) {
    const key = p.seller_id || p.shop_name.toLowerCase();
    if (!sellerKeys.has(key)) {
      sellerKeys.set(key, {
        sellerId: p.seller_id || key,
        sellerName: p.seller_name || p.shop_name || "Seller",
        shopName: p.shop_name || p.seller_name || "Artisan Shop",
      });
    }
  }

  const bySeller: SellerWalletSummary[] = Array.from(sellerKeys.values())
    .map((s) =>
      calculateSellerWallet({
        sellerId: s.sellerId,
        sellerName: s.sellerName,
        shopName: s.shopName,
        orders,
        payoutRequests,
        sellerTiersMap,
        subscriptionRequests,
        startDate,
        endDate,
      })
    )
    .sort((a, b) => b.grossSalesLkr - a.grossSalesLkr);

  let totalGrossSalesLkr = 0;
  let totalCommissionEarnedLkr = 0;
  let totalSellerNetEarningsLkr = 0;
  let totalPendingPaymentsLkr = 0;
  let totalPaidOutToSellersLkr = 0;
  let totalPendingPayoutRequestsLkr = 0;

  for (const s of bySeller) {
    totalGrossSalesLkr += s.grossSalesLkr;
    totalCommissionEarnedLkr += s.platformChargesLkr;
    totalSellerNetEarningsLkr += s.receivedEarningsLkr;
    totalPendingPaymentsLkr += s.pendingPaymentLkr;
    totalPaidOutToSellersLkr += s.alreadyPaidOutLkr;
    totalPendingPayoutRequestsLkr += s.lockedInPendingPayoutLkr;
  }

  const tierMap = new Map<
    string,
    { tier: string; label: string; amountLkr: number; count: number }
  >([
    ["silver", { tier: "silver", label: "SILVER SHOP", amountLkr: 0, count: 0 }],
    ["gold", { tier: "gold", label: "GOLD SHOP", amountLkr: 0, count: 0 }],
    [
      "platinum",
      { tier: "platinum", label: "PLATINUM SHOP", amountLkr: 0, count: 0 },
    ],
    [
      "diamond",
      { tier: "diamond", label: "DIAMOND SHOP", amountLkr: 0, count: 0 },
    ],
  ]);

  let totalSubscriptionCollectedLkr = 0;
  let monthlyLkr = 0;
  let annualLkr = 0;

  for (const req of subscriptionRequests) {
    if (req.status !== "approved") continue;
    if (!isWithinDateRange(req.created_at, startDate, endDate)) continue;

    const amt = Number(req.amount_lkr) || 0;
    totalSubscriptionCollectedLkr += amt;
    if (req.billing_cycle === "annual") {
      annualLkr += amt;
    } else {
      monthlyLkr += amt;
    }

    const existingTier = tierMap.get(req.plan_tier) || {
      tier: req.plan_tier,
      label: req.plan_tier.toUpperCase(),
      amountLkr: 0,
      count: 0,
    };
    existingTier.amountLkr += amt;
    existingTier.count += 1;
    tierMap.set(req.plan_tier, existingTier);
  }

  return {
    periodStart: startDate,
    periodEnd: endDate,
    totalGrossSalesLkr,
    totalCommissionEarnedLkr,
    totalSubscriptionCollectedLkr,
    totalPlatformIncomeLkr:
      totalCommissionEarnedLkr + totalSubscriptionCollectedLkr,
    totalSellerNetEarningsLkr,
    totalPendingPaymentsLkr,
    totalPaidOutToSellersLkr,
    totalPendingPayoutRequestsLkr,
    bySeller,
    subscriptionByTier: Array.from(tierMap.values()),
    subscriptionByCycle: { monthlyLkr, annualLkr },
  };
}
