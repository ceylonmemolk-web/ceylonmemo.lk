//part 1//
import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";
import type {
  AnalyticsBucket,
  CartItem,
  ChatMessage,
  KeepsakeMemory,
  Order,
  ProductReview,
  Profile,
  PromoMeta,
  Souvenir,
  SubscriptionPlan,
  SubscriptionRequest,
  SubscriptionTierId,
} from "./dataAndTypes";
import {
  ADMIN_THEME,
  ALL_CATEGORIES,
  ANIMATION_STYLES,
  BUYER_THEME,
  CATEGORIES,
  CONTACT_INFO,
  GIFT_BOX_CATEGORY,
  MAIN_10_CATEGORIES,
  OFF_PLATFORM_NOTICE,
  getPlanById,
  getRoleTheme,
  inputStyle,
  socialBtnStyle,
} from "./dataAndTypes";
import {
  getEffectivePrice,
  getInitials,
  getMonthKey,
  getWeekStartKey,
  readLocalMemories,
  readLocalPromos,
  readLocalSellerTiers,
  renderStarsString,
  toIsoDateInput,
  writeLocalMemories,
} from "./helpers";
import {
  loadSubscriptionRequestsFromDb,
  reviewSubscriptionRequest,
  submitCardSubscription,
  submitWhatsAppSlipSubscription,
} from "./subscriptionService";
import {
  createCartOrders,
  createSouvenirListing,
  fetchOrders,
  fetchProductReviews,
  fetchSouvenirs,
  saveProductReview,
  toggleSouvenirVerification,
  updateOrderStatusInDb,
  updateSouvenirListing,
  uploadMediaFile,
} from "./marketplaceService";
import {
  calculateAdminWallet,
  calculateSellerWallet,
  createPayoutRequest,
  loadPayoutRequests,
  type PayoutRequest,
  updatePayoutRequestStatus,
} from "./walletService";
import {
  AdminSlipViewerModal,
  PlanPaymentModal,
  SubscriptionPlansGrid,
} from "./SubscriptionModals";
import {
  AnalyticsModal,
  CartPopUpModal,
  ProductDetailModal,
  SellerEditProductModal,
  WriteReviewModal,
} from "./CommerceModals";
import { AdminWalletModal, SellerWalletModal } from "./WalletModals";

const LANDING_CATEGORY_IMAGES: Record<string, string> = {
  "Ceylon Tea":
    "https://images.unsplash.com/photo-1597318181409-cf64d0b5d8a2?auto=format&fit=crop&w=600&q=75",
  "Ceylon Spices":
    "https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=600&q=75",
  "Dry Foods":
    "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=600&q=75",
  "Preserved Foods":
    "https://images.unsplash.com/photo-1563805042-7684c019e1cb?auto=format&fit=crop&w=600&q=75",
  "Textiles & Batik":
    "https://images.unsplash.com/photo-1582562124811-c09040d0a901?auto=format&fit=crop&w=600&q=75",
  "Memory Items":
    "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&w=600&q=75",
  "Natural Jewelry":
    "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?auto=format&fit=crop&w=600&q=75",
  "Traditional Crafts":
    "https://images.unsplash.com/photo-1606722590583-6951b5ea92ad?auto=format&fit=crop&w=600&q=75",
  "Photos & Paintings":
    "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=600&q=75",
  Ayurveda:
    "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=600&q=75",
  [GIFT_BOX_CATEGORY.name]:
    "https://images.unsplash.com/photo-1549465220-1a8b9238cd48?auto=format&fit=crop&w=600&q=75",
};

const EXTRA_LIVE_ANIMATIONS = `
@keyframes cmFloatSlow {
  0%, 100% { transform: translateY(0px); }
  50% { transform: translateY(-4px); }
}
@keyframes cmLivePing {
  0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.75); }
  70% { box-shadow: 0 0 0 8px rgba(34, 197, 94, 0); }
  100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
}
.cm-live-badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: rgba(22, 163, 74, 0.14);
  color: #15803d;
  border: 1px solid rgba(22, 163, 74, 0.4);
  font-size: 11px;
  font-weight: bold;
  padding: 3px 9px;
  border-radius: 999px;
  animation: cmLivePing 2s infinite;
}
.cm-cat-img-wrap {
  width: 100%;
  height: 108px;
  border-radius: 9px;
  overflow: hidden;
  margin-bottom: 8px;
  background-color: #e2e8f0;
}
.cm-cat-img-wrap img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.35s ease;
  display: block;
}
.cm-card:hover .cm-cat-img-wrap img {
  transform: scale(1.06);
}
.cm-hero-float {
  animation: cmFloatSlow 3.6s ease-in-out infinite;
}
`;

export default function App() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [promoMap, setPromoMap] = useState<Record<string, PromoMeta>>(() =>
    readLocalPromos()
  );
  const [sellerTiersMap, setSellerTiersMap] = useState<
    Record<string, SubscriptionTierId>
  >(() => readLocalSellerTiers());
  const [subscriptionRequests, setSubscriptionRequests] = useState<
    SubscriptionRequest[]
  >([]);
  const [payoutRequests, setPayoutRequests] = useState<PayoutRequest[]>([]);
  const [showSellerWalletModal, setShowSellerWalletModal] = useState(false);
  const [showAdminWalletModal, setShowAdminWalletModal] = useState(false);
  const [submittingPayout, setSubmittingPayout] = useState(false);
  const [payoutMsg, setPayoutMsg] = useState("");
  const [walletStartDate, setWalletStartDate] = useState<string>(() => {
    const d = new Date();
    d.setMonth(d.getMonth() - 1);
    return toIsoDateInput(d);
  });
  const [walletEndDate, setWalletEndDate] = useState<string>(() =>
    toIsoDateInput(new Date())
  );

  const [memories, setMemories] = useState<KeepsakeMemory[]>(() =>
    readLocalMemories()
  );
  const [memName, setMemName] = useState("");
  const [memCountry, setMemCountry] = useState("");
  const [memPlace, setMemPlace] = useState("");
  const [memNote, setMemNote] = useState("");
  const [memMsg, setMemMsg] = useState("");

  const [landingSelectedCategory, setLandingSelectedCategory] = useState<
    string | null
  >(null);
  const [buyerSelectedCategory, setBuyerSelectedCategory] = useState<
    string | null
  >(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dataNotice, setDataNotice] = useState<string>("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [showCartModal, setShowCartModal] = useState(false);
  const [cartTouristName, setCartTouristName] = useState("");
  const [cartTouristContact, setCartTouristContact] = useState("");
  const [cartHotelName, setCartHotelName] = useState("");
  const [cartRoomNumber, setCartRoomNumber] = useState("");
  const [cartDeliveryNotes, setCartDeliveryNotes] = useState("");
  const [cartPaymentMethod, setCartPaymentMethod] = useState<
    "hotel_cod" | "card"
  >("hotel_cod");
  const [cartCardNumber, setCartCardNumber] = useState("");
  const [cartCardExpiry, setCartCardExpiry] = useState("");
  const [cartCardCvv, setCartCardCvv] = useState("");
  const [cartCheckoutMsg, setCartCheckoutMsg] = useState("");
  const [placingCartOrders, setPlacingCartOrders] = useState(false);

  const [showAnalyticsModal, setShowAnalyticsModal] = useState(false);
  const [analyticsCadence, setAnalyticsCadence] = useState<
    "daily" | "weekly" | "monthly"
  >("daily");
  const [analyticsChartType, setAnalyticsChartType] = useState<
    "line" | "bar" | "pie"
  >("line");
  const [analyticsMetric, setAnalyticsMetric] = useState<
    "revenue" | "profit" | "payout" | "sales"
  >("revenue");
  const [analyticsStartDate, setAnalyticsStartDate] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() - 1);
    return toIsoDateInput(d);
  });
  const [analyticsEndDate, setAnalyticsEndDate] = useState<string>(() =>
    toIsoDateInput(new Date())
  );

  const [detailModalItem, setDetailModalItem] = useState<Souvenir | null>(null);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewImageFiles, setReviewImageFiles] = useState<FileList | null>(
    null
  );
  const [reviewVideoFile, setReviewVideoFile] = useState<File | null>(null);
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewStatusMsg, setReviewStatusMsg] = useState<string>("");

  const [billingCycle, setBillingCycle] = useState<"monthly" | "annual">(
    "monthly"
  );
  const [checkoutPlan, setCheckoutPlan] = useState<SubscriptionPlan | null>(
    null
  );
  const [paymentMethod, setPaymentMethod] = useState<
    "bank_slip" | "visa_gateway"
  >("bank_slip");
  const [paymentRefNo, setPaymentRefNo] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [cardHolderName, setCardHolderName] = useState("");
  const [cardStep, setCardStep] = useState<"details" | "otp">("details");
  const [cardOtpInput, setCardOtpInput] = useState("");
  const [submittingPayment, setSubmittingPayment] = useState(false);
  const [paymentMsg, setPaymentMsg] = useState("");
  const [showChangePlanModal, setShowChangePlanModal] = useState(false);

  const [viewingSlipReq, setViewingSlipReq] =
    useState<SubscriptionRequest | null>(null);

  const [showProfileModal, setShowProfileModal] = useState(false);
  const [editFullName, setEditFullName] = useState("");
  const [editShopName, setEditShopName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editCity, setEditCity] = useState("");
  const [editAvatarUrl, setEditAvatarUrl] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileStatusMsg, setProfileStatusMsg] = useState("");

  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<
    Record<string, boolean>
  >({});

  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [selectedThreadKey, setSelectedThreadKey] = useState<string>("");
  const [chatDraft, setChatDraft] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);

  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [profileLoading, setProfileLoading] = useState(false);

  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");
  const [selectedRole, setSelectedRole] = useState<
    "buyer" | "seller" | "admin"
  >("buyer");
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
  const [editNewImageFiles, setEditNewImageFiles] = useState<FileList | null>(
    null
  );
  const [editNewVideoFile, setEditNewVideoFile] = useState<File | null>(null);
  const [editHotelDelivery, setEditHotelDelivery] = useState(true);
  const [savingEditProduct, setSavingEditProduct] = useState(false);
  const [editProdMsg, setEditProdMsg] = useState("");
//part 2//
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
      if (profile.shop_name) {
        merged[profile.shop_name.toLowerCase()] = profile.subscription_tier;
      }
    }
    return merged;
  }, [sellerTiersMap, subscriptionRequests, profile]);

  function getSellerPlanForItem(item: Souvenir): SubscriptionPlan | null {
    const tier =
      (item.seller_id && effectiveSellerTierLookup[item.seller_id]) ||
      (item.artisan_name &&
        effectiveSellerTierLookup[item.artisan_name.toLowerCase()]) ||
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
    const grouped: Record<
      string,
      { sum: number; count: number; items: ProductReview[] }
    > = {};
    for (const r of reviews) {
      if (!r.souvenir_id) continue;
      if (!grouped[r.souvenir_id]) {
        grouped[r.souvenir_id] = { sum: 0, count: 0, items: [] };
      }
      grouped[r.souvenir_id].sum += Number(r.rating) || 0;
      grouped[r.souvenir_id].count += 1;
      grouped[r.souvenir_id].items.push(r);
    }
    const result: Record<
      string,
      { avg: number; count: number; items: ProductReview[] }
    > = {};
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

  const currentSellerWallet = useMemo(() => {
    if (!session?.user || !profile || profile.role !== "seller") return null;
    return calculateSellerWallet({
      sellerId: session.user.id,
      sellerName: profile.full_name || "Seller",
      shopName: profile.shop_name || profile.full_name || "Shop",
      orders,
      payoutRequests,
      profile,
      sellerTiersMap,
      subscriptionRequests,
    });
  }, [
    session,
    profile,
    orders,
    payoutRequests,
    sellerTiersMap,
    subscriptionRequests,
  ]);

  const adminWalletSummary = useMemo(
    () =>
      calculateAdminWallet({
        orders,
        payoutRequests,
        subscriptionRequests,
        sellerTiersMap,
        startDate: walletStartDate,
        endDate: walletEndDate,
      }),
    [
      orders,
      payoutRequests,
      subscriptionRequests,
      sellerTiersMap,
      walletStartDate,
      walletEndDate,
    ]
  );

  async function handleSellerPayoutRequest(params: {
    amountLkr: number;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    note: string;
  }) {
    if (!session?.user || !profile) return;
    setSubmittingPayout(true);
    setPayoutMsg("");
    try {
      const updated = await createPayoutRequest({
        sellerId: session.user.id,
        sellerName: profile.full_name || "Seller",
        shopName: profile.shop_name || profile.full_name || "Shop",
        ...params,
      });
      setPayoutRequests(updated);
      setPayoutMsg(
        "Payout request submitted! Admin will process your transfer shortly."
      );
    } finally {
      setSubmittingPayout(false);
    }
  }

  async function handleAdminUpdatePayoutStatus(
    payoutId: string,
    status: "paid" | "rejected"
  ) {
    const updated = await updatePayoutRequestStatus(payoutId, status);
    setPayoutRequests(updated);
  }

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
      return [
        ...prev,
        { souvenir: item, quantity: Math.min(maxStock, Math.max(1, qtyToAdd)) },
      ];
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
    if (
      !cartTouristName.trim() ||
      !cartTouristContact.trim() ||
      !cartHotelName.trim()
    ) {
      setCartCheckoutMsg(
        "Please enter your Name, Contact/WhatsApp, and Hotel Name."
      );
      return;
    }
    if (cartPaymentMethod === "card") {
      const digits = cartCardNumber.replace(/\D/g, "");
      if (digits.length < 13) {
        setCartCheckoutMsg("Please enter a valid card number.");
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cartCardExpiry.trim())) {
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
      const countInserted = cartItems.length;
      await createCartOrders({
        userId: session.user.id,
        cartItems,
        touristName: cartTouristName,
        touristContact: cartTouristContact,
        hotelName: cartHotelName,
        roomNumber: cartRoomNumber,
        deliveryNotes: cartDeliveryNotes,
        paymentMethod: cartPaymentMethod,
        cardNumber: cartCardNumber,
      });

      setCartItems([]);
      setCartHotelName("");
      setCartRoomNumber("");
      setCartDeliveryNotes("");
      setCartCardNumber("");
      setCartCardExpiry("");
      setCartCardCvv("");
      setCartCheckoutMsg(
        `Order placed for ${countInserted} item(s)! Check My Hotel Delivery Orders below.`
      );
      await loadOrders();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Could not complete order";
      setCartCheckoutMsg(msg);
    } finally {
      setPlacingCartOrders(false);
    }
  }

  function handleAddKeepsakeMemory(e: React.FormEvent) {
    e.preventDefault();
    setMemMsg("");
    if (!memName.trim() || !memNote.trim()) {
      setMemMsg(
        "Please enter your name and your Sri Lanka keepsake memory note."
      );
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
    setMemMsg("Thank you! Your Sri Lanka keepsake memory has been added.");
  }

  const analyticsData = useMemo(() => {
    const now = new Date();
    const tenYearsAgo = new Date(
      now.getFullYear() - 10,
      now.getMonth(),
      now.getDate()
    );
    const minAllowedIso = toIsoDateInput(tenYearsAgo);
    const maxAllowedIso = toIsoDateInput(now);

    const startIso =
      analyticsStartDate && analyticsStartDate >= minAllowedIso
        ? analyticsStartDate
        : minAllowedIso;
    const endIso =
      analyticsEndDate && analyticsEndDate <= maxAllowedIso
        ? analyticsEndDate
        : maxAllowedIso;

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

    const series = Array.from(bucketMap.values()).sort((a, b) =>
      a.key.localeCompare(b.key)
    );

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

    const catTotalsMap = new Map<string, number>();
    for (const ord of filteredOrders) {
      const matchedItem = enrichedSouvenirs.find(
        (s) => s.id === ord.souvenir_id || s.title === ord.item_title
      );
      const catName = matchedItem?.category || "Ceylon Crafts";
      const val = Number(ord.total_price) || 0;
      catTotalsMap.set(catName, (catTotalsMap.get(catName) || 0) + val);
    }
    const categoryBreakdown = Array.from(catTotalsMap.entries()).map(
      ([name, value]) => ({
        name,
        value,
      })
    );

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
//part 3//
  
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
    const numericDiscount = Math.max(
      0,
      Math.min(90, parseFloat(editProdDiscount) || 0)
    );

    if (!editProdTitle.trim() || isNaN(numericPrice)) {
      setEditProdMsg("Please enter a valid product title and price.");
      return;
    }

    setSavingEditProduct(true);
    setEditProdMsg("Saving changes and sending for Admin approval...");

    try {
      const nextPromos = await updateSouvenirListing({
        product: editingProduct,
        title: editProdTitle,
        category: editProdCategory,
        price: numericPrice,
        discountPercent: numericDiscount,
        offerLabel: editProdOffer,
        stockQty: numericStock,
        originCity: editProdCity,
        description: editProdDesc,
        existingImages: editExistingImages,
        coverIdx: editCoverIdx,
        newImageFiles: editNewImageFiles,
        newVideoFile: editNewVideoFile,
        hotelDelivery: editHotelDelivery,
      });

      setPromoMap(nextPromos);
      setEditProdMsg(
        "Changes saved! Sent to Admin for approval before going live."
      );
      await loadSouvenirs();
      setTimeout(() => {
        setEditingProduct(null);
      }, 900);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to update product";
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
        (r) =>
          r.order_id === reviewingOrder.id && r.buyer_id === session.user.id
      );
      const buyerLabel =
        profile.full_name || reviewingOrder.tourist_name || "Verified Buyer";

      const updatedReviews = await saveProductReview({
        souvenirId: targetSouvenirId,
        orderId: reviewingOrder.id,
        buyerId: session.user.id,
        buyerName: buyerLabel,
        rating: reviewRating,
        comment: reviewComment,
        existingReview: existing,
        imageFiles: reviewImageFiles,
        videoFile: reviewVideoFile,
      });

      setReviews(updatedReviews);
      setReviewStatusMsg(
        "Thank you! Your rating and review are now visible in the product pop-up."
      );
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
      prev.includes(catName)
        ? prev.filter((c) => c !== catName)
        : [...prev, catName]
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
    setShowSellerWalletModal(false);
    setShowAdminWalletModal(false);
    setShowChangePlanModal(false);
    setShowProfileModal(true);
  }

  function openAuth(
    tab: "login" | "register",
    roleChoice: "buyer" | "seller" | "admin" = "buyer"
  ) {
    setIsAdminLogin(roleChoice === "admin");
    setAuthTab(tab);
    setSelectedRole(roleChoice);
    setAuthError("");
    setAuthSuccess("");
    setShowAuthModal(true);
  }

  async function loadProductReviews() {
    const list = await fetchProductReviews();
    setReviews(list);
  }

  async function loadSubscriptionRequests() {
    const combined = await loadSubscriptionRequestsFromDb();
    setSubscriptionRequests(combined);
  }

  function openPlanPaymentModal(plan: SubscriptionPlan) {
    setCheckoutPlan(plan);
    setPaymentMethod("bank_slip");
    setPaymentRefNo("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setCardHolderName(profile?.full_name || "");
    setCardStep("details");
    setCardOtpInput("");
    setPaymentMsg("");
  }

  async function handleSubmitSubscriptionPayment(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile || !checkoutPlan) return;

    setPaymentMsg("");

    if (paymentMethod === "bank_slip") {
      if (!paymentRefNo.trim()) {
        setPaymentMsg("Please enter the Bank Reference / Slip Number.");
        return;
      }

      setSubmittingPayment(true);
      try {
        const result = await submitWhatsAppSlipSubscription({
          userId: session.user.id,
          userEmail: session.user.email || "",
          profile,
          plan: checkoutPlan,
          billingCycle,
          referenceNo: paymentRefNo,
          openWhatsApp: true,
        });

        setSubscriptionRequests(result.requests);
        setProfile({
          ...profile,
          ...result.profilePatch,
        });
        setCheckoutPlan(null);
        setShowChangePlanModal(false);
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : "Request failed";
        setPaymentMsg("Error: " + msg);
      } finally {
        setSubmittingPayment(false);
      }
      return;
    }

    if (cardStep === "details") {
      if (!cardHolderName.trim() || cardHolderName.trim().length < 3) {
        setPaymentMsg(
          "Please enter the Cardholder's full name as printed on the card."
        );
        return;
      }
      if (cardNumber.replace(/\D/g, "").length < 13) {
        setPaymentMsg(
          "Invalid card number. Please check the 16-digit Visa / MasterCard number."
        );
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry.trim())) {
        setPaymentMsg(
          "Card expiry date is invalid or expired (use MM/YY)."
        );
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
      setPaymentMsg(
        "Please enter the 6-digit One-Time Password (OTP) sent to your mobile."
      );
      return;
    }

    setSubmittingPayment(true);
    try {
      const result = await submitCardSubscription({
        userId: session.user.id,
        userEmail: session.user.email || "",
        profile,
        plan: checkoutPlan,
        billingCycle,
        cardNumber,
      });

      setSubscriptionRequests(result.requests);
      setSellerTiersMap(result.sellerTiersMap);
      setProfile({
        ...profile,
        ...result.profilePatch,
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
    const result = await reviewSubscriptionRequest({ req, decision });
    setSubscriptionRequests(result.requests);
    setSellerTiersMap(result.sellerTiersMap);
  }

  async function loadSouvenirs() {
    const dbItems = await fetchSouvenirs();
    if (dbItems) {
      setSouvenirs(dbItems);
      setDataNotice("");
    }
  }

  async function loadOrders() {
    const dbOrders = await fetchOrders();
    if (dbOrders) {
      setOrders(dbOrders);
    }
  }

  async function loadProfile(userId: string) {
    setProfileLoading(true);
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (!error && data) {
        const p = data as Profile;
        setProfile(p);
        hydrateProfileForm(p);
        setArtisanName((prev) => prev || p.shop_name || p.full_name || "");
        setOriginCity((prev) => prev || p.city || "");
        if (p.role === "seller") {
          setBillingCycle(p.subscription_billing || "monthly");
        }
        return p;
      }
      return null;
    } finally {
      setProfileLoading(false);
    }
  }

  useEffect(() => {
    void loadSouvenirs();
    void loadOrders();
    void loadProductReviews();
    void loadSubscriptionRequests();
    void loadPayoutRequests().then(setPayoutRequests);

    supabase.auth.getSession().then(({ data }) => {
      const currentSession = data.session ?? null;
      setSession(currentSession);
      if (currentSession?.user) {
        void loadProfile(currentSession.user.id);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, nextSession) => {
        setSession(nextSession ?? null);
        if (nextSession?.user) {
          void loadProfile(nextSession.user.id);
        } else {
          setProfile(null);
          setShowProfileModal(false);
          setShowNotifications(false);
          setShowChatDrawer(false);
          setShowCartModal(false);
          setShowAnalyticsModal(false);
          setShowSellerWalletModal(false);
          setShowAdminWalletModal(false);
          setCartItems([]);
        }
      }
    );

    return () => {
      listener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setShowNotifications(false);
      }
    };
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (!session?.user) {
      setChatMessages([]);
      return;
    }
    try {
      const raw = localStorage.getItem("ceylonmemo_order_chats_v1");
      if (raw) {
        const parsed = JSON.parse(raw) as ChatMessage[];
        if (Array.isArray(parsed)) setChatMessages(parsed);
      }
    } catch {
      // Ignore storage errors
    }
  }, [session]);

  function persistChatMessages(next: ChatMessage[]) {
    setChatMessages(next);
    try {
      localStorage.setItem("ceylonmemo_order_chats_v1", JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  const chatThreads = useMemo(() => {
    if (!session?.user || !profile) return [];
    const map = new Map<
      string,
      {
        threadKey: string;
        title: string;
        subtitle: string;
        orderId: string;
        counterpartName: string;
        latestText: string;
        latestTime: string;
      }
    >();

    for (const ord of orders) {
      const isBuyerThread =
        profile.role === "buyer" && ord.buyer_id === session.user.id;
      const isSellerThread =
        profile.role === "seller" &&
        (ord.seller_id === session.user.id ||
          (profile.shop_name &&
            ord.artisan_name.toLowerCase() === profile.shop_name.toLowerCase()));
      const isAdminThread = profile.role === "admin";

      if (!isBuyerThread && !isSellerThread && !isAdminThread) continue;

      const key = `order_${ord.id}`;
      const counterpart =
        profile.role === "buyer"
          ? ord.artisan_name
          : ord.tourist_name || "Guest Buyer";
      const threadMsgs = chatMessages.filter((m) => m.thread_key === key);
      const lastMsg = threadMsgs[threadMsgs.length - 1];

      map.set(key, {
        threadKey: key,
        title: `${ord.item_title} (${ord.hotel_name})`,
        subtitle: `${counterpart} • Status: ${ord.status}`,
        orderId: ord.id,
        counterpartName: counterpart,
        latestText: lastMsg
          ? `${lastMsg.sender_name}: ${lastMsg.text}`
          : "Order chat ready — coordinate hotel delivery safely on-platform.",
        latestTime: lastMsg ? lastMsg.time : ord.created_at,
      });
    }

    return Array.from(map.values()).sort((a, b) =>
      b.latestTime.localeCompare(a.latestTime)
    );
  }, [orders, chatMessages, session, profile]);

  const activeThreadMessages = useMemo(() => {
    if (!selectedThreadKey) return [];
    return chatMessages.filter((m) => m.thread_key === selectedThreadKey);
  }, [chatMessages, selectedThreadKey]);

  function openOrderChat(threadKey?: string) {
    setShowNotifications(false);
    setShowCartModal(false);
    setShowAnalyticsModal(false);
    setShowSellerWalletModal(false);
    setShowAdminWalletModal(false);
    const targetKey = threadKey || chatThreads[0]?.threadKey || "";
    setSelectedThreadKey(targetKey);
    setShowChatDrawer(true);
  }

  function handleSendOrderChat(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile || !selectedThreadKey) return;
    const trimmed = chatDraft.trim();
    if (!trimmed) return;

    const senderRole: "buyer" | "seller" =
      profile.role === "seller" ? "seller" : "buyer";

    const newMsg: ChatMessage = {
      id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      thread_key: selectedThreadKey,
      sender_role: senderRole,
      sender_name:
        profile.full_name ||
        profile.shop_name ||
        session.user.email ||
        "User",
      text: trimmed,
      time: new Date().toISOString(),
    };

    persistChatMessages([...chatMessages, newMsg]);
    setChatDraft("");
  }

  const buyerNotifications = useMemo(() => {
    if (!session?.user || profile?.role !== "buyer") return [];
    const myOrders = orders.filter((o) => o.buyer_id === session.user.id);
    const myDisplayName = (
      profile.full_name ||
      session.user.email ||
      ""
    ).toLowerCase();
    const list: {
      id: string;
      title: string;
      detail: string;
      status: string;
      time: string;
    }[] = [];

    for (const o of myOrders) {
      if (o.status !== "Pending") {
        list.push({
          id: `ord_${o.id}_${o.status}`,
          title: `Order Update: ${o.item_title}`,
          detail: `Status is now "${o.status}" for hotel "${o.hotel_name}".`,
          status: o.status,
          time: o.created_at,
        });
      }
      const orderChats = chatMessages.filter(
        (m) =>
          m.thread_key === `order_${o.id}` &&
          m.sender_name.toLowerCase() !== myDisplayName
      );
      for (const cm of orderChats) {
        list.push({
          id: `chat_${cm.id}`,
          title: `Message from ${cm.sender_name}`,
          detail: cm.text,
          status: "New Message",
          time: cm.time,
        });
      }
    }

    return list.sort((a, b) => b.time.localeCompare(a.time));
  }, [orders, chatMessages, session, profile]);

  const unreadNotificationCount = useMemo(
    () => buyerNotifications.filter((n) => !readNotificationIds[n.id]).length,
    [buyerNotifications, readNotificationIds]
  );

  function toggleNotificationsDropdown() {
    const nextOpen = !showNotifications;
    setShowNotifications(nextOpen);
    if (nextOpen && buyerNotifications.length > 0) {
      const updated = { ...readNotificationIds };
      buyerNotifications.forEach((n) => {
        updated[n.id] = true;
      });
      setReadNotificationIds(updated);
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile) return;

    if (!editFullName.trim()) {
      setProfileStatusMsg("Full name is required.");
      return;
    }

    setSavingProfile(true);
    setProfileStatusMsg("Saving profile...");
    try {
      let finalAvatarUrl = editAvatarUrl.trim();
      if (avatarFile) {
        finalAvatarUrl = await uploadMediaFile(avatarFile, "avatar");
      }

      const updates: Partial<Profile> = {
        full_name: editFullName.trim(),
        phone: editPhone.trim(),
        city: editCity.trim(),
        avatar_url: finalAvatarUrl,
      };
      if (profile.role === "seller") {
        updates.shop_name = editShopName.trim();
      }

      const { error } = await supabase
        .from("profiles")
        .update(updates)
        .eq("id", session.user.id);

      if (error) {
        setProfileStatusMsg("Could not update profile: " + error.message);
        return;
      }

      const nextProfile: Profile = {
        ...profile,
        ...updates,
      };
      setProfile(nextProfile);
      setEditAvatarUrl(finalAvatarUrl);
      setAvatarFile(null);
      if (nextProfile.role === "seller") {
        setArtisanName(nextProfile.shop_name || nextProfile.full_name || "");
      }
      setProfileStatusMsg("Profile saved successfully!");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setProfileStatusMsg("Error: " + msg);
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthSuccess("");

    if (!email.trim() || !password.trim()) {
      setAuthError("Please enter both email and password.");
      return;
    }

    if (authTab === "register" && !isAdminLogin) {
      if (!fullName.trim()) {
        setAuthError("Please enter your full name.");
        return;
      }
      if (selectedRole === "seller" && !shopName.trim()) {
        setAuthError("Please enter your artisan / shop name.");
        return;
      }
      if (!agreedOffPlatform) {
        setAuthError(
          "You must agree to keep communication & orders strictly on CeylonMemo."
        );
        return;
      }
    }

    setAuthBusy(true);
    try {
      if (authTab === "login" || isAdminLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setAuthError(error.message);
          return;
        }
        if (data.user) {
          const loaded = await loadProfile(data.user.id);
          if (isAdminLogin && loaded && loaded.role !== "admin") {
            await supabase.auth.signOut();
            setAuthError(
              "This account does not have Admin privileges. Use Buyer or Seller login."
            );
            return;
          }
          setShowAuthModal(false);
          setIsAdminLogin(false);
          await loadSouvenirs();
          await loadOrders();
          await loadSubscriptionRequests();
        }
      } else {
        const regRole: "buyer" | "seller" =
          selectedRole === "seller" ? "seller" : "buyer";
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setAuthError(error.message);
          return;
        }

        if (data.user) {
          const { error: profErr } = await supabase.from("profiles").upsert([
            {
              id: data.user.id,
              email: email.trim(),
              role: regRole,
              full_name: fullName.trim(),
              shop_name: regRole === "seller" ? shopName.trim() : "",
              phone: phone.trim(),
              city: city.trim(),
              agreed_off_platform: true,
              subscription_tier: regRole === "seller" ? "silver" : null,
              subscription_billing: regRole === "seller" ? "monthly" : null,
              subscription_status: regRole === "seller" ? "pending" : "none",
            },
          ]);

          if (profErr) {
            setAuthError("Profile setup error: " + profErr.message);
            return;
          }

          if (data.session) {
            await loadProfile(data.user.id);
            setShowAuthModal(false);
            await loadSouvenirs();
            await loadOrders();
          } else {
            setAuthSuccess(
              "Account created! Please check your email to confirm, then sign in."
            );
            setAuthTab("login");
          }
        }
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    await supabase.auth.signOut();
    setSession(null);
    setProfile(null);
    setShowProfileModal(false);
    setShowNotifications(false);
    setShowChatDrawer(false);
    setShowCartModal(false);
    setShowAnalyticsModal(false);
    setShowSellerWalletModal(false);
    setShowAdminWalletModal(false);
    setShowAuthModal(false);
    setIsAdminLogin(false);
    setCartItems([]);
  }

  async function handleCreateSouvenir(e: React.FormEvent) {
    e.preventDefault();
    if (!session?.user || !profile || profile.role !== "seller") return;

    const numericPrice = parseFloat(price);
    const numericStock = Math.max(1, parseInt(stockQty, 10) || 1);
    const numericDiscount = Math.max(
      0,
      Math.min(90, parseFloat(discountPercent) || 0)
    );
    const finalArtisanName =
      artisanName.trim() || profile.shop_name || profile.full_name || "Artisan";

    if (!title.trim() || isNaN(numericPrice)) {
      setStatusMsg("Please enter a valid title and price.");
      return;
    }

    setUploading(true);
    setStatusMsg("Uploading media to Supabase Storage...");

    try {
      const nextPromos = await createSouvenirListing({
        sellerId: session.user.id,
        title,
        category,
        price: numericPrice,
        discountPercent: numericDiscount,
        offerLabel,
        stockQty: numericStock,
        artisanName: finalArtisanName,
        originCity,
        description,
        giftBoxIncludedCats,
        giftBoxContentsList,
        imageFiles,
        coverPhotoIndex,
        videoFile,
        hotelDelivery,
      });

      setPromoMap(nextPromos);
      setStatusMsg(
        "Submitted! Waiting for Admin verification before appearing in Buyer view."
      );
      setTitle("");
      setPrice("");
      setDiscountPercent("0");
      setOfferLabel("");
      setStockQty("5");
      setGiftBoxContentsList("");
      setDescription("");
      setImageFiles(null);
      setCoverPhotoIndex(0);
      setVideoFile(null);
      await loadSouvenirs();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Upload failed";
      setStatusMsg("Error: " + msg);
    } finally {
      setUploading(false);
    }
  }

  async function toggleVerify(item: Souvenir) {
    const ok = await toggleSouvenirVerification(item);
    if (ok) await loadSouvenirs();
  }

  async function updateOrderStatus(orderId: string, newStatus: string) {
    const ok = await updateOrderStatusInDb(orderId, newStatus);
    if (ok) await loadOrders();
  }

  const activeTheme =
    session && profile
      ? getRoleTheme(
          profile.role,
          profile.subscription_tier,
          profile.subscription_status
        )
      : ADMIN_THEME;

  const activeSellerPlan =
    profile?.role === "seller"
      ? getPlanById(profile.subscription_tier) ||
        getPlanById(
          subscriptionRequests.find(
            (r) => r.seller_id === session?.user?.id && r.status === "approved"
          )?.plan_tier
        )
      : null;

  const isSellerSubscribed =
    profile?.role === "seller" &&
    (profile.subscription_status === "active" ||
      subscriptionRequests.some(
        (r) => r.seller_id === session?.user?.id && r.status === "approved"
      ));

  const isSellerPendingVerification =
    profile?.role === "seller" &&
    !isSellerSubscribed &&
    (profile.subscription_status === "pending" ||
      subscriptionRequests.some(
        (r) => r.seller_id === session?.user?.id && r.status === "pending"
      ));

  const visibleSouvenirs = enrichedSouvenirs.filter((item) => {
    if (!session || !profile) {
      if (!item.is_verified) return false;
      if (landingSelectedCategory && item.category !== landingSelectedCategory) {
        return false;
      }
      return true;
    }

    if (profile.role === "buyer") {
      if (!item.is_verified) return false;
      if (buyerSelectedCategory && item.category !== buyerSelectedCategory) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.artisan_name.toLowerCase().includes(q) ||
        (item.origin_city || "").toLowerCase().includes(q) ||
        (item.offer_label || "").toLowerCase().includes(q)
      );
    }

    if (profile.role === "seller") {
      return (
        item.seller_id === session.user.id ||
        (profile.shop_name &&
          item.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
      );
    }

    return true;
  });

  const visibleOrders = orders.filter((ord) => {
    if (!session || !profile) return false;
    if (profile.role === "buyer") return ord.buyer_id === session.user.id;
    if (profile.role === "seller") {
      return (
        ord.seller_id === session.user.id ||
        (profile.shop_name &&
          ord.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
      );
    }
    return true;
  });

  const landingCategoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const c of MAIN_10_CATEGORIES) counts[c.name] = 0;
    counts[GIFT_BOX_CATEGORY.name] = 0;
    for (const item of enrichedSouvenirs) {
      if (item.is_verified) {
        counts[item.category] = (counts[item.category] || 0) + 1;
      }
    }
    return counts;
  }, [enrichedSouvenirs]);

  const featuredOfferItems = useMemo(() => {
    return enrichedSouvenirs
      .filter(
        (item) =>
          item.is_verified &&
          ((item.discount_percent && item.discount_percent > 0) ||
            Boolean(item.offer_label))
      )
      .slice(0, 6);
  }, [enrichedSouvenirs]);

  const latestTenMemories = useMemo(() => {
    return memories.slice(0, 10);
  }, [memories]);

  const pendingSubRequestsCount = useMemo(
    () => subscriptionRequests.filter((r) => r.status === "pending").length,
    [subscriptionRequests]
  );

//part 4//
  return (
    <div
      ref={containerRef}
      style={{
        minHeight: "100vh",
        backgroundColor: activeTheme.pageBg,
        color: activeTheme.text,
        fontFamily: "Arial, sans-serif",
        paddingBottom: "48px",
        transition: "background-color 0.25s ease, color 0.25s ease",
      }}
    >
      <style>{ANIMATION_STYLES}</style>
      <style>{EXTRA_LIVE_ANIMATIONS}</style>

      <header
        style={{
          backgroundColor: activeTheme.primaryDark,
          color: "#ffffff",
          padding: "14px 20px",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "12px",
          boxShadow: "0 4px 14px rgba(15, 23, 42, 0.14)",
          position: "relative",
          zIndex: 30,
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <button
            type="button"
            onClick={() => {
              setLandingSelectedCategory(null);
              setBuyerSelectedCategory(null);
              setSearchQuery("");
            }}
            style={{
              background: "none",
              border: "none",
              padding: 0,
              color: "#ffffff",
              textAlign: "left",
              cursor: "pointer",
            }}
          >
            <h1
              style={{
                margin: 0,
                fontSize: "22px",
                letterSpacing: "0.4px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}
            >
              <span>CeylonMemo</span>
              {session && profile && (
                <span
                  style={{
                    fontSize: "11px",
                    backgroundColor: "rgba(255,255,255,0.2)",
                    padding: "3px 9px",
                    borderRadius: "999px",
                    textTransform: "uppercase",
                    letterSpacing: "0.6px",
                  }}
                >
                  {profile.role} mode
                </span>
              )}
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "12px", opacity: 0.92 }}>
              Authentic Sri Lankan Souvenirs &amp; Curated Gift Boxes Delivered
              to Your Hotel
            </p>
          </button>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            flexWrap: "wrap",
            position: "relative",
          }}
        >
          {!session ? (
            <>
              <button
                type="button"
                className="cm-btn"
                onClick={() => openAuth("login", "buyer")}
                style={{
                  backgroundColor: "#ffffff",
                  color: "#0f5278",
                  border: "none",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontWeight: "bold",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Sign In
              </button>
              <button
                type="button"
                className="cm-btn"
                onClick={() => openAuth("register", "buyer")}
                style={{
                  backgroundColor: "#0284c7",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.45)",
                  borderRadius: "8px",
                  padding: "8px 14px",
                  fontWeight: "bold",
                  fontSize: "13px",
                  cursor: "pointer",
                }}
              >
                Create Account
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="cm-btn"
                onClick={openProfileModal}
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "8px",
                  backgroundColor: "rgba(255, 255, 255, 0.16)",
                  border: "1px solid rgba(255, 255, 255, 0.38)",
                  borderRadius: "999px",
                  padding: "4px 12px 4px 5px",
                  color: "#ffffff",
                  cursor: "pointer",
                  fontSize: "12.5px",
                  fontWeight: "bold",
                }}
              >
                {profile?.avatar_url ? (
                  <img
                    src={profile.avatar_url}
                    alt="Profile"
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "999px",
                      objectFit: "cover",
                      border: "1.5px solid #ffffff",
                    }}
                  />
                ) : (
                  <span
                    style={{
                      width: "28px",
                      height: "28px",
                      borderRadius: "999px",
                      backgroundColor: "#ffffff",
                      color: activeTheme.primaryDark,
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: "11px",
                      fontWeight: "bold",
                    }}
                  >
                    {getInitials(
                      profile?.full_name ||
                        profile?.shop_name ||
                        session.user.email
                    )}
                  </span>
                )}
                <span>
                  {profileLoading
                    ? "Loading..."
                    : profile?.full_name ||
                      profile?.shop_name ||
                      session.user.email}
                </span>
              </button>

              {profile?.role === "buyer" && (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={openCartPopUpModal}
                  style={{
                    backgroundColor: "#ffffff",
                    color: BUYER_THEME.primaryDark,
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 12px",
                    fontWeight: "bold",
                    fontSize: "12.5px",
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                  }}
                >
                  <span>🛒 Cart</span>
                  <span
                    style={{
                      backgroundColor: BUYER_THEME.primaryDark,
                      color: "#ffffff",
                      borderRadius: "999px",
                      padding: "1px 7px",
                      fontSize: "11px",
                    }}
                  >
                    {totalCartUnits}
                  </span>
                </button>
              )}

              {profile?.role === "seller" && (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => {
                    setPayoutMsg("");
                    setShowSellerWalletModal(true);
                  }}
                  style={{
                    backgroundColor: "#fef08a",
                    color: "#713f12",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 12px",
                    fontWeight: "bold",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  💼 Wallet
                </button>
              )}

              {profile?.role === "admin" && (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => setShowAdminWalletModal(true)}
                  style={{
                    backgroundColor: "#bae6fd",
                    color: "#0f5278",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 12px",
                    fontWeight: "bold",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  🏦 Wallet
                </button>
              )}

              {(profile?.role === "seller" || profile?.role === "admin") && (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => setShowAnalyticsModal(true)}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0f5278",
                    border: "none",
                    borderRadius: "8px",
                    padding: "8px 12px",
                    fontWeight: "bold",
                    fontSize: "12.5px",
                    cursor: "pointer",
                  }}
                >
                  📊 Analytics
                </button>
              )}

              {profile?.role === "buyer" && (
                <div style={{ position: "relative" }}>
                  <button
                    type="button"
                    className="cm-btn"
                    onClick={toggleNotificationsDropdown}
                    style={{
                      backgroundColor: "rgba(255,255,255,0.18)",
                      color: "#ffffff",
                      border: "1px solid rgba(255,255,255,0.4)",
                      borderRadius: "8px",
                      padding: "8px 11px",
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                      position: "relative",
                    }}
                  >
                    🔔 Alerts
                    {unreadNotificationCount > 0 && (
                      <span
                        style={{
                          marginLeft: "5px",
                          backgroundColor: "#ef4444",
                          color: "#ffffff",
                          borderRadius: "999px",
                          padding: "1px 6px",
                          fontSize: "10.5px",
                        }}
                      >
                        {unreadNotificationCount}
                      </span>
                    )}
                  </button>

                  {showNotifications && (
                    <div
                      className="cm-modal-pop"
                      style={{
                        position: "absolute",
                        right: 0,
                        top: "42px",
                        width: "310px",
                        maxWidth: "88vw",
                        backgroundColor: "#ffffff",
                        color: "#1e293b",
                        borderRadius: "12px",
                        border: `2px solid ${BUYER_THEME.border}`,
                        boxShadow: "0 16px 36px rgba(0,0,0,0.24)",
                        padding: "12px",
                        zIndex: 60,
                      }}
                    >
                      <div
                        style={{
                          fontWeight: "bold",
                          fontSize: "13px",
                          color: BUYER_THEME.primaryDark,
                          marginBottom: "8px",
                          display: "flex",
                          justifyContent: "space-between",
                        }}
                      >
                        <span>Order &amp; Chat Alerts</span>
                        <button
                          type="button"
                          onClick={() => setShowNotifications(false)}
                          style={{
                            border: "none",
                            background: "none",
                            cursor: "pointer",
                            fontWeight: "bold",
                            color: "#64748b",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                      {buyerNotifications.length === 0 ? (
                        <p
                          style={{
                            margin: 0,
                            fontSize: "12px",
                            color: "#64748b",
                          }}
                        >
                          No new order updates or messages yet.
                        </p>
                      ) : (
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: "8px",
                            maxHeight: "260px",
                            overflowY: "auto",
                          }}
                        >
                          {buyerNotifications.map((n) => (
                            <div
                              key={n.id}
                              style={{
                                backgroundColor: BUYER_THEME.pageBg,
                                border: `1px solid ${BUYER_THEME.border}`,
                                borderRadius: "8px",
                                padding: "8px 10px",
                                fontSize: "12px",
                              }}
                            >
                              <div
                                style={{
                                  fontWeight: "bold",
                                  color: BUYER_THEME.primaryDark,
                                }}
                              >
                                {n.title}
                              </div>
                              <div style={{ marginTop: "2px" }}>
                                {n.detail}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                className="cm-btn"
                onClick={() => openOrderChat()}
                style={{
                  backgroundColor: "rgba(255,255,255,0.18)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.4)",
                  borderRadius: "8px",
                  padding: "8px 12px",
                  fontWeight: "bold",
                  fontSize: "12.5px",
                  cursor: "pointer",
                }}
              >
                💬 Order Chat ({chatThreads.length})
              </button>

              <button
                type="button"
                className="cm-btn"
                onClick={handleSignOut}
                style={{
                  backgroundColor: "rgba(255,255,255,0.16)",
                  color: "#ffffff",
                  border: "1px solid rgba(255,255,255,0.45)",
                  borderRadius: "8px",
                  padding: "8px 13px",
                  fontWeight: "bold",
                  fontSize: "12.5px",
                  cursor: "pointer",
                }}
              >
                Sign Out
              </button>
            </>
          )}
        </div>
      </header>

      <main
        style={{
          maxWidth: "1060px",
          margin: "24px auto 0",
          padding: "0 16px",
        }}
      >
        {dataNotice && (
          <div
            style={{
              backgroundColor: "#fef9c3",
              border: "1px solid #facc15",
              color: "#713f12",
              padding: "10px 14px",
              borderRadius: "8px",
              marginBottom: "18px",
              fontSize: "13px",
            }}
          >
            {dataNotice}
          </div>
        )}

        {!session ? (
          <div>
            <section
              className="cm-fade-up"
              style={{
                background:
                  "linear-gradient(135deg, #ffffff 0%, #f0f9ff 55%, #e0f2fe 100%)",
                border: "1.5px solid #bae6fd",
                borderRadius: "16px",
                padding: "28px 24px",
                marginBottom: "24px",
                boxShadow: "0 8px 24px rgba(2, 132, 199, 0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  flexWrap: "wrap",
                  marginBottom: "10px",
                }}
              >
                <span
                  style={{
                    display: "inline-block",
                    backgroundColor: "#e0f2fe",
                    color: "#0369a1",
                    fontWeight: "bold",
                    fontSize: "11.5px",
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  SRI LANKA TOURIST SOUVENIR &amp; GIFT BOX MARKETPLACE
                </span>
                <span className="cm-live-badge">
                  <span className="cm-pulse-dot" />
                  LIVE MARKETPLACE
                </span>
              </div>

              <h2
                className="cm-hero-float"
                style={{
                  margin: "0 0 10px",
                  fontSize: "28px",
                  color: "#0f5278",
                  lineHeight: "1.25",
                }}
              >
                Bring Home Authentic Sri Lankan Keepsakes — Delivered Straight
                to Your Hotel
              </h2>
              <p
                style={{
                  margin: "0 0 18px",
                  fontSize: "14.5px",
                  color: "#334155",
                  maxWidth: "760px",
                  lineHeight: "1.6",
                }}
              >
                Browse verified Ceylon dry foods, preserved foods, textiles,
                memory items, natural jewelry, spices, tea, traditional crafts,
                photos &amp; paintings, Ayurveda, and custom-curated gift boxes
                made by trusted local sellers.
              </p>

              <div
                style={{
                  display: "flex",
                  gap: "12px",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => openAuth("register", "buyer")}
                  style={{
                    backgroundColor: "#0284c7",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "9px",
                    padding: "11px 20px",
                    fontWeight: "bold",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  Start Shopping as Tourist / Buyer
                </button>
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => openAuth("register", "seller")}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#0f5278",
                    border: "1.5px solid #0284c7",
                    borderRadius: "9px",
                    padding: "11px 20px",
                    fontWeight: "bold",
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  Open a Seller / Artisan Shop
                </button>
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => openAuth("login", "buyer")}
                  style={{
                    background: "none",
                    color: "#0369a1",
                    border: "none",
                    padding: "11px 10px",
                    fontWeight: "bold",
                    fontSize: "13.5px",
                    textDecoration: "underline",
                    cursor: "pointer",
                  }}
                >
                  Already have an account? Sign In
                </button>
              </div>
            </section>

            <section style={{ marginBottom: "28px" }}>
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
                  <h3
                    style={{ margin: 0, fontSize: "19px", color: "#0f5278" }}
                  >
                    Explore Categories &amp; Curated Gift Boxes
                  </h3>
                  <p
                    style={{
                      margin: "3px 0 0",
                      fontSize: "12.5px",
                      color: "#475569",
                    }}
                  >
                    10 signature Sri Lankan souvenir categories plus
                    custom-assembled Gift Boxes
                  </p>
                </div>
                {landingSelectedCategory && (
                  <button
                    type="button"
                    onClick={() => setLandingSelectedCategory(null)}
                    style={{
                      backgroundColor: "#e0f2fe",
                      color: "#0369a1",
                      border: "1px solid #7dd3fc",
                      borderRadius: "7px",
                      padding: "6px 12px",
                      fontSize: "12px",
                      fontWeight: "bold",
                      cursor: "pointer",
                    }}
                  >
                    Show All Categories (Clear Filter)
                  </button>
                )}
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fill, minmax(195px, 1fr))",
                  gap: "12px",
                }}
              >
                {ALL_CATEGORIES.map((cat, idx) => {
                  const isSelected = landingSelectedCategory === cat.name;
                  const isGiftBox = cat.name === GIFT_BOX_CATEGORY.name;
                  const catImg = LANDING_CATEGORY_IMAGES[cat.name];
                  return (
                    <button
                      key={cat.name}
                      type="button"
                      className="cm-card cm-fade-up"
                      onClick={() =>
                        setLandingSelectedCategory(
                          isSelected ? null : cat.name
                        )
                      }
                      style={{
                        animationDelay: `${idx * 35}ms`,
                        textAlign: "left",
                        backgroundColor: isSelected
                          ? "#e0f2fe"
                          : isGiftBox
                          ? "#fefce8"
                          : "#ffffff",
                        border: isSelected
                          ? "2px solid #0284c7"
                          : isGiftBox
                          ? "2px solid #eab308"
                          : "1px solid #cbd5e1",
                        borderRadius: "12px",
                        padding: "11px",
                        cursor: "pointer",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "6px",
                      }}
                    >
                      <div>
                        {catImg && (
                          <div className="cm-cat-img-wrap">
                            <img src={catImg} alt={cat.name} />
                          </div>
                        )}
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            marginBottom: "5px",
                          }}
                        >
                          <span
                            style={{
                              fontSize: "10.5px",
                              fontWeight: "bold",
                              color: "#0284c7",
                            }}
                          >
                            {isGiftBox ? "GIFT BOX" : "CATEGORY"}
                          </span>
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: "bold",
                              backgroundColor: isGiftBox
                                ? "#fef08a"
                                : "#f1f5f9",
                              color: isGiftBox ? "#854d0e" : "#334155",
                              padding: "2px 8px",
                              borderRadius: "999px",
                            }}
                          >
                            {landingCategoryCounts[cat.name] || 0} items
                          </span>
                        </div>
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "14px",
                            color: "#0f5278",
                            marginBottom: "3px",
                          }}
                        >
                          {cat.name}
                        </div>
                        <div
                          style={{
                            fontSize: "11.5px",
                            color: "#475569",
                            lineHeight: "1.4",
                          }}
                        >
                          {cat.examples}
                        </div>
                      </div>
                      <div
                        style={{
                          fontSize: "11px",
                          fontWeight: "bold",
                          color: "#0284c7",
                          marginTop: "4px",
                        }}
                      >
                        {isSelected ? "✓ Filtering Preview" : "Preview Items →"}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {featuredOfferItems.length > 0 && (
              <section style={{ marginBottom: "28px" }}>
                <h3
                  style={{
                    margin: "0 0 12px",
                    fontSize: "19px",
                    color: "#0f5278",
                  }}
                >
                  Special Discounts &amp; Artisan Offers
                </h3>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: "14px",
                  }}
                >
                  {featuredOfferItems.map((item) => {
                    const { finalPrice, hasDiscount, discountPercent } =
                      getEffectivePrice(item);
                    const stat = ratingStatsMap[item.id];
                    return (
                      <div
                        key={item.id}
                        className="cm-card"
                        onClick={() => openProductDetailModal(item)}
                        style={{
                          backgroundColor: "#ffffff",
                          border: "1.5px solid #fde047",
                          borderRadius: "12px",
                          padding: "14px",
                          cursor: "pointer",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            gap: "6px",
                            flexWrap: "wrap",
                            marginBottom: "6px",
                          }}
                        >
                          {hasDiscount && (
                            <span className="cm-discount-badge">
                              {discountPercent}% OFF
                            </span>
                          )}
                          {item.offer_label && (
                            <span className="cm-offer-badge">
                              ★ {item.offer_label}
                            </span>
                          )}
                        </div>
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "15px",
                            color: "#0f5278",
                          }}
                        >
                          {item.title}
                        </div>
                        <div
                          style={{
                            fontSize: "12px",
                            color: "#475569",
                            margin: "3px 0 8px",
                          }}
                        >
                          {item.category} • {item.artisan_name}
                        </div>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <strong
                              style={{ fontSize: "15px", color: "#0f5278" }}
                            >
                              LKR {finalPrice.toLocaleString()}
                            </strong>
                            {hasDiscount && (
                              <span
                                style={{
                                  marginLeft: "6px",
                                  fontSize: "12px",
                                  color: "#64748b",
                                  textDecoration: "line-through",
                                }}
                              >
                                LKR {item.price.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <span style={{ fontSize: "11.5px", color: "#854d0e" }}>
                            {stat && stat.count > 0
                              ? `${renderStarsString(stat.avg)} (${stat.count})`
                              : "New"}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <section style={{ marginBottom: "28px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "12px",
                  flexWrap: "wrap",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "10px",
                    flexWrap: "wrap",
                  }}
                >
                  <h3
                    style={{ margin: 0, fontSize: "19px", color: "#0f5278" }}
                  >
                    {landingSelectedCategory
                      ? `${landingSelectedCategory} — Verified Keepsakes`
                      : "Verified Sri Lankan Keepsakes Preview"}
                  </h3>
                  <span className="cm-live-badge">
                    <span className="cm-pulse-dot" />
                    LIVE
                  </span>
                </div>
                <span style={{ fontSize: "12.5px", color: "#475569" }}>
                  Showing {visibleSouvenirs.length} verified item(s)
                </span>
              </div>

              {visibleSouvenirs.length === 0 ? (
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px dashed #cbd5e1",
                    borderRadius: "12px",
                    padding: "24px",
                    textAlign: "center",
                    color: "#475569",
                    fontSize: "13.5px",
                  }}
                >
                  No verified items in this category yet. Sign in as a Seller to
                  list items or as Admin to verify listings.
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: "16px",
                  }}
                >
                  {visibleSouvenirs.map((item) => {
                    const { finalPrice, hasDiscount, discountPercent } =
                      getEffectivePrice(item);
                    const stat = ratingStatsMap[item.id];
                    const sellerPlan = getSellerPlanForItem(item);
                    return (
                      <div
                        key={item.id}
                        className="cm-card"
                        onClick={() => openProductDetailModal(item)}
                        style={{
                          backgroundColor: "#ffffff",
                          border: "1px solid #cbd5e1",
                          borderRadius: "12px",
                          padding: "14px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          cursor: "pointer",
                        }}
                      >
                        <div>
                          {item.image_urls && item.image_urls[0] && (
                            <img
                              src={item.image_urls[0]}
                              alt={item.title}
                              style={{
                                width: "100%",
                                height: "165px",
                                objectFit: "cover",
                                borderRadius: "8px",
                                marginBottom: "10px",
                              }}
                            />
                          )}
                          <div
                            style={{
                              display: "flex",
                              gap: "6px",
                              flexWrap: "wrap",
                              marginBottom: "6px",
                            }}
                          >
                            <span className="cm-verified-badge">
                              <span className="cm-pulse-dot" />
                              Verified
                            </span>
                            {renderSellerTierBadge(sellerPlan)}
                            {hasDiscount && (
                              <span className="cm-discount-badge">
                                {discountPercent}% OFF
                              </span>
                            )}
                            {item.offer_label && (
                              <span className="cm-offer-badge">
                                ★ {item.offer_label}
                              </span>
                            )}
                          </div>
                          <h4
                            style={{
                              margin: "0 0 4px",
                              fontSize: "15.5px",
                              color: "#0f5278",
                            }}
                          >
                            {item.title}
                          </h4>
                          <div style={{ fontSize: "12px", color: "#475569" }}>
                            {item.category} • {item.artisan_name}
                            {item.origin_city ? ` (${item.origin_city})` : ""}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#854d0e",
                              marginTop: "4px",
                              fontWeight: "bold",
                            }}
                          >
                            {stat && stat.count > 0
                              ? `${renderStarsString(
                                  stat.avg
                                )} ${stat.avg.toFixed(1)} (${stat.count})`
                              : "☆ No ratings yet"}
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: "12px",
                            paddingTop: "10px",
                            borderTop: "1px solid #f1f5f9",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                          }}
                        >
                          <div>
                            <strong
                              style={{ fontSize: "15px", color: "#0f5278" }}
                            >
                              LKR {finalPrice.toLocaleString()}
                            </strong>
                            {hasDiscount && (
                              <span
                                style={{
                                  marginLeft: "6px",
                                  fontSize: "12px",
                                  color: "#64748b",
                                  textDecoration: "line-through",
                                }}
                              >
                                LKR {item.price.toLocaleString()}
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              openAuth("login", "buyer");
                            }}
                            style={{
                              backgroundColor: "#0284c7",
                              color: "#ffffff",
                              border: "none",
                              borderRadius: "7px",
                              padding: "6px 11px",
                              fontSize: "12px",
                              fontWeight: "bold",
                              cursor: "pointer",
                            }}
                          >
                            Sign in to Buy
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section
              style={{
                backgroundColor: "#ffffff",
                border: "1.5px solid #bae6fd",
                borderRadius: "14px",
                padding: "20px",
                marginBottom: "24px",
              }}
            >
              <h3
                style={{ margin: "0 0 4px", fontSize: "19px", color: "#0f5278" }}
              >
                Sri Lanka Keepsake Memories &amp; Traveler Notes
              </h3>
              <p
                style={{
                  margin: "0 0 14px",
                  fontSize: "12.5px",
                  color: "#475569",
                }}
              >
                Share a memory from your Sri Lanka journey or a keepsake you
                gifted (latest 10 shown in a 2-column wall)
              </p>

              <form
                onSubmit={handleAddKeepsakeMemory}
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px solid #cbd5e1",
                  borderRadius: "10px",
                  padding: "12px",
                  marginBottom: "16px",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                  gap: "8px",
                }}
              >
                <input
                  type="text"
                  placeholder="Your Name *"
                  value={memName}
                  onChange={(e) => setMemName(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="Country (e.g. UK, Germany)"
                  value={memCountry}
                  onChange={(e) => setMemCountry(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="Hotel / Place (e.g. Galle, Kandy)"
                  value={memPlace}
                  onChange={(e) => setMemPlace(e.target.value)}
                  style={inputStyle}
                />
                <input
                  type="text"
                  placeholder="Your keepsake memory note *"
                  value={memNote}
                  onChange={(e) => setMemNote(e.target.value)}
                  style={inputStyle}
                />
                <button
                  type="submit"
                  className="cm-btn"
                  style={{
                    backgroundColor: "#0284c7",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "8px",
                    padding: "10px 14px",
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  + Post Memory
                </button>
              </form>
              {memMsg && (
                <p
                  style={{
                    margin: "-8px 0 12px",
                    fontSize: "12.5px",
                    fontWeight: "bold",
                    color: "#0369a1",
                  }}
                >
                  {memMsg}
                </p>
              )}

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                  gap: "12px",
                }}
              >
                {latestTenMemories.map((m) => (
                  <div
                    key={m.id}
                    style={{
                      backgroundColor: "#f0f9ff",
                      border: "1px solid #bae6fd",
                      borderRadius: "10px",
                      padding: "12px 14px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        gap: "8px",
                        marginBottom: "4px",
                      }}
                    >
                      <strong style={{ fontSize: "13.5px", color: "#0f5278" }}>
                        {m.name}
                      </strong>
                      <span style={{ fontSize: "11px", color: "#0369a1" }}>
                        {m.country} • {m.hotelOrPlace}
                      </span>
                    </div>
                    <p
                      style={{
                        margin: 0,
                        fontSize: "12.5px",
                        color: "#334155",
                        lineHeight: "1.5",
                      }}
                    >
                      “{m.memoryNote}”
                    </p>
                  </div>
                ))}
              </div>
            </section>
          </div>
        ) : profileLoading && !profile ? (
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #cbd5e1",
              borderRadius: "12px",
              padding: "24px",
              textAlign: "center",
              fontSize: "14px",
            }}
          >
            Loading your CeylonMemo profile...
          </div>
        ) : !profile ? (
          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1px solid #fca5a5",
              borderRadius: "12px",
              padding: "20px",
              fontSize: "13.5px",
            }}
          >
            <strong>Profile not found for this account.</strong> Please sign out
            and register again or contact support.
            <div style={{ marginTop: "12px" }}>
              <button
                type="button"
                onClick={handleSignOut}
                style={{
                  backgroundColor: "#dc2626",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "7px",
                  padding: "8px 14px",
                  fontWeight: "bold",
                  cursor: "pointer",
                }}
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : (
//part 5//

                    <div>
            {profile.role === "buyer" && (
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: `1.5px solid ${BUYER_THEME.border}`,
                  borderRadius: "14px",
                  padding: "18px",
                  marginBottom: "22px",
                  boxShadow: "0 6px 18px rgba(21, 128, 61, 0.07)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h2
                        style={{
                          margin: 0,
                          fontSize: "20px",
                          color: BUYER_THEME.primaryDark,
                        }}
                      >
                        Tourist &amp; Buyer Marketplace
                      </h2>
                      <span className="cm-live-badge">
                        <span className="cm-pulse-dot" />
                        LIVE
                      </span>
                    </div>
                    <p
                      style={{
                        margin: "3px 0 0",
                        fontSize: "12.5px",
                        color: BUYER_THEME.muted,
                      }}
                    >
                      Add items to your shopping cart and check out for hotel
                      delivery in one pop-up
                    </p>
                  </div>
                  <button
                    type="button"
                    className="cm-btn"
                    onClick={openCartPopUpModal}
                    style={{
                      backgroundColor: BUYER_THEME.primaryDark,
                      color: "#ffffff",
                      border: "none",
                      borderRadius: "9px",
                      padding: "9px 15px",
                      fontWeight: "bold",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    🛒 Open Cart ({totalCartUnits}) • LKR{" "}
                    {cartSubtotalLkr.toLocaleString()}
                  </button>
                </div>

                <div
                  style={{
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    marginBottom: "12px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setBuyerSelectedCategory(null)}
                    style={{
                      padding: "6px 11px",
                      borderRadius: "999px",
                      border:
                        buyerSelectedCategory === null
                          ? `2px solid ${BUYER_THEME.primaryDark}`
                          : `1px solid ${BUYER_THEME.border}`,
                      backgroundColor:
                        buyerSelectedCategory === null
                          ? BUYER_THEME.primaryDark
                          : "#ffffff",
                      color:
                        buyerSelectedCategory === null
                          ? "#ffffff"
                          : BUYER_THEME.primaryDark,
                      fontWeight: "bold",
                      fontSize: "11.5px",
                      cursor: "pointer",
                    }}
                  >
                    All ({enrichedSouvenirs.filter((s) => s.is_verified).length})
                  </button>
                  {ALL_CATEGORIES.map((c) => {
                    const active = buyerSelectedCategory === c.name;
                    return (
                      <button
                        key={c.name}
                        type="button"
                        onClick={() =>
                          setBuyerSelectedCategory(active ? null : c.name)
                        }
                        style={{
                          padding: "6px 11px",
                          borderRadius: "999px",
                          border: active
                            ? `2px solid ${BUYER_THEME.primaryDark}`
                            : `1px solid ${BUYER_THEME.border}`,
                          backgroundColor: active
                            ? BUYER_THEME.accentSoft
                            : "#ffffff",
                          color: BUYER_THEME.primaryDark,
                          fontWeight: "bold",
                          fontSize: "11.5px",
                          cursor: "pointer",
                        }}
                      >
                        {c.name}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  placeholder="Search souvenirs, gift boxes, artisan shops, cities, or offers..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  style={{
                    ...inputStyle,
                    borderColor: BUYER_THEME.border,
                    backgroundColor: BUYER_THEME.pageBg,
                  }}
                />
              </div>
            )}

            {profile.role === "seller" && (
              <div style={{ marginBottom: "24px" }}>
                <div
                  style={{
                    backgroundColor:
                      activeSellerPlan?.theme.pageBg || "#ffffff",
                    border: `2px solid ${
                      activeSellerPlan?.theme.border || "#cbd5e1"
                    }`,
                    borderRadius: "14px",
                    padding: "16px 18px",
                    marginBottom: "18px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "12px",
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontSize: "11.5px",
                        fontWeight: "bold",
                        color: activeSellerPlan?.theme.muted || "#475569",
                      }}
                    >
                      SELLER SUBSCRIPTION &amp; STOREFRONT TIER
                    </div>
                    <div
                      style={{
                        fontSize: "18px",
                        fontWeight: "bold",
                        color: activeSellerPlan?.theme.primaryDark || "#0f5278",
                        marginTop: "2px",
                      }}
                    >
                      {activeSellerPlan
                        ? `${activeSellerPlan.badgeIcon} ${activeSellerPlan.name}`
                        : "Silver Shop (Default)"}{" "}
                      •{" "}
                      <span
                        style={{
                          fontSize: "12px",
                          padding: "2px 8px",
                          borderRadius: "999px",
                          backgroundColor: isSellerSubscribed
                            ? "#dcfce7"
                            : "#fef9c3",
                          color: isSellerSubscribed ? "#14532d" : "#854d0e",
                        }}
                      >
                        {isSellerSubscribed
                          ? "Active"
                          : isSellerPendingVerification
                          ? "Pending Verification"
                          : "Choose a Plan"}
                      </span>
                    </div>
                  </div>
                  <div
                    style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                  >
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => {
                        setPayoutMsg("");
                        setShowSellerWalletModal(true);
                      }}
                      style={{
                        backgroundColor: "#fef08a",
                        color: "#713f12",
                        border: "1.5px solid #ca8a04",
                        borderRadius: "9px",
                        padding: "9px 14px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      💼 My Wallet (LKR{" "}
                      {(
                        currentSellerWallet?.availableForPayoutLkr ?? 0
                      ).toLocaleString()}
                      )
                    </button>
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => setShowAnalyticsModal(true)}
                      style={{
                        backgroundColor: "#ffffff",
                        color: "#0f5278",
                        border: "1.5px solid #0f5278",
                        borderRadius: "9px",
                        padding: "9px 14px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      📊 Sales &amp; Profit Analytics
                    </button>
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => setShowChangePlanModal((prev) => !prev)}
                      style={{
                        backgroundColor:
                          activeSellerPlan?.theme.primaryDark || "#0f5278",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "9px",
                        padding: "9px 15px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      {showChangePlanModal
                        ? "Hide Subscription Plans"
                        : isSellerSubscribed
                        ? "Change / Upgrade Plan"
                        : "Select & Pay Subscription"}
                    </button>
                  </div>
                </div>

                {(!isSellerSubscribed || showChangePlanModal) && (
                  <div
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1.5px solid #cbd5e1",
                      borderRadius: "14px",
                      padding: "18px",
                      marginBottom: "20px",
                    }}
                  >
                    <h3
                      style={{
                        margin: "0 0 12px",
                        fontSize: "18px",
                        color: "#0f5278",
                      }}
                    >
                      Seller Subscription Plans
                    </h3>
                    <SubscriptionPlansGrid
                      currentTier={activeSellerPlan?.id || null}
                      billingCycle={billingCycle}
                      onChangeBillingCycle={setBillingCycle}
                      onSelectPlan={openPlanPaymentModal}
                    />
                  </div>
                )}

                <div
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px solid #cbd5e1",
                    borderRadius: "12px",
                    padding: "20px",
                  }}
                >
                  <h2
                    style={{
                      margin: "0 0 14px",
                      fontSize: "20px",
                      color: "#0f5278",
                    }}
                  >
                    List a New Souvenir or Curated Gift Box
                  </h2>
                  <form
                    onSubmit={handleCreateSouvenir}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "12px",
                    }}
                  >
                    <input
                      type="text"
                      placeholder="Item Title (e.g. Ceylon Cinnamon & Tea Gift Box)"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      style={inputStyle}
                    />

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(170px, 1fr))",
                        gap: "12px",
                      }}
                    >
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        style={inputStyle}
                      >
                        {ALL_CATEGORIES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                      <input
                        type="number"
                        placeholder="Base Price in LKR"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="number"
                        min="0"
                        max="90"
                        placeholder="Discount % (0 if none)"
                        value={discountPercent}
                        onChange={(e) => setDiscountPercent(e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="number"
                        min="1"
                        placeholder="Stock Quantity"
                        value={stockQty}
                        onChange={(e) => setStockQty(e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: "12px",
                      }}
                    >
                      <input
                        type="text"
                        placeholder="Special Offer Tag (e.g. Free Hotel Gift Wrap)"
                        value={offerLabel}
                        onChange={(e) => setOfferLabel(e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Artisan / Shop Name"
                        value={artisanName}
                        onChange={(e) => setArtisanName(e.target.value)}
                        style={inputStyle}
                      />
                      <input
                        type="text"
                        placeholder="Origin City (e.g. Kandy, Galle)"
                        value={originCity}
                        onChange={(e) => setOriginCity(e.target.value)}
                        style={inputStyle}
                      />
                    </div>

                    {category === GIFT_BOX_CATEGORY.name && (
                      <div
                        style={{
                          backgroundColor: "#fefce8",
                          border: "1.5px solid #eab308",
                          borderRadius: "10px",
                          padding: "12px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "13px",
                            color: "#854d0e",
                          }}
                        >
                          Curated Gift Box Builder — Select Included Categories:
                        </div>
                        <div
                          style={{
                            display: "flex",
                            flexWrap: "wrap",
                            gap: "6px",
                          }}
                        >
                          {MAIN_10_CATEGORIES.map((mc) => {
                            const checked = giftBoxIncludedCats.includes(
                              mc.name
                            );
                            return (
                              <button
                                key={mc.name}
                                type="button"
                                onClick={() => toggleGiftBoxCategoryTag(mc.name)}
                                style={{
                                  padding: "5px 10px",
                                  borderRadius: "999px",
                                  border: checked
                                    ? "2px solid #ca8a04"
                                    : "1px solid #cbd5e1",
                                  backgroundColor: checked
                                    ? "#fef08a"
                                    : "#ffffff",
                                  color: "#713f12",
                                  fontWeight: "bold",
                                  fontSize: "11.5px",
                                  cursor: "pointer",
                                }}
                              >
                                {checked ? "✓ " : "+ "}
                                {mc.name}
                              </button>
                            );
                          })}
                        </div>
                        <input
                          type="text"
                          placeholder="List items inside the gift box (e.g. 2x Tea tins, Cinnamon quill pack, Wooden mask)"
                          value={giftBoxContentsList}
                          onChange={(e) =>
                            setGiftBoxContentsList(e.target.value)
                          }
                          style={inputStyle}
                        />
                      </div>
                    )}

                    <textarea
                      placeholder="Story, craftsmanship details, dimensions, or packaging notes..."
                      rows={3}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      style={inputStyle}
                    />

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "12px",
                      }}
                    >
                      <label style={{ fontSize: "13px", fontWeight: "bold" }}>
                        Product Photos (up to 4):
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={(e) => {
                            setImageFiles(e.target.files);
                            setCoverPhotoIndex(0);
                          }}
                          style={{
                            display: "block",
                            marginTop: "6px",
                            fontSize: "12px",
                          }}
                        />
                      </label>

                      <label style={{ fontSize: "13px", fontWeight: "bold" }}>
                        Showcase Video (optional):
                        <input
                          type="file"
                          accept="video/*"
                          onChange={(e) =>
                            setVideoFile(e.target.files?.[0] || null)
                          }
                          style={{
                            display: "block",
                            marginTop: "6px",
                            fontSize: "12px",
                          }}
                        />
                      </label>
                    </div>

                    {imageFiles && imageFiles.length > 1 && (
                      <div style={{ fontSize: "12px" }}>
                        <strong>Select Cover Photo: </strong>
                        {Array.from(imageFiles).map((f, i) => (
                          <button
                            key={`${f.name}-${i}`}
                            type="button"
                            onClick={() => setCoverPhotoIndex(i)}
                            style={{
                              marginLeft: "6px",
                              padding: "3px 8px",
                              borderRadius: "6px",
                              border:
                                coverPhotoIndex === i
                                  ? "2px solid #0284c7"
                                  : "1px solid #cbd5e1",
                              backgroundColor:
                                coverPhotoIndex === i ? "#e0f2fe" : "#ffffff",
                              fontWeight: "bold",
                              fontSize: "11px",
                              cursor: "pointer",
                            }}
                          >
                            Photo {i + 1}
                          </button>
                        ))}
                      </div>
                    )}

                    <label
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "13.5px",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={hotelDelivery}
                        onChange={(e) => setHotelDelivery(e.target.checked)}
                      />
                      Available for Hotel Delivery across Sri Lanka
                    </label>

                    <button
                      type="submit"
                      className="cm-btn"
                      disabled={uploading}
                      style={{
                        backgroundColor: "#0284c7",
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "12px",
                        fontWeight: "bold",
                        fontSize: "14.5px",
                        cursor: "pointer",
                      }}
                    >
                      {uploading
                        ? "Uploading & Saving..."
                        : "Submit Listing for Admin Verification"}
                    </button>
                  </form>
                  {statusMsg && (
                    <p
                      style={{
                        marginTop: "12px",
                        fontWeight: "bold",
                        color: "#0369a1",
                        fontSize: "13.5px",
                      }}
                    >
                      {statusMsg}
                    </p>
                  )}
                </div>
              </div>
            )}

            {profile.role === "admin" && (
              <section
                style={{
                  backgroundColor: "#ffffff",
                  border: `1.5px solid ${ADMIN_THEME.border}`,
                  borderRadius: "12px",
                  padding: "18px",
                  marginBottom: "24px",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    flexWrap: "wrap",
                    gap: "10px",
                    marginBottom: "12px",
                  }}
                >
                  <div>
                    <h2
                      style={{
                        margin: 0,
                        fontSize: "19px",
                        color: ADMIN_THEME.primaryDark,
                      }}
                    >
                      Seller Subscription Approvals ({pendingSubRequestsCount}{" "}
                      Pending)
                    </h2>
                    <p
                      style={{
                        margin: "3px 0 0",
                        fontSize: "12.5px",
                        color: ADMIN_THEME.muted,
                      }}
                    >
                      Verify WhatsApp bank slip references or card payments and
                      activate seller tiers
                    </p>
                  </div>
                  <div
                    style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}
                  >
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => setShowAdminWalletModal(true)}
                      style={{
                        backgroundColor: "#e0f2fe",
                        color: ADMIN_THEME.primaryDark,
                        border: `1.5px solid ${ADMIN_THEME.primary}`,
                        borderRadius: "8px",
                        padding: "8px 14px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      🏦 Admin Wallet
                    </button>
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => setShowAnalyticsModal(true)}
                      style={{
                        backgroundColor: ADMIN_THEME.primaryDark,
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "8px 14px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      📊 Platform Analytics
                    </button>
                  </div>
                </div>

                {subscriptionRequests.length === 0 ? (
                  <p style={{ margin: 0, fontSize: "13px", color: "#64748b" }}>
                    No subscription requests submitted yet.
                  </p>
                ) : (
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      gap: "10px",
                    }}
                  >
                    {subscriptionRequests.map((req) => {
                      const planObj = getPlanById(req.plan_tier);
                      return (
                        <div
                          key={req.id}
                          style={{
                            backgroundColor: ADMIN_THEME.pageBg,
                            border: `1px solid ${ADMIN_THEME.border}`,
                            borderRadius: "10px",
                            padding: "12px 14px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            flexWrap: "wrap",
                            gap: "10px",
                          }}
                        >
                          <div style={{ fontSize: "12.5px", lineHeight: "1.5" }}>
                            <strong
                              style={{
                                fontSize: "14px",
                                color: ADMIN_THEME.primaryDark,
                              }}
                            >
                              {req.shop_name}
                            </strong>{" "}
                            ({req.seller_name}) •{" "}
                            <strong>{planObj?.name || req.plan_tier}</strong> (
                            {req.billing_cycle})
                            <div>
                              Amount:{" "}
                              <strong>
                                LKR {Number(req.amount_lkr).toLocaleString()}
                              </strong>{" "}
                              • Method: {req.payment_method} • Ref:{" "}
                              <strong>{req.reference_no || "N/A"}</strong> •
                              Status: <strong>{req.status}</strong>
                            </div>
                          </div>

                          <div
                            style={{
                              display: "flex",
                              gap: "8px",
                              flexWrap: "wrap",
                            }}
                          >
                            <button
                              type="button"
                              onClick={() => setViewingSlipReq(req)}
                              style={{
                                backgroundColor: "#ffffff",
                                color: ADMIN_THEME.primaryDark,
                                border: `1px solid ${ADMIN_THEME.border}`,
                                borderRadius: "7px",
                                padding: "6px 10px",
                                fontWeight: "bold",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              View Slip / Ref
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAdminReviewSubscription(req, "approved")
                              }
                              style={{
                                backgroundColor: "#16a34a",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "7px",
                                padding: "6px 12px",
                                fontWeight: "bold",
                                fontSize: "12px",
                                cursor: "pointer",
                              }}
                            >
                              Approve
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleAdminReviewSubscription(req, "rejected")
                              }
                              style={{
                                backgroundColor: "#dc2626",
                                color: "#ffffff",
                                border: "none",
                                borderRadius: "7px",
                                padding: "6px 12px",
                                fontWeight: "bold",
                                fontSize: "12px",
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
              </section>
            )}

            <section style={{ marginTop: "20px" }}>
              <h2
                style={{
                  margin: "0 0 12px",
                  fontSize: "20px",
                  color: activeTheme.primaryDark,
                }}
              >
                {profile.role === "buyer"
                  ? "Available Keepsakes & Gift Boxes"
                  : profile.role === "seller"
                  ? "My Listed Souvenirs"
                  : "All Marketplace Listings"}
              </h2>

              {visibleSouvenirs.length === 0 ? (
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px dashed #cbd5e1",
                    borderRadius: "12px",
                    padding: "24px",
                    textAlign: "center",
                    fontSize: "13.5px",
                  }}
                >
                  No listings found for your current filter.
                </div>
              ) : (
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns:
                      "repeat(auto-fill, minmax(280px, 1fr))",
                    gap: "16px",
                  }}
                >
                  {visibleSouvenirs.map((item) => {
                    const { finalPrice, hasDiscount, discountPercent } =
                      getEffectivePrice(item);
                    const stat = ratingStatsMap[item.id];
                    const sellerPlan = getSellerPlanForItem(item);
                    return (
                      <div
                        key={item.id}
                        className="cm-card"
                        onClick={() => openProductDetailModal(item)}
                        style={{
                          backgroundColor: "#ffffff",
                          border: `1.5px solid ${activeTheme.border}`,
                          borderRadius: "12px",
                          padding: "14px",
                          display: "flex",
                          flexDirection: "column",
                          justifyContent: "space-between",
                          cursor: "pointer",
                        }}
                      >
                        <div>
                          {item.image_urls && item.image_urls[0] && (
                            <img
                              src={item.image_urls[0]}
                              alt={item.title}
                              style={{
                                width: "100%",
                                height: "165px",
                                objectFit: "cover",
                                borderRadius: "8px",
                                marginBottom: "10px",
                              }}
                            />
                          )}

                          <div
                            style={{
                              display: "flex",
                              gap: "6px",
                              flexWrap: "wrap",
                              marginBottom: "6px",
                            }}
                          >
                            {item.is_verified ? (
                              <span className="cm-verified-badge">
                                <span className="cm-pulse-dot" />
                                Verified
                              </span>
                            ) : (
                              <span className="cm-pending-badge">
                                Pending Approval
                              </span>
                            )}
                            {renderSellerTierBadge(sellerPlan)}
                            {hasDiscount && (
                              <span className="cm-discount-badge">
                                {discountPercent}% OFF
                              </span>
                            )}
                            {item.offer_label && (
                              <span className="cm-offer-badge">
                                ★ {item.offer_label}
                              </span>
                            )}
                          </div>

                          <h4
                            style={{
                              margin: "0 0 4px",
                              fontSize: "15.5px",
                              color: activeTheme.primaryDark,
                            }}
                          >
                            {item.title}
                          </h4>
                          <div style={{ fontSize: "12px", color: "#475569" }}>
                            {item.category} • {item.artisan_name}
                            {item.origin_city ? ` (${item.origin_city})` : ""}
                          </div>
                          <div
                            style={{
                              fontSize: "11.5px",
                              color: "#475569",
                              marginTop: "3px",
                            }}
                          >
                            Stock: {item.stock_qty} •{" "}
                            {item.hotel_delivery
                              ? "Hotel Delivery Available"
                              : "Pickup / Local"}
                          </div>
                          <div
                            style={{
                              fontSize: "12px",
                              color: "#854d0e",
                              marginTop: "4px",
                              fontWeight: "bold",
                            }}
                          >
                            {stat && stat.count > 0
                              ? `${renderStarsString(
                                  stat.avg
                                )} ${stat.avg.toFixed(1)} (${stat.count})`
                              : "☆ No ratings yet"}
                          </div>
                        </div>

                        <div
                          style={{
                            marginTop: "12px",
                            paddingTop: "10px",
                            borderTop: "1px solid #f1f5f9",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "8px",
                            flexWrap: "wrap",
                          }}
                        >
                          <div>
                            <strong
                              style={{
                                fontSize: "15px",
                                color: activeTheme.primaryDark,
                              }}
                            >
                              LKR {finalPrice.toLocaleString()}
                            </strong>
                            {hasDiscount && (
                              <span
                                style={{
                                  marginLeft: "6px",
                                  fontSize: "12px",
                                  color: "#64748b",
                                  textDecoration: "line-through",
                                }}
                              >
                                LKR {item.price.toLocaleString()}
                              </span>
                            )}
                          </div>

                          <div
                            style={{ display: "flex", gap: "6px" }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            {profile.role === "buyer" && (
                              <button
                                type="button"
                                className="cm-btn"
                                onClick={() => addItemToCart(item, 1)}
                                style={{
                                  backgroundColor: BUYER_THEME.primaryDark,
                                  color: "#ffffff",
                                  border: "none",
                                  borderRadius: "7px",
                                  padding: "6px 11px",
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                }}
                              >
                                + Add to Cart
                              </button>
                            )}

                            {profile.role === "seller" && (
                              <button
                                type="button"
                                onClick={() => openEditProductModal(item)}
                                style={{
                                  backgroundColor: "#e0f2fe",
                                  color: "#0f5278",
                                  border: "1px solid #7dd3fc",
                                  borderRadius: "7px",
                                  padding: "6px 10px",
                                  fontSize: "12px",
                                  fontWeight: "bold",
                                  cursor: "pointer",
                                }}
                              >
                                Edit
                              </button>
                            )}

                            {profile.role === "admin" && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => openEditProductModal(item)}
                                  style={{
                                    backgroundColor: "#e0f2fe",
                                    color: "#0f5278",
                                    border: "1px solid #7dd3fc",
                                    borderRadius: "7px",
                                    padding: "6px 10px",
                                    fontSize: "12px",
                                    fontWeight: "bold",
                                    cursor: "pointer",
                                  }}
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => toggleVerify(item)}
                                  style={{
                                    backgroundColor: item.is_verified
                                      ? "#fef08a"
                                      : "#16a34a",
                                    color: item.is_verified
                                      ? "#713f12"
                                      : "#ffffff",
                                    border: "none",
                                    borderRadius: "7px",
                                    padding: "6px 10px",
                                    fontSize: "12px",
                                    fontWeight: "bold",
                                    cursor: "pointer",
                                  }}
                                >
                                  {item.is_verified ? "Unverify" : "Verify"}
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>

            <section style={{ marginTop: "28px" }}>
              <h2
                style={{
                  margin: "0 0 12px",
                  fontSize: "20px",
                  color: activeTheme.primaryDark,
                }}
              >
                {profile.role === "buyer"
                  ? "My Hotel Delivery Orders"
                  : profile.role === "seller"
                  ? "Incoming Orders for My Shop"
                  : "All Marketplace Orders"}
              </h2>

              {visibleOrders.length === 0 ? (
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    border: "1px dashed #cbd5e1",
                    borderRadius: "12px",
                    padding: "20px",
                    textAlign: "center",
                    fontSize: "13px",
                    color: "#475569",
                  }}
                >
                  No orders yet.
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "12px",
                  }}
                >
                  {visibleOrders.map((ord) => {
                    const orderReviews = reviews.filter(
                      (r) =>
                        r.order_id === ord.id &&
                        (!session.user?.id || r.buyer_id === session.user.id)
                    );
                    const hasReview = orderReviews.length > 0;

                    return (
                      <div
                        key={ord.id}
                        style={{
                          backgroundColor: "#ffffff",
                          border: `1.5px solid ${activeTheme.border}`,
                          borderRadius: "12px",
                          padding: "14px 16px",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          flexWrap: "wrap",
                          gap: "12px",
                        }}
                      >
                        <div style={{ fontSize: "13px", lineHeight: "1.55" }}>
                          <strong
                            style={{
                              fontSize: "15px",
                              color: activeTheme.primaryDark,
                            }}
                          >
                            {ord.item_title}
                          </strong>{" "}
                          × {ord.quantity || 1} •{" "}
                          <strong>
                            LKR {Number(ord.total_price).toLocaleString()}
                          </strong>{" "}
                          • Status:{" "}
                          <span
                            style={{
                              fontWeight: "bold",
                              color:
                                ord.status === "Delivered"
                                  ? "#15803d"
                                  : "#0369a1",
                            }}
                          >
                            {ord.status}
                          </span>
                          <div>
                            Tourist: <strong>{ord.tourist_name}</strong> (
                            {ord.tourist_contact}) • Hotel:{" "}
                            <strong>{ord.hotel_name}</strong>
                            {ord.room_number ? ` • Room ${ord.room_number}` : ""}
                            • Seller: <strong>{ord.artisan_name}</strong>
                          </div>
                          {ord.delivery_notes && (
                            <div
                              style={{ fontSize: "12px", color: "#475569" }}
                            >
                              Notes: {ord.delivery_notes}
                            </div>
                          )}
                        </div>

                        <div
                          style={{
                            display: "flex",
                            gap: "8px",
                            flexWrap: "wrap",
                            alignItems: "center",
                          }}
                        >
                          <button
                            type="button"
                            onClick={() => openOrderChat(`order_${ord.id}`)}
                            style={{
                              backgroundColor: "#e0f2fe",
                              color: "#0f5278",
                              border: "1px solid #7dd3fc",
                              borderRadius: "7px",
                              padding: "7px 11px",
                              fontSize: "12px",
                              fontWeight: "bold",
                              cursor: "pointer",
                            }}
                          >
                            💬 Chat
                          </button>

                          {profile.role === "buyer" && (
                            <button
                              type="button"
                              onClick={() => openReviewModalForOrder(ord)}
                              style={{
                                backgroundColor: hasReview
                                  ? "#fef08a"
                                  : "#16a34a",
                                color: hasReview ? "#713f12" : "#ffffff",
                                border: "none",
                                borderRadius: "7px",
                                padding: "7px 12px",
                                fontSize: "12px",
                                fontWeight: "bold",
                                cursor: "pointer",
                              }}
                            >
                              {hasReview ? "★ Edit Review" : "★ Rate & Review"}
                            </button>
                          )}

                          {(profile.role === "seller" ||
                            profile.role === "admin") && (
                            <select
                              value={ord.status}
                              onChange={(e) =>
                                updateOrderStatus(ord.id, e.target.value)
                              }
                              style={{
                                padding: "7px 10px",
                                borderRadius: "7px",
                                border: "1px solid #cbd5e1",
                                fontSize: "12px",
                                fontWeight: "bold",
                                cursor: "pointer",
                              }}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Confirmed">Confirmed</option>
                              <option value="Out for Hotel Delivery">
                                Out for Hotel Delivery
                              </option>
                              <option value="Delivered">Delivered</option>
                            </select>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
      

      {showAuthModal && !session && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 80,
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "440px",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.3)",
              maxHeight: "90vh",
              overflowY: "auto",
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
              <h3 style={{ margin: 0, fontSize: "19px", color: "#0f5278" }}>
                {isAdminLogin
                  ? "CeylonMemo Admin Sign In"
                  : authTab === "login"
                  ? "Sign In to CeylonMemo"
                  : "Create Your CeylonMemo Account"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setIsAdminLogin(false);
                }}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {!isAdminLogin && (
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
                    setAuthTab("login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border:
                      authTab === "login"
                        ? "2px solid #0284c7"
                        : "1px solid #cbd5e1",
                    backgroundColor:
                      authTab === "login" ? "#e0f2fe" : "#f8fafc",
                    color: "#0f5278",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("register");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border:
                      authTab === "register"
                        ? "2px solid #0284c7"
                        : "1px solid #cbd5e1",
                    backgroundColor:
                      authTab === "register" ? "#e0f2fe" : "#f8fafc",
                    color: "#0f5278",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Register
                </button>
              </div>
            )}

            {authTab === "register" && !isAdminLogin && (
              <div style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#334155",
                    marginBottom: "6px",
                  }}
                >
                  Select Account Role:
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedRole("buyer")}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "8px",
                      border:
                        selectedRole === "buyer"
                          ? "2px solid #16a34a"
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        selectedRole === "buyer" ? "#dcfce7" : "#ffffff",
                      color: "#14532d",
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    Tourist / Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole("seller")}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "8px",
                      border:
                        selectedRole === "seller"
                          ? "2px solid #0284c7"
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        selectedRole === "seller" ? "#e0f2fe" : "#ffffff",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    Seller / Artisan
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={handleAuthSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {authTab === "register" && !isAdminLogin && (
                <>
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={inputStyle}
                  />
                  {selectedRole === "seller" && (
                    <input
                      type="text"
                      placeholder="Artisan / Shop Name *"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      style={inputStyle}
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Phone / WhatsApp Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    placeholder="City / Hotel Area (e.g. Galle, Kandy, Colombo)"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={inputStyle}
                  />
                </>
              )}

              <input
                type="email"
                placeholder="Email Address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
              />
              <input
                type="password"
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />

              {authTab === "register" && !isAdminLogin && (
                <>
                  <div
                    style={{
                      backgroundColor: "#f0f9ff",
                      border: "1px solid #bae6fd",
                      borderRadius: "8px",
                      padding: "9px 11px",
                      fontSize: "11.5px",
                      color: "#0369a1",
                      lineHeight: "1.45",
                    }}
                  >
                    {OFF_PLATFORM_NOTICE}
                  </div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      fontSize: "12px",
                      color: "#334155",
                      lineHeight: "1.4",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={agreedOffPlatform}
                      onChange={(e) => setAgreedOffPlatform(e.target.checked)}
                      style={{ marginTop: "2px" }}
                    />
                    <span>
                      I agree to keep all chats and orders strictly inside
                      CeylonMemo.
                    </span>
                  </label>
                </>
              )}

              {authError && (
                <div
                  style={{
                    backgroundColor: "#fee2e2",
                    color: "#991b1b",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: "bold",
                  }}
                >
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div
                  style={{
                    backgroundColor: "#dcfce7",
                    color: "#166534",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: "bold",
                  }}
                >
                  {authSuccess}
                </div>
              )}

              <button
                type="submit"
                className="cm-btn"
                disabled={authBusy}
                style={{
                  backgroundColor: "#0284c7",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "9px",
                  padding: "11px",
                  fontWeight: "bold",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginTop: "2px",
                }}
              >
                {authBusy
                  ? "Please wait..."
                  : authTab === "login" || isAdminLogin
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showProfileModal && session && profile && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 85,
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "460px",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.3)",
              maxHeight: "90vh",
              overflowY: "auto",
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
              <h3
                style={{
                  margin: 0,
                  fontSize: "18px",
                  color: activeTheme.primaryDark,
                }}
              >
                Edit Profile ({profile.role.toUpperCase()})
              </h3>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                Full Name *
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  style={{ ...inputStyle, marginTop: "4px" }}
                />
              </label>

              {profile.role === "seller" && (
                <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                  Shop / Artisan Name
                  <input
                    type="text"
                    value={editShopName}
                    onChange={(e) => setEditShopName(e.target.value)}
                    style={{ ...inputStyle, marginTop: "4px" }}
                  />
                </label>
              )}

              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                Phone / WhatsApp
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  style={{ ...inputStyle, marginTop: "4px" }}
                />
              </label>

              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                City / Area
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  style={{ ...inputStyle, marginTop: "4px" }}
                />
              </label>

              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                Avatar Image Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                  style={{
                    display: "block",
                    marginTop: "4px",
                    fontSize: "12px",
                  }}
                />
              </label>

              {profileStatusMsg && (
                <p
                  style={{
                    margin: 0,
                    fontSize: "12.5px",
                    fontWeight: "bold",
                    color: "#0369a1",
                  }}
                >
                  {profileStatusMsg}
                </p>
              )}

              <button
                type="submit"
                className="cm-btn"
                disabled={savingProfile}
                style={{
                  backgroundColor: activeTheme.primaryDark,
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "9px",
                  padding: "11px",
                  fontWeight: "bold",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginTop: "4px",
                }}
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showChatDrawer && session && profile && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 82,
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "680px",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.3)",
              maxHeight: "88vh",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "18px",
                    color: activeTheme.primaryDark,
                  }}
                >
                  On-Platform Order Delivery Chat
                </h3>
                <div style={{ fontSize: "11.5px", color: "#0369a1" }}>
                  {OFF_PLATFORM_NOTICE}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChatDrawer(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {chatThreads.length === 0 ? (
              <div
                style={{
                  padding: "24px",
                  textAlign: "center",
                  backgroundColor: "#f8fafc",
                  borderRadius: "10px",
                  fontSize: "13px",
                  color: "#475569",
                }}
              >
                No order conversation threads available yet.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "12px",
                  flex: 1,
                  minHeight: "260px",
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    borderRight: "1px solid #e2e8f0",
                    paddingRight: "8px",
                  }}
                >
                  {chatThreads.map((th) => {
                    const active = selectedThreadKey === th.threadKey;
                    return (
                      <button
                        key={th.threadKey}
                        type="button"
                        onClick={() => setSelectedThreadKey(th.threadKey)}
                        style={{
                          textAlign: "left",
                          padding: "9px 10px",
                          borderRadius: "8px",
                          border: active
                            ? `2px solid ${activeTheme.primaryDark}`
                            : "1px solid #cbd5e1",
                          backgroundColor: active ? "#f0f9ff" : "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "12.5px",
                            color: activeTheme.primaryDark,
                          }}
                        >
                          {th.title}
                        </div>
                        <div style={{ fontSize: "11px", color: "#475569" }}>
                          {th.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      backgroundColor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "10px",
                      maxHeight: "220px",
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {activeThreadMessages.length === 0 ? (
                      <div style={{ fontSize: "12px", color: "#64748b" }}>
                        Send a message to coordinate hotel delivery details.
                      </div>
                    ) : (
                      activeThreadMessages.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            backgroundColor: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "8px",
                            padding: "7px 10px",
                            fontSize: "12px",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: "bold",
                              color: "#0f5278",
                              fontSize: "11px",
                            }}
                          >
                            {m.sender_name} ({m.sender_role})
                          </div>
                          <div style={{ marginTop: "2px" }}>{m.text}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={handleSendOrderChat}
                    style={{ display: "flex", gap: "8px" }}
                  >
                    <input
                      type="text"
                      placeholder="Type delivery message..."
                      value={chatDraft}
                      onChange={(e) => setChatDraft(e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button
                      type="submit"
                      style={{
                        backgroundColor: activeTheme.primaryDark,
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "0 14px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      Send
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showAuthModal && !session && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 80,
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "440px",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.3)",
              maxHeight: "90vh",
              overflowY: "auto",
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
              <h3 style={{ margin: 0, fontSize: "19px", color: "#0f5278" }}>
                {isAdminLogin
                  ? "CeylonMemo Admin Sign In"
                  : authTab === "login"
                  ? "Sign In to CeylonMemo"
                  : "Create Your CeylonMemo Account"}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setShowAuthModal(false);
                  setIsAdminLogin(false);
                }}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {!isAdminLogin && (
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
                    setAuthTab("login");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border:
                      authTab === "login"
                        ? "2px solid #0284c7"
                        : "1px solid #cbd5e1",
                    backgroundColor:
                      authTab === "login" ? "#e0f2fe" : "#f8fafc",
                    color: "#0f5278",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAuthTab("register");
                    setAuthError("");
                    setAuthSuccess("");
                  }}
                  style={{
                    padding: "9px",
                    borderRadius: "8px",
                    border:
                      authTab === "register"
                        ? "2px solid #0284c7"
                        : "1px solid #cbd5e1",
                    backgroundColor:
                      authTab === "register" ? "#e0f2fe" : "#f8fafc",
                    color: "#0f5278",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  Register
                </button>
              </div>
            )}

            {authTab === "register" && !isAdminLogin && (
              <div style={{ marginBottom: "12px" }}>
                <div
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#334155",
                    marginBottom: "6px",
                  }}
                >
                  Select Account Role:
                </div>
                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => setSelectedRole("buyer")}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "8px",
                      border:
                        selectedRole === "buyer"
                          ? "2px solid #16a34a"
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        selectedRole === "buyer" ? "#dcfce7" : "#ffffff",
                      color: "#14532d",
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    Tourist / Buyer
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedRole("seller")}
                    style={{
                      flex: 1,
                      padding: "8px",
                      borderRadius: "8px",
                      border:
                        selectedRole === "seller"
                          ? "2px solid #0284c7"
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        selectedRole === "seller" ? "#e0f2fe" : "#ffffff",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "12.5px",
                      cursor: "pointer",
                    }}
                  >
                    Seller / Artisan
                  </button>
                </div>
              </div>
            )}

            <form
              onSubmit={handleAuthSubmit}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              {authTab === "register" && !isAdminLogin && (
                <>
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    style={inputStyle}
                  />
                  {selectedRole === "seller" && (
                    <input
                      type="text"
                      placeholder="Artisan / Shop Name *"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      style={inputStyle}
                    />
                  )}
                  <input
                    type="text"
                    placeholder="Phone / WhatsApp Number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    style={inputStyle}
                  />
                  <input
                    type="text"
                    placeholder="City / Hotel Area (e.g. Galle, Kandy, Colombo)"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    style={inputStyle}
                  />
                </>
              )}

              <input
                type="email"
                placeholder="Email Address *"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={inputStyle}
              />
              <input
                type="password"
                placeholder="Password *"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={inputStyle}
              />

              {authTab === "register" && !isAdminLogin && (
                <>
                  <div
                    style={{
                      backgroundColor: "#f0f9ff",
                      border: "1px solid #bae6fd",
                      borderRadius: "8px",
                      padding: "9px 11px",
                      fontSize: "11.5px",
                      color: "#0369a1",
                      lineHeight: "1.45",
                    }}
                  >
                    {OFF_PLATFORM_NOTICE}
                  </div>
                  <label
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: "8px",
                      fontSize: "12px",
                      color: "#334155",
                      lineHeight: "1.4",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={agreedOffPlatform}
                      onChange={(e) => setAgreedOffPlatform(e.target.checked)}
                      style={{ marginTop: "2px" }}
                    />
                    <span>
                      I agree to keep all chats and orders strictly inside
                      CeylonMemo.
                    </span>
                  </label>
                </>
              )}

              {authError && (
                <div
                  style={{
                    backgroundColor: "#fee2e2",
                    color: "#991b1b",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: "bold",
                  }}
                >
                  {authError}
                </div>
              )}

              {authSuccess && (
                <div
                  style={{
                    backgroundColor: "#dcfce7",
                    color: "#166534",
                    padding: "8px 10px",
                    borderRadius: "8px",
                    fontSize: "12.5px",
                    fontWeight: "bold",
                  }}
                >
                  {authSuccess}
                </div>
              )}

              <button
                type="submit"
                className="cm-btn"
                disabled={authBusy}
                style={{
                  backgroundColor: "#0284c7",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "9px",
                  padding: "11px",
                  fontWeight: "bold",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginTop: "2px",
                }}
              >
                {authBusy
                  ? "Please wait..."
                  : authTab === "login" || isAdminLogin
                  ? "Sign In"
                  : "Create Account"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showProfileModal && session && profile && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 85,
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "460px",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "22px",
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.3)",
              maxHeight: "90vh",
              overflowY: "auto",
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
              <h3
                style={{
                  margin: 0,
                  fontSize: "18px",
                  color: activeTheme.primaryDark,
                }}
              >
                Edit Profile ({profile.role.toUpperCase()})
              </h3>
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveProfile}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "10px",
              }}
            >
              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                Full Name *
                <input
                  type="text"
                  value={editFullName}
                  onChange={(e) => setEditFullName(e.target.value)}
                  style={{ ...inputStyle, marginTop: "4px" }}
                />
              </label>

              {profile.role === "seller" && (
                <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                  Shop / Artisan Name
                  <input
                    type="text"
                    value={editShopName}
                    onChange={(e) => setEditShopName(e.target.value)}
                    style={{ ...inputStyle, marginTop: "4px" }}
                  />
                </label>
              )}

              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                Phone / WhatsApp
                <input
                  type="text"
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  style={{ ...inputStyle, marginTop: "4px" }}
                />
              </label>

              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                City / Area
                <input
                  type="text"
                  value={editCity}
                  onChange={(e) => setEditCity(e.target.value)}
                  style={{ ...inputStyle, marginTop: "4px" }}
                />
              </label>

              <label style={{ fontSize: "12.5px", fontWeight: "bold" }}>
                Avatar Image Upload
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setAvatarFile(e.target.files?.[0] || null)}
                  style={{
                    display: "block",
                    marginTop: "4px",
                    fontSize: "12px",
                  }}
                />
              </label>

              {profileStatusMsg && (
                <p
                  style={{
                    margin: 0,
                    fontSize: "12.5px",
                    fontWeight: "bold",
                    color: "#0369a1",
                  }}
                >
                  {profileStatusMsg}
                </p>
              )}

              <button
                type="submit"
                className="cm-btn"
                disabled={savingProfile}
                style={{
                  backgroundColor: activeTheme.primaryDark,
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "9px",
                  padding: "11px",
                  fontWeight: "bold",
                  fontSize: "14px",
                  cursor: "pointer",
                  marginTop: "4px",
                }}
              >
                {savingProfile ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>
      )}

      {showChatDrawer && session && profile && (
        <div
          style={{
            position: "fixed",
            inset: 0,
            backgroundColor: "rgba(15, 23, 42, 0.55)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "16px",
            zIndex: 82,
          }}
        >
          <div
            className="cm-modal-pop"
            style={{
              width: "100%",
              maxWidth: "680px",
              backgroundColor: "#ffffff",
              borderRadius: "14px",
              padding: "20px",
              boxShadow: "0 20px 44px rgba(15, 23, 42, 0.3)",
              maxHeight: "88vh",
              display: "flex",
              flexDirection: "column",
              gap: "12px",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h3
                  style={{
                    margin: 0,
                    fontSize: "18px",
                    color: activeTheme.primaryDark,
                  }}
                >
                  On-Platform Order Delivery Chat
                </h3>
                <div style={{ fontSize: "11.5px", color: "#0369a1" }}>
                  {OFF_PLATFORM_NOTICE}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChatDrawer(false)}
                style={{
                  background: "none",
                  border: "none",
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                ✕
              </button>
            </div>

            {chatThreads.length === 0 ? (
              <div
                style={{
                  padding: "24px",
                  textAlign: "center",
                  backgroundColor: "#f8fafc",
                  borderRadius: "10px",
                  fontSize: "13px",
                  color: "#475569",
                }}
              >
                No order conversation threads available yet.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                  gap: "12px",
                  flex: 1,
                  minHeight: "260px",
                  overflowY: "auto",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                    borderRight: "1px solid #e2e8f0",
                    paddingRight: "8px",
                  }}
                >
                  {chatThreads.map((th) => {
                    const active = selectedThreadKey === th.threadKey;
                    return (
                      <button
                        key={th.threadKey}
                        type="button"
                        onClick={() => setSelectedThreadKey(th.threadKey)}
                        style={{
                          textAlign: "left",
                          padding: "9px 10px",
                          borderRadius: "8px",
                          border: active
                            ? `2px solid ${activeTheme.primaryDark}`
                            : "1px solid #cbd5e1",
                          backgroundColor: active ? "#f0f9ff" : "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "12.5px",
                            color: activeTheme.primaryDark,
                          }}
                        >
                          {th.title}
                        </div>
                        <div style={{ fontSize: "11px", color: "#475569" }}>
                          {th.subtitle}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "10px",
                  }}
                >
                  <div
                    style={{
                      flex: 1,
                      backgroundColor: "#f8fafc",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "10px",
                      maxHeight: "220px",
                      overflowY: "auto",
                      display: "flex",
                      flexDirection: "column",
                      gap: "8px",
                    }}
                  >
                    {activeThreadMessages.length === 0 ? (
                      <div style={{ fontSize: "12px", color: "#64748b" }}>
                        Send a message to coordinate hotel delivery details.
                      </div>
                    ) : (
                      activeThreadMessages.map((m) => (
                        <div
                          key={m.id}
                          style={{
                            backgroundColor: "#ffffff",
                            border: "1px solid #cbd5e1",
                            borderRadius: "8px",
                            padding: "7px 10px",
                            fontSize: "12px",
                          }}
                        >
                          <div
                            style={{
                              fontWeight: "bold",
                              color: "#0f5278",
                              fontSize: "11px",
                            }}
                          >
                            {m.sender_name} ({m.sender_role})
                          </div>
                          <div style={{ marginTop: "2px" }}>{m.text}</div>
                        </div>
                      ))
                    )}
                  </div>

                  <form
                    onSubmit={handleSendOrderChat}
                    style={{ display: "flex", gap: "8px" }}
                  >
                    <input
                      type="text"
                      placeholder="Type delivery message..."
                      value={chatDraft}
                      onChange={(e) => setChatDraft(e.target.value)}
                      style={{ ...inputStyle, flex: 1 }}
                    />
                    <button
                      type="submit"
                      style={{
                        backgroundColor: activeTheme.primaryDark,
                        color: "#ffffff",
                        border: "none",
                        borderRadius: "8px",
                        padding: "0 14px",
                        fontWeight: "bold",
                        fontSize: "12.5px",
                        cursor: "pointer",
                      }}
                    >
                      Send
                    </button>
                  </form>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      <CartPopUpModal
        show={showCartModal && Boolean(session && profile?.role === "buyer")}
        session={session}
        cartItems={cartItems}
        totalCartUnits={totalCartUnits}
        cartSubtotalLkr={cartSubtotalLkr}
        cartTouristName={cartTouristName}
        cartTouristContact={cartTouristContact}
        cartHotelName={cartHotelName}
        cartRoomNumber={cartRoomNumber}
        cartDeliveryNotes={cartDeliveryNotes}
        cartPaymentMethod={cartPaymentMethod}
        cartCardNumber={cartCardNumber}
        cartCardExpiry={cartCardExpiry}
        cartCardCvv={cartCardCvv}
        cartCheckoutMsg={cartCheckoutMsg}
        placingCartOrders={placingCartOrders}
        onClose={() => setShowCartModal(false)}
        onUpdateQuantity={updateCartQuantity}
        onRemoveItem={removeCartItem}
        onChangeTouristName={setCartTouristName}
        onChangeTouristContact={setCartTouristContact}
        onChangeHotelName={setCartHotelName}
        onChangeRoomNumber={setCartRoomNumber}
        onChangeDeliveryNotes={setCartDeliveryNotes}
        onChangePaymentMethod={setCartPaymentMethod}
        onChangeCardNumber={setCartCardNumber}
        onChangeCardExpiry={setCartCardExpiry}
        onChangeCardCvv={setCartCardCvv}
        onSubmit={handleCartCheckoutSubmit}
      />

      <ProductDetailModal
        item={detailModalItem}
        slideIndex={slideIndex}
        session={session}
        profile={profile}
        stat={detailModalItem ? ratingStatsMap[detailModalItem.id] : undefined}
        sellerTierPlan={
          detailModalItem ? getSellerPlanForItem(detailModalItem) : null
        }
        onClose={() => setDetailModalItem(null)}
        onChangeSlideIndex={setSlideIndex}
        onAddToCartAndCheckout={(it) => {
          addItemToCart(it, 1);
          setDetailModalItem(null);
          openCartPopUpModal();
        }}
        onPromptLogin={() => {
          setDetailModalItem(null);
          openAuth("login", "buyer");
        }}
      />

      <WriteReviewModal
        reviewingOrder={reviewingOrder}
        reviewRating={reviewRating}
        reviewComment={reviewComment}
        submittingReview={submittingReview}
        reviewStatusMsg={reviewStatusMsg}
        onClose={() => setReviewingOrder(null)}
        onChangeRating={setReviewRating}
        onChangeComment={setReviewComment}
        onChangeImageFiles={setReviewImageFiles}
        onChangeVideoFile={setReviewVideoFile}
        onSubmit={handleSubmitProductReview}
      />

      <PlanPaymentModal
        checkoutPlan={checkoutPlan}
        profile={profile}
        billingCycle={billingCycle}
        paymentMethod={paymentMethod}
        paymentRefNo={paymentRefNo}
        cardHolderName={cardHolderName}
        cardNumber={cardNumber}
        cardExpiry={cardExpiry}
        cardCvv={cardCvv}
        cardStep={cardStep}
        cardOtpInput={cardOtpInput}
        submittingPayment={submittingPayment}
        paymentMsg={paymentMsg}
        onClose={() => setCheckoutPlan(null)}
        onChangePaymentMethod={(m) => {
          setPaymentMethod(m);
          setCardStep("details");
          setPaymentMsg("");
        }}
        onChangePaymentRefNo={setPaymentRefNo}
        onChangeCardHolderName={setCardHolderName}
        onChangeCardNumber={setCardNumber}
        onChangeCardExpiry={setCardExpiry}
        onChangeCardCvv={setCardCvv}
        onChangeCardOtpInput={setCardOtpInput}
        onResetCardStep={() => {
          setCardStep("details");
          setPaymentMsg("");
        }}
        onSubmit={handleSubmitSubscriptionPayment}
      />

      <AdminSlipViewerModal
        viewingSlipReq={viewingSlipReq}
        onClose={() => setViewingSlipReq(null)}
      />

      <SellerEditProductModal
        editingProduct={editingProduct}
        editProdTitle={editProdTitle}
        editProdCategory={editProdCategory}
        editProdPrice={editProdPrice}
        editProdDiscount={editProdDiscount}
        editProdOffer={editProdOffer}
        editProdStock={editProdStock}
        editProdCity={editProdCity}
        editProdDesc={editProdDesc}
        savingEditProduct={savingEditProduct}
        editProdMsg={editProdMsg}
        onClose={() => setEditingProduct(null)}
        onChangeTitle={setEditProdTitle}
        onChangeCategory={setEditProdCategory}
        onChangePrice={setEditProdPrice}
        onChangeDiscount={setEditProdDiscount}
        onChangeOffer={setEditProdOffer}
        onChangeStock={setEditProdStock}
        onChangeCity={setEditProdCity}
        onChangeDesc={setEditProdDesc}
        onChangeNewImageFiles={setEditNewImageFiles}
        onChangeNewVideoFile={setEditNewVideoFile}
        onSubmit={handleSaveEditedProduct}
      />

      <AnalyticsModal
        show={showAnalyticsModal}
        profile={profile}
        analyticsData={analyticsData}
        analyticsCadence={analyticsCadence}
        analyticsChartType={analyticsChartType}
        analyticsMetric={analyticsMetric}
        analyticsStartDate={analyticsStartDate}
        analyticsEndDate={analyticsEndDate}
        onClose={() => setShowAnalyticsModal(false)}
        onChangeCadence={setAnalyticsCadence}
        onChangeChartType={setAnalyticsChartType}
        onChangeMetric={setAnalyticsMetric}
        onChangeStartDate={setAnalyticsStartDate}
        onChangeEndDate={setAnalyticsEndDate}
      />

      <SellerWalletModal
        show={showSellerWalletModal && Boolean(profile?.role === "seller")}
        summary={currentSellerWallet}
        payoutRequests={
          session?.user
            ? payoutRequests.filter((p) => p.seller_id === session.user.id)
            : []
        }
        submittingPayout={submittingPayout}
        payoutMsg={payoutMsg}
        onClose={() => setShowSellerWalletModal(false)}
        onRequestPayout={handleSellerPayoutRequest}
      />

      <AdminWalletModal
        show={showAdminWalletModal && Boolean(profile?.role === "admin")}
        summary={adminWalletSummary}
        payoutRequests={payoutRequests}
        startDate={walletStartDate}
        endDate={walletEndDate}
        onClose={() => setShowAdminWalletModal(false)}
        onChangeStartDate={setWalletStartDate}
        onChangeEndDate={setWalletEndDate}
        onUpdatePayoutStatus={handleAdminUpdatePayoutStatus}
      />

      <footer
        style={{
          maxWidth: "1060px",
          margin: "36px auto 0",
          padding: "20px 16px 8px",
          borderTop: "1.5px solid #cbd5e1",
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "18px",
          fontSize: "12.5px",
          color: "#334155",
        }}
      >
        <div>
          <div
            style={{
              fontWeight: "bold",
              fontSize: "15px",
              color: "#0f5278",
              marginBottom: "6px",
            }}
          >
            CeylonMemo
          </div>
          <div style={{ lineHeight: "1.55" }}>
            Connecting travelers across Sri Lanka with verified local artisans,
            authentic keepsakes, and direct hotel delivery.
          </div>
          <div
            style={{
              marginTop: "8px",
              fontSize: "11.5px",
              color: "#0369a1",
              fontWeight: "bold",
            }}
          >
            {OFF_PLATFORM_NOTICE}
          </div>
        </div>

        <div>
          <div
            style={{
              fontWeight: "bold",
              fontSize: "13.5px",
              color: "#0f5278",
              marginBottom: "6px",
            }}
          >
            Contact &amp; Support
          </div>
          <div>Email: {CONTACT_INFO.email}</div>
          <div>Phone: {CONTACT_INFO.phone}</div>
          <div>WhatsApp: {CONTACT_INFO.whatsapp}</div>
          <div>Location: {CONTACT_INFO.location}</div>
          <div style={{ marginTop: "6px" }}>
            <button
              type="button"
              onClick={() => openAuth("login", "admin")}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "#0284c7",
                fontWeight: "bold",
                fontSize: "11.5px",
                textDecoration: "underline",
                cursor: "pointer",
              }}
            >
              Admin Portal Sign In
            </button>
          </div>
        </div>

        <div>
          <div
            style={{
              fontWeight: "bold",
              fontSize: "13.5px",
              color: "#0f5278",
              marginBottom: "6px",
            }}
          >
            CeylonMemo Channels
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            <span style={socialBtnStyle}>Instagram</span>
            <span style={socialBtnStyle}>Facebook</span>
            <span style={socialBtnStyle}>TikTok</span>
            <span style={socialBtnStyle}>YouTube</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

      
      
