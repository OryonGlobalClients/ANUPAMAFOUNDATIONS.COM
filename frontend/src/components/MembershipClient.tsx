import React, { useEffect, useRef, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import {
  AlertCircle,
  Award,
  Check,
  CheckCircle2,
  CreditCard,
  Landmark,
  Plus,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { loadRazorpayScript } from "@/lib/razorpay-client";
import { CertificateModal } from "./CertificateModal";

type PlanId = "free" | "changemaker" | "patron";
type BillingCycle = "monthly" | "annual";
type PaymentMethod = "upi" | "card" | "netbanking";

const PLANS = [
  {
    id: "free" as PlanId,
    name: "Community Supporter",
    monthlyPrice: 0,
    annualPrice: 0,
    popular: false,
    cta: "Join Free",
    benefits: [
      { label: "Newsletter", plus: false },
      { label: "Event Invites", plus: false },
      { label: "Volunteer Access", plus: false },
    ],
  },
  {
    id: "changemaker" as PlanId,
    name: "Changemaker Member",
    monthlyPrice: 500,
    annualPrice: 4800,
    popular: true,
    cta: "Select Plan",
    benefits: [
      { label: "Official Member ID", plus: false },
      { label: "Digital Certificate", plus: false },
      { label: "80G Tax Exemption", plus: false },
      { label: "Quarterly Reports", plus: false },
    ],
  },
  {
    id: "patron" as PlanId,
    name: "Patron Member",
    monthlyPrice: 2500,
    annualPrice: 24000,
    popular: false,
    cta: "Select Plan",
    benefits: [
      { label: "All Changemaker benefits", plus: false },
      { label: "Annual Field Visit", plus: true },
      { label: "Annual Report Recognition", plus: false },
    ],
  },
];

const COMPARISON_ROWS = [
  { feature: "Newsletter", free: true, changemaker: true, patron: true },
  { feature: "Event Invites", free: true, changemaker: true, patron: true },
  { feature: "Digital Certificate", free: true, changemaker: true, patron: true },
  { feature: "Tax Benefits", free: false, changemaker: true, patron: true },
  { feature: "Field Visit", free: false, changemaker: false, patron: true },
  { feature: "Annual Report Recognition", free: false, changemaker: false, patron: true },
];

export function MembershipClient() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const [selectedPlan, setSelectedPlan] = useState<PlanId>("changemaker");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
    city: "",
    panNumber: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedMember, setConfirmedMember] = useState<{
    memberId: string;
    planName: string;
    fullName: string;
    certificateCode: string;
    city: string;
  } | null>(null);
  const [certOpen, setCertOpen] = useState(false);

  const formRef = useRef<HTMLDivElement | null>(null);

  const activePlan = PLANS.find((p) => p.id === selectedPlan)!;
  const activeAmount =
    billing === "annual" ? activePlan.annualPrice : activePlan.monthlyPrice;

  const upiId = import.meta.env.VITE_FOUNDATION_UPI_ID || "anupamafoundation@sbi";
  const upiName = import.meta.env.VITE_FOUNDATION_UPI_NAME || "Anupama Foundation";

  useEffect(() => {
    const amountForQr = activeAmount > 0 ? activeAmount : 500;
    const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      upiName
    )}&am=${amountForQr}&cu=INR&tn=${encodeURIComponent(
      `${activePlan.name} (${billing})`
    )}`;
    QRCode.toDataURL(upiUri, { width: 170, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [activeAmount, activePlan.name, billing, upiId, upiName]);

  function handleSelectPlan(planId: PlanId) {
    setSelectedPlan(planId);
    setErrorMsg("");
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  function formatPrice(plan: (typeof PLANS)[number]) {
    if (plan.monthlyPrice === 0) return "Free";
    if (billing === "monthly") {
      return `₹${plan.monthlyPrice.toLocaleString("en-IN")}/mo`;
    }
    return `₹${plan.annualPrice.toLocaleString("en-IN")}/yr`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!form.fullName.trim() || !form.email.trim() || !form.mobile.trim() || !form.city.trim()) {
      setErrorMsg("Please fill in your Full Name, Email Address, Mobile Number, and City.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (form.mobile.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (
      form.panNumber.trim() &&
      !/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/i.test(form.panNumber.trim())
    ) {
      setErrorMsg("PAN Number must be 10 characters (e.g., ABCDE1234F).");
      return;
    }

    setSubmitting(true);
    try {
      // Free Tier Membership
      if (selectedPlan === "free") {
        const res = await apiFetch("/api/memberships", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            planId: "free",
            billingCycle: billing,
            ...form,
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          setErrorMsg(data.error || "Unable to complete free registration.");
        } else {
          setConfirmedMember({
            memberId: data.membership.memberId,
            planName: data.membership.planName,
            fullName: data.membership.fullName,
            certificateCode: data.membership.certificateCode,
            city: data.membership.city,
          });
        }
        return;
      }

      // Paid Tier: Real Razorpay Order + Checkout + Server-Side Verification
      const orderRes = await apiFetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose: "membership",
          planId: selectedPlan,
          billingCycle: billing,
          paymentMethod,
          ...form,
        }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        setErrorMsg(
          orderData.error ||
            "Unable to initialize payment gateway. Please try again later."
        );
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setErrorMsg("Failed to load Razorpay Checkout SDK. Check your internet connection.");
        return;
      }

      const rz = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Anupama Foundation",
        description: `${activePlan.name} (${billing})`,
        order_id: orderData.orderId,
        prefill: {
          name: form.fullName,
          email: form.email,
          contact: form.mobile,
        },
        theme: { color: "#B52C2C" },
        handler: async (response) => {
          const verifyRes = await apiFetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              purpose: "membership",
              ...response,
            }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            setErrorMsg(
              verifyData.error ||
                "Payment signature verification failed. Contact support if debited."
            );
            return;
          }
          setConfirmedMember({
            memberId: verifyData.membership.memberId,
            planName: verifyData.membership.planName,
            fullName: verifyData.membership.fullName,
            certificateCode: verifyData.membership.certificateCode,
            city: verifyData.membership.city,
          });
        },
        modal: {
          ondismiss: () => {
            setSubmitting(false);
          },
        },
      });

      rz.open();
    } catch {
      setErrorMsg("Network error while processing membership registration.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-transparent">
      {/* Wide Soft-Pink Gradient Hero Banner */}
      <section className="relative h-[300px] sm:h-[330px] w-full overflow-hidden">
        <img
          src="/images/hero-membership.jpg"
          alt="Rural women and children community members"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #FCE4E4 0%, rgba(252,228,228,0.95) 48%, rgba(252,228,228,0.28) 100%)",
          }}
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col justify-center">
          <div className="text-xs sm:text-sm text-[#650F13]/80 mb-2.5 flex items-center gap-2 font-medium">
            <Link to="/" className="hover:text-[#B52C2C]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#171717]">Membership Plans</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-[#171717] leading-tight max-w-xl">
            Become a Member of Anupama Foundation
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#444444] max-w-lg leading-relaxed">
            Join in hands to create lasting change and enable us to empower under-resourced
            communities.
          </p>
        </div>
      </section>

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Monthly / Annual Billing Toggle */}
        <div className="flex justify-center">
          <div className="inline-flex items-center bg-white border border-[#E5E5E5] rounded-full p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setBilling("monthly")}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                billing === "monthly"
                  ? "bg-[#B52C2C] text-white shadow-xs"
                  : "text-[#666666] hover:text-[#171717]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setBilling("annual")}
              className={`px-6 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                billing === "annual"
                  ? "bg-[#B52C2C] text-white shadow-xs"
                  : "text-[#666666] hover:text-[#171717]"
              }`}
            >
              Annual (Save 20%)
            </button>
          </div>
        </div>

        {/* Three Pricing Cards */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {PLANS.map((plan) => {
            const isSelected = selectedPlan === plan.id;
            return (
              <div
                key={plan.id}
                className={`bg-white rounded-xl p-6 sm:p-7 flex flex-col justify-between relative transition-all ${
                  plan.popular
                    ? "border-2 border-[#B52C2C] shadow-lg md:-my-2"
                    : isSelected
                    ? "border-2 border-[#650F13] shadow-md"
                    : "border border-[#E5E5E5] shadow-xs"
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3 right-4 bg-[#B52C2C] text-white text-[11px] font-bold px-3 py-1 rounded-md shadow-xs">
                    Most Popular
                  </span>
                )}

                <div className="space-y-5">
                  <div className="text-center space-y-1.5">
                    <h2 className="text-lg font-bold text-[#171717]">{plan.name}</h2>
                    <div className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                      — {formatPrice(plan)}
                    </div>
                    {billing === "annual" && plan.monthlyPrice > 0 && (
                      <div className="text-xs font-semibold text-[#B52C2C]">
                        Save ₹
                        {(plan.monthlyPrice * 12 - plan.annualPrice).toLocaleString("en-IN")}
                        /year
                      </div>
                    )}
                  </div>

                  <ul className="space-y-3 pt-2 border-t border-[#F1EFEF]">
                    {plan.benefits.map((b) => (
                      <li
                        key={b.label}
                        className="flex items-center gap-2.5 text-sm text-[#333333]"
                      >
                        {b.plus ? (
                          <Plus className="w-4 h-4 text-[#B52C2C] shrink-0" />
                        ) : (
                          <Check className="w-4 h-4 text-[#650F13] shrink-0" />
                        )}
                        <span>{b.label}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelectPlan(plan.id)}
                  className={`mt-7 w-full py-2.5 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
                    plan.popular || isSelected
                      ? "bg-[#B52C2C] hover:bg-[#992222] text-white"
                      : "bg-white border border-[#B52C2C]/40 text-[#650F13] hover:bg-[#FCE4E4]"
                  }`}
                >
                  {isSelected ? "Selected Plan" : plan.cta}
                </button>
              </div>
            );
          })}
        </section>

        {/* Membership Benefits Comparison Table */}
        <section className="space-y-5">
          <h2 className="text-2xl font-extrabold text-center text-[#171717]">
            Membership Benefits Comparison
          </h2>

          <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-x-auto">
            <table className="w-full min-w-[540px] text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5E5E5] bg-[#F7F6F5]/60">
                  <th className="py-3.5 px-5 text-sm font-bold text-[#171717]">Features</th>
                  <th className="py-3.5 px-5 text-sm font-bold text-center text-[#171717]">
                    Free
                  </th>
                  <th className="py-3.5 px-5 text-sm font-bold text-center text-[#171717]">
                    Changemaker
                  </th>
                  <th className="py-3.5 px-5 text-sm font-bold text-center text-[#171717]">
                    Patron
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARISON_ROWS.map((row) => (
                  <tr
                    key={row.feature}
                    className="border-b last:border-b-0 border-[#E5E5E5]/80 hover:bg-[#F7F6F5]/40"
                  >
                    <td className="py-3.5 px-5 text-sm font-medium text-[#171717]">
                      {row.feature}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {row.free && (
                        <Check className="w-4 h-4 text-[#B52C2C] inline-block" />
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {row.changemaker && (
                        <span className="inline-flex w-5 h-5 rounded-full bg-[#B52C2C] text-white items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-5 text-center">
                      {row.patron && (
                        <span className="inline-flex w-5 h-5 rounded-full bg-[#B52C2C] text-white items-center justify-center">
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Membership Registration & Payment Card */}
        <section ref={formRef} className="space-y-5">
          <h2 className="text-2xl font-extrabold text-center text-[#171717]">
            Membership Registration &amp; Payment
          </h2>

          {confirmedMember ? (
            <div className="bg-white rounded-2xl border-2 border-[#B52C2C] shadow-md p-8 text-center space-y-4 max-w-2xl mx-auto">
              <div className="w-14 h-14 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-extrabold text-[#171717]">
                Welcome to Anupama Foundation!
              </h3>
              <p className="text-sm text-[#666666]">
                Thank you, <strong>{confirmedMember.fullName}</strong>. Your{" "}
                <strong className="text-[#B52C2C]">{confirmedMember.planName}</strong>{" "}
                membership is now active.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#F7F6F5] rounded-xl p-4 text-sm">
                <div>
                  <div className="text-xs text-[#666666]">Official Member ID</div>
                  <div className="font-extrabold text-[#650F13]">
                    {confirmedMember.memberId}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-[#666666]">Digital Certificate Code</div>
                  <div className="font-extrabold text-[#171717]">
                    {confirmedMember.certificateCode}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setCertOpen(true)}
                  className="inline-flex items-center gap-2 bg-[#B52C2C] hover:bg-[#992222] text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
                >
                  <Award className="w-4 h-4" />
                  View &amp; Download Digital Certificate
                </button>
                <Link
                  to="/portal"
                  className="inline-flex items-center gap-2 border border-[#E5E5E5] bg-white hover:border-[#B52C2C] text-sm font-semibold px-5 py-2.5 rounded-lg"
                >
                  Open Member Portal
                </Link>
              </div>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="bg-white rounded-2xl border border-[#E5E5E5] shadow-sm p-6 sm:p-8 space-y-6 max-w-4xl mx-auto"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Plan & Member Details */}
                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#171717] mb-1.5">
                      Selected Plan
                    </label>
                    <select
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value as PlanId)}
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    >
                      {PLANS.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} — {formatPrice(p)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <input
                      type="text"
                      required
                      value={form.fullName}
                      onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                      placeholder="Full Name *"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>

                  <div>
                    <input
                      type="email"
                      required
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="Email Address *"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="tel"
                      required
                      value={form.mobile}
                      onChange={(e) => setForm({ ...form, mobile: e.target.value })}
                      placeholder="Mobile Number *"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                    <input
                      type="text"
                      required
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="City *"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>

                  <div>
                    <input
                      type="text"
                      value={form.panNumber}
                      onChange={(e) =>
                        setForm({ ...form, panNumber: e.target.value.toUpperCase() })
                      }
                      placeholder="PAN Number (Optional, for 80G Tax Exemption)"
                      maxLength={10}
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                </div>

                {/* Right Column: Payment Method Tabs & QR / Gateway */}
                <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-[#171717]">
                      Payment Method
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { id: "upi" as PaymentMethod, label: "UPI", Icon: QrCode },
                        {
                          id: "card" as PaymentMethod,
                          label: "Credit/Debit Card",
                          Icon: CreditCard,
                        },
                        {
                          id: "netbanking" as PaymentMethod,
                          label: "Net Banking",
                          Icon: Landmark,
                        },
                      ].map(({ id, label }) => {
                        const active = paymentMethod === id;
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setPaymentMethod(id)}
                            className={`px-2 py-2 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer ${
                              active
                                ? "border-[#B52C2C] text-[#650F13] bg-[#FCE4E4]/40"
                                : "border-[#E5E5E5] text-[#666666] bg-white hover:border-[#B52C2C]/40"
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>

                    <div className="border border-[#E5E5E5] rounded-xl p-4 bg-[#FFFDFC] min-h-[196px] flex flex-col justify-center">
                      {selectedPlan === "free" ? (
                        <div className="text-center space-y-2">
                          <ShieldCheck className="w-8 h-8 text-[#B52C2C] mx-auto" />
                          <div className="text-sm font-bold text-[#171717]">
                            Zero Membership Fee
                          </div>
                          <p className="text-xs text-[#666666]">
                            Community Supporter membership is completely free. Instant Member
                            ID &amp; digital certificate upon submission.
                          </p>
                        </div>
                      ) : paymentMethod === "upi" ? (
                        <div className="space-y-2 text-center">
                          <div className="flex items-center justify-between text-xs text-[#666666] px-1">
                            <span className="font-semibold text-[#171717]">UPI ID</span>
                            <span className="font-mono text-[#650F13]">{upiId}</span>
                          </div>
                          {qrDataUrl && (
                            <img
                              src={qrDataUrl}
                              alt="Anupama Foundation UPI Payment QR Code"
                              className="w-32 h-32 mx-auto border border-[#E5E5E5] rounded-lg p-1 bg-white"
                            />
                          )}
                          <p className="text-[11px] text-[#666666]">
                            Pay ₹{activeAmount.toLocaleString("en-IN")} securely via Razorpay
                            UPI / QR verification.
                          </p>
                        </div>
                      ) : paymentMethod === "card" ? (
                        <div className="space-y-2 text-center">
                          <CreditCard className="w-8 h-8 text-[#B52C2C] mx-auto" />
                          <div className="text-sm font-bold text-[#171717]">
                            Razorpay Secured Card Checkout
                          </div>
                          <p className="text-xs text-[#666666]">
                            Supports Visa, Mastercard, RuPay &amp; Amex with 256-bit SSL
                            encryption. Amount:{" "}
                            <strong>₹{activeAmount.toLocaleString("en-IN")}</strong>
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-2 text-center">
                          <Landmark className="w-8 h-8 text-[#B52C2C] mx-auto" />
                          <div className="text-sm font-bold text-[#171717]">
                            Indian Net Banking via Razorpay
                          </div>
                          <p className="text-xs text-[#666666]">
                            Instant verification across SBI, HDFC, ICICI, Axis &amp; 50+
                            banks. Amount:{" "}
                            <strong>₹{activeAmount.toLocaleString("en-IN")}</strong>
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {errorMsg && (
                <div className="bg-[#FCE4E4]/70 border border-[#B52C2C]/30 text-[#650F13] rounded-xl p-3.5 text-xs sm:text-sm flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#B52C2C] shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl text-sm sm:text-base shadow-sm transition-colors cursor-pointer"
              >
                {submitting
                  ? "Processing..."
                  : selectedPlan === "free"
                  ? "Complete Free Membership Registration"
                  : `Complete Membership Registration — ₹${activeAmount.toLocaleString(
                      "en-IN"
                    )}`}
              </button>
            </form>
          )}
        </section>
      </div>

      {confirmedMember && (
        <CertificateModal
          open={certOpen}
          onClose={() => setCertOpen(false)}
          memberName={confirmedMember.fullName}
          memberId={confirmedMember.memberId}
          planName={confirmedMember.planName}
          certificateCode={confirmedMember.certificateCode}
          city={confirmedMember.city}
        />
      )}
    </div>
  );
}
