import { useEffect, useMemo, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./supabaseClient";

const CATEGORIES = [
  "Dry Foods & Nuts",
  "Preserved Delicacies",
  "Apparel & Textiles",
  "Keepsakes & Memory Items",
  "Eco-Friendly Jewelry",
  "Ceylon Spices",
  "Ceylon Tea",
  "Traditional Crafts",
  "Art & Photography",
  "Ayurveda & Beauty",
  "Curated Gift Boxes",
];

const OFF_PLATFORM_NOTICE =
  "Important Notice: CeylonMemo does not take any responsibility or liability for transactions, payments, or deliveries conducted outside the CeylonMemo platform.";

const CONTACT_INFO = {
  email: "support@ceylonmemo.lk",
  phone: "+94 77 000 0000",
  whatsapp: "+94 77 000 0000",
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
    0% {
      opacity: 0;
      transform: translateY(18px);
    }
    100% {
      opacity: 1;
      transform: translateY(0);
    }
  }

  @keyframes cmFloat {
    0%, 100% {
      transform: translateY(0px);
    }
    50% {
      transform: translateY(-5px);
    }
  }

  @keyframes cmPulseDot {
    0%, 100% {
      transform: scale(1);
      opacity: 1;
    }
    50% {
      transform: scale(1.45);
      opacity: 0.55;
    }
  }

  @keyframes cmModalPop {
    0% {
      opacity: 0;
      transform: scale(0.94) translateY(10px);
    }
    100% {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }

  @keyframes cmShimmer {
    0% {
      background-position: 0% 50%;
    }
    50% {
      background-position: 100% 50%;
    }
    100% {
      background-position: 0% 50%;
    }
  }

  .cm-hero-bg {
    background: linear-gradient(135deg, #0f5278 0%, #0284c7 50%, #38bdf8 100%);
    background-size: 200% 200%;
    animation: cmShimmer 12s ease infinite;
  }

  .cm-fade-up {
    animation: cmFadeUp 0.6s cubic-bezier(0.22, 1, 0.36, 1) both;
  }

  .cm-delay-1 { animation-delay: 0.08s; }
  .cm-delay-2 { animation-delay: 0.16s; }
  .cm-delay-3 { animation-delay: 0.24s; }

  .cm-float {
    animation: cmFloat 3.4s ease-in-out infinite;
  }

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

  .cm-card {
    transition: transform 0.22s ease, box-shadow 0.22s ease, border-color 0.22s ease;
  }

  .cm-card:hover {
    transform: translateY(-3px);
    box-shadow: 0 10px 20px rgba(15, 82, 120, 0.14);
    border-color: #38bdf8 !important;
  }

  .cm-pill {
    transition: transform 0.18s ease, background-color 0.18s ease, box-shadow 0.18s ease;
  }

  .cm-pill:hover {
    transform: translateY(-1px) scale(1.02);
    background-color: #fef08a !important;
    box-shadow: 0 3px 8px rgba(15, 82, 120, 0.12);
  }

  .cm-btn {
    transition: transform 0.18s ease, box-shadow 0.18s ease, filter 0.18s ease;
  }

  .cm-btn:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 14px rgba(15, 82, 120, 0.22);
    filter: brightness(1.04);
  }

  .cm-btn:active {
    transform: scale(0.98);
  }

  .cm-modal-pop {
    animation: cmModalPop 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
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

interface Profile {
  id: string;
  role: "buyer" | "seller" | "admin";
  full_name: string;
  shop_name: string;
  phone: string;
  city: string;
  agreed_off_platform: boolean;
}

interface Souvenir {
  id: string;
  seller_id: string | null;
  title: string;
  category: string;
  price: number;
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
  sender: "buyer" | "seller";
  artisan_name: string;
  text: string;
  time: string;
}

export default function App() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [landingCategory, setLandingCategory] = useState<string>("All");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});
  const [expandedGiftBoxes, setExpandedGiftBoxes] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [dataNotice, setDataNotice] = useState<string>("");
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Buyer UI Drawers / Modals (Fallback Profile Modal, Notifications, Seller Chat)
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<Record<string, boolean>>({});
  const [showChatDrawer, setShowChatDrawer] = useState(false);
  const [activeChatArtisan, setActiveChatArtisan] = useState<string>("");
  const [chatDraft, setChatDraft] = useState<string>("");
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: "welcome-1",
      sender: "seller",
      artisan_name: "CeylonMemo Artisan Support",
      text: "Ayubowan! Ask any verified artisan here about custom gift boxes, hotel delivery times, or authenticity.",
      time: "Now",
    },
  ]);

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

  // Seller Product Form States
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [price, setPrice] = useState("");
  const [stockQty, setStockQty] = useState("5");
  const [artisanName, setArtisanName] = useState("");
  const [originCity, setOriginCity] = useState("");
  const [description, setDescription] = useState("");
  const [imageFiles, setImageFiles] = useState<FileList | null>(null);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [hotelDelivery, setHotelDelivery] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");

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

  function openBuyerProfileWindow() {
    if (!session?.user || !profile) return;

    const escapeHtml = (val: string) =>
      val
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;");

    const safeName = escapeHtml(profile.full_name || "—");
    const safeEmail = escapeHtml(session.user.email || "—");
    const safePhone = escapeHtml(profile.phone || "—");

    const popup = window.open(
      "",
      "CeylonMemoBuyerProfile",
      "width=460,height=420,menubar=no,toolbar=no,location=no,status=no,resizable=yes,scrollbars=yes"
    );

    if (!popup) {
      setShowProfileModal(true);
      return;
    }

    popup.document.open();
    popup.document.write(`
      <!doctype html>
      <html lang="en">
        <head>
          <meta charset="utf-8" />
          <title>CeylonMemo — Buyer Profile</title>
          <style>
            body {
              margin: 0;
              font-family: sans-serif;
              background: #f0f9ff;
              color: #0c3b57;
              padding: 20px;
            }
            .card {
              background: #ffffff;
              border: 2px solid #bae6fd;
              border-radius: 14px;
              overflow: hidden;
              box-shadow: 0 10px 24px rgba(15, 82, 120, 0.14);
            }
            .header {
              background: linear-gradient(135deg, #0f5278 0%, #0284c7 100%);
              color: #ffffff;
              padding: 14px 18px;
            }
            .header-title {
              font-size: 17px;
              font-weight: bold;
            }
            .header-sub {
              font-size: 12px;
              color: #e0f2fe;
              margin-top: 2px;
            }
            .body {
              padding: 18px;
              font-size: 14px;
              line-height: 1.8;
            }
            .row {
              padding: 6px 0;
              border-bottom: 1px solid #e0f2fe;
            }
            .row:last-of-type {
              border-bottom: none;
            }
            .btn {
              margin-top: 14px;
              width: 100%;
              padding: 10px;
              border: none;
              border-radius: 8px;
              background: #0f5278;
              color: #ffffff;
              font-weight: bold;
              cursor: pointer;
            }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="header">
              <div class="header-title">CeylonMemo — Buyer Profile</div>
              <div class="header-sub">Account Details</div>
            </div>
            <div class="body">
              <div class="row"><strong>Name:</strong> ${safeName}</div>
              <div class="row"><strong>Email:</strong> ${safeEmail}</div>
              <div class="row"><strong>Phone / WhatsApp:</strong> ${safePhone}</div>
              <div class="row"><strong>Role:</strong> Buyer (Tourist)</div>
              <button class="btn" onclick="window.close()">Close Window</button>
            </div>
          </div>
        </body>
      </html>
    `);
    popup.document.close();
    popup.focus();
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

  function openSellerChat(artisan?: string) {
    const fallbackArtisan =
      artisan ||
      activeChatArtisan ||
      souvenirs.find((s) => s.is_verified)?.artisan_name ||
      "Local Artisan";
    setActiveChatArtisan(fallbackArtisan);
    setShowNotifications(false);
    setShowChatDrawer(true);
  }

  function handleSendChatMessage(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = chatDraft.trim();
    if (!trimmed) return;
    const targetArtisan = activeChatArtisan || "Local Artisan";
    const nowLabel = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

    const buyerMsg: ChatMessage = {
      id: `m-${Date.now()}-b`,
      sender: "buyer",
      artisan_name: targetArtisan,
      text: trimmed,
      time: nowLabel,
    };

    const replyMsg: ChatMessage = {
      id: `m-${Date.now()}-s`,
      sender: "seller",
      artisan_name: targetArtisan,
      text: `Thanks for reaching out to ${targetArtisan}! We can prepare your item and coordinate hotel reception delivery in Sri Lanka.`,
      time: nowLabel,
    };

    setChatMessages((prev) => [...prev, buyerMsg, replyMsg]);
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

  const availableArtisans = useMemo(() => {
    const set = new Set<string>();
    for (const s of souvenirs) {
      if (s.is_verified && s.artisan_name) {
        set.add(s.artisan_name);
      }
    }
    if (set.size === 0) set.add("CeylonMemo Artisan Support");
    return Array.from(set);
  }, [souvenirs]);

  const buyerNotifications = useMemo(() => {
    const list: { id: string; title: string; detail: string; badge: string }[] = [];
    if (session?.user) {
      const mine = orders.filter((o) => o.buyer_id === session.user.id);
      for (const o of mine) {
        list.push({
          id: `ord-${o.id}-${o.status}`,
          title: `Order ${o.status}: ${o.item_title}`,
          detail: `Hotel: ${o.hotel_name}${o.room_number ? ` (Room ${o.room_number})` : ""} • LKR ${o.total_price.toLocaleString()}`,
          badge: o.status,
        });
      }
    }
    for (const s of souvenirs.filter((x) => x.is_verified).slice(0, 3)) {
      list.push({
        id: `ver-${s.id}`,
        title: `New Listing: ${s.title}`,
        detail: `${s.category} by ${s.artisan_name} • LKR ${s.price.toLocaleString()}`,
        badge: "Available",
      });
    }
    return list;
  }, [orders, souvenirs, session]);

  const unreadCount = buyerNotifications.filter((n) => !readNotificationIds[n.id]).length;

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
      // Ignore network fetch errors so landing page always renders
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
        const p = existing as Profile;
        setProfile(p);
        if (p.shop_name) setArtisanName(p.shop_name);
        if (p.city) setOriginCity(p.city);
        if (p.full_name) setTouristName(p.full_name);
        if (p.phone) setTouristContact(p.phone);
        return;
      }

      const meta = user.user_metadata || {};
      if (meta.role && meta.agreed_off_platform) {
        const newProfile: Profile = {
          id: user.id,
          role: meta.role === "seller" ? "seller" : "buyer",
          full_name: meta.full_name || "",
          shop_name: meta.shop_name || "",
          phone: meta.phone || "",
          city: meta.city || "",
          agreed_off_platform: true,
        };

        const { error: insertErr } = await supabase.from("profiles").insert([newProfile]);
        if (!insertErr) {
          setProfile(newProfile);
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
      const newProfile: Profile = {
        id: session.user.id,
        role: selectedRole,
        full_name: fullName.trim(),
        shop_name: selectedRole === "seller" ? shopName.trim() : "",
        phone: phone.trim(),
        city: city.trim(),
        agreed_off_platform: true,
      };

      const { error } = await supabase.from("profiles").upsert([newProfile]);
      if (error) {
        setAuthError("Could not save profile: " + error.message);
      } else {
        setProfile(newProfile);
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

  async function handleAddSouvenir(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");

    if (!session?.user) return;

    const numericPrice = parseFloat(price);
    const numericStock = parseInt(stockQty, 10) || 1;
    const finalShopName = (artisanName || profile?.shop_name || "").trim();

    if (!title.trim() || !finalShopName || isNaN(numericPrice)) {
      setStatusMsg("Please fill in Title, Price, and Artisan/Shop Name.");
      return;
    }

    setUploading(true);
    setStatusMsg("Uploading media and saving listing...");

    try {
      const uploadedImageUrls: string[] = [];
      if (imageFiles && imageFiles.length > 0) {
        for (let i = 0; i < Math.min(imageFiles.length, 4); i++) {
          const url = await uploadMediaFile(imageFiles[i], `img${i + 1}`);
          uploadedImageUrls.push(url);
        }
      }

      let uploadedVideoUrl = "";
      if (videoFile) {
        uploadedVideoUrl = await uploadMediaFile(videoFile, "vid");
      }

      const { error } = await supabase.from("souvenirs").insert([
        {
          seller_id: session.user.id,
          title: title.trim(),
          category,
          price: numericPrice,
          stock_qty: numericStock,
          artisan_name: finalShopName,
          origin_city: originCity.trim(),
          description: description.trim(),
          image_urls: uploadedImageUrls,
          video_url: uploadedVideoUrl,
          hotel_delivery: hotelDelivery,
          is_verified: false,
        },
      ]);

      if (error) {
        setStatusMsg("Database error: " + error.message);
      } else {
        setTitle("");
        setPrice("");
        setStockQty("5");
        setDescription("");
        setImageFiles(null);
        setVideoFile(null);
        setStatusMsg("Product listed! Pending Admin verification.");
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
      const totalPrice = orderingItem.price * qty;
      const { error } = await supabase.from("orders").insert([
        {
          souvenir_id: orderingItem.id,
          buyer_id: session.user.id,
          seller_id: orderingItem.seller_id,
          item_title: orderingItem.title,
          artisan_name: orderingItem.artisan_name,
          unit_price: orderingItem.price,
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
        setOrderStatusMsg(
          `Hotel delivery order placed for ${hotelName.trim()}! Total: LKR ${totalPrice.toLocaleString()}`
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

  // =========================================================================
  // 1. PUBLIC LANDING PAGE + REGISTER / LOGIN MODAL
  // =========================================================================
  if (!session) {
    const allVerifiedTreasures = souvenirs.filter((s) => s.is_verified);
    const listedTreasures =
      landingCategory === "All"
        ? allVerifiedTreasures
        : allVerifiedTreasures.filter((s) => s.category === landingCategory);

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
                marginBottom: "10px",
              }}
            >
              <h3 style={{ margin: 0, color: "#0f5278", fontSize: "17px" }}>
                {landingCategory === "All"
                  ? "Browse Sri Lankan Treasures"
                  : landingCategory}
              </h3>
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
              {CATEGORIES.map((cat) => {
                const active = landingCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    className="cm-pill"
                    onClick={() => setLandingCategory(cat)}
                    style={{
                      padding: "5px 12px",
                      borderRadius: "999px",
                      border: active ? "2px solid #0f5278" : "1px solid #7dd3fc",
                      backgroundColor: active ? "#fef08a" : "#e0f2fe",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    {cat}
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
                {listedTreasures.map((item) => (
                  <div
                    key={item.id}
                    className="cm-card"
                    style={{
                      backgroundColor: "#ffffff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "10px",
                      padding: "8px",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <div>
                      <div style={{ marginBottom: "7px" }}>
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
                            }}
                          >
                            {item.category}
                          </div>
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
                          fontSize: "13.5px",
                          fontWeight: "bold",
                          color: "#0284c7",
                          marginBottom: "3px",
                        }}
                      >
                        LKR {item.price.toLocaleString()}
                      </div>

                      <div
                        style={{
                          fontSize: "11px",
                          color: "#64748b",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          marginBottom: "6px",
                        }}
                      >
                        {item.artisan_name}
                        {item.origin_city ? ` • ${item.origin_city}` : ""}
                      </div>

                      <div style={{ marginBottom: "7px" }}>
                        <span className="cm-verified-badge">
                          <span className="cm-pulse-dot" />
                          Verified
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => openAuth("login", "buyer")}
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
                      Sign In to Order
                    </button>
                  </div>
                ))}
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
                  3. Live Delivery Tracking
                </div>
                <p style={{ margin: 0, fontSize: "13.5px", lineHeight: "1.5", color: "#334155" }}>
                  Track your order from artisan confirmation to hotel reception delivery right inside
                  your dashboard.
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
  // 2. COMPLETE SOCIAL PROFILE SCREEN (For first-time Google / FB / X signups)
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
  // 3. AUTHENTICATED MARKETPLACE DASHBOARD (Buyer / Seller / Admin)
  // =========================================================================
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const allVerifiedSouvenirs = souvenirs.filter((s) => s.is_verified);

  const searchedVerifiedSouvenirs = allVerifiedSouvenirs.filter((s) => {
    if (!normalizedQuery) return true;
    const hay = `${s.title} ${s.category} ${s.artisan_name} ${s.origin_city} ${s.description}`.toLowerCase();
    return hay.includes(normalizedQuery);
  });

  function sortByBestSelling(list: Souvenir[]) {
    return [...list].sort((a, b) => {
      const salesDiff = (salesCountMap[b.id] || 0) - (salesCountMap[a.id] || 0);
      if (salesDiff !== 0) return salesDiff;
      return (b.stock_qty || 0) - (a.stock_qty || 0);
    });
  }

  const categorySections = CATEGORIES.map((cat) => {
    const items = sortByBestSelling(
      searchedVerifiedSouvenirs.filter((s) => s.category === cat)
    );
    return { category: cat, items };
  }).filter((group) =>
    selectedCategory === "All" ? group.items.length > 0 : group.category === selectedCategory
  );

  const popularGiftBoxes = sortByBestSelling(
    searchedVerifiedSouvenirs.filter(
      (s) =>
        s.category === "Curated Gift Boxes" ||
        s.title.toLowerCase().includes("gift box") ||
        s.description.toLowerCase().includes("gift box")
    )
  );

  const myBuyerOrders = orders.filter((ord) => ord.buyer_id === session.user.id);
  const mySellerProducts = souvenirs.filter(
    (s) =>
      s.seller_id === session.user.id ||
      (profile.shop_name && s.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
  );
  const mySellerOrders = orders.filter(
    (ord) =>
      ord.seller_id === session.user.id ||
      (profile.shop_name && ord.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
  );

  function renderCompactBuyerCard(item: Souvenir) {
    const soldCount = salesCountMap[item.id] || 0;

    return (
      <div
        key={item.id}
        className="cm-card"
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e2e8f0",
          borderRadius: "10px",
          padding: "8px",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        <div>
          <div style={{ marginBottom: "7px" }}>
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
                }}
              >
                {item.category}
              </div>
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
              justifyContent: "space-between",
              alignItems: "center",
              gap: "4px",
              marginBottom: "3px",
            }}
          >
            <span style={{ fontSize: "13.5px", fontWeight: "bold", color: "#0284c7" }}>
              LKR {item.price.toLocaleString()}
            </span>
            {soldCount > 0 && (
              <span style={{ fontSize: "10.5px", fontWeight: "bold", color: "#64748b" }}>
                {soldCount} sold
              </span>
            )}
          </div>

          <div
            style={{
              fontSize: "11px",
              color: "#64748b",
              whiteSpace: "nowrap",
              overflow: "hidden",
              textOverflow: "ellipsis",
              marginBottom: "6px",
            }}
          >
            {item.artisan_name}
            {item.origin_city ? ` • ${item.origin_city}` : ""}
          </div>

          <div style={{ marginBottom: "7px" }}>
            <span className="cm-verified-badge">
              <span className="cm-pulse-dot" />
              Verified
            </span>
          </div>
        </div>

        <div style={{ display: "flex", gap: "5px" }}>
          {item.hotel_delivery && (
            <button
              type="button"
              className="cm-btn"
              onClick={() => openOrderForm(item)}
              style={{
                flex: 1,
                padding: "6px 7px",
                borderRadius: "7px",
                border: "none",
                backgroundColor: "#0f5278",
                color: "#ffffff",
                fontWeight: "bold",
                fontSize: "11.5px",
                cursor: "pointer",
              }}
            >
              Order
            </button>
          )}
          <button
            type="button"
            onClick={() => openSellerChat(item.artisan_name)}
            style={{
              padding: "6px 8px",
              borderRadius: "7px",
              border: "1px solid #7dd3fc",
              backgroundColor: "#e0f2fe",
              color: "#0f5278",
              fontWeight: "bold",
              fontSize: "11.5px",
              cursor: "pointer",
            }}
          >
            Chat
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{
        minHeight: "100vh",
        backgroundColor: "#f0f9ff",
        fontFamily: "sans-serif",
        padding: "16px",
        color: "#0c3b57",
      }}
    >
      <style>{ANIMATION_STYLES}</style>

      <div style={{ maxWidth: "960px", margin: "0 auto" }}>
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
            <h2 style={{ margin: "0 0 2px", color: "#0f5278" }}>CeylonMemo</h2>
            <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>
              Signed in as{" "}
              <strong>{profile.shop_name || profile.full_name || session.user.email}</strong> (
              {profile.role.toUpperCase()})
            </p>
          </div>
          <button
            type="button"
            className="cm-btn"
            onClick={handleLogout}
            style={{
              padding: "7px 14px",
              borderRadius: "8px",
              border: "1px solid #bae6fd",
              backgroundColor: "#ffffff",
              color: "#0f5278",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            Sign Out
          </button>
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
                border: "1px solid #bae6fd",
                borderRadius: "14px",
                padding: "14px",
                marginBottom: "20px",
                boxShadow: "0 4px 14px rgba(15, 82, 120, 0.06)",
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
                <div style={{ flex: "1 1 260px", display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    placeholder="Search crafts, Ceylon tea, spices, artisans, or cities..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ ...inputStyle, width: "100%" }}
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      style={{
                        padding: "9px 12px",
                        borderRadius: "8px",
                        border: "1px solid #bae6fd",
                        backgroundColor: "#e0f2fe",
                        color: "#0f5278",
                        fontWeight: "bold",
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
                    onClick={openBuyerProfileWindow}
                    style={{
                      padding: "9px 13px",
                      borderRadius: "10px",
                      border: "1px solid #7dd3fc",
                      backgroundColor: "#e0f2fe",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    Profile: {profile.full_name || "Buyer"}
                  </button>

                  <button
                    type="button"
                    className="cm-btn"
                    onClick={() => {
                      setShowChatDrawer(false);
                      setShowNotifications((prev) => !prev);
                    }}
                    style={{
                      position: "relative",
                      padding: "9px 13px",
                      borderRadius: "10px",
                      border: "1px solid #fde047",
                      backgroundColor: "#fef9c3",
                      color: "#713f12",
                      fontWeight: "bold",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    Notifications
                    {unreadCount > 0 && (
                      <span
                        style={{
                          marginLeft: "6px",
                          backgroundColor: "#0f5278",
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
                    onClick={() => openSellerChat()}
                    style={{
                      padding: "9px 14px",
                      borderRadius: "10px",
                      border: "none",
                      backgroundColor: "#0f5278",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    Chat with Sellers
                  </button>
                </div>
              </div>

              {showNotifications && (
                <div
                  className="cm-modal-pop"
                  style={{
                    marginTop: "12px",
                    border: "1px solid #fde047",
                    backgroundColor: "#fefce8",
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
                    <strong style={{ color: "#713f12", fontSize: "13.5px" }}>
                      Buyer Notifications ({unreadCount} unread)
                    </strong>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        onClick={() => {
                          const allMap: Record<string, boolean> = {};
                          buyerNotifications.forEach((n) => {
                            allMap[n.id] = true;
                          });
                          setReadNotificationIds(allMap);
                        }}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#0284c7",
                          textDecoration: "underline",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        Mark all read
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowNotifications(false)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "#713f12",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                  {buyerNotifications.length === 0 ? (
                    <div style={{ fontSize: "12.5px", color: "#713f12" }}>
                      No notifications yet.
                    </div>
                  ) : (
                    <div style={{ display: "flex", flexDirection: "column", gap: "7px" }}>
                      {buyerNotifications.map((n) => {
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
                              backgroundColor: isRead ? "#ffffff" : "#fef08a",
                              border: "1px solid #fde047",
                              cursor: "pointer",
                            }}
                          >
                            <div style={{ fontSize: "13px", fontWeight: "bold", color: "#0f5278" }}>
                              {n.title}{" "}
                              <span style={{ fontSize: "11px", color: "#713f12" }}>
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
                    color: "#0f5278",
                    marginBottom: "7px",
                  }}
                >
                  Select Category:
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
                          ? "2px solid #0f5278"
                          : "1px solid #7dd3fc",
                      backgroundColor: selectedCategory === "All" ? "#fef08a" : "#e0f2fe",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    All Categories
                  </button>
                  {CATEGORIES.map((cat) => {
                    const active = selectedCategory === cat;
                    return (
                      <button
                        key={cat}
                        type="button"
                        className="cm-pill"
                        onClick={() => setSelectedCategory(cat)}
                        style={{
                          padding: "5px 12px",
                          borderRadius: "999px",
                          border: active ? "2px solid #0f5278" : "1px solid #7dd3fc",
                          backgroundColor: active ? "#fef08a" : "#e0f2fe",
                          color: "#0f5278",
                          fontWeight: "bold",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        {cat}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {orderingItem && (
              <div
                className="cm-modal-pop"
                style={{
                  border: "2px solid #0f5278",
                  borderRadius: "12px",
                  padding: "14px",
                  marginBottom: "20px",
                  backgroundColor: "#ffffff",
                  color: "#0c3b57",
                  boxShadow: "0 10px 24px rgba(15, 82, 120, 0.14)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h4 style={{ margin: 0, color: "#0f5278" }}>
                    Hotel Delivery Order: {orderingItem.title}
                  </h4>
                  <button
                    type="button"
                    onClick={() => setOrderingItem(null)}
                    style={{
                      padding: "4px 10px",
                      borderRadius: "6px",
                      border: "1px solid #bae6fd",
                      backgroundColor: "#e0f2fe",
                      color: "#0f5278",
                      fontWeight: "bold",
                      cursor: "pointer",
                    }}
                  >
                    Close
                  </button>
                </div>
                <p style={{ fontSize: "12.5px", margin: "6px 0 10px" }}>
                  Unit Price: <strong>LKR {orderingItem.price.toLocaleString()}</strong> • Artisan:{" "}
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
                    style={compactInputStyle}
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp / Phone / Email"
                    value={touristContact}
                    onChange={(e) => setTouristContact(e.target.value)}
                    style={compactInputStyle}
                  />
                  <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                    <input
                      type="text"
                      placeholder="Hotel / Resort Name in Sri Lanka"
                      value={hotelName}
                      onChange={(e) => setHotelName(e.target.value)}
                      style={{ ...compactInputStyle, flex: "2 1 190px" }}
                    />
                    <input
                      type="text"
                      placeholder="Room No. (optional)"
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      style={{ ...compactInputStyle, flex: "1 1 100px" }}
                    />
                  </div>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, orderingItem.stock_qty)}
                    placeholder="Quantity"
                    value={orderQty}
                    onChange={(e) => setOrderQty(e.target.value)}
                    style={compactInputStyle}
                  />
                  <input
                    type="text"
                    placeholder="Delivery time or gift note (optional)"
                    value={deliveryNotes}
                    onChange={(e) => setDeliveryNotes(e.target.value)}
                    style={compactInputStyle}
                  />
                  <button
                    type="submit"
                    className="cm-btn"
                    disabled={submittingOrder}
                    style={{
                      padding: "9px",
                      borderRadius: "8px",
                      border: "none",
                      backgroundColor: "#0f5278",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "13px",
                      cursor: "pointer",
                    }}
                  >
                    {submittingOrder
                      ? "Placing Order..."
                      : `Confirm Hotel Order (LKR ${(
                          orderingItem.price * Math.max(1, parseInt(orderQty, 10) || 1)
                        ).toLocaleString()})`}
                  </button>
                </form>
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
                  border: "1px solid #bae6fd",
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
                        border: "1px solid #bae6fd",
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
                        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                          <h4 style={{ margin: 0, color: "#0f5278", fontSize: "15px" }}>
                            {group.category}
                          </h4>
                          <span className="cm-bestseller-badge">Best Selling</span>
                        </div>

                        {hasMoreItems && (
                          <button
                            type="button"
                            className="cm-btn"
                            onClick={() => toggleSeeMoreCategory(group.category)}
                            style={{
                              padding: "5px 11px",
                              borderRadius: "7px",
                              border: "1px solid #7dd3fc",
                              backgroundColor: "#e0f2fe",
                              color: "#0f5278",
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
                  border: "2px solid #fde047",
                  borderRadius: "14px",
                  padding: "14px",
                  boxShadow: "0 8px 20px rgba(15, 82, 120, 0.08)",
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
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <h4 style={{ margin: 0, color: "#0f5278", fontSize: "15px" }}>
                      Most Popular Gift Boxes
                    </h4>
                    <span className="cm-bestseller-badge">Most Popular</span>
                  </div>

                  {popularGiftBoxes.length > 4 && (
                    <button
                      type="button"
                      className="cm-btn"
                      onClick={() => setExpandedGiftBoxes((prev) => !prev)}
                      style={{
                        padding: "5px 11px",
                        borderRadius: "7px",
                        border: "1px solid #facc15",
                        backgroundColor: "#fef08a",
                        color: "#713f12",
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
                <h4 style={{ margin: "0 0 10px", color: "#0f5278" }}>My Hotel Delivery Orders</h4>
                <div className="cm-compact-grid">
                  {myBuyerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="cm-card"
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #bae6fd",
                        padding: "9px",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    >
                      <div style={{ fontWeight: "bold", color: "#0f5278", marginBottom: "3px" }}>
                        {ord.item_title} × {ord.quantity}
                      </div>
                      <div style={{ fontWeight: "bold", color: "#0284c7", marginBottom: "3px" }}>
                        LKR {ord.total_price.toLocaleString()}
                      </div>
                      <div style={{ color: "#334155", marginBottom: "3px" }}>
                        Hotel: <strong>{ord.hotel_name}</strong>
                        {ord.room_number ? ` (${ord.room_number})` : ""}
                      </div>
                      <div>
                        Status: <strong>{ord.status}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {showProfileModal && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  backgroundColor: "rgba(12, 59, 87, 0.55)",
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
                    maxWidth: "420px",
                    backgroundColor: "#ffffff",
                    borderRadius: "14px",
                    border: "2px solid #bae6fd",
                    padding: "18px",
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
                    <h4 style={{ margin: 0, color: "#0f5278" }}>Buyer Profile</h4>
                    <button
                      type="button"
                      onClick={() => setShowProfileModal(false)}
                      style={{
                        border: "none",
                        backgroundColor: "#e0f2fe",
                        color: "#0f5278",
                        borderRadius: "6px",
                        padding: "4px 9px",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                  <div style={{ fontSize: "13.5px", lineHeight: "1.7" }}>
                    <div>
                      <strong>Name:</strong> {profile.full_name || "—"}
                    </div>
                    <div>
                      <strong>Email:</strong> {session.user.email}
                    </div>
                    <div>
                      <strong>Phone / WhatsApp:</strong> {profile.phone || "—"}
                    </div>
                    <div>
                      <strong>Role:</strong> Buyer (Tourist)
                    </div>
                  </div>
                </div>
              </div>
            )}

            {showChatDrawer && (
              <div
                style={{
                  position: "fixed",
                  inset: 0,
                  backgroundColor: "rgba(12, 59, 87, 0.55)",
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
                    borderRadius: "14px",
                    border: "2px solid #0f5278",
                    overflow: "hidden",
                    boxShadow: "0 16px 36px rgba(0,0,0,0.25)",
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
                      <div style={{ fontWeight: "bold", fontSize: "15px" }}>Chat with Sellers</div>
                      <div style={{ fontSize: "11.5px", color: "#bae6fd" }}>
                        Direct artisan messages for hotel delivery
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowChatDrawer(false)}
                      style={{
                        border: "none",
                        backgroundColor: "#fef9c3",
                        color: "#0f5278",
                        borderRadius: "6px",
                        padding: "4px 9px",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      ✕
                    </button>
                  </div>

                  <div style={{ padding: "14px" }}>
                    <div style={{ marginBottom: "10px" }}>
                      <label
                        style={{
                          display: "block",
                          fontSize: "12px",
                          fontWeight: "bold",
                          color: "#0f5278",
                          marginBottom: "4px",
                        }}
                      >
                        Select Seller / Artisan:
                      </label>
                      <select
                        value={activeChatArtisan}
                        onChange={(e) => setActiveChatArtisan(e.target.value)}
                        style={{ ...inputStyle, width: "100%" }}
                      >
                        {availableArtisans.map((art) => (
                          <option key={art} value={art}>
                            {art}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div
                      style={{
                        maxHeight: "230px",
                        overflowY: "auto",
                        backgroundColor: "#f0f9ff",
                        border: "1px solid #bae6fd",
                        borderRadius: "10px",
                        padding: "10px",
                        display: "flex",
                        flexDirection: "column",
                        gap: "8px",
                        marginBottom: "10px",
                      }}
                    >
                      {chatMessages.map((m) => {
                        const isMine = m.sender === "buyer";
                        return (
                          <div
                            key={m.id}
                            style={{
                              alignSelf: isMine ? "flex-end" : "flex-start",
                              maxWidth: "82%",
                              backgroundColor: isMine ? "#0f5278" : "#ffffff",
                              color: isMine ? "#ffffff" : "#0c3b57",
                              border: isMine ? "none" : "1px solid #bae6fd",
                              borderRadius: "10px",
                              padding: "8px 11px",
                              fontSize: "12.5px",
                            }}
                          >
                            <div style={{ fontSize: "10.5px", opacity: 0.75, marginBottom: "2px" }}>
                              {isMine ? "You" : m.artisan_name} • {m.time}
                            </div>
                            <div style={{ lineHeight: "1.45" }}>{m.text}</div>
                          </div>
                        );
                      })}
                    </div>

                    <form onSubmit={handleSendChatMessage} style={{ display: "flex", gap: "8px" }}>
                      <input
                        type="text"
                        placeholder="Write a message to the seller..."
                        value={chatDraft}
                        onChange={(e) => setChatDraft(e.target.value)}
                        style={{ ...inputStyle, flex: 1 }}
                      />
                      <button
                        type="submit"
                        className="cm-btn"
                        style={{
                          padding: "10px 14px",
                          borderRadius: "8px",
                          border: "none",
                          backgroundColor: "#0f5278",
                          color: "#ffffff",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        Send
                      </button>
                    </form>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===================================================================== */}
        {/* SELLER VIEW (Compact Form + Compact Product & Order Cards)            */}
        {/* ===================================================================== */}
        {profile.role === "seller" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #bae6fd",
                borderRadius: "14px",
                padding: "14px",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: "#0f5278", fontSize: "15px" }}>
                List a New Product or Gift Box
              </h4>
              <form
                onSubmit={handleAddSouvenir}
                style={{ display: "flex", flexDirection: "column", gap: "8px" }}
              >
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="text"
                    placeholder="Product Title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    style={{ ...compactInputStyle, flex: "2 1 200px" }}
                  />
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 160px" }}
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  <input
                    type="number"
                    placeholder="Price (LKR)"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 120px" }}
                  />
                  <input
                    type="number"
                    placeholder="Stock Qty"
                    value={stockQty}
                    onChange={(e) => setStockQty(e.target.value)}
                    style={{ ...compactInputStyle, width: "105px" }}
                  />
                  <input
                    type="text"
                    placeholder="Artisan / Shop Name"
                    value={artisanName}
                    onChange={(e) => setArtisanName(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 150px" }}
                  />
                  <input
                    type="text"
                    placeholder="Origin City"
                    value={originCity}
                    onChange={(e) => setOriginCity(e.target.value)}
                    style={{ ...compactInputStyle, flex: "1 1 120px" }}
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Product Description, Materials, Dimensions, or Gift Box items..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={compactInputStyle}
                />

                <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", alignItems: "center", fontSize: "12px" }}>
                  <label>
                    <strong>Photos (up to 4):</strong>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={(e) => setImageFiles(e.target.files)}
                      style={{ display: "block", marginTop: "3px", fontSize: "11.5px" }}
                    />
                  </label>
                  <label>
                    <strong>Video (optional):</strong>
                    <input
                      type="file"
                      accept="video/*"
                      onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                      style={{ display: "block", marginTop: "3px", fontSize: "11.5px" }}
                    />
                  </label>
                  <label style={{ marginLeft: "auto" }}>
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
                  disabled={uploading}
                  style={{
                    padding: "9px 14px",
                    borderRadius: "8px",
                    border: "none",
                    backgroundColor: "#0f5278",
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  {uploading ? "Uploading & Publishing..." : "Publish Product Listing"}
                </button>
              </form>
              {statusMsg && (
                <p style={{ margin: "8px 0 0", fontSize: "12.5px", fontWeight: "bold", color: "#0f5278" }}>
                  {statusMsg}
                </p>
              )}
            </div>

            {mySellerProducts.length > 0 && (
              <div
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #bae6fd",
                  borderRadius: "14px",
                  padding: "12px",
                }}
              >
                <h4 style={{ margin: "0 0 10px", color: "#0f5278", fontSize: "15px" }}>
                  My Listed Products ({mySellerProducts.length})
                </h4>
                <div className="cm-compact-grid">
                  {mySellerProducts.map((item) => (
                    <div
                      key={item.id}
                      className="cm-card"
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        padding: "8px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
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
                              backgroundColor: "#e0f2fe",
                              color: "#0f5278",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "11px",
                              fontWeight: "bold",
                              marginBottom: "6px",
                            }}
                          >
                            {item.category}
                          </div>
                        )}
                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: "bold",
                            color: "#0c3b57",
                            marginBottom: "3px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ fontSize: "13px", fontWeight: "bold", color: "#0284c7", marginBottom: "3px" }}>
                          LKR {item.price.toLocaleString()}
                        </div>
                        <div style={{ fontSize: "11px", color: "#64748b", marginBottom: "6px" }}>
                          Stock: {item.stock_qty}
                        </div>
                      </div>
                      <div>
                        <span className={item.is_verified ? "cm-verified-badge" : "cm-pending-badge"}>
                          {item.is_verified ? "Verified" : "Pending"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #bae6fd",
                borderRadius: "14px",
                padding: "12px",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: "#0f5278", fontSize: "15px" }}>
                Hotel Delivery Orders ({mySellerOrders.length})
              </h4>
              {mySellerOrders.length === 0 ? (
                <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                  No hotel delivery orders placed yet.
                </p>
              ) : (
                <div className="cm-compact-grid">
                  {mySellerOrders.map((ord) => (
                    <div
                      key={ord.id}
                      className="cm-card"
                      style={{
                        backgroundColor: "#f8fcff",
                        border: "1px solid #bae6fd",
                        padding: "9px",
                        borderRadius: "10px",
                        fontSize: "11.5px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "6px",
                      }}
                    >
                      <div>
                        <div style={{ fontWeight: "bold", color: "#0f5278", marginBottom: "3px" }}>
                          {ord.item_title} × {ord.quantity}
                        </div>
                        <div style={{ fontWeight: "bold", color: "#0284c7", marginBottom: "3px" }}>
                          LKR {ord.total_price.toLocaleString()}
                        </div>
                        <div style={{ color: "#334155", marginBottom: "2px" }}>
                          Hotel: <strong>{ord.hotel_name}</strong>
                          {ord.room_number ? ` (${ord.room_number})` : ""}
                        </div>
                        <div style={{ color: "#64748b", marginBottom: "4px" }}>
                          {ord.tourist_name} • {ord.tourist_contact}
                        </div>
                        <div>
                          Status: <strong>{ord.status}</strong>
                        </div>
                      </div>

                      <div style={{ display: "flex", gap: "4px", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(ord.id, "Confirmed")}
                          style={miniActionBtnStyle}
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(ord.id, "Out for Hotel Delivery")}
                          style={miniActionBtnStyle}
                        >
                          Delivering
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}
                          style={miniActionBtnStyle}
                        >
                          Done
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ===================================================================== */}
        {/* ADMIN VIEW (Compact Verification Cards & Compact Order Cards)         */}
        {/* ===================================================================== */}
        {profile.role === "admin" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #bae6fd",
                borderRadius: "14px",
                padding: "12px",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: "#0f5278", fontSize: "15px" }}>
                Admin Product &amp; Seller Verification ({souvenirs.length})
              </h4>
              {souvenirs.length === 0 ? (
                <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                  No products submitted yet.
                </p>
              ) : (
                <div className="cm-compact-grid">
                  {souvenirs.map((item) => (
                    <div
                      key={item.id}
                      className="cm-card"
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e2e8f0",
                        borderRadius: "10px",
                        padding: "8px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: "6px",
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
                              backgroundColor: "#e0f2fe",
                              color: "#0f5278",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "11px",
                              fontWeight: "bold",
                              marginBottom: "6px",
                            }}
                          >
                            {item.category}
                          </div>
                        )}

                        <div
                          style={{
                            fontSize: "12px",
                            fontWeight: "bold",
                            color: "#0c3b57",
                            marginBottom: "2px",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {item.title}
                        </div>
                        <div style={{ fontSize: "12.5px", fontWeight: "bold", color: "#0284c7", marginBottom: "2px" }}>
                          LKR {item.price.toLocaleString()}
                        </div>
                        <div
                          style={{
                            fontSize: "11px",
                            color: "#64748b",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            marginBottom: "5px",
                          }}
                        >
                          {item.artisan_name} • {item.category}
                        </div>

                        <span className={item.is_verified ? "cm-verified-badge" : "cm-pending-badge"}>
                          {item.is_verified ? "Verified" : "Pending"}
                        </span>
                      </div>

                      <button
                        type="button"
                        className="cm-btn"
                        onClick={() => handleToggleVerify(item)}
                        style={{
                          width: "100%",
                          padding: "6px 8px",
                          borderRadius: "7px",
                          border: "none",
                          backgroundColor: item.is_verified ? "#fef08a" : "#0f5278",
                          color: item.is_verified ? "#713f12" : "#ffffff",
                          fontWeight: "bold",
                          fontSize: "11.5px",
                          cursor: "pointer",
                        }}
                      >
                        {item.is_verified ? "Unverify" : "Verify Item"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div
              style={{
                backgroundColor: "#ffffff",
                border: "1px solid #bae6fd",
                borderRadius: "14px",
                padding: "12px",
              }}
            >
              <h4 style={{ margin: "0 0 10px", color: "#0f5278", fontSize: "15px" }}>
                Hotel Delivery Orders ({orders.length})
              </h4>
              {orders.length === 0 ? (
                <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                  No hotel delivery orders placed yet.
                </p>
              ) : (
                <div className="cm-compact-grid">
                  {orders.map((ord) => (
                    <div
                      key={ord.id}
                      className="cm-card"
                      style={{
                        backgroundColor: "#f8fcff",
                        border: "1px solid #bae6fd",
                        padding: "9px",
                        borderRadius: "10px",
                        fontSize: "11.5px",
                      }}
                    >
                      <div style={{ fontWeight: "bold", color: "#0f5278", marginBottom: "3px" }}>
                        {ord.item_title} × {ord.quantity}
                      </div>
                      <div style={{ fontWeight: "bold", color: "#0284c7", marginBottom: "3px" }}>
                        LKR {ord.total_price.toLocaleString()}
                      </div>
                      <div style={{ color: "#334155", marginBottom: "2px" }}>
                        Hotel: <strong>{ord.hotel_name}</strong>
                        {ord.room_number ? ` (${ord.room_number})` : ""}
                      </div>
                      <div style={{ color: "#64748b", marginBottom: "3px" }}>
                        {ord.tourist_name} • {ord.artisan_name}
                      </div>
                      <div>
                        Status: <strong>{ord.status}</strong>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

const inputStyle: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid #7dd3fc",
  backgroundColor: "#f0f9ff",
  color: "#0c3b57",
  fontSize: "14px",
};

const compactInputStyle: React.CSSProperties = {
  padding: "8px 10px",
  borderRadius: "8px",
  border: "1px solid #7dd3fc",
  backgroundColor: "#f0f9ff",
  color: "#0c3b57",
  fontSize: "12.5px",
};

const miniActionBtnStyle: React.CSSProperties = {
  padding: "4px 7px",
  borderRadius: "6px",
  border: "1px solid #7dd3fc",
  backgroundColor: "#e0f2fe",
  color: "#0f5278",
  fontWeight: "bold",
  fontSize: "10.5px",
  cursor: "pointer",
};

const socialBtnStyle: React.CSSProperties = {
  padding: "9px 6px",
  borderRadius: "8px",
  border: "1px solid #bae6fd",
  backgroundColor: "#e0f2fe",
  color: "#0f5278",
  fontWeight: "bold",
  fontSize: "13px",
  cursor: "pointer",
};
