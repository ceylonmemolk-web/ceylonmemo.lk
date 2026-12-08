import { useEffect, useState } from "react";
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

export default function App() {
  const [role, setRole] = useState<"buyer" | "seller" | "admin">("buyer");
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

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

  async function loadSouvenirs() {
    const { data, error } = await supabase
      .from("souvenirs")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      setSouvenirs(data);
    }
  }

  useEffect(() => {
    loadSouvenirs();
  }, []);

  async function uploadMediaFile(file: File, folder: string): Promise<string | null> {
    const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const filePath = `${folder}/${Date.now()}_${cleanName}`;

    const { error } = await supabase.storage
      .from("ceylonmemo-media")
      .upload(filePath, file);

    if (error) {
      console.error("Upload error:", error.message);
      return null;
    }

    const { data } = supabase.storage.from("ceylonmemo-media").getPublicUrl(filePath);
    return data.publicUrl;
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
          const url = await uploadMediaFile(imageFiles[i], "images");
          if (url) uploadedImageUrls.push(url);
        }
      }

      let uploadedVideoUrl = "";
      if (videoFile) {
        const vUrl = await uploadMediaFile(videoFile, "videos");
        if (vUrl) uploadedVideoUrl = vUrl;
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
        setStatusMsg("Error: " + error.message);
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
        </div>
      )}

      {role === "admin" && (
        <div>
          <h3>Admin Verification Panel</h3>
          {souvenirs.length === 0 ? (
            <p>No products submitted yet.</p>
          ) : (
            souvenirs.map((item) => (
              <div
                key={item.id}
                style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
              >
                <strong>{item.title}</strong> [{item.category}] — {item.artisan_name} (LKR {item.price})
                {item.origin_city && <div>Origin: {item.origin_city} | Stock: {item.stock_qty}</div>}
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
        </div>
      )}
    </div>
  );
}
