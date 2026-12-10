import { supabase } from "./supabaseClient";
import type {
  Profile,
  SubscriptionPlan,
  SubscriptionRequest,
  SubscriptionTierId,
} from "./dataAndTypes";
import { CONTACT_INFO, SUBSCRIPTION_PLANS } from "./dataAndTypes";
import {
  detectCardBrand,
  getPlanAmount,
  readLocalRequests,
  readLocalSellerTiers,
  writeLocalRequests,
  writeLocalSellerTiers,
} from "./helpers";

export function buildWhatsAppSlipUrl(params: {
  plan: SubscriptionPlan;
  billingCycle: "monthly" | "annual";
  amountLkr: number;
  shopOrSellerName: string;
  referenceNo?: string;
  whatsappNumber?: string;
}): string {
  const {
    plan,
    billingCycle,
    amountLkr,
    shopOrSellerName,
    referenceNo,
    whatsappNumber = CONTACT_INFO.whatsapp,
  } = params;

  const refPart = referenceNo?.trim() ? ` | Ref: ${referenceNo.trim()}` : "";
  const message =
    `Hello CeylonMemo Team, I am sending my bank transfer slip for ${plan.name} ` +
    `(${billingCycle}, LKR ${amountLkr.toLocaleString()}). ` +
    `Shop: ${shopOrSellerName || "Seller"}${refPart}`;

  const cleanPhone = String(whatsappNumber || "").replace(/\D/g, "");
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export async function loadSubscriptionRequestsFromDb(): Promise<
  SubscriptionRequest[]
> {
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
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      );
      writeLocalRequests(combined);
      return combined;
    }
  } catch {
    // Fallback to localStorage
  }
  return localList;
}

export async function submitWhatsAppSlipSubscription(params: {
  userId: string;
  userEmail: string;
  profile: Profile;
  plan: SubscriptionPlan;
  billingCycle: "monthly" | "annual";
  referenceNo: string;
  openWhatsApp?: boolean;
}): Promise<{
  requests: SubscriptionRequest[];
  profilePatch: Partial<Profile>;
}> {
  const {
    userId,
    userEmail,
    profile,
    plan,
    billingCycle,
    referenceNo,
    openWhatsApp = true,
  } = params;

  const amountLkr = getPlanAmount(plan, billingCycle);
  const shopLabel = profile.shop_name || profile.full_name || "Artisan Shop";

  if (openWhatsApp) {
    const waUrl = buildWhatsAppSlipUrl({
      plan,
      billingCycle,
      amountLkr,
      shopOrSellerName: shopLabel,
      referenceNo,
    });
    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  const newReq: SubscriptionRequest = {
    id: `subreq_${Date.now()}`,
    seller_id: userId,
    seller_name: profile.full_name || "Seller",
    shop_name: shopLabel,
    seller_email: userEmail || "",
    plan_tier: plan.id,
    billing_cycle: billingCycle,
    amount_lkr: amountLkr,
    payment_method: "bank_slip",
    reference_no: referenceNo.trim(),
    slip_url: "",
    slip_file_name: "Sent via WhatsApp",
    slip_mime_type: "",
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
        slip_url: "",
        status: "pending",
      },
    ])
    .select();

  if (reqErr) {
    throw new Error("Database save failed: " + reqErr.message);
  }

  const savedRecord: SubscriptionRequest = insertedData?.[0]
    ? {
        ...newReq,
        id: insertedData[0].id || newReq.id,
      }
    : newReq;

  const currentLocal = readLocalRequests();
  const updatedLocal = [savedRecord, ...currentLocal];
  writeLocalRequests(updatedLocal);

  const profilePatch: Partial<Profile> = {
    subscription_tier: plan.id,
    subscription_billing: billingCycle,
    subscription_status: "pending",
  };

  await supabase.from("profiles").update(profilePatch).eq("id", userId);

  return {
    requests: updatedLocal,
    profilePatch,
  };
}

export async function submitCardSubscription(params: {
  userId: string;
  userEmail: string;
  profile: Profile;
  plan: SubscriptionPlan;
  billingCycle: "monthly" | "annual";
  cardNumber: string;
}): Promise<{
  requests: SubscriptionRequest[];
  sellerTiersMap: Record<string, SubscriptionTierId>;
  profilePatch: Partial<Profile>;
}> {
  const { userId, userEmail, profile, plan, billingCycle, cardNumber } = params;
  const amountLkr = getPlanAmount(plan, billingCycle);

  await new Promise((resolve) => setTimeout(resolve, 650));

  const brand = detectCardBrand(cardNumber);
  const last4 = cardNumber.replace(/\D/g, "").slice(-4);
  const authCode = `${brand}-${last4}-${Math.floor(
    100000 + Math.random() * 900000
  )}`;

  const approvedReq: SubscriptionRequest = {
    id: `subreq_${Date.now()}`,
    seller_id: userId,
    seller_name: profile.full_name || "Seller",
    shop_name: profile.shop_name || profile.full_name || "Artisan Shop",
    seller_email: userEmail || "",
    plan_tier: plan.id,
    billing_cycle: billingCycle,
    amount_lkr: amountLkr,
    payment_method: "visa_gateway",
    reference_no: authCode,
    slip_url: "",
    status: "approved",
    created_at: new Date().toISOString(),
  };

  const { error: reqErr } = await supabase
    .from("subscription_requests")
    .insert([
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

  const finalRequests = !reqErr
    ? await loadSubscriptionRequestsFromDb()
    : updatedLocal;

  const existingTiers = readLocalSellerTiers();
  const nextTiers: Record<string, SubscriptionTierId> = {
    ...existingTiers,
    [userId]: plan.id,
  };
  if (profile.shop_name) {
    nextTiers[profile.shop_name.toLowerCase()] = plan.id;
  }
  writeLocalSellerTiers(nextTiers);

  const profilePatch: Partial<Profile> = {
    subscription_tier: plan.id,
    subscription_billing: billingCycle,
    subscription_status: "active",
  };
  await supabase.from("profiles").update(profilePatch).eq("id", userId);

  return {
    requests: finalRequests,
    sellerTiersMap: nextTiers,
    profilePatch,
  };
}

export async function reviewSubscriptionRequest(params: {
  req: SubscriptionRequest;
  decision: "approved" | "rejected";
}): Promise<{
  requests: SubscriptionRequest[];
  sellerTiersMap: Record<string, SubscriptionTierId>;
}> {
  const { req, decision } = params;

  const { error } = await supabase
    .from("subscription_requests")
    .update({ status: decision })
    .eq("id", req.id);

  const updatedLocal = readLocalRequests().map((item) =>
    item.id === req.id ? { ...item, status: decision } : item
  );
  writeLocalRequests(updatedLocal);

  const finalRequests = !error
    ? await loadSubscriptionRequestsFromDb()
    : updatedLocal;

  let nextTiers = readLocalSellerTiers();
  if (decision === "approved") {
    nextTiers = {
      ...nextTiers,
      [req.seller_id]: req.plan_tier,
    };
    if (req.shop_name) {
      nextTiers[req.shop_name.toLowerCase()] = req.plan_tier;
    }
    writeLocalSellerTiers(nextTiers);
  }

  await supabase
    .from("profiles")
    .update({
      subscription_tier: req.plan_tier,
      subscription_billing: req.billing_cycle,
      subscription_status: decision === "approved" ? "active" : "rejected",
    })
    .eq("id", req.seller_id);

  return {
    requests: finalRequests,
    sellerTiersMap: nextTiers,
  };
}

export function getDefaultSellerPlan(): SubscriptionPlan {
  return SUBSCRIPTION_PLANS[0];
}
