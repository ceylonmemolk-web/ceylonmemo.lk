import { supabase } from "./supabaseClient";
import type {
  CartItem,
  Order,
  ProductReview,
  PromoMeta,
  Souvenir,
} from "./dataAndTypes";
import { GIFT_BOX_CATEGORY } from "./dataAndTypes";
import {
  getEffectivePrice,
  readLocalPromos,
  readLocalReviews,
  writeLocalPromos,
  writeLocalReviews,
} from "./helpers";

export async function uploadMediaFile(
  file: File,
  prefix: string
): Promise<string> {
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

export async function fetchSouvenirs(): Promise<Souvenir[] | null> {
  try {
    const { data, error } = await supabase
      .from("souvenirs")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data as Souvenir[];
    }
  } catch {
    // Ignore network errors
  }
  return null;
}

export async function fetchOrders(): Promise<Order[] | null> {
  try {
    const { data, error } = await supabase
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      return data as Order[];
    }
  } catch {
    // Ignore network errors
  }
  return null;
}

export async function fetchProductReviews(): Promise<ProductReview[]> {
  try {
    const { data, error } = await supabase
      .from("product_reviews")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error && data) {
      const dbList = data as ProductReview[];
      writeLocalReviews(dbList);
      return dbList;
    }
  } catch {
    // Fallback to localStorage
  }
  return readLocalReviews();
}

export async function createCartOrders(params: {
  userId: string;
  cartItems: CartItem[];
  touristName: string;
  touristContact: string;
  hotelName: string;
  roomNumber: string;
  deliveryNotes: string;
  paymentMethod: "hotel_cod" | "card";
  cardNumber: string;
}): Promise<void> {
  const {
    userId,
    cartItems,
    touristName,
    touristContact,
    hotelName,
    roomNumber,
    deliveryNotes,
    paymentMethod,
    cardNumber,
  } = params;

  const paymentTag =
    paymentMethod === "card"
      ? `[Paid via Card •••• ${cardNumber.replace(/\D/g, "").slice(-4)}]`
      : "[Pay on Hotel Delivery]";

  const rowsToInsert = cartItems.map((c) => {
    const { finalPrice } = getEffectivePrice(c.souvenir);
    return {
      souvenir_id: c.souvenir.id,
      buyer_id: userId,
      seller_id: c.souvenir.seller_id,
      item_title: c.souvenir.title,
      artisan_name: c.souvenir.artisan_name,
      unit_price: finalPrice,
      quantity: c.quantity,
      total_price: finalPrice * c.quantity,
      tourist_name: touristName.trim(),
      tourist_contact: touristContact.trim(),
      hotel_name: hotelName.trim(),
      room_number: roomNumber.trim(),
      delivery_notes: [deliveryNotes.trim(), paymentTag]
        .filter(Boolean)
        .join(" • "),
      status: paymentMethod === "card" ? "Paid & Confirmed" : "Pending",
    };
  });

  const { error } = await supabase.from("orders").insert(rowsToInsert);
  if (error) {
    throw new Error("Could not complete order: " + error.message);
  }
}

export async function createSouvenirListing(params: {
  sellerId: string;
  title: string;
  category: string;
  price: number;
  discountPercent: number;
  offerLabel: string;
  stockQty: number;
  artisanName: string;
  originCity: string;
  description: string;
  giftBoxIncludedCats: string[];
  giftBoxContentsList: string;
  imageFiles: FileList | null;
  coverPhotoIndex: number;
  videoFile: File | null;
  hotelDelivery: boolean;
}): Promise<Record<string, PromoMeta>> {
  const {
    sellerId,
    title,
    category,
    price,
    discountPercent,
    offerLabel,
    stockQty,
    artisanName,
    originCity,
    description,
    giftBoxIncludedCats,
    giftBoxContentsList,
    imageFiles,
    coverPhotoIndex,
    videoFile,
    hotelDelivery,
  } = params;

  const uploadedImageUrls: string[] = [];
  if (imageFiles && imageFiles.length > 0) {
    const count = Math.min(imageFiles.length, 4);
    const orderedIndices: number[] = [];
    const safeCover =
      coverPhotoIndex >= 0 && coverPhotoIndex < count ? coverPhotoIndex : 0;
    orderedIndices.push(safeCover);
    for (let i = 0; i < count; i++) {
      if (i !== safeCover) orderedIndices.push(i);
    }
    for (const idx of orderedIndices) {
      const url = await uploadMediaFile(
        imageFiles[idx],
        `img${uploadedImageUrls.length + 1}`
      );
      uploadedImageUrls.push(url);
    }
  }

  let uploadedVideoUrl = "";
  if (videoFile) {
    uploadedVideoUrl = await uploadMediaFile(videoFile, "vid");
  }

  let finalDescription = description.trim();
  if (category === GIFT_BOX_CATEGORY.name) {
    const bundleLines: string[] = [
      `[Gift Box Categories: ${giftBoxIncludedCats.join(", ")}]`,
    ];
    if (giftBoxContentsList.trim()) {
      bundleLines.push(`Items inside: ${giftBoxContentsList.trim()}`);
    }
    if (finalDescription) {
      bundleLines.push(finalDescription);
    }
    finalDescription = bundleLines.join(" • ");
  }

  const { data: insertedRows, error } = await supabase
    .from("souvenirs")
    .insert([
      {
        seller_id: sellerId,
        title: title.trim(),
        category,
        price,
        stock_qty: stockQty,
        artisan_name: artisanName,
        origin_city: originCity.trim(),
        description: finalDescription,
        image_urls: uploadedImageUrls,
        video_url: uploadedVideoUrl,
        hotel_delivery: hotelDelivery,
        is_verified: false,
      },
    ])
    .select();

  if (error) {
    throw new Error("Database error: " + error.message);
  }

  const currentPromos = readLocalPromos();
  const createdId = insertedRows?.[0]?.id;
  if (createdId && (discountPercent > 0 || offerLabel.trim())) {
    const nextPromos: Record<string, PromoMeta> = {
      ...currentPromos,
      [createdId]: {
        discount_percent: discountPercent,
        offer_label: offerLabel.trim(),
      },
    };
    writeLocalPromos(nextPromos);
    return nextPromos;
  }

  return currentPromos;
}

export async function updateSouvenirListing(params: {
  product: Souvenir;
  title: string;
  category: string;
  price: number;
  discountPercent: number;
  offerLabel: string;
  stockQty: number;
  originCity: string;
  description: string;
  existingImages: string[];
  coverIdx: number;
  newImageFiles: FileList | null;
  newVideoFile: File | null;
  hotelDelivery: boolean;
}): Promise<Record<string, PromoMeta>> {
  const {
    product,
    title,
    category,
    price,
    discountPercent,
    offerLabel,
    stockQty,
    originCity,
    description,
    existingImages,
    coverIdx,
    newImageFiles,
    newVideoFile,
    hotelDelivery,
  } = params;

  let finalImages = [...existingImages];
  if (newImageFiles && newImageFiles.length > 0) {
    const uploadedNew: string[] = [];
    for (let i = 0; i < Math.min(newImageFiles.length, 4); i++) {
      const url = await uploadMediaFile(
        newImageFiles[i],
        `edit_img${i + 1}`
      );
      uploadedNew.push(url);
    }
    finalImages = [...uploadedNew, ...finalImages].slice(0, 4);
  }

  if (
    finalImages.length > 1 &&
    coverIdx > 0 &&
    coverIdx < finalImages.length
  ) {
    const chosen = finalImages[coverIdx];
    finalImages = [
      chosen,
      ...finalImages.filter((_, idx) => idx !== coverIdx),
    ];
  }

  let finalVideoUrl = product.video_url || "";
  if (newVideoFile) {
    finalVideoUrl = await uploadMediaFile(newVideoFile, "edit_vid");
  }

  const currentPromos = readLocalPromos();
  const nextPromos: Record<string, PromoMeta> = {
    ...currentPromos,
    [product.id]: {
      discount_percent: discountPercent,
      offer_label: offerLabel.trim(),
    },
  };
  writeLocalPromos(nextPromos);

  const { error } = await supabase
    .from("souvenirs")
    .update({
      title: title.trim(),
      category,
      price,
      stock_qty: stockQty,
      origin_city: originCity.trim(),
      description: description.trim(),
      image_urls: finalImages,
      video_url: finalVideoUrl,
      hotel_delivery: hotelDelivery,
      is_verified: false,
    })
    .eq("id", product.id);

  if (error) {
    throw new Error("Database error: " + error.message);
  }

  return nextPromos;
}

export async function toggleSouvenirVerification(
  item: Souvenir
): Promise<boolean> {
  const { error } = await supabase
    .from("souvenirs")
    .update({ is_verified: !item.is_verified })
    .eq("id", item.id);
  return !error;
}

export async function updateOrderStatusInDb(
  orderId: string,
  newStatus: string
): Promise<boolean> {
  const { error } = await supabase
    .from("orders")
    .update({ status: newStatus })
    .eq("id", orderId);
  return !error;
}

export async function saveProductReview(params: {
  souvenirId: string;
  orderId: string;
  buyerId: string;
  buyerName: string;
  rating: number;
  comment: string;
  existingReview?: ProductReview;
  imageFiles: FileList | null;
  videoFile: File | null;
}): Promise<ProductReview[]> {
  const {
    souvenirId,
    orderId,
    buyerId,
    buyerName,
    rating,
    comment,
    existingReview,
    imageFiles,
    videoFile,
  } = params;

  let finalImageUrls: string[] = existingReview?.image_urls
    ? [...existingReview.image_urls]
    : [];
  if (imageFiles && imageFiles.length > 0) {
    const uploadedImgs: string[] = [];
    for (let i = 0; i < Math.min(imageFiles.length, 3); i++) {
      const url = await uploadMediaFile(imageFiles[i], `rev_img_${i + 1}`);
      uploadedImgs.push(url);
    }
    finalImageUrls = uploadedImgs;
  }

  let finalVideoUrl = existingReview?.video_url || "";
  if (videoFile) {
    finalVideoUrl = await uploadMediaFile(videoFile, "rev_vid");
  }

  const reviewRecord: ProductReview = {
    id: existingReview ? existingReview.id : `rev_${Date.now()}`,
    souvenir_id: souvenirId,
    order_id: orderId,
    buyer_id: buyerId,
    buyer_name: buyerName,
    rating,
    comment: comment.trim(),
    image_urls: finalImageUrls,
    video_url: finalVideoUrl,
    created_at: new Date().toISOString(),
  };

  let dbSaved = false;
  if (existingReview && !existingReview.id.startsWith("rev_")) {
    const { error } = await supabase
      .from("product_reviews")
      .update({
        rating: reviewRecord.rating,
        comment: reviewRecord.comment,
        image_urls: reviewRecord.image_urls,
        video_url: reviewRecord.video_url,
      })
      .eq("id", existingReview.id);
    if (!error) dbSaved = true;
  } else {
    const { error } = await supabase.from("product_reviews").insert([
      {
        souvenir_id: reviewRecord.souvenir_id,
        order_id: reviewRecord.order_id,
        buyer_id: reviewRecord.buyer_id,
        buyer_name: reviewRecord.buyer_name,
        rating: reviewRecord.rating,
        comment: reviewRecord.comment,
        image_urls: reviewRecord.image_urls,
        video_url: reviewRecord.video_url,
      },
    ]);
    if (!error) dbSaved = true;
  }

  if (dbSaved) {
    return await fetchProductReviews();
  }

  const currentLocal = readLocalReviews().filter(
    (r) => !(r.order_id === orderId && r.buyer_id === buyerId)
  );
  const updatedLocal = [reviewRecord, ...currentLocal];
  writeLocalReviews(updatedLocal);
  return updatedLocal;
}
