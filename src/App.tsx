import { useEffect, useState } from "react";
import { supabase } from "./supabaseClient";

interface Souvenir {
  id: string;
  title: string;
  category: string;
  price: number;
  artisan_name: string;
  hotel_delivery: boolean;
  is_verified: boolean;
}

export default function App() {
  const [role, setRole] = useState<"buyer" | "seller" | "admin">("buyer");
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Handicrafts");
  const [price, setPrice] = useState("");
  const [artisanName, setArtisanName] = useState("");
  const [hotelDelivery, setHotelDelivery] = useState(true);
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

  async function handleAddSouvenir(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg("");

    const numericPrice = parseFloat(price);
    if (!title.trim() || !artisanName.trim() || isNaN(numericPrice)) {
      setStatusMsg("Please fill in all fields correctly.");
      return;
    }

    const { error } = await supabase.from("souvenirs").insert([
      {
        title: title.trim(),
        category,
        price: numericPrice,
        artisan_name: artisanName.trim(),
        hotel_delivery: hotelDelivery,
        is_verified: false,
      },
    ]);

    if (error) {
      setStatusMsg("Error: " + error.message);
    } else {
      setTitle("");
      setPrice("");
      setArtisanName("");
      setStatusMsg("Souvenir submitted! It will appear to tourists once verified by Admin.");
      loadSouvenirs();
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

  const verifiedSouvenirs = souvenirs.filter((s) => s.is_verified);

  return (
    <div style={{ fontFamily: "sans-serif", padding: "16px", maxWidth: "820px", margin: "0 auto" }}>
      <h2>CeylonMemo</h2>
      <p>Sri Lankan Artisan Souvenirs &amp; Hotel Delivery Marketplace</p>

      <div style={{ display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" }}>
        <button onClick={() => setRole("buyer")}>Buyer (Tourist)</button>
        <button onClick={() => setRole("seller")}>Seller (Artisan)</button>
        <button onClick={() => setRole("admin")}>Admin</button>
      </div>

      {role === "buyer" && (
        <div>
          <h3>Verified Artisan Souvenirs</h3>
          {verifiedSouvenirs.length === 0 ? (
            <p>No verified souvenirs available yet. Please check back soon!</p>
          ) : (
            verifiedSouvenirs.map((item) => (
              <div
                key={item.id}
                style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
              >
                <strong>{item.title}</strong> ({item.category})
                <div>Artisan: {item.artisan_name}</div>
                <div>Price: LKR {item.price}</div>
                <div>Hotel Delivery: {item.hotel_delivery ? "Available" : "Not Available"}</div>
              </div>
            ))
          )}
        </div>
      )}

      {role === "seller" && (
        <div>
          <h3>Add New Souvenir (Artisan)</h3>
          <form onSubmit={handleAddSouvenir} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <input
              type="text"
              placeholder="Souvenir Title (e.g. Handcrafted Mask)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <select value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value="Handicrafts">Handicrafts</option>
              <option value="Spices & Tea">Spices &amp; Tea</option>
              <option value="Gems & Jewelry">Gems &amp; Jewelry</option>
              <option value="Batik & Textiles">Batik &amp; Textiles</option>
            </select>
            <input
              type="number"
              placeholder="Price in LKR"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
            />
            <input
              type="text"
              placeholder="Artisan / Shop Name"
              value={artisanName}
              onChange={(e) => setArtisanName(e.target.value)}
            />
            <label>
              <input
                type="checkbox"
                checked={hotelDelivery}
                onChange={(e) => setHotelDelivery(e.target.checked)}
              />{" "}
              Hotel Delivery Available
            </label>
            <button type="submit">Submit Souvenir</button>
          </form>
          {statusMsg && <p style={{ marginTop: "10px" }}>{statusMsg}</p>}
        </div>
      )}

      {role === "admin" && (
        <div>
          <h3>Admin Verification Panel</h3>
          {souvenirs.length === 0 ? (
            <p>No souvenirs submitted yet.</p>
          ) : (
            souvenirs.map((item) => (
              <div
                key={item.id}
                style={{ border: "1px solid #ccc", padding: "12px", borderRadius: "8px", marginBottom: "10px" }}
              >
                <strong>{item.title}</strong> — {item.artisan_name} (LKR {item.price})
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
