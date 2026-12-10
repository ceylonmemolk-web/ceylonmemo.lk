import type { FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import type {
  AnalyticsBucket,
  CartItem,
  Order,
  ProductReview,
  Profile,
  SlideMediaItem,
  Souvenir,
  SubscriptionPlan,
} from "./dataAndTypes";
import {
  ALL_CATEGORIES,
  BUYER_THEME,
  compactInputStyle,
} from "./dataAndTypes";
import {
  formatCardNumber,
  formatExpiry,
  getEffectivePrice,
  renderStarsString,
  toIsoDateInput,
} from "./helpers";

interface CartPopUpModalProps {
  show: boolean;
  session: Session | null;
  cartItems: CartItem[];
  totalCartUnits: number;
  cartSubtotalLkr: number;
  cartTouristName: string;
  cartTouristContact: string;
  cartHotelName: string;
  cartRoomNumber: string;
  cartDeliveryNotes: string;
  cartPaymentMethod: "hotel_cod" | "card";
  cartCardNumber: string;
  cartCardExpiry: string;
  cartCardCvv: string;
  cartCheckoutMsg: string;
  placingCartOrders: boolean;
  onClose: () => void;
  onUpdateQuantity: (souvenirId: string, delta: number) => void;
  onRemoveItem: (souvenirId: string) => void;
  onChangeTouristName: (val: string) => void;
  onChangeTouristContact: (val: string) => void;
  onChangeHotelName: (val: string) => void;
  onChangeRoomNumber: (val: string) => void;
  onChangeDeliveryNotes: (val: string) => void;
  onChangePaymentMethod: (method: "hotel_cod" | "card") => void;
  onChangeCardNumber: (val: string) => void;
  onChangeCardExpiry: (val: string) => void;
  onChangeCardCvv: (val: string) => void;
  onSubmit: (e: FormEvent) => void;
}

export function CartPopUpModal({
  show,
  session,
  cartItems,
  totalCartUnits,
  cartSubtotalLkr,
  cartTouristName,
  cartTouristContact,
  cartHotelName,
  cartRoomNumber,
  cartDeliveryNotes,
  cartPaymentMethod,
  cartCardNumber,
  cartCardExpiry,
  cartCardCvv,
  cartCheckoutMsg,
  placingCartOrders,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onChangeTouristName,
  onChangeTouristContact,
  onChangeHotelName,
  onChangeRoomNumber,
  onChangeDeliveryNotes,
  onChangePaymentMethod,
  onChangeCardNumber,
  onChangeCardExpiry,
  onChangeCardCvv,
  onSubmit,
}: CartPopUpModalProps) {
  if (!show || !session?.user) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.68)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 82,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "560px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: `2px solid ${BUYER_THEME.primaryDark}`,
          overflow: "hidden",
          boxShadow: "0 22px 50px rgba(0, 0, 0, 0.34)",
          margin: "auto",
        }}
      >
        <div
          style={{
            backgroundColor: BUYER_THEME.primaryDark,
            color: "#ffffff",
            padding: "14px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "16px" }}>
              🛒 My Shopping Cart ({totalCartUnits}{" "}
              {totalCartUnits === 1 ? "item" : "items"})
            </div>
            <div style={{ fontSize: "12px", color: "#bbf7d0" }}>
              Subtotal: <strong>LKR {cartSubtotalLkr.toLocaleString()}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: BUYER_THEME.primaryDark,
              borderRadius: "7px",
              padding: "4px 9px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}
        >
          {cartItems.length === 0 ? (
            <div
              style={{
                textAlign: "center",
                padding: "20px",
                backgroundColor: BUYER_THEME.pageBg,
                borderRadius: "10px",
                border: `1px dashed ${BUYER_THEME.border}`,
                fontSize: "13px",
                color: BUYER_THEME.text,
              }}
            >
              Your cart is currently empty. Add souvenirs or curated gift boxes
              to order.
            </div>
          ) : (
            <>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                  marginBottom: "14px",
                }}
              >
                {cartItems.map(({ souvenir, quantity }) => {
                  const { finalPrice } = getEffectivePrice(souvenir);
                  const lineTotal = finalPrice * quantity;
                  return (
                    <div
                      key={souvenir.id}
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "10px",
                        padding: "10px",
                        borderRadius: "10px",
                        backgroundColor: BUYER_THEME.pageBg,
                        border: `1px solid ${BUYER_THEME.border}`,
                        flexWrap: "wrap",
                      }}
                    >
                      <div style={{ flex: "1 1 180px" }}>
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "13px",
                            color: BUYER_THEME.primaryDark,
                          }}
                        >
                          {souvenir.title}
                        </div>
                        <div
                          style={{
                            fontSize: "11.5px",
                            color: BUYER_THEME.muted,
                          }}
                        >
                          {souvenir.artisan_name} • LKR{" "}
                          {finalPrice.toLocaleString()} each
                        </div>
                      </div>

                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(souvenir.id, -1)}
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "7px",
                            border: `1px solid ${BUYER_THEME.border}`,
                            backgroundColor: "#ffffff",
                            color: BUYER_THEME.primaryDark,
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                        >
                          −
                        </button>
                        <span
                          style={{
                            minWidth: "24px",
                            textAlign: "center",
                            fontWeight: "bold",
                            fontSize: "13px",
                          }}
                        >
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(souvenir.id, 1)}
                          style={{
                            width: "28px",
                            height: "28px",
                            borderRadius: "7px",
                            border: `1px solid ${BUYER_THEME.border}`,
                            backgroundColor: "#ffffff",
                            color: BUYER_THEME.primaryDark,
                            fontWeight: "bold",
                            cursor: "pointer",
                          }}
                        >
                          +
                        </button>
                      </div>

                      <div style={{ textAlign: "right" }}>
                        <div
                          style={{
                            fontWeight: "bold",
                            fontSize: "13px",
                            color: BUYER_THEME.primaryDark,
                          }}
                        >
                          LKR {lineTotal.toLocaleString()}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(souvenir.id)}
                          style={{
                            background: "none",
                            border: "none",
                            color: "#dc2626",
                            fontSize: "11px",
                            fontWeight: "bold",
                            textDecoration: "underline",
                            cursor: "pointer",
                            padding: 0,
                          }}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={onSubmit}
                style={{
                  borderTop: `1px solid ${BUYER_THEME.border}`,
                  paddingTop: "12px",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <div
                  style={{
                    fontWeight: "bold",
                    fontSize: "13px",
                    color: BUYER_THEME.primaryDark,
                  }}
                >
                  Hotel Delivery &amp; Payment Details
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Your Full Name *"
                    value={cartTouristName}
                    onChange={(e) => onChangeTouristName(e.target.value)}
                    style={compactInputStyle}
                  />
                  <input
                    type="text"
                    placeholder="WhatsApp / Phone *"
                    value={cartTouristContact}
                    onChange={(e) => onChangeTouristContact(e.target.value)}
                    style={compactInputStyle}
                  />
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "2fr 1fr",
                    gap: "8px",
                  }}
                >
                  <input
                    type="text"
                    placeholder="Hotel / Resort Name in Sri Lanka *"
                    value={cartHotelName}
                    onChange={(e) => onChangeHotelName(e.target.value)}
                    style={compactInputStyle}
                  />
                  <input
                    type="text"
                    placeholder="Room No."
                    value={cartRoomNumber}
                    onChange={(e) => onChangeRoomNumber(e.target.value)}
                    style={compactInputStyle}
                  />
                </div>
                <input
                  type="text"
                  placeholder="Delivery instructions (optional)"
                  value={cartDeliveryNotes}
                  onChange={(e) => onChangeDeliveryNotes(e.target.value)}
                  style={compactInputStyle}
                />

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "8px",
                    marginTop: "2px",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onChangePaymentMethod("hotel_cod")}
                    style={{
                      padding: "8px",
                      borderRadius: "8px",
                      border:
                        cartPaymentMethod === "hotel_cod"
                          ? `2px solid ${BUYER_THEME.primaryDark}`
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        cartPaymentMethod === "hotel_cod"
                          ? BUYER_THEME.accentSoft
                          : "#f8fafc",
                      color: BUYER_THEME.primaryDark,
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Pay on Hotel Delivery
                  </button>
                  <button
                    type="button"
                    onClick={() => onChangePaymentMethod("card")}
                    style={{
                      padding: "8px",
                      borderRadius: "8px",
                      border:
                        cartPaymentMethod === "card"
                          ? `2px solid ${BUYER_THEME.primaryDark}`
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        cartPaymentMethod === "card"
                          ? BUYER_THEME.accentSoft
                          : "#f8fafc",
                      color: BUYER_THEME.primaryDark,
                      fontWeight: "bold",
                      fontSize: "12px",
                      cursor: "pointer",
                    }}
                  >
                    Card Payment
                  </button>
                </div>

                {cartPaymentMethod === "card" && (
                  <div
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #cbd5e1",
                      borderRadius: "9px",
                      padding: "9px",
                      display: "flex",
                      flexDirection: "column",
                      gap: "7px",
                    }}
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      placeholder="Card Number (e.g. 4532 0151 1283 0366)"
                      value={cartCardNumber}
                      onChange={(e) =>
                        onChangeCardNumber(formatCardNumber(e.target.value))
                      }
                      style={compactInputStyle}
                    />
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "8px",
                      }}
                    >
                      <input
                        type="text"
                        inputMode="numeric"
                        placeholder="Expiry (MM/YY)"
                        value={cartCardExpiry}
                        onChange={(e) =>
                          onChangeCardExpiry(formatExpiry(e.target.value))
                        }
                        style={compactInputStyle}
                      />
                      <input
                        type="password"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="CVV"
                        value={cartCardCvv}
                        onChange={(e) =>
                          onChangeCardCvv(
                            e.target.value.replace(/\D/g, "").slice(0, 4)
                          )
                        }
                        style={compactInputStyle}
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="cm-btn"
                  disabled={placingCartOrders}
                  style={{
                    marginTop: "4px",
                    padding: "11px",
                    borderRadius: "9px",
                    border: "none",
                    backgroundColor: BUYER_THEME.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "13.5px",
                    cursor: "pointer",
                  }}
                >
                  {placingCartOrders
                    ? "Processing Order..."
                    : `Complete Payment & Order — LKR ${cartSubtotalLkr.toLocaleString()}`}
                </button>
              </form>
            </>
          )}

          {cartCheckoutMsg && (
            <p
              style={{
                marginTop: "10px",
                fontSize: "12.5px",
                fontWeight: "bold",
                color: "#15803d",
              }}
            >
              {cartCheckoutMsg}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

interface AnalyticsModalProps {
  show: boolean;
  profile: Profile | null;
  analyticsData: {
    minAllowedIso: string;
    maxAllowedIso: string;
    series: AnalyticsBucket[];
    totals: {
      salesCount: number;
      revenue: number;
      profit: number;
      payout: number;
    };
    categoryBreakdown: { name: string; value: number }[];
    orderCount: number;
  };
  analyticsCadence: "daily" | "weekly" | "monthly";
  analyticsChartType: "line" | "bar" | "pie";
  analyticsMetric: "revenue" | "profit" | "payout" | "sales";
  analyticsStartDate: string;
  analyticsEndDate: string;
  onClose: () => void;
  onChangeCadence: (c: "daily" | "weekly" | "monthly") => void;
  onChangeChartType: (g: "line" | "bar" | "pie") => void;
  onChangeMetric: (m: "revenue" | "profit" | "payout" | "sales") => void;
  onChangeStartDate: (d: string) => void;
  onChangeEndDate: (d: string) => void;
}

export function AnalyticsModal({
  show,
  profile,
  analyticsData,
  analyticsCadence,
  analyticsChartType,
  analyticsMetric,
  analyticsStartDate,
  analyticsEndDate,
  onClose,
  onChangeCadence,
  onChangeChartType,
  onChangeMetric,
  onChangeStartDate,
  onChangeEndDate,
}: AnalyticsModalProps) {
  if (
    !show ||
    !profile ||
    (profile.role !== "seller" && profile.role !== "admin")
  ) {
    return null;
  }

  const metricLabelMap: Record<
    "revenue" | "profit" | "payout" | "sales",
    string
  > = {
    revenue: "Revenue (LKR)",
    profit: "Net Profit (LKR)",
    payout:
      profile.role === "seller" ? "Seller Payout (LKR)" : "Gross Volume (LKR)",
    sales: "Units Sold",
  };

  const getBucketMetricValue = (b: AnalyticsBucket): number => {
    if (analyticsMetric === "sales") return b.salesCount;
    if (analyticsMetric === "profit") return Math.round(b.profit);
    if (analyticsMetric === "payout") return Math.round(b.payout);
    return Math.round(b.revenue);
  };

  const chartPoints = analyticsData.series;
  const maxVal = Math.max(
    1,
    ...chartPoints.map((p) => getBucketMetricValue(p))
  );

  const svgW = 620;
  const svgH = 220;
  const padL = 48;
  const padR = 20;
  const padT = 18;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;

  const coords = chartPoints.map((pt, idx) => {
    const val = getBucketMetricValue(pt);
    const x =
      chartPoints.length === 1
        ? padL + plotW / 2
        : padL + (idx / (chartPoints.length - 1)) * plotW;
    const y = padT + plotH - (val / maxVal) * plotH;
    return { x, y, val, label: pt.label };
  });

  const linePath = coords
    .map(
      (c, idx) => `${idx === 0 ? "M" : "L"} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`
    )
    .join(" ");

  const areaPath =
    coords.length > 0
      ? `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(
          padT + plotH
        ).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(
          1
        )} Z`
      : "";

  const pieColors = [
    "#0284c7",
    "#16a34a",
    "#eab308",
    "#8b5cf6",
    "#ec4899",
    "#06b6d4",
  ];
  const pieTotal = Math.max(
    1,
    analyticsData.categoryBreakdown.reduce((s, c) => s + c.value, 0)
  );
  let cumulativeDeg = 0;
  const pieSlices = analyticsData.categoryBreakdown.map((item, idx) => {
    const deg = (item.value / pieTotal) * 360;
    const startDeg = cumulativeDeg;
    cumulativeDeg += deg;
    return {
      ...item,
      color: pieColors[idx % pieColors.length],
      startDeg,
      endDeg: cumulativeDeg,
      pct: Math.round((item.value / pieTotal) * 100),
    };
  });

  function polarToCartesian(
    cx: number,
    cy: number,
    r: number,
    angleDeg: number
  ) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + r * Math.cos(rad),
      y: cy + r * Math.sin(rad),
    };
  }

  function describePieSlice(
    cx: number,
    cy: number,
    r: number,
    startAngle: number,
    endAngle: number
  ) {
    if (endAngle - startAngle >= 359.9) {
      return `M ${cx} ${cy - r} A ${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r} Z`;
    }
    const start = polarToCartesian(cx, cy, r, endAngle);
    const end = polarToCartesian(cx, cy, r, startAngle);
    const largeArc = endAngle - startAngle > 180 ? 1 : 0;
    return `M ${cx} ${cy} L ${start.x.toFixed(2)} ${start.y.toFixed(
      2
    )} A ${r} ${r} 0 ${largeArc} 0 ${end.x.toFixed(2)} ${end.y.toFixed(2)} Z`;
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.75)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "14px",
        zIndex: 92,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "820px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "2px solid #0f5278",
          overflow: "hidden",
          boxShadow: "0 24px 56px rgba(0, 0, 0, 0.38)",
          margin: "auto",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #0f5278 0%, #0284c7 100%)",
            color: "#ffffff",
            padding: "14px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: "17px", fontWeight: "bold" }}>
              📊 {profile.role === "admin" ? "Admin" : "Seller"} Performance
              Analytics Studio
            </div>
            <div style={{ fontSize: "11.5px", color: "#bae6fd" }}>
              Sales, Revenue, Profit &amp; Payout • Up to 10-Year Calendar Range
              ({analyticsData.minAllowedIso} to {analyticsData.maxAllowedIso})
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: "#0f5278",
              borderRadius: "8px",
              padding: "6px 11px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕ Close
          </button>
        </div>

        <div
          style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "10px",
              marginBottom: "14px",
            }}
          >
            <div
              style={{
                backgroundColor: "#f0f9ff",
                border: "1px solid #bae6fd",
                borderRadius: "10px",
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  color: "#0369a1",
                  fontWeight: "bold",
                }}
              >
                TOTAL SALES (UNITS)
              </div>
              <div
                style={{
                  fontSize: "19px",
                  fontWeight: "bold",
                  color: "#0f5278",
                }}
              >
                {analyticsData.totals.salesCount.toLocaleString()}
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#f0fdf4",
                border: "1px solid #86efac",
                borderRadius: "10px",
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  color: "#15803d",
                  fontWeight: "bold",
                }}
              >
                REVENUE
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#14532d",
                }}
              >
                LKR {Math.round(analyticsData.totals.revenue).toLocaleString()}
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#fefce8",
                border: "1px solid #fde047",
                borderRadius: "10px",
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  color: "#854d0e",
                  fontWeight: "bold",
                }}
              >
                NET PROFIT
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#713f12",
                }}
              >
                LKR {Math.round(analyticsData.totals.profit).toLocaleString()}
              </div>
            </div>
            <div
              style={{
                backgroundColor: "#eef2ff",
                border: "1px solid #c7d2fe",
                borderRadius: "10px",
                padding: "10px 12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  color: "#4338ca",
                  fontWeight: "bold",
                }}
              >
                {profile.role === "seller" ? "SELLER PAYOUT" : "GROSS VOLUME"}
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#312e81",
                }}
              >
                LKR {Math.round(analyticsData.totals.payout).toLocaleString()}
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#f8fafc",
              border: "1px solid #cbd5e1",
              borderRadius: "12px",
              padding: "12px",
              marginBottom: "14px",
              display: "flex",
              flexDirection: "column",
              gap: "10px",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div
                style={{
                  display: "flex",
                  gap: "8px",
                  flexWrap: "wrap",
                  alignItems: "center",
                }}
              >
                <label
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#0f5278",
                  }}
                >
                  From:{" "}
                  <input
                    type="date"
                    min={analyticsData.minAllowedIso}
                    max={analyticsEndDate || analyticsData.maxAllowedIso}
                    value={analyticsStartDate}
                    onChange={(e) => onChangeStartDate(e.target.value)}
                    style={compactInputStyle}
                  />
                </label>
                <label
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#0f5278",
                  }}
                >
                  To:{" "}
                  <input
                    type="date"
                    min={analyticsStartDate || analyticsData.minAllowedIso}
                    max={analyticsData.maxAllowedIso}
                    value={analyticsEndDate}
                    onChange={(e) => onChangeEndDate(e.target.value)}
                    style={compactInputStyle}
                  />
                </label>
              </div>

              <div style={{ display: "flex", gap: "5px", flexWrap: "wrap" }}>
                {[
                  { label: "30D", days: 30 },
                  { label: "1Y", days: 365 },
                  { label: "5Y", days: 365 * 5 },
                  { label: "10Y", days: 365 * 10 },
                ].map((preset) => (
                  <button
                    key={preset.label}
                    type="button"
                    onClick={() => {
                      const endD = new Date();
                      const startD = new Date();
                      startD.setDate(startD.getDate() - preset.days);
                      onChangeStartDate(toIsoDateInput(startD));
                      onChangeEndDate(toIsoDateInput(endD));
                    }}
                    style={{
                      padding: "4px 9px",
                      borderRadius: "7px",
                      border: "1px solid #94a3b8",
                      backgroundColor: "#ffffff",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "11px",
                      cursor: "pointer",
                    }}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            <div
              style={{
                display: "flex",
                gap: "10px",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#334155",
                  }}
                >
                  Trend:
                </span>
                {(["daily", "weekly", "monthly"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => onChangeCadence(c)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "8px",
                      border:
                        analyticsCadence === c
                          ? "2px solid #0f5278"
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        analyticsCadence === c ? "#e0f2fe" : "#ffffff",
                      color: "#0f5278",
                      fontWeight: "bold",
                      fontSize: "11.5px",
                      cursor: "pointer",
                      textTransform: "capitalize",
                    }}
                  >
                    {c}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: "flex",
                  gap: "5px",
                  alignItems: "center",
                  flexWrap: "wrap",
                }}
              >
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#334155",
                  }}
                >
                  Metric:
                </span>
                {(["revenue", "profit", "payout", "sales"] as const).map(
                  (m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onChangeMetric(m)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: "8px",
                        border:
                          analyticsMetric === m
                            ? "2px solid #15803d"
                            : "1px solid #cbd5e1",
                        backgroundColor:
                          analyticsMetric === m ? "#dcfce7" : "#ffffff",
                        color: "#14532d",
                        fontWeight: "bold",
                        fontSize: "11.5px",
                        cursor: "pointer",
                        textTransform: "capitalize",
                      }}
                    >
                      {m}
                    </button>
                  )
                )}
              </div>

              <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
                <span
                  style={{
                    fontSize: "12px",
                    fontWeight: "bold",
                    color: "#334155",
                  }}
                >
                  Graph:
                </span>
                {(["line", "bar", "pie"] as const).map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => onChangeChartType(g)}
                    style={{
                      padding: "5px 10px",
                      borderRadius: "8px",
                      border:
                        analyticsChartType === g
                          ? "2px solid #4f46e5"
                          : "1px solid #cbd5e1",
                      backgroundColor:
                        analyticsChartType === g ? "#e0e7ff" : "#ffffff",
                      color: "#312e81",
                      fontWeight: "bold",
                      fontSize: "11.5px",
                      cursor: "pointer",
                      textTransform: "uppercase",
                    }}
                  >
                    {g}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#ffffff",
              border: "1.5px solid #e2e8f0",
              borderRadius: "12px",
              padding: "14px",
              marginBottom: "14px",
            }}
          >
            <div
              style={{
                fontSize: "13px",
                fontWeight: "bold",
                color: "#0f5278",
                marginBottom: "8px",
              }}
            >
              {analyticsChartType === "pie"
                ? "Category Share Breakdown (Pie Chart)"
                : `${
                    metricLabelMap[analyticsMetric]
                  } — ${analyticsCadence.toUpperCase()} (${
                    analyticsChartType === "line" ? "Up/Down Line" : "Bar Chart"
                  })`}
            </div>

            {analyticsChartType !== "pie" ? (
              chartPoints.length === 0 ? (
                <div
                  style={{
                    padding: "36px 12px",
                    textAlign: "center",
                    color: "#64748b",
                    fontSize: "13px",
                  }}
                >
                  No transactions recorded inside the selected date range (
                  {analyticsStartDate} to {analyticsEndDate}). Try expanding
                  the calendar range or place an order.
                </div>
              ) : (
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  style={{ width: "100%", height: "auto", display: "block" }}
                >
                  {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                    const yLine = padT + plotH - ratio * plotH;
                    const tickVal = Math.round(maxVal * ratio);
                    return (
                      <g key={ratio}>
                        <line
                          x1={padL}
                          y1={yLine}
                          x2={svgW - padR}
                          y2={yLine}
                          stroke="#e2e8f0"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 6}
                          y={yLine + 4}
                          textAnchor="end"
                          fontSize="9.5"
                          fill="#64748b"
                        >
                          {tickVal >= 1000
                            ? `${Math.round(tickVal / 1000)}k`
                            : tickVal}
                        </text>
                      </g>
                    );
                  })}

                  {analyticsChartType === "line" ? (
                    <>
                      {areaPath && (
                        <path d={areaPath} fill="rgba(2, 132, 199, 0.14)" />
                      )}
                      {linePath && (
                        <path
                          d={linePath}
                          fill="none"
                          stroke="#0284c7"
                          strokeWidth="2.8"
                          strokeLinejoin="round"
                          strokeLinecap="round"
                        />
                      )}
                      {coords.map((c, idx) => (
                        <g key={`${c.label}-${idx}`}>
                          <circle cx={c.x} cy={c.y} r="4.5" fill="#0f5278" />
                          <text
                            x={c.x}
                            y={svgH - 10}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#475569"
                          >
                            {c.label}
                          </text>
                        </g>
                      ))}
                    </>
                  ) : (
                    coords.map((c, idx) => {
                      const barWidth = Math.max(
                        14,
                        Math.min(
                          44,
                          (plotW / Math.max(1, coords.length)) * 0.58
                        )
                      );
                      const barH = Math.max(2, padT + plotH - c.y);
                      return (
                        <g key={`${c.label}-${idx}`}>
                          <rect
                            x={c.x - barWidth / 2}
                            y={c.y}
                            width={barWidth}
                            height={barH}
                            rx="4"
                            fill="#0284c7"
                          />
                          <text
                            x={c.x}
                            y={svgH - 10}
                            textAnchor="middle"
                            fontSize="9"
                            fill="#475569"
                          >
                            {c.label}
                          </text>
                        </g>
                      );
                    })
                  )}
                </svg>
              )
            ) : pieSlices.length === 0 ? (
              <div
                style={{
                  padding: "36px 12px",
                  textAlign: "center",
                  color: "#64748b",
                  fontSize: "13px",
                }}
              >
                No order category data available for this date window.
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "24px",
                  flexWrap: "wrap",
                }}
              >
                <svg
                  viewBox="0 0 220 220"
                  style={{ width: "200px", height: "200px" }}
                >
                  {pieSlices.map((sl) => (
                    <path
                      key={sl.name}
                      d={describePieSlice(
                        110,
                        110,
                        92,
                        sl.startDeg,
                        sl.endDeg
                      )}
                      fill={sl.color}
                      stroke="#ffffff"
                      strokeWidth="2"
                    />
                  ))}
                </svg>
                <div
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: "6px",
                  }}
                >
                  {pieSlices.map((sl) => (
                    <div
                      key={sl.name}
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "8px",
                        fontSize: "12.5px",
                      }}
                    >
                      <span
                        style={{
                          width: "12px",
                          height: "12px",
                          borderRadius: "3px",
                          backgroundColor: sl.color,
                          display: "inline-block",
                        }}
                      />
                      <strong>{sl.name}:</strong>
                      <span>
                        LKR {Math.round(sl.value).toLocaleString()} ({sl.pct}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {chartPoints.length > 0 && (
            <div style={{ overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  fontSize: "12px",
                  textAlign: "left",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#f1f5f9", color: "#0f5278" }}>
                    <th
                      style={{
                        padding: "8px",
                        borderBottom: "1px solid #cbd5e1",
                      }}
                    >
                      Period
                    </th>
                    <th
                      style={{
                        padding: "8px",
                        borderBottom: "1px solid #cbd5e1",
                      }}
                    >
                      Sales
                    </th>
                    <th
                      style={{
                        padding: "8px",
                        borderBottom: "1px solid #cbd5e1",
                      }}
                    >
                      Revenue
                    </th>
                    <th
                      style={{
                        padding: "8px",
                        borderBottom: "1px solid #cbd5e1",
                      }}
                    >
                      Profit
                    </th>
                    <th
                      style={{
                        padding: "8px",
                        borderBottom: "1px solid #cbd5e1",
                      }}
                    >
                      {profile.role === "seller" ? "Payout" : "Volume"}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {chartPoints.map((row) => (
                    <tr key={row.key}>
                      <td
                        style={{
                          padding: "7px 8px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        <strong>{row.label}</strong>
                      </td>
                      <td
                        style={{
                          padding: "7px 8px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        {row.salesCount}
                      </td>
                      <td
                        style={{
                          padding: "7px 8px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        LKR {Math.round(row.revenue).toLocaleString()}
                      </td>
                      <td
                        style={{
                          padding: "7px 8px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        LKR {Math.round(row.profit).toLocaleString()}
                      </td>
                      <td
                        style={{
                          padding: "7px 8px",
                          borderBottom: "1px solid #e2e8f0",
                        }}
                      >
                        LKR {Math.round(row.payout).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

interface ProductDetailModalProps {
  item: Souvenir | null;
  slideIndex: number;
  session: Session | null;
  profile: Profile | null;
  stat?: { avg: number; count: number; items: ProductReview[] };
  sellerTierPlan: SubscriptionPlan | null;
  onClose: () => void;
  onChangeSlideIndex: (nextIdx: number) => void;
  onAddToCartAndCheckout: (item: Souvenir) => void;
  onPromptLogin: () => void;
}

export function ProductDetailModal({
  item,
  slideIndex,
  session,
  profile,
  stat,
  sellerTierPlan,
  onClose,
  onChangeSlideIndex,
  onAddToCartAndCheckout,
  onPromptLogin,
}: ProductDetailModalProps) {
  if (!item) return null;

  const slides: SlideMediaItem[] = [];
  (item.image_urls || []).forEach((url, idx) => {
    slides.push({
      type: "image",
      url,
      label: idx === 0 ? "Cover Photo" : `Photo ${idx + 1}`,
    });
  });
  if (item.video_url) {
    slides.push({
      type: "video",
      url: item.video_url,
      label: "Video",
    });
  }

  const safeSlideIdx =
    slides.length > 0
      ? Math.max(0, Math.min(slideIndex, slides.length - 1))
      : 0;
  const activeSlide = slides[safeSlideIdx] || null;
  const { finalPrice, hasDiscount, discountPercent } = getEffectivePrice(item);
  const itemReviews = stat?.items || [];

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "14px",
        zIndex: 90,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "740px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "2px solid #0284c7",
          overflow: "hidden",
          boxShadow: "0 24px 54px rgba(0, 0, 0, 0.35)",
          margin: "auto",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #0f5278 0%, #0284c7 100%)",
            color: "#ffffff",
            padding: "12px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <div>
            <div
              style={{
                fontSize: "11px",
                color: "#bae6fd",
                fontWeight: "bold",
              }}
            >
              {item.category} • {item.artisan_name}
              {item.origin_city ? ` (${item.origin_city})` : ""}
            </div>
            <div style={{ fontSize: "17px", fontWeight: "bold" }}>
              {item.title}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: "#0f5278",
              borderRadius: "8px",
              padding: "5px 10px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div
          style={{ padding: "16px 18px", maxHeight: "82vh", overflowY: "auto" }}
        >
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(270px, 1fr))",
              gap: "16px",
              marginBottom: "18px",
            }}
          >
            <div>
              <div
                style={{
                  position: "relative",
                  backgroundColor: "#0f172a",
                  borderRadius: "12px",
                  overflow: "hidden",
                  height: "240px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {activeSlide ? (
                  activeSlide.type === "image" ? (
                    <img
                      src={activeSlide.url}
                      alt={activeSlide.label}
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                  ) : (
                    <video
                      src={activeSlide.url}
                      controls
                      autoPlay
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "contain",
                        backgroundColor: "#000000",
                      }}
                    />
                  )
                ) : (
                  <div
                    style={{
                      color: "#e2e8f0",
                      fontSize: "13px",
                      fontWeight: "bold",
                    }}
                  >
                    {item.category}
                  </div>
                )}

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSlideIndex(
                          (safeSlideIdx - 1 + slides.length) % slides.length
                        )
                      }
                      style={{
                        position: "absolute",
                        left: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "32px",
                        height: "32px",
                        borderRadius: "999px",
                        border: "none",
                        backgroundColor: "rgba(255,255,255,0.88)",
                        color: "#0f5278",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      ‹
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSlideIndex((safeSlideIdx + 1) % slides.length)
                      }
                      style={{
                        position: "absolute",
                        right: "8px",
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: "32px",
                        height: "32px",
                        borderRadius: "999px",
                        border: "none",
                        backgroundColor: "rgba(255,255,255,0.88)",
                        color: "#0f5278",
                        fontWeight: "bold",
                        cursor: "pointer",
                      }}
                    >
                      ›
                    </button>
                  </>
                )}
              </div>

              {slides.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    gap: "7px",
                    marginTop: "8px",
                    flexWrap: "wrap",
                  }}
                >
                  {slides.map((sl, idx) => {
                    const active = idx === safeSlideIdx;
                    return (
                      <button
                        key={`${sl.url}-${idx}`}
                        type="button"
                        onClick={() => onChangeSlideIndex(idx)}
                        style={{
                          padding: "3px",
                          borderRadius: "8px",
                          border: active
                            ? "2px solid #0284c7"
                            : "1px solid #cbd5e1",
                          backgroundColor: active ? "#e0f2fe" : "#ffffff",
                          cursor: "pointer",
                        }}
                      >
                        {sl.type === "image" ? (
                          <img
                            src={sl.url}
                            alt={sl.label}
                            style={{
                              width: "42px",
                              height: "42px",
                              objectFit: "cover",
                              borderRadius: "5px",
                              display: "block",
                            }}
                          />
                        ) : (
                          <div
                            style={{
                              width: "42px",
                              height: "42px",
                              borderRadius: "5px",
                              backgroundColor: "#0f172a",
                              color: "#fde047",
                              display: "flex",
                              alignItems: "center",
                              justifyContent: "center",
                              fontSize: "11px",
                              fontWeight: "bold",
                            }}
                          >
                            ▶ VID
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    gap: "6px",
                    flexWrap: "wrap",
                    marginBottom: "8px",
                  }}
                >
                  {item.is_verified ? (
                    <span className="cm-verified-badge">
                      <span className="cm-pulse-dot" />
                      Verified Artisan Item
                    </span>
                  ) : (
                    <span className="cm-pending-badge">Pending Approval</span>
                  )}
                  {sellerTierPlan && (
                    <span
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "3px",
                        backgroundColor: sellerTierPlan.theme.primaryDark,
                        color: "#ffffff",
                        fontSize: "9.5px",
                        fontWeight: "bold",
                        padding: "2px 7px",
                        borderRadius: "999px",
                      }}
                    >
                      <span>{sellerTierPlan.badgeIcon}</span>
                      <span>{sellerTierPlan.badgeLabel}</span>
                    </span>
                  )}
                  {hasDiscount && (
                    <span className="cm-discount-badge">
                      {discountPercent}% OFF
                    </span>
                  )}
                  {item.offer_label && (
                    <span className="cm-offer-badge">★ {item.offer_label}</span>
                  )}
                </div>

                <div style={{ marginBottom: "10px" }}>
                  <span
                    style={{
                      fontSize: "22px",
                      fontWeight: "bold",
                      color: "#0f5278",
                    }}
                  >
                    LKR {finalPrice.toLocaleString()}
                  </span>
                  {hasDiscount && (
                    <span
                      style={{
                        marginLeft: "8px",
                        fontSize: "13.5px",
                        color: "#64748b",
                        textDecoration: "line-through",
                      }}
                    >
                      LKR {item.price.toLocaleString()}
                    </span>
                  )}
                </div>

                <div
                  style={{
                    fontSize: "12.5px",
                    color: "#854d0e",
                    backgroundColor: "#fef9c3",
                    border: "1px solid #fde047",
                    borderRadius: "8px",
                    padding: "6px 10px",
                    marginBottom: "10px",
                    fontWeight: "bold",
                  }}
                >
                  {stat && stat.count > 0
                    ? `${renderStarsString(stat.avg)} ${stat.avg.toFixed(
                        1
                      )} / 5 (${stat.count} customer ${
                        stat.count === 1 ? "review" : "reviews"
                      })`
                    : "☆ No customer ratings yet"}
                </div>

                <div
                  style={{
                    fontSize: "12px",
                    color: "#475569",
                    marginBottom: "8px",
                  }}
                >
                  Available Stock: <strong>{item.stock_qty}</strong> •{" "}
                  {item.hotel_delivery
                    ? "Direct Hotel Delivery Available"
                    : "Pickup / Arrangement"}
                </div>

                <div
                  style={{
                    backgroundColor: "#f8fafc",
                    border: "1px solid #e2e8f0",
                    borderRadius: "10px",
                    padding: "10px 12px",
                    fontSize: "13px",
                    lineHeight: "1.55",
                    color: "#1e293b",
                    marginBottom: "12px",
                  }}
                >
                  {item.description ||
                    "Authentic Sri Lankan craft item prepared by a local maker."}
                </div>
              </div>

              {session && profile?.role === "buyer" ? (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={() => onAddToCartAndCheckout(item)}
                  style={{
                    width: "100%",
                    padding: "11px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: BUYER_THEME.primaryDark,
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  🛒 Add to Cart &amp; Checkout
                </button>
              ) : !session ? (
                <button
                  type="button"
                  className="cm-btn"
                  onClick={onPromptLogin}
                  style={{
                    width: "100%",
                    padding: "11px",
                    borderRadius: "10px",
                    border: "none",
                    backgroundColor: "#0f5278",
                    color: "#ffffff",
                    fontWeight: "bold",
                    fontSize: "13.5px",
                    cursor: "pointer",
                  }}
                >
                  Sign In to Buy This Item
                </button>
              ) : null}
            </div>
          </div>

          <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "14px" }}>
            <h4
              style={{
                margin: "0 0 10px",
                color: "#0f5278",
                fontSize: "15px",
              }}
            >
              Customer Reviews ({itemReviews.length})
            </h4>

            {itemReviews.length === 0 ? (
              <div
                style={{
                  backgroundColor: "#f8fafc",
                  border: "1px dashed #cbd5e1",
                  borderRadius: "10px",
                  padding: "14px",
                  textAlign: "center",
                  fontSize: "12.5px",
                  color: "#475569",
                }}
              >
                No customer reviews yet for this product.
              </div>
            ) : (
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "10px",
                }}
              >
                {itemReviews.map((rev) => (
                  <div
                    key={rev.id}
                    style={{
                      backgroundColor: "#fefce8",
                      border: "1px solid #fde047",
                      borderRadius: "11px",
                      padding: "11px 13px",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        gap: "6px",
                        marginBottom: "5px",
                      }}
                    >
                      <strong style={{ fontSize: "13px", color: "#0f5278" }}>
                        {rev.buyer_name}
                      </strong>
                      <span
                        style={{
                          color: "#eab308",
                          fontSize: "13.5px",
                          fontWeight: "bold",
                        }}
                      >
                        {renderStarsString(rev.rating)} ({rev.rating}/5)
                      </span>
                    </div>
                    {rev.comment && (
                      <p
                        style={{
                          margin: 0,
                          fontSize: "12.5px",
                          color: "#1e293b",
                        }}
                      >
                        {rev.comment}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface SellerEditProductModalProps {
  editingProduct: Souvenir | null;
  editProdTitle: string;
  editProdCategory: string;
  editProdPrice: string;
  editProdDiscount: string;
  editProdOffer: string;
  editProdStock: string;
  editProdCity: string;
  editProdDesc: string;
  savingEditProduct: boolean;
  editProdMsg: string;
  onClose: () => void;
  onChangeTitle: (val: string) => void;
  onChangeCategory: (val: string) => void;
  onChangePrice: (val: string) => void;
  onChangeDiscount: (val: string) => void;
  onChangeOffer: (val: string) => void;
  onChangeStock: (val: string) => void;
  onChangeCity: (val: string) => void;
  onChangeDesc: (val: string) => void;
  onChangeNewImageFiles: (files: FileList | null) => void;
  onChangeNewVideoFile: (file: File | null) => void;
  onSubmit: (e: FormEvent) => void;
}

export function SellerEditProductModal({
  editingProduct,
  editProdTitle,
  editProdCategory,
  editProdPrice,
  editProdDiscount,
  editProdOffer,
  editProdStock,
  editProdCity,
  editProdDesc,
  savingEditProduct,
  editProdMsg,
  onClose,
  onChangeTitle,
  onChangeCategory,
  onChangePrice,
  onChangeDiscount,
  onChangeOffer,
  onChangeStock,
  onChangeCity,
  onChangeDesc,
  onChangeNewImageFiles,
  onChangeNewVideoFile,
  onSubmit,
}: SellerEditProductModalProps) {
  if (!editingProduct) return null;

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.68)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 88,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "520px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "2px solid #0f5278",
          overflow: "hidden",
          boxShadow: "0 22px 48px rgba(0,0,0,0.32)",
          margin: "auto",
        }}
      >
        <div
          style={{
            backgroundColor: "#0f5278",
            color: "#ffffff",
            padding: "13px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "15.5px" }}>
              Edit Product (Requires Admin Approval)
            </div>
            <div style={{ fontSize: "11.5px", color: "#bae6fd" }}>
              Saved edits move the item to Pending until Admin approves
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: "#0f5278",
              borderRadius: "7px",
              padding: "4px 9px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={onSubmit}
          style={{
            padding: "16px 18px",
            maxHeight: "78vh",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: "9px",
          }}
        >
          <input
            type="text"
            placeholder="Product Title"
            value={editProdTitle}
            onChange={(e) => onChangeTitle(e.target.value)}
            style={compactInputStyle}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
            }}
          >
            <select
              value={editProdCategory}
              onChange={(e) => onChangeCategory(e.target.value)}
              style={compactInputStyle}
            >
              {ALL_CATEGORIES.map((c) => (
                <option key={c.name} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Origin City"
              value={editProdCity}
              onChange={(e) => onChangeCity(e.target.value)}
              style={compactInputStyle}
            />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
            }}
          >
            <input
              type="number"
              placeholder="Price (LKR)"
              value={editProdPrice}
              onChange={(e) => onChangePrice(e.target.value)}
              style={compactInputStyle}
            />
            <input
              type="number"
              placeholder="Stock Qty"
              value={editProdStock}
              onChange={(e) => onChangeStock(e.target.value)}
              style={compactInputStyle}
            />
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "110px 1fr",
              gap: "8px",
            }}
          >
            <input
              type="number"
              min="0"
              max="90"
              placeholder="Discount %"
              value={editProdDiscount}
              onChange={(e) => onChangeDiscount(e.target.value)}
              style={compactInputStyle}
            />
            <input
              type="text"
              placeholder="Special Offer Tag"
              value={editProdOffer}
              onChange={(e) => onChangeOffer(e.target.value)}
              style={compactInputStyle}
            />
          </div>
          <textarea
            rows={2}
            placeholder="Product Description..."
            value={editProdDesc}
            onChange={(e) => onChangeDesc(e.target.value)}
            style={compactInputStyle}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "8px",
              fontSize: "12px",
            }}
          >
            <label style={{ fontWeight: "bold", color: "#0f5278" }}>
              Add / Replace Photos:
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => onChangeNewImageFiles(e.target.files)}
                style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
              />
            </label>
            <label style={{ fontWeight: "bold", color: "#0f5278" }}>
              Replace Video (optional):
              <input
                type="file"
                accept="video/*"
                onChange={(e) =>
                  onChangeNewVideoFile(e.target.files?.[0] || null)
                }
                style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
              />
            </label>
          </div>
          <button
            type="submit"
            className="cm-btn"
            disabled={savingEditProduct}
            style={{
              padding: "10px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: "#0f5278",
              color: "#ffffff",
              fontWeight: "bold",
              fontSize: "13px",
              cursor: "pointer",
            }}
          >
            {savingEditProduct
              ? "Saving Edit..."
              : "Save Edit & Request Admin Approval"}
          </button>
          {editProdMsg && (
            <p
              style={{
                margin: 0,
                fontSize: "12px",
                fontWeight: "bold",
                color:
                  editProdMsg.startsWith("Error") ||
                  editProdMsg.startsWith("Database")
                    ? "#991b1b"
                    : "#15803d",
              }}
            >
              {editProdMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}

interface WriteReviewModalProps {
  reviewingOrder: Order | null;
  reviewRating: number;
  reviewComment: string;
  submittingReview: boolean;
  reviewStatusMsg: string;
  onClose: () => void;
  onChangeRating: (rating: number) => void;
  onChangeComment: (val: string) => void;
  onChangeImageFiles: (files: FileList | null) => void;
  onChangeVideoFile: (file: File | null) => void;
  onSubmit: (e: FormEvent) => void;
}

export function WriteReviewModal({
  reviewingOrder,
  reviewRating,
  reviewComment,
  submittingReview,
  reviewStatusMsg,
  onClose,
  onChangeRating,
  onChangeComment,
  onChangeImageFiles,
  onChangeVideoFile,
  onSubmit,
}: WriteReviewModalProps) {
  if (!reviewingOrder) return null;

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        zIndex: 85,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        style={{
          width: "100%",
          maxWidth: "470px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: `2px solid ${BUYER_THEME.primaryDark}`,
          overflow: "hidden",
          boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
          margin: "auto",
        }}
      >
        <div
          style={{
            backgroundColor: BUYER_THEME.primaryDark,
            color: "#ffffff",
            padding: "14px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "15.5px" }}>
              Rate &amp; Review Order
            </div>
            <div style={{ fontSize: "12px", opacity: 0.9 }}>
              {reviewingOrder.item_title}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: BUYER_THEME.primaryDark,
              borderRadius: "7px",
              padding: "4px 9px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>
        <form
          onSubmit={onSubmit}
          style={{
            padding: "16px 18px",
            display: "flex",
            flexDirection: "column",
            gap: "11px",
          }}
        >
          <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => onChangeRating(star)}
                style={{
                  fontSize: "22px",
                  padding: "5px 9px",
                  borderRadius: "8px",
                  border:
                    reviewRating >= star
                      ? "2px solid #eab308"
                      : "1px solid #cbd5e1",
                  backgroundColor: reviewRating >= star ? "#fef9c3" : "#f8fafc",
                  color: reviewRating >= star ? "#eab308" : "#94a3b8",
                  cursor: "pointer",
                }}
              >
                ★
              </button>
            ))}
            <span style={{ fontWeight: "bold", fontSize: "13px" }}>
              {reviewRating} / 5
            </span>
          </div>
          <textarea
            rows={3}
            placeholder="Write your review..."
            value={reviewComment}
            onChange={(e) => onChangeComment(e.target.value)}
            style={compactInputStyle}
          />
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "10px",
              fontSize: "12px",
            }}
          >
            <label style={{ fontWeight: "bold" }}>
              Photos (up to 3):
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => onChangeImageFiles(e.target.files)}
                style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
              />
            </label>
            <label style={{ fontWeight: "bold" }}>
              Video (optional):
              <input
                type="file"
                accept="video/*"
                onChange={(e) => onChangeVideoFile(e.target.files?.[0] || null)}
                style={{ display: "block", marginTop: "4px", fontSize: "11px" }}
              />
            </label>
          </div>
          <button
            type="submit"
            className="cm-btn"
            disabled={submittingReview}
            style={{
              padding: "10px",
              borderRadius: "9px",
              border: "none",
              backgroundColor: BUYER_THEME.primaryDark,
              color: "#ffffff",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            {submittingReview ? "Uploading Review..." : "Submit Review"}
          </button>
          {reviewStatusMsg && (
            <p
              style={{
                margin: 0,
                fontSize: "12.5px",
                fontWeight: "bold",
                color: "#15803d",
              }}
            >
              {reviewStatusMsg}
            </p>
          )}
        </form>
      </div>
    </div>
  );
}
