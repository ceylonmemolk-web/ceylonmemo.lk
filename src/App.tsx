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
  readLocalRequests,
  readLocalReviews,
  readLocalSellerTiers,
  renderStarsString,
  toIsoDateInput,
  writeLocalMemories,
  writeLocalPromos,
  writeLocalReviews,
  writeLocalSellerTiers,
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

  // Keepsake Memories / Guest Testimonials (Latest 10 in 2-col grid)
  const [memories, setMemories] = useState<KeepsakeMemory[]>(() =>
    readLocalMemories()
  );
  const [memName, setMemName] = useState("");
  const [memCountry, setMemCountry] = useState("");
  const [memPlace, setMemPlace] = useState("");
  const [memNote, setMemNote] = useState("");
  const [memMsg, setMemMsg] = useState("");

  // Landing Page Category Selection
  const [landingSelectedCategory, setLandingSelectedCategory] = useState<
    string | null
  >(null);

  // Buyer Page Category Selection
  const [buyerSelectedCategory, setBuyerSelectedCategory] = useState<
    string | null
  >(null);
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
  const [cartPaymentMethod, setCartPaymentMethod] = useState<
    "hotel_cod" | "card"
  >("hotel_cod");
  const [cartCardNumber, setCartCardNumber] = useState("");
  const [cartCardExpiry, setCartCardExpiry] = useState("");
  const [cartCardCvv, setCartCardCvv] = useState("");
  const [cartCheckoutMsg, setCartCheckoutMsg] = useState("");
  const [placingCartOrders, setPlacingCartOrders] = useState(false);

  // Analytics Modal States (Seller & Admin - 10-year range, Daily/Weekly/Monthly, Bar/Line/Pie)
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

  // Product Detail Pop-up Modal
  const [detailModalItem, setDetailModalItem] = useState<Souvenir | null>(null);
  const [slideIndex, setSlideIndex] = useState<number>(0);

  // Buyer Review Submission States
  const [reviewingOrder, setReviewingOrder] = useState<Order | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState<string>("");
  const [reviewImageFiles, setReviewImageFiles] = useState<FileList | null>(
    null
  );
  const [reviewVideoFile, setReviewVideoFile] = useState<File | null>(null);
  const [submittingReview, setSubmittingReview] = useState<boolean>(false);
  const [reviewStatusMsg, setReviewStatusMsg] = useState<string>("");

  // Seller Subscription & Payment States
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

  // Admin Slip Preview Modal
  const [viewingSlipReq, setViewingSlipReq] =
    useState<SubscriptionRequest | null>(null);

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

  // Buyer Notifications
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<
    Record<string, boolean>
  >({});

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
  const [editNewImageFiles, setEditNewImageFiles] = useState<FileList | null>(
    null
  );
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

  // Keepsake Memory / Guest Testimonial Submit (English)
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

  // Analytics Computation (10 years range, Daily/Weekly/Monthly, Seller & Admin)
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
    setShowChangePlanModal(false);
    setShowProfileModal(true);
  }

  function openAuth(
    tab: "login" | "register",
    roleChoice: "buyer" | "seller" = "buyer"
  ) {
    setIsAdminLogin(false);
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
