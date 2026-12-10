import type {
  Profile,
  SubscriptionPlan,
  SubscriptionRequest,
  SubscriptionTierId,
} from "./dataAndTypes";
import { BANK_ACCOUNT_DETAILS, SUBSCRIPTION_PLANS, compactInputStyle } from "./dataAndTypes";
import { detectCardBrand, formatCardNumber, formatExpiry, getPlanAmount } from "./helpers";
import { buildWhatsAppSlipUrl } from "./subscriptionService";

interface SubscriptionPlansGridProps {
  currentTier?: SubscriptionTierId | null;
  billingCycle: "monthly" | "annual";
  onChangeBillingCycle: (cycle: "monthly" | "annual") => void;
  onSelectPlan: (plan: SubscriptionPlan) => void;
}

export function SubscriptionPlansGrid({
  currentTier,
  billingCycle,
  onChangeBillingCycle,
  onSelectPlan,
}: SubscriptionPlansGridProps) {
  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "8px",
          marginBottom: "16px",
          flexWrap: "wrap",
        }}
      >
        <button
          type="button"
          onClick={() => onChangeBillingCycle("monthly")}
          style={{
            padding: "8px 16px",
            borderRadius: "999px",
            border:
              billingCycle === "monthly"
                ? "2px solid #0f5278"
                : "1px solid #cbd5e1",
            backgroundColor: billingCycle === "monthly" ? "#0f5278" : "#ffffff",
            color: billingCycle === "monthly" ? "#ffffff" : "#334155",
            fontWeight: "bold",
            fontSize: "12.5px",
            cursor: "pointer",
          }}
        >
          Monthly Billing
        </button>
        <button
          type="button"
          onClick={() => onChangeBillingCycle("annual")}
          style={{
            padding: "8px 16px",
            borderRadius: "999px",
            border:
              billingCycle === "annual"
                ? "2px solid #15803d"
                : "1px solid #cbd5e1",
            backgroundColor: billingCycle === "annual" ? "#dcfce7" : "#ffffff",
            color: billingCycle === "annual" ? "#14532d" : "#334155",
            fontWeight: "bold",
            fontSize: "12.5px",
            cursor: "pointer",
          }}
        >
          Annual Plan (Save 10% – 25%)
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
          gap: "12px",
        }}
      >
        {SUBSCRIPTION_PLANS.map((plan) => {
          const isCurrent = currentTier === plan.id;
          const discountedMonthly = Math.round(
            plan.monthlyPrice * (1 - plan.annualDiscountPercent / 100)
          );
          const annualTotal = discountedMonthly * 12;

          return (
            <div
              key={plan.id}
              className="cm-card"
              style={{
                backgroundColor: plan.theme.pageBg,
                border: `2px solid ${plan.theme.border}`,
                borderRadius: "14px",
                padding: "14px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
              }}
            >
              <div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    gap: "6px",
                    marginBottom: "8px",
                  }}
                >
                  <span
                    style={{
                      backgroundColor: plan.theme.primaryDark,
                      color: "#ffffff",
                      fontSize: "11.5px",
                      fontWeight: "bold",
                      padding: "4px 10px",
                      borderRadius: "999px",
                    }}
                  >
                    {plan.badgeIcon} {plan.name}
                  </span>
                  {isCurrent && (
                    <span
                      style={{
                        backgroundColor: "#dcfce7",
                        color: "#14532d",
                        fontSize: "10.5px",
                        fontWeight: "bold",
                        padding: "2px 8px",
                        borderRadius: "999px",
                      }}
                    >
                      Active
                    </span>
                  )}
                </div>

                {billingCycle === "monthly" ? (
                  <div style={{ marginBottom: "8px" }}>
                    <div
                      style={{
                        fontSize: "21px",
                        fontWeight: "bold",
                        color: plan.theme.primaryDark,
                      }}
                    >
                      LKR {plan.monthlyPrice.toLocaleString()}
                      <span style={{ fontSize: "12px", fontWeight: "normal" }}>
                        {" "}
                        / month
                      </span>
                    </div>
                  </div>
                ) : (
                  <div style={{ marginBottom: "8px" }}>
                    <div
                      style={{
                        fontSize: "20px",
                        fontWeight: "bold",
                        color: plan.theme.primaryDark,
                      }}
                    >
                      LKR {discountedMonthly.toLocaleString()}
                      <span style={{ fontSize: "11.5px", fontWeight: "normal" }}>
                        {" "}
                        / mo
                      </span>
                    </div>
                    <div
                      style={{
                        fontSize: "11px",
                        color: plan.theme.muted,
                        fontWeight: "bold",
                      }}
                    >
                      LKR {annualTotal.toLocaleString()}/yr (
                      {plan.annualDiscountPercent}% OFF)
                    </div>
                  </div>
                )}

                <ul
                  style={{
                    margin: "0 0 12px",
                    paddingLeft: "16px",
                    fontSize: "11.5px",
                    color: plan.theme.text,
                    lineHeight: "1.55",
                  }}
                >
                  {plan.specialBenefits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                className="cm-btn"
                onClick={() => onSelectPlan(plan)}
                style={{
                  width: "100%",
                  padding: "9px 10px",
                  borderRadius: "9px",
                  border: "none",
                  backgroundColor: plan.theme.primaryDark,
                  color: "#ffffff",
                  fontWeight: "bold",
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {isCurrent
                  ? `Renew / Switch (${plan.name})`
                  : `Pay & Activate ${plan.name}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface PlanPaymentModalProps {
  checkoutPlan: SubscriptionPlan | null;
  profile: Profile | null;
  billingCycle: "monthly" | "annual";
  paymentMethod: "bank_slip" | "visa_gateway";
  paymentRefNo: string;
  cardHolderName: string;
  cardNumber: string;
  cardExpiry: string;
  cardCvv: string;
  cardStep: "details" | "otp";
  cardOtpInput: string;
  submittingPayment: boolean;
  paymentMsg: string;
  onClose: () => void;
  onChangePaymentMethod: (method: "bank_slip" | "visa_gateway") => void;
  onChangePaymentRefNo: (val: string) => void;
  onChangeCardHolderName: (val: string) => void;
  onChangeCardNumber: (val: string) => void;
  onChangeCardExpiry: (val: string) => void;
  onChangeCardCvv: (val: string) => void;
  onChangeCardOtpInput: (val: string) => void;
  onResetCardStep: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export function PlanPaymentModal({
  checkoutPlan,
  profile,
  billingCycle,
  paymentMethod,
  paymentRefNo,
  cardHolderName,
  cardNumber,
  cardExpiry,
  cardCvv,
  cardStep,
  cardOtpInput,
  submittingPayment,
  paymentMsg,
  onClose,
  onChangePaymentMethod,
  onChangePaymentRefNo,
  onChangeCardHolderName,
  onChangeCardNumber,
  onChangeCardExpiry,
  onChangeCardCvv,
  onChangeCardOtpInput,
  onResetCardStep,
  onSubmit,
}: PlanPaymentModalProps) {
  if (!checkoutPlan) return null;

  const totalDue = getPlanAmount(checkoutPlan, billingCycle);
  const cardBrand = detectCardBrand(cardNumber);
  const shopLabel = profile?.shop_name || profile?.full_name || "Seller";
  const whatsappHref = buildWhatsAppSlipUrl({
    plan: checkoutPlan,
    billingCycle,
    amountLkr: totalDue,
    shopOrSellerName: shopLabel,
    referenceNo: paymentRefNo,
  });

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
        zIndex: 80,
        overflowY: "auto",
      }}
    >
      <div
        className="cm-modal-pop"
        style={{
          width: "100%",
          maxWidth: "490px",
          backgroundColor: "#ffffff",
          borderRadius: "16px",
          border: `2px solid ${checkoutPlan.theme.border}`,
          overflow: "hidden",
          boxShadow: "0 20px 45px rgba(0,0,0,0.3)",
          margin: "auto",
        }}
      >
        <div
          style={{
            backgroundColor: checkoutPlan.theme.primaryDark,
            color: "#ffffff",
            padding: "14px 18px",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <div>
            <div style={{ fontWeight: "bold", fontSize: "16px" }}>
              {checkoutPlan.badgeIcon} {checkoutPlan.name}
            </div>
            <div style={{ fontSize: "12.5px", opacity: 0.92 }}>
              Total Payable: <strong>LKR {totalDue.toLocaleString()}</strong>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              border: "none",
              backgroundColor: "#ffffff",
              color: checkoutPlan.theme.primaryDark,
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
                onChangePaymentMethod("bank_slip");
                onResetCardStep();
              }}
              style={{
                padding: "9px",
                borderRadius: "9px",
                border:
                  paymentMethod === "bank_slip"
                    ? `2px solid ${checkoutPlan.theme.primaryDark}`
                    : "1px solid #cbd5e1",
                backgroundColor:
                  paymentMethod === "bank_slip"
                    ? checkoutPlan.theme.accentSoft
                    : "#f8fafc",
                color: checkoutPlan.theme.primaryDark,
                fontWeight: "bold",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Bank Transfer + WhatsApp
            </button>
            <button
              type="button"
              onClick={() => {
                onChangePaymentMethod("visa_gateway");
                onResetCardStep();
              }}
              style={{
                padding: "9px",
                borderRadius: "9px",
                border:
                  paymentMethod === "visa_gateway"
                    ? `2px solid ${checkoutPlan.theme.primaryDark}`
                    : "1px solid #cbd5e1",
                backgroundColor:
                  paymentMethod === "visa_gateway"
                    ? checkoutPlan.theme.accentSoft
                    : "#f8fafc",
                color: checkoutPlan.theme.primaryDark,
                fontWeight: "bold",
                fontSize: "12px",
                cursor: "pointer",
              }}
            >
              Visa / MasterCard
            </button>
          </div>

          <form
            onSubmit={onSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "10px" }}
          >
            {paymentMethod === "bank_slip" ? (
              <>
                <div
                  style={{
                    backgroundColor: checkoutPlan.theme.pageBg,
                    border: `1px solid ${checkoutPlan.theme.border}`,
                    borderRadius: "10px",
                    padding: "10px 12px",
                    fontSize: "12px",
                    color: checkoutPlan.theme.text,
                    lineHeight: "1.6",
                  }}
                >
                  <div>
                    <strong>Bank:</strong> {BANK_ACCOUNT_DETAILS.bankName}
                  </div>
                  <div>
                    <strong>Account Name:</strong>{" "}
                    {BANK_ACCOUNT_DETAILS.accountName}
                  </div>
                  <div>
                    <strong>Account No:</strong>{" "}
                    {BANK_ACCOUNT_DETAILS.accountNumber} (
                    {BANK_ACCOUNT_DETAILS.branch})
                  </div>
                </div>

                <input
                  type="text"
                  placeholder="Bank Slip / Transfer Reference Number"
                  value={paymentRefNo}
                  onChange={(e) => onChangePaymentRefNo(e.target.value)}
                  style={compactInputStyle}
                />

                <div
                  style={{
                    border: `1.5px dashed ${checkoutPlan.theme.border}`,
                    borderRadius: "10px",
                    padding: "11px",
                    backgroundColor: "#f0fdf4",
                    display: "flex",
                    flexDirection: "column",
                    gap: "8px",
                  }}
                >
                  <div
                    style={{
                      fontSize: "12px",
                      fontWeight: "bold",
                      color: "#14532d",
                    }}
                  >
                    Attach your bank transfer photo/PDF directly on WhatsApp:
                  </div>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: "8px",
                      padding: "10px 12px",
                      borderRadius: "9px",
                      backgroundColor: "#16a34a",
                      color: "#ffffff",
                      fontWeight: "bold",
                      fontSize: "13px",
                      textDecoration: "none",
                    }}
                  >
                    <span>💬 Send Slip on WhatsApp</span>
                  </a>
                </div>
              </>
            ) : cardStep === "details" ? (
              <>
                <input
                  type="text"
                  placeholder="Cardholder Name"
                  value={cardHolderName}
                  onChange={(e) => onChangeCardHolderName(e.target.value)}
                  style={compactInputStyle}
                />
                <input
                  type="text"
                  inputMode="numeric"
                  placeholder="Card Number (e.g. 4532 0151 1283 0366)"
                  value={cardNumber}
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
                    value={cardExpiry}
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
                    value={cardCvv}
                    onChange={(e) =>
                      onChangeCardCvv(
                        e.target.value.replace(/\D/g, "").slice(0, 4)
                      )
                    }
                    style={compactInputStyle}
                  />
                </div>
              </>
            ) : (
              <div
                style={{
                  backgroundColor: "#f0f9ff",
                  border: "1.5px solid #0284c7",
                  borderRadius: "12px",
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
                    color: "#0f5278",
                  }}
                >
                  3D Secure OTP ({cardBrand}) — Enter 6-digit OTP (e.g. 123456)
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  placeholder="123456"
                  value={cardOtpInput}
                  onChange={(e) =>
                    onChangeCardOtpInput(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    )
                  }
                  style={compactInputStyle}
                />
              </div>
            )}

            <button
              type="submit"
              className="cm-btn"
              disabled={submittingPayment}
              style={{
                padding: "10px",
                borderRadius: "9px",
                border: "none",
                backgroundColor: checkoutPlan.theme.primaryDark,
                color: "#ffffff",
                fontWeight: "bold",
                cursor: "pointer",
              }}
            >
              {submittingPayment
                ? "Processing..."
                : paymentMethod === "bank_slip"
                ? "Submit Request for Admin Verification"
                : cardStep === "details"
                ? "Proceed to 3D Secure OTP"
                : `Confirm & Activate ${checkoutPlan.name}`}
            </button>

            {paymentMsg && (
              <p
                style={{
                  margin: 0,
                  fontSize: "12px",
                  fontWeight: "bold",
                  color: "#991b1b",
                }}
              >
                {paymentMsg}
              </p>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}

interface AdminSlipViewerModalProps {
  viewingSlipReq: SubscriptionRequest | null;
  onClose: () => void;
}

export function AdminSlipViewerModal({
  viewingSlipReq,
  onClose,
}: AdminSlipViewerModalProps) {
  if (!viewingSlipReq) return null;

  const isPdf =
    viewingSlipReq.slip_mime_type === "application/pdf" ||
    viewingSlipReq.slip_url.startsWith("data:application/pdf") ||
    viewingSlipReq.slip_url.toLowerCase().endsWith(".pdf");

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
        zIndex: 95,
      }}
    >
      <div
        className="cm-modal-pop"
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%",
          maxWidth: "620px",
          backgroundColor: "#ffffff",
          borderRadius: "14px",
          border: "2px solid #0284c7",
          overflow: "hidden",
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
          <strong>Payment Slip — {viewingSlipReq.shop_name}</strong>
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
        <div style={{ padding: "14px" }}>
          {viewingSlipReq.slip_url ? (
            isPdf ? (
              <iframe
                src={viewingSlipReq.slip_url}
                title="Slip PDF"
                style={{
                  width: "100%",
                  height: "380px",
                  border: "1px solid #cbd5e1",
                }}
              />
            ) : (
              <img
                src={viewingSlipReq.slip_url}
                alt="Payment Slip"
                style={{
                  width: "100%",
                  maxHeight: "400px",
                  objectFit: "contain",
                }}
              />
            )
          ) : (
            <div
              style={{
                padding: "20px",
                textAlign: "center",
                fontSize: "13px",
                color: "#334155",
              }}
            >
              Slip sent via WhatsApp • Reference:{" "}
              <strong>{viewingSlipReq.reference_no || "N/A"}</strong>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
