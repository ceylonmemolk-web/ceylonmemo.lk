import { useEffect, useRef, useState } from "react";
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
    width: 8px;
    height: 8px;
    border-radius: 999px;
    background-color: #16a34a;
    margin-right: 6px;
    animation: cmPulseDot 1.8s ease-in-out infinite;
  }

  .cm-verified-badge {
    display: inline-flex;
    align-items: center;
    background-color: #dcfce7;
    border: 1px solid #86efac;
    color: #15803d;
    font-size: 11px;
    font-weight: bold;
    padding: 3px 9px;
    border-radius: 999px;
  }

  .cm-card {
    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
  }

  .cm-card:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 24px rgba(15, 82, 120, 0.14);
    border-color: #38bdf8 !important;
  }

  .cm-pill {
    transition: transform 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
  }

  .cm-pill:hover {
    transform: translateY(-2px) scale(1.03);
    background-color: #fef08a !important;
    box-shadow: 0 4px 10px rgba(15, 82, 120, 0.12);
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

  /* Scroll-reveal animation for every feature/section when scrolling */
  .cm-scroll-reveal {
    opacity: 0;
    transform: translateY(24px) scale(0.98);
    transition: opacity 0.6s cubic-bezier(0.22, 1, 0.36, 1),
                transform 0.6s cubic-bezier(0.22, 1, 0.36, 1);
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

export default function App() {
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [dataNotice, setDataNotice] = useState<string>("");
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});
  const containerRef = useRef<HTMLDivElement | null>(null);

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

  function toggleCardExpand(id: string) {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function openAuth(tab: "login" | "register", roleChoice: "buyer" | "seller" = "buyer") {
    setIsAdminLogin(false);
    setAuthTab(tab);
    setSelectedRole(roleChoice);
    setAuthError("");
    setAuthSuccess("");
    setShowAuthModal(true);
  }

  // Observe every [data-scroll-reveal] feature/section so they reveal smoothly on scroll
  useEffect(() => {
    const rootEl = containerRef.current;
    if (!rootEl) return;

    const targets = Array.from(rootEl.querySelectorAll<HTMLElement>("[data-scroll-reveal]"));
    if (targets.length === 0) return;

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
      { threshold: 0.12, rootMargin: "0px 0px -24px 0px" }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [session, souvenirs.length, selectedCategory]);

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
    const listedTreasures = souvenirs.filter((s) => s.is_verified);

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

        {/* Top Navbar */}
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

        {/* Hero Section */}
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
              100% Verified Local Artisans • Direct Hotel Delivery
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

        {/* Main Content Container */}
        <main style={{ maxWidth: "860px", margin: "0 auto", padding: "28px 16px" }}>
          {/* Off-Platform Liability Warning in Calm Yellow */}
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

          {/* 3-Step How It Works (Scroll-Reveal) */}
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

          {/* Categories Showcase (Scroll-Reveal) */}
          <section data-scroll-reveal="" className="cm-scroll-reveal" style={{ marginBottom: "36px" }}>
            <h3 style={{ color: "#0f5278", marginBottom: "12px" }}>Curated Sri Lankan Categories</h3>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
              {CATEGORIES.map((cat) => (
                <span
                  key={cat}
                  className="cm-pill"
                  onClick={() => openAuth("register", "buyer")}
                  style={{
                    backgroundColor: "#e0f2fe",
                    border: "1px solid #7dd3fc",
                    color: "#0f5278",
                    padding: "6px 12px",
                    borderRadius: "999px",
                    fontSize: "13px",
                    fontWeight: "bold",
                    cursor: "pointer",
                  }}
                >
                  {cat}
                </span>
              ))}
            </div>
          </section>

          {/* Listed Verified Products Showcase (Scroll-Reveal + Admin Verified Badge) */}
          {listedTreasures.length > 0 && (
            <section data-scroll-reveal="" className="cm-scroll-reveal" style={{ marginBottom: "40px" }}>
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
                <h3 style={{ color: "#0f5278", margin: 0 }}>Listed Sri Lankan Treasures</h3>
                <span
                  style={{
                    backgroundColor: "#fef9c3",
                    border: "1px solid #fde047",
                    color: "#713f12",
                    fontSize: "12px",
                    fontWeight: "bold",
                    padding: "4px 10px",
                    borderRadius: "999px",
                  }}
                >
                  {listedTreasures.length} Admin Verified{" "}
                  {listedTreasures.length === 1 ? "Item" : "Items"}
                </span>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
                  gap: "16px",
                }}
              >
                {listedTreasures.map((item, idx) => {
                  const isExpanded = !!expandedCards[item.id];
                  const descText = item.description || "";
                  const isLongDesc = descText.length > 140;
                  const visibleDesc =
                    isExpanded || !isLongDesc ? descText : `${descText.slice(0, 140)}...`;

                  return (
                    <div
                      key={item.id}
                      data-scroll-reveal=""
                      className="cm-card cm-scroll-reveal"
                      style={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #bae6fd",
                        borderRadius: "12px",
                        padding: "14px",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        transitionDelay: `${idx * 90}ms`,
                      }}
                    >
                      <div>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: "6px",
                            flexWrap: "wrap",
                            fontSize: "11.5px",
                            color: "#0284c7",
                            fontWeight: "bold",
                          }}
                        >
                          <span>
                            {item.category}
                            {item.origin_city ? ` • ${item.origin_city}` : ""}
                          </span>
                          <span className="cm-verified-badge">
                            <span className="cm-pulse-dot" />
                            Admin Verified
                          </span>
                        </div>
                        <h4 style={{ margin: "8px 0 6px", color: "#0f5278" }}>{item.title}</h4>

                        {item.image_urls?.[0] && (
                          <img
                            src={item.image_urls[0]}
                            alt={item.title}
                            style={{
                              width: "100%",
                              height: "165px",
                              objectFit: "cover",
                              borderRadius: "8px",
                              marginBottom: "10px",
                              border: "1px solid #e0f2fe",
                            }}
                          />
                        )}

                        {descText && (
                          <div style={{ marginBottom: "10px" }}>
                            <p
                              style={{
                                margin: 0,
                                fontSize: "13px",
                                lineHeight: "1.5",
                                color: "#334155",
                                whiteSpace: "pre-line",
                                wordBreak: "break-word",
                              }}
                            >
                              {visibleDesc}
                            </p>
                            {isLongDesc && (
                              <button
                                type="button"
                                onClick={() => toggleCardExpand(item.id)}
                                style={{
                                  background: "none",
                                  border: "none",
                                  padding: "2px 0 0",
                                  color: "#0284c7",
                                  fontWeight: "bold",
                                  fontSize: "12px",
                                  cursor: "pointer",
                                }}
                              >
                                {isExpanded ? "Show Less" : "Read Full Details"}
                              </button>
                            )}
                          </div>
                        )}

                        <div
                          style={{
                            backgroundColor: "#f0f9ff",
                            borderRadius: "8px",
                            padding: "8px 10px",
                            fontSize: "12.5px",
                            color: "#0c3b57",
                            marginBottom: "10px",
                            lineHeight: "1.5",
                          }}
                        >
                          <div>
                            <strong>Price:</strong> LKR {item.price.toLocaleString()}
                          </div>
                          <div>
                            <strong>Artisan:</strong> {item.artisan_name}
                          </div>
                          <div>
                            <strong>Stock:</strong> {item.stock_qty} available •{" "}
                            {item.hotel_delivery ? "Hotel Delivery" : "Pickup Only"}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        className="cm-btn"
                        onClick={() => openAuth("login", "buyer")}
                        style={{
                          width: "100%",
                          padding: "9px",
                          borderRadius: "8px",
                          border: "none",
                          backgroundColor: "#0f5278",
                          color: "#ffffff",
                          fontWeight: "bold",
                          cursor: "pointer",
                        }}
                      >
                        Sign In to Order
                      </button>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Customer Testimonials & Reviews Section (Scroll-Reveal) */}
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
                  <div style={{ fontSize: "12px", color: "#0284c7" }}>
                    {t.country} • Verified Buyer
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>

        {/* Footer with CeylonMemo Contact Details & Quick Access (Scroll-Reveal) */}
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

        {/* =============================================================== */}
        {/* REGISTER / LOGIN POPUP MODAL                                    */}
        {/* =============================================================== */}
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
  const verifiedSouvenirs = souvenirs.filter(
    (s) => s.is_verified && (selectedCategory === "All" || s.category === selectedCategory)
  );

  const myBuyerOrders = orders.filter((ord) => ord.buyer_id === session.user.id);
  const mySellerOrders = orders.filter(
    (ord) =>
      ord.seller_id === session.user.id ||
      (profile.shop_name && ord.artisan_name.toLowerCase() === profile.shop_name.toLowerCase())
  );

  return (
    <div style={{ fontFamily: "sans-serif", padding: "16px", maxWidth: "860px", margin: "0 auto" }}>
      <style>{ANIMATION_STYLES}</style>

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
        <div>
          <h2 style={{ margin: "0 0 2px", color: "#0f5278" }}>CeylonMemo</h2>
          <p style={{ margin: 0, fontSize: "13px", color: "#555" }}>
            Signed in as <strong>{profile.shop_name || profile.full_name || session.user.email}</strong>{" "}
            ({profile.role.toUpperCase()})
          </p>
        </div>
        <button onClick={handleLogout}>Sign Out</button>
      </div>

      <div
        style={{
          backgroundColor: "#fef9c3",
          border: "1px solid #fde047",
          borderRadius: "8px",
          padding: "8px 12px",
          fontSize: "12.5px",
          color: "#713f12",
          marginBottom: "18px",
        }}
      >
        {OFF_PLATFORM_NOTICE}
      </div>

      {profile.role === "buyer" && (
        <div>
          <h3>Explore Verified Sri Lankan Crafts &amp; Gift Boxes</h3>

          <div style={{ marginBottom: "16px" }}>
            <label style={{ marginRight: "8px" }}>Category:</label>
            <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value)}>
              <option value="All">All Categories</option>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          {orderingItem && (
            <div
              className="cm-modal-pop"
              style={{
                border: "2px solid #0f5278",
                borderRadius: "10px",
                padding: "14px",
                marginBottom: "18px",
                backgroundColor: "#f0f9ff",
                color: "#111",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h4 style={{ margin: 0 }}>Hotel Delivery Order: {orderingItem.title}</h4>
                <button onClick={() => setOrderingItem(null)}>Close</button>
              </div>
              <p style={{ fontSize: "13px", margin: "6px 0 12px" }}>
                Unit Price: <strong>LKR {orderingItem.price.toLocaleString()}</strong> • Artisan:{" "}
                <strong>{orderingItem.artisan_name}</strong>
              </p>

              <form onSubmit={handlePlaceOrder} style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                <input
                  type="text"
                  placeholder="Your Full Name (Tourist)"
                  value={touristName}
                  onChange={(e) => setTouristName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="WhatsApp / Phone / Email"
                  value={touristContact}
                  onChange={(e) => setTouristContact(e.target.value)}
                />
                <div style={{ display: "flex", gap: "8px" }}>
                  <input
                    type="text"
                    placeholder="Hotel / Resort Name in Sri Lanka"
                    value={hotelName}
                    onChange={(e) => setHotelName(e.target.value)}
                    style={{ flex: 2 }}
                  />
                  <input
                    type="text"
                    placeholder="Room No. (optional)"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    style={{ flex: 1 }}
                  />
                </div>
                <input
                  type="number"
                  min="1"
                  max={Math.max(1, orderingItem.stock_qty)}
                  placeholder="Quantity"
                  value={orderQty}
                  onChange={(e) => setOrderQty(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Delivery time or gift note (optional)"
                  value={deliveryNotes}
                  onChange={(e) => setDeliveryNotes(e.target.value)}
                />
                <button type="submit" disabled={submittingOrder}>
                  {submittingOrder
                    ? "Placing Order..."
                    : `Confirm Hotel Order (LKR ${(
                        orderingItem.price * Math.max(1, parseInt(orderQty, 10) || 1)
                      ).toLocaleString()})`}
                </button>
              </form>
              {orderStatusMsg && <p style={{ marginTop: "8px", fontWeight: "bold" }}>{orderStatusMsg}</p>}
            </div>
          )}

          {verifiedSouvenirs.length === 0 ? (
            <p>No verified products available in this category yet. Please check back soon!</p>
          ) : (
            <div style={{ display: "grid", gap: "16px" }}>
              {verifiedSouvenirs.map((item) => (
                <div
                  key={item.id}
                  className="cm-card cm-fade-up"
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "10px",
                    padding: "14px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <span style={{ fontSize: "12px", color: "#0f5278", fontWeight: "bold" }}>
                      {item.category} {item.origin_city ? `• Crafted in ${item.origin_city}` : ""}
                    </span>
                    <span className="cm-verified-badge">
                      <span className="cm-pulse-dot" />
                      Admin Verified
                    </span>
                  </div>
                  <h4 style={{ margin: "6px 0" }}>{item.title}</h4>

                  {item.image_urls && item.image_urls.length > 0 && (
                    <div style={{ display: "flex", gap: "8px", overflowX: "auto", margin: "10px 0" }}>
                      {item.image_urls.map((img, idx) => (
                        <img
                          key={idx}
                          src={img}
                          alt={item.title}
                          style={{
                            width: "160px",
                            height: "160px",
                            objectFit: "cover",
                            borderRadius: "8px",
                            border: "1px solid #eee",
                          }}
                        />
                      ))}
                    </div>
                  )}

                  {item.video_url && (
                    <div style={{ margin: "10px 0" }}>
                      <video
                        src={item.video_url}
                        controls
                        style={{ width: "100%", maxHeight: "260px", borderRadius: "8px" }}
                      />
                    </div>
                  )}

                  {item.description && (
                    <p style={{ fontSize: "14px", lineHeight: "1.5", whiteSpace: "pre-line", wordBreak: "break-word" }}>
                      {item.description}
                    </p>
                  )}

                  <div style={{ marginTop: "8px", fontSize: "14px" }}>
                    <strong>Price:</strong> LKR {item.price.toLocaleString()} &nbsp;|&nbsp;
                    <strong>Available Stock:</strong> {item.stock_qty}
                  </div>
                  <div style={{ fontSize: "13px", color: "#555", marginTop: "4px" }}>
                    Artisan / Store: <strong>{item.artisan_name}</strong> &nbsp;|&nbsp;
                    {item.hotel_delivery ? "Hotel Delivery Available" : "Pickup Only"}
                  </div>

                  {item.hotel_delivery && (
                    <button style={{ marginTop: "10px" }} onClick={() => openOrderForm(item)}>
                      Order for Hotel Delivery
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}

          {myBuyerOrders.length > 0 && (
            <div style={{ marginTop: "28px" }}>
              <hr style={{ marginBottom: "18px" }} />
              <h3>My Hotel Delivery Orders</h3>
              {myBuyerOrders.map((ord) => (
                <div
                  key={ord.id}
                  style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
                >
                  <strong>{ord.item_title}</strong> × {ord.quantity} —{" "}
                  <strong>LKR {ord.total_price.toLocaleString()}</strong>
                  <div>
                    Hotel: <strong>{ord.hotel_name}</strong>{" "}
                    {ord.room_number ? `(Room ${ord.room_number})` : ""}
                  </div>
                  <div>
                    Delivery Status: <strong>{ord.status}</strong>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {profile.role === "seller" && (
        <div>
          <h3>List a New Product or Gift Box</h3>
          <form onSubmit={handleAddSouvenir} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              type="text"
              placeholder="Product Title (e.g. Herbal Ayurveda Spa Box / Hand-carved Mask)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />

            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>

            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="number"
                placeholder="Price (LKR)"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                style={{ flex: 1 }}
              />
              <input
                type="number"
                placeholder="Stock Qty"
                value={stockQty}
                onChange={(e) => setStockQty(e.target.value)}
                style={{ width: "110px" }}
              />
            </div>

            <div style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="Artisan / Shop Name"
                value={artisanName}
                onChange={(e) => setArtisanName(e.target.value)}
                style={{ flex: 1 }}
              />
              <input
                type="text"
                placeholder="Origin City (e.g. Kandy)"
                value={originCity}
                onChange={(e) => setOriginCity(e.target.value)}
                style={{ flex: 1 }}
              />
            </div>

            <textarea
              rows={4}
              placeholder="Product Description, Materials, Dimensions, or items included inside a Gift Box..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <label style={{ fontSize: "14px" }}>
              <strong>Product Photos (up to 4 images):</strong>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setImageFiles(e.target.files)}
                style={{ display: "block", marginTop: "4px" }}
              />
            </label>

            <label style={{ fontSize: "14px" }}>
              <strong>Product Video (optional short clip):</strong>
              <input
                type="file"
                accept="video/*"
                onChange={(e) => setVideoFile(e.target.files?.[0] || null)}
                style={{ display: "block", marginTop: "4px" }}
              />
            </label>

            <label>
              <input
                type="checkbox"
                checked={hotelDelivery}
                onChange={(e) => setHotelDelivery(e.target.checked)}
              />{" "}
              Hotel Delivery Available
            </label>

            <button type="submit" disabled={uploading}>
              {uploading ? "Uploading & Publishing..." : "Publish Product Listing"}
            </button>
          </form>
          {statusMsg && <p style={{ marginTop: "10px" }}>{statusMsg}</p>}

          <hr style={{ margin: "24px 0" }} />

          <h3>Hotel Delivery Orders</h3>
          {mySellerOrders.length === 0 ? (
            <p>No hotel delivery orders placed yet.</p>
          ) : (
            mySellerOrders.map((ord) => (
              <div
                key={ord.id}
                style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
              >
                <strong>{ord.item_title}</strong> × {ord.quantity} —{" "}
                <strong>LKR {ord.total_price.toLocaleString()}</strong>
                <div>
                  Hotel: <strong>{ord.hotel_name}</strong>{" "}
                  {ord.room_number ? `(Room ${ord.room_number})` : ""}
                </div>
                <div>
                  Tourist: {ord.tourist_name} ({ord.tourist_contact}) | Artisan: {ord.artisan_name}
                </div>
                {ord.delivery_notes && <div>Note: {ord.delivery_notes}</div>}
                <div style={{ marginTop: "6px" }}>
                  Status: <strong>{ord.status}</strong>
                </div>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
                  <button onClick={() => handleUpdateOrderStatus(ord.id, "Confirmed")}>Confirm</button>
                  <button onClick={() => handleUpdateOrderStatus(ord.id, "Out for Hotel Delivery")}>
                    Out for Delivery
                  </button>
                  <button onClick={() => handleUpdateOrderStatus(ord.id, "Delivered")}>Delivered</button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {profile.role === "admin" && (
        <div>
          <h3>Admin Product &amp; Seller Verification</h3>
          {souvenirs.length === 0 ? (
            <p>No products submitted yet.</p>
          ) : (
            souvenirs.map((item) => (
              <div
                key={item.id}
                style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
              >
                <strong>{item.title}</strong> [{item.category}] — {item.artisan_name} (LKR {item.price})
                {item.origin_city && (
                  <div>
                    Origin: {item.origin_city} | Stock: {item.stock_qty}
                  </div>
                )}
                {item.description && <p style={{ fontSize: "13px" }}>{item.description}</p>}
                {item.image_urls?.length > 0 && (
                  <div style={{ display: "flex", gap: "6px", margin: "6px 0" }}>
                    {item.image_urls.map((url, i) => (
                      <img key={i} src={url} alt="" style={{ width: "60px", height: "60px", objectFit: "cover" }} />
                    ))}
                  </div>
                )}
                <div>Status: {item.is_verified ? "Admin Verified" : "Pending"}</div>
                <button style={{ marginTop: "8px" }} onClick={() => handleToggleVerify(item)}>
                  {item.is_verified ? "Unverify" : "Verify"}
                </button>
              </div>
            ))
          )}

          <hr style={{ margin: "24px 0" }} />

          <h3>Hotel Delivery Orders</h3>
          {orders.length === 0 ? (
            <p>No hotel delivery orders placed yet.</p>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
              >
                <strong>{ord.item_title}</strong> × {ord.quantity} —{" "}
                <strong>LKR {ord.total_price.toLocaleString()}</strong>
                <div>
                  Hotel: <strong>{ord.hotel_name}</strong>{" "}
                  {ord.room_number ? `(Room ${ord.room_number})` : ""}
                </div>
                <div>
                  Tourist: {ord.tourist_name} ({ord.tourist_contact}) | Artisan: {ord.artisan_name}
                </div>
                {ord.delivery_notes && <div>Note: {ord.delivery_notes}</div>}
                <div style={{ marginTop: "6px" }}>
                  Status: <strong>{ord.status}</strong>
                </div>
              </div>
            ))
          )}
        </div>
      )}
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
