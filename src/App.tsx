import { useEffect, useState } from "react";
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

interface Souvenir {
  id: string;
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
  const [role, setRole] = useState<"buyer" | "seller" | "admin">("buyer");
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Admin Auth States
  const [adminSession, setAdminSession] = useState<Session | null>(null);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [authMsg, setAuthMsg] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Seller Form States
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

  async function loadSouvenirs() {
    const { data, error } = await supabase
      .from("souvenirs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setSouvenirs(data);
    }
  }

  async function loadOrders() {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setOrders(data);
    }
  }

  useEffect(() => {
    loadSouvenirs();
    loadOrders();

    supabase.auth.getSession().then(({ data }) => {
      setAdminSession(data.session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAdminSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleAdminLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthMsg("");

    if (!adminEmail.trim() || !adminPassword) {
      setAuthMsg("Please enter both Admin email and password.");
      return;
    }

    setLoggingIn(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: adminEmail.trim(),
        password: adminPassword,
      });

      if (error) {
        setAuthMsg("Login failed: " + error.message);
      } else {
        setAdminPassword("");
        setAuthMsg("");
        loadSouvenirs();
        loadOrders();
      }
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleAdminLogout() {
    await supabase.auth.signOut();
    setAuthMsg("");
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

    const numericPrice = parseFloat(price);
    const numericStock = parseInt(stockQty, 10) || 1;

    if (!title.trim() || !artisanName.trim() || isNaN(numericPrice)) {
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
          title: title.trim(),
          category,
          price: numericPrice,
          stock_qty: numericStock,
          artisan_name: artisanName.trim(),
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
        setArtisanName("");
        setOriginCity("");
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
    if (!orderingItem) return;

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
        setTouristName("");
        setTouristContact("");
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

  const verifiedSouvenirs = souvenirs.filter(
    (s) => s.is_verified && (selectedCategory === "All" || s.category === selectedCategory)
  );

  return (
    <div style={{ fontFamily: "sans-serif", padding: "16px", maxWidth: "860px", margin: "0 auto" }}>
      <h2 style={{ marginBottom: "4px" }}>CeylonMemo</h2>
      <p style={{ marginTop: 0, color: "#666" }}>
        Authentic Sri Lankan Artisan Marketplace &amp; Hotel Delivery
      </p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button onClick={() => setRole("buyer")}>Buyer (Tourist)</button>
        <button onClick={() => setRole("seller")}>Seller (Artisan)</button>
        <button onClick={() => setRole("admin")}>Admin</button>
      </div>

      {role === "buyer" && (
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
              style={{
                border: "2px solid #0f766e",
                borderRadius: "10px",
                padding: "14px",
                marginBottom: "18px",
                backgroundColor: "#f8fafc",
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
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: "10px",
                    padding: "14px",
                  }}
                >
                  <div style={{ fontSize: "12px", color: "#0f766e", fontWeight: "bold" }}>
                    {item.category} {item.origin_city ? `• Crafted in ${item.origin_city}` : ""}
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
                    <p style={{ fontSize: "14px", lineHeight: "1.5", whiteSpace: "pre-line" }}>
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
        </div>
      )}

      {role === "seller" && (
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

      {role === "admin" && (
        <div>
          {!adminSession ? (
            <div
              style={{
                border: "1px solid #ccc",
                borderRadius: "10px",
                padding: "16px",
                maxWidth: "400px",
              }}
            >
              <h3 style={{ marginTop: 0 }}>Admin Login</h3>
              <p style={{ fontSize: "13px", color: "#555" }}>
                Sign in with your Supabase Admin credentials to verify sellers/products and manage orders.
              </p>
              <form onSubmit={handleAdminLogin} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <input
                  type="email"
                  placeholder="Admin Email"
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                />
                <input
                  type="password"
                  placeholder="Admin Password"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                />
                <button type="submit" disabled={loggingIn}>
                  {loggingIn ? "Signing in..." : "Sign In as Admin"}
                </button>
              </form>
              {authMsg && <p style={{ marginTop: "10px", color: "#b91c1c" }}>{authMsg}</p>}
            </div>
          ) : (
            <div>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: "8px",
                  marginBottom: "16px",
                }}
              >
                <span style={{ fontSize: "13px", color: "#0f766e" }}>
                  Signed in as <strong>{adminSession.user.email}</strong>
                </span>
                <button onClick={handleAdminLogout}>Sign Out</button>
              </div>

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
                    <div>Status: {item.is_verified ? "Verified" : "Pending"}</div>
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
      )}
    </div>
  );
}
