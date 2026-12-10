import type React from "react";
import { useState } from "react";
import { inputStyle } from "./dataAndTypes";
import type {
  AdminWalletSummary,
  PayoutRequest,
  SellerWalletSummary,
} from "./walletService";

interface SellerWalletModalProps {
  show: boolean;
  summary: SellerWalletSummary | null;
  payoutRequests: PayoutRequest[];
  submittingPayout: boolean;
  payoutMsg: string;
  onClose: () => void;
  onRequestPayout: (params: {
    amountLkr: number;
    bankName: string;
    accountNumber: string;
    accountHolder: string;
    note: string;
  }) => Promise<void>;
}

export function SellerWalletModal({
  show,
  summary,
  payoutRequests,
  submittingPayout,
  payoutMsg,
  onClose,
  onRequestPayout,
}: SellerWalletModalProps) {
  const [amountInput, setAmountInput] = useState("");
  const [bankName, setBankName] = useState("Commercial Bank of Ceylon");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountHolder, setAccountHolder] = useState(
    summary?.sellerName || ""
  );
  const [note, setNote] = useState("");
  const [localErr, setLocalErr] = useState("");

  if (!show || !summary) return null;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLocalErr("");
    const amt = parseFloat(amountInput);
    if (isNaN(amt) || amt <= 0) {
      setLocalErr("Please enter a valid payout amount in LKR.");
      return;
    }
    if (amt > summary!.availableForPayoutLkr) {
      setLocalErr(
        `Amount exceeds available balance (LKR ${summary!.availableForPayoutLkr.toLocaleString()}).`
      );
      return;
    }
    if (!bankName.trim() || !accountNumber.trim() || !accountHolder.trim()) {
      setLocalErr(
        "Please fill in Bank Name, Account Number, and Account Holder Name."
      );
      return;
    }

    await onRequestPayout({
      amountLkr: amt,
      bankName,
      accountNumber,
      accountHolder,
      note,
    });
    setAmountInput("");
    setNote("");
  }

  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.7)",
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
          maxWidth: "740px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "2px solid #eab308",
          overflow: "hidden",
          boxShadow: "0 24px 54px rgba(0, 0, 0, 0.35)",
          margin: "auto",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #713f12 0%, #ca8a04 100%)",
            color: "#ffffff",
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "17px" }}>
              💼 Seller Wallet — {summary.shopName}
            </div>
            <div style={{ fontSize: "12px", color: "#fef08a" }}>
              Plan: {summary.planName} • Platform Commission:{" "}
              {summary.commissionPercent}%
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: "#713f12",
              borderRadius: "7px",
              padding: "5px 10px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: "18px 20px", overflowY: "auto" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
              gap: "10px",
              marginBottom: "18px",
            }}
          >
            <div
              style={{
                backgroundColor: "#f0fdf4",
                border: "1.5px solid #86efac",
                borderRadius: "10px",
                padding: "12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#15803d",
                }}
              >
                AVAILABLE TO PAYOUT
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#14532d",
                  marginTop: "4px",
                }}
              >
                LKR {summary.availableForPayoutLkr.toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}
              >
                Net received: LKR{" "}
                {summary.receivedEarningsLkr.toLocaleString()}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#fefce8",
                border: "1.5px solid #fde047",
                borderRadius: "10px",
                padding: "12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#854d0e",
                }}
              >
                PENDING PAYMENT
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#713f12",
                  marginTop: "4px",
                }}
              >
                LKR {summary.pendingPaymentLkr.toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}
              >
                Awaiting delivery/settlement
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#fef2f2",
                border: "1.5px solid #fca5a5",
                borderRadius: "10px",
                padding: "12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#b91c1c",
                }}
              >
                PLATFORM CHARGES
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#991b1b",
                  marginTop: "4px",
                }}
              >
                LKR {summary.platformChargesLkr.toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}
              >
                Gross sales: LKR {summary.grossSalesLkr.toLocaleString()}
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#f0f9ff",
                border: "1.5px solid #7dd3fc",
                borderRadius: "10px",
                padding: "12px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#0369a1",
                }}
              >
                PAID OUT / REQUESTED
              </div>
              <div
                style={{
                  fontSize: "18px",
                  fontWeight: "bold",
                  color: "#0f5278",
                  marginTop: "4px",
                }}
              >
                LKR{" "}
                {(
                  summary.alreadyPaidOutLkr + summary.lockedInPendingPayoutLkr
                ).toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11px", color: "#475569", marginTop: "2px" }}
              >
                Paid: LKR {summary.alreadyPaidOutLkr.toLocaleString()}
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              backgroundColor: "#f8fafc",
              border: "1.5px solid #cbd5e1",
              borderRadius: "12px",
              padding: "14px",
              marginBottom: "18px",
            }}
          >
            <div
              style={{
                fontWeight: "bold",
                fontSize: "14.5px",
                color: "#0f5278",
                marginBottom: "10px",
              }}
            >
              Request Bank Payout
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
                gap: "10px",
                marginBottom: "10px",
              }}
            >
              <input
                type="number"
                min="1"
                step="any"
                placeholder="Payout Amount (LKR) *"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Bank Name *"
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Account Number *"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Account Holder Name *"
                value={accountHolder}
                onChange={(e) => setAccountHolder(e.target.value)}
                style={inputStyle}
              />
            </div>
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <input
                type="text"
                placeholder="Optional note (e.g. Branch / reference)"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                style={{ ...inputStyle, flex: "1 1 220px" }}
              />
              <button
                type="submit"
                className="cm-btn"
                disabled={
                  submittingPayout || summary.availableForPayoutLkr <= 0
                }
                style={{
                  backgroundColor:
                    summary.availableForPayoutLkr > 0 ? "#16a34a" : "#94a3b8",
                  color: "#ffffff",
                  border: "none",
                  borderRadius: "8px",
                  padding: "10px 18px",
                  fontWeight: "bold",
                  fontSize: "13px",
                  cursor:
                    summary.availableForPayoutLkr > 0
                      ? "pointer"
                      : "not-allowed",
                }}
              >
                {submittingPayout ? "Submitting..." : "Submit Payout Request"}
              </button>
            </div>
            {localErr && (
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#dc2626",
                }}
              >
                {localErr}
              </p>
            )}
            {payoutMsg && (
              <p
                style={{
                  margin: "8px 0 0",
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#15803d",
                }}
              >
                {payoutMsg}
              </p>
            )}
          </form>

          <div>
            <div
              style={{
                fontWeight: "bold",
                fontSize: "14px",
                color: "#0f5278",
                marginBottom: "8px",
              }}
            >
              My Payout Requests ({payoutRequests.length})
            </div>
            {payoutRequests.length === 0 ? (
              <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                No payout requests submitted yet.
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "8px" }}
              >
                {payoutRequests.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #cbd5e1",
                      borderRadius: "9px",
                      padding: "10px 12px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "8px",
                      fontSize: "12.5px",
                    }}
                  >
                    <div>
                      <strong>
                        LKR {Number(p.amount_lkr).toLocaleString()}
                      </strong>{" "}
                      → {p.bank_name} ({p.account_number}) •{" "}
                      <span style={{ color: "#64748b" }}>
                        {new Date(p.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <span
                      style={{
                        padding: "3px 9px",
                        borderRadius: "999px",
                        fontWeight: "bold",
                        fontSize: "11px",
                        backgroundColor:
                          p.status === "paid"
                            ? "#dcfce7"
                            : p.status === "rejected"
                            ? "#fee2e2"
                            : "#fef9c3",
                        color:
                          p.status === "paid"
                            ? "#14532d"
                            : p.status === "rejected"
                            ? "#991b1b"
                            : "#854d0e",
                      }}
                    >
                      {p.status.toUpperCase()}
                    </span>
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

interface AdminWalletModalProps {
  show: boolean;
  summary: AdminWalletSummary;
  payoutRequests: PayoutRequest[];
  startDate: string;
  endDate: string;
  onClose: () => void;
  onChangeStartDate: (val: string) => void;
  onChangeEndDate: (val: string) => void;
  onUpdatePayoutStatus: (
    payoutId: string,
    status: "paid" | "rejected"
  ) => Promise<void>;
}

export function AdminWalletModal({
  show,
  summary,
  payoutRequests,
  startDate,
  endDate,
  onClose,
  onChangeStartDate,
  onChangeEndDate,
  onUpdatePayoutStatus,
}: AdminWalletModalProps) {
  const [selectedSellerId, setSelectedSellerId] = useState<string>("ALL");

  if (!show) return null;

  const filteredSellers =
    selectedSellerId === "ALL"
      ? summary.bySeller
      : summary.bySeller.filter((s) => s.sellerId === selectedSellerId);

  const maxCollectionVal = Math.max(
    1,
    summary.totalCommissionEarnedLkr,
    summary.totalSubscriptionCollectedLkr
  );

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
        padding: "16px",
        zIndex: 90,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "940px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: "2px solid #0284c7",
          overflow: "hidden",
          boxShadow: "0 26px 60px rgba(0, 0, 0, 0.38)",
          margin: "auto",
          maxHeight: "93vh",
          display: "flex",
          flexDirection: "column",
        }}
      >
        <div
          style={{
            background: "linear-gradient(135deg, #0f5278 0%, #0284c7 100%)",
            color: "#ffffff",
            padding: "14px 20px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "17px" }}>
              🏦 Admin Wallet — Seller Sales, Commission &amp; Subscription
              Analytics
            </div>
            <div style={{ fontSize: "12px", color: "#bae6fd" }}>
              Analyze seller-by-seller sales &amp; commission, plus separate
              commission vs. subscription collections for any period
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
              padding: "5px 10px",
              fontWeight: "bold",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: "18px 20px", overflowY: "auto" }}>
          <div
            style={{
              backgroundColor: "#f0f9ff",
              border: "1px solid #bae6fd",
              borderRadius: "12px",
              padding: "12px 14px",
              marginBottom: "16px",
              display: "flex",
              flexWrap: "wrap",
              gap: "12px",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div
              style={{
                display: "flex",
                gap: "10px",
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
                From Date:
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => onChangeStartDate(e.target.value)}
                  style={{
                    marginLeft: "6px",
                    padding: "5px 8px",
                    borderRadius: "7px",
                    border: "1px solid #7dd3fc",
                    fontSize: "12px",
                  }}
                />
              </label>
              <label
                style={{
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#0f5278",
                }}
              >
                To Date:
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => onChangeEndDate(e.target.value)}
                  style={{
                    marginLeft: "6px",
                    padding: "5px 8px",
                    borderRadius: "7px",
                    border: "1px solid #7dd3fc",
                    fontSize: "12px",
                  }}
                />
              </label>
            </div>

            <label
              style={{ fontSize: "12px", fontWeight: "bold", color: "#0f5278" }}
            >
              Seller Filter:
              <select
                value={selectedSellerId}
                onChange={(e) => setSelectedSellerId(e.target.value)}
                style={{
                  marginLeft: "6px",
                  padding: "6px 10px",
                  borderRadius: "7px",
                  border: "1px solid #7dd3fc",
                  fontSize: "12px",
                  fontWeight: "bold",
                }}
              >
                <option value="ALL">
                  All Sellers ({summary.bySeller.length})
                </option>
                {summary.bySeller.map((s) => (
                  <option key={s.sellerId} value={s.sellerId}>
                    {s.shopName} ({s.commissionPercent}%)
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
              gap: "14px",
              marginBottom: "18px",
            }}
          >
            <div
              style={{
                backgroundColor: "#f0fdf4",
                border: "1.5px solid #86efac",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#15803d",
                }}
              >
                COMMISSION COLLECTION (PERIOD)
              </div>
              <div
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#14532d",
                  marginTop: "4px",
                }}
              >
                LKR {summary.totalCommissionEarnedLkr.toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11.5px", color: "#475569", marginTop: "4px" }}
              >
                From Gross Sales: LKR{" "}
                {summary.totalGrossSalesLkr.toLocaleString()}
              </div>
              <div
                style={{
                  marginTop: "8px",
                  height: "8px",
                  backgroundColor: "#dcfce7",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      (summary.totalCommissionEarnedLkr / maxCollectionVal) * 100
                    )}%`,
                    height: "100%",
                    backgroundColor: "#16a34a",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#eef2ff",
                border: "1.5px solid #a5b4fc",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#4338ca",
                }}
              >
                SUBSCRIPTION COLLECTIONS (PERIOD)
              </div>
              <div
                style={{
                  fontSize: "20px",
                  fontWeight: "bold",
                  color: "#1e1b4b",
                  marginTop: "4px",
                }}
              >
                LKR {summary.totalSubscriptionCollectedLkr.toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11.5px", color: "#475569", marginTop: "4px" }}
              >
                Monthly: LKR{" "}
                {summary.subscriptionByCycle.monthlyLkr.toLocaleString()} •
                Annual: LKR{" "}
                {summary.subscriptionByCycle.annualLkr.toLocaleString()}
              </div>
              <div
                style={{
                  marginTop: "8px",
                  height: "8px",
                  backgroundColor: "#e0e7ff",
                  borderRadius: "999px",
                  overflow: "hidden",
                }}
              >
                <div
                  style={{
                    width: `${Math.min(
                      100,
                      (summary.totalSubscriptionCollectedLkr /
                        maxCollectionVal) *
                        100
                    )}%`,
                    height: "100%",
                    backgroundColor: "#4f46e5",
                  }}
                />
              </div>
            </div>

            <div
              style={{
                backgroundColor: "#fefce8",
                border: "1.5px solid #fde047",
                borderRadius: "12px",
                padding: "14px",
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  fontWeight: "bold",
                  color: "#854d0e",
                }}
              >
                SELLER PAYOUTS &amp; PENDING
              </div>
              <div
                style={{
                  fontSize: "16px",
                  fontWeight: "bold",
                  color: "#713f12",
                  marginTop: "4px",
                }}
              >
                Paid: LKR {summary.totalPaidOutToSellersLkr.toLocaleString()}
              </div>
              <div
                style={{ fontSize: "11.5px", color: "#475569", marginTop: "4px" }}
              >
                Pending Orders: LKR{" "}
                {summary.totalPendingPaymentsLkr.toLocaleString()}
              </div>
              <div style={{ fontSize: "11.5px", color: "#b45309" }}>
                Pending Payout Req: LKR{" "}
                {summary.totalPendingPayoutRequestsLkr.toLocaleString()}
              </div>
            </div>
          </div>

          <div
            style={{
              backgroundColor: "#f8fafc",
              border: "1px solid #e2e8f0",
              borderRadius: "10px",
              padding: "10px 12px",
              marginBottom: "18px",
              display: "flex",
              flexWrap: "wrap",
              gap: "10px",
              alignItems: "center",
            }}
          >
            <strong style={{ fontSize: "12px", color: "#0f5278" }}>
              Subscriptions by Tier ({startDate} → {endDate}):
            </strong>
            {summary.subscriptionByTier.map((t) => (
              <span
                key={t.tier}
                style={{
                  backgroundColor: "#ffffff",
                  border: "1px solid #cbd5e1",
                  borderRadius: "999px",
                  padding: "4px 10px",
                  fontSize: "11.5px",
                  fontWeight: "bold",
                  color: "#1e293b",
                }}
              >
                {t.label}: LKR {t.amountLkr.toLocaleString()} ({t.count})
              </span>
            ))}
          </div>

          <div style={{ marginBottom: "20px" }}>
            <div
              style={{
                fontWeight: "bold",
                fontSize: "15px",
                color: "#0f5278",
                marginBottom: "8px",
              }}
            >
              Seller-by-Seller Sales &amp; Commission Breakdown
            </div>
            {filteredSellers.length === 0 ? (
              <p style={{ fontSize: "13px", color: "#64748b" }}>
                No seller activity found in this date range.
              </p>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table
                  style={{
                    width: "100%",
                    borderCollapse: "collapse",
                    fontSize: "12.5px",
                    border: "1px solid #cbd5e1",
                  }}
                >
                  <thead>
                    <tr
                      style={{
                        backgroundColor: "#e0f2fe",
                        color: "#0f5278",
                        textAlign: "left",
                      }}
                    >
                      <th style={{ padding: "9px 10px" }}>Seller / Shop</th>
                      <th style={{ padding: "9px 10px" }}>Plan &amp; %</th>
                      <th style={{ padding: "9px 10px" }}>Sales (LKR)</th>
                      <th style={{ padding: "9px 10px" }}>
                        Commission (LKR)
                      </th>
                      <th style={{ padding: "9px 10px" }}>
                        Available Payout
                      </th>
                      <th style={{ padding: "9px 10px" }}>Pending</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredSellers.map((s) => (
                      <tr
                        key={s.sellerId}
                        style={{ borderTop: "1px solid #e2e8f0" }}
                      >
                        <td
                          style={{ padding: "9px 10px", fontWeight: "bold" }}
                        >
                          {s.shopName}
                        </td>
                        <td style={{ padding: "9px 10px" }}>
                          {s.planName} ({s.commissionPercent}%)
                        </td>
                        <td style={{ padding: "9px 10px" }}>
                          LKR {s.grossSalesLkr.toLocaleString()}
                        </td>
                        <td
                          style={{
                            padding: "9px 10px",
                            fontWeight: "bold",
                            color: "#15803d",
                          }}
                        >
                          LKR {s.platformChargesLkr.toLocaleString()}
                        </td>
                        <td
                          style={{
                            padding: "9px 10px",
                            fontWeight: "bold",
                            color: "#0f5278",
                          }}
                        >
                          LKR {s.availableForPayoutLkr.toLocaleString()}
                        </td>
                        <td style={{ padding: "9px 10px", color: "#854d0e" }}>
                          LKR {s.pendingPaymentLkr.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div>
            <div
              style={{
                fontWeight: "bold",
                fontSize: "15px",
                color: "#0f5278",
                marginBottom: "8px",
              }}
            >
              Seller Payout Requests ({payoutRequests.length})
            </div>
            {payoutRequests.length === 0 ? (
              <p style={{ margin: 0, fontSize: "12.5px", color: "#64748b" }}>
                No seller payout requests yet.
              </p>
            ) : (
              <div
                style={{ display: "flex", flexDirection: "column", gap: "8px" }}
              >
                {payoutRequests.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      backgroundColor: "#f8fafc",
                      border: "1px solid #cbd5e1",
                      borderRadius: "10px",
                      padding: "10px 14px",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      flexWrap: "wrap",
                      gap: "10px",
                      fontSize: "12.5px",
                    }}
                  >
                    <div>
                      <strong>{p.shop_name}</strong> ({p.seller_name}) •{" "}
                      <strong style={{ color: "#15803d" }}>
                        LKR {Number(p.amount_lkr).toLocaleString()}
                      </strong>{" "}
                      • {p.bank_name} — {p.account_number} (
                      {p.account_holder}) • Status:{" "}
                      <strong>{p.status}</strong>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdatePayoutStatus(p.id, "paid")
                        }
                        style={{
                          backgroundColor: "#16a34a",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "7px",
                          padding: "6px 11px",
                          fontWeight: "bold",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        Mark Paid
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          void onUpdatePayoutStatus(p.id, "rejected")
                        }
                        style={{
                          backgroundColor: "#dc2626",
                          color: "#ffffff",
                          border: "none",
                          borderRadius: "7px",
                          padding: "6px 11px",
                          fontWeight: "bold",
                          fontSize: "12px",
                          cursor: "pointer",
                        }}
                      >
                        Reject
                      </button>
                    </div>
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
