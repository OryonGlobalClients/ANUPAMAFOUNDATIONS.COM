import React, { useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  HandHeart,
  Landmark,
  Lock,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import type { CampaignItem } from "@/lib/seed-data";
import { loadRazorpayScript } from "@/lib/razorpay-client";

const AMOUNTS = [500, 1000, 2500, 5000, 10000];

export function DonateClient({
  campaigns,
  initialSlug,
}: {
  campaigns: CampaignItem[];
  initialSlug?: string;
}) {
  const [frequency, setFrequency] = useState<"one-time" | "monthly">("one-time");
  const [amount, setAmount] = useState<number>(2500);
  const [customAmount, setCustomAmount] = useState("");
  const [campaignSlug, setCampaignSlug] = useState(
    initialSlug || campaigns[1]?.slug || campaigns[0]?.slug || "educate-a-girl-child"
  );
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "netbanking">("upi");

  const [donor, setDonor] = useState({
    donorName: "",
    email: "",
    mobile: "",
    panNumber: "",
    city: "",
    anonymous: false,
    tributeNote: "",
    isTribute: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [receipt, setReceipt] = useState<{
    receiptId: string;
    amount: number;
    campaignTitle: string;
    donorName: string;
  } | null>(null);

  const selectedCampaign = useMemo(
    () => campaigns.find((c) => c.slug === campaignSlug) || campaigns[0],
    [campaigns, campaignSlug]
  );

  const finalAmount = customAmount.trim()
    ? Number(customAmount.replace(/\D/g, "")) || 0
    : amount;

  async function handleDonate(e: React.FormEvent) {
    e.preventDefault();
    setErrorMsg("");

    if (!finalAmount || finalAmount < 100) {
      setErrorMsg("Minimum donation amount is ₹100.");
      return;
    }
    if (!donor.donorName.trim() || !donor.email.trim() || !donor.mobile.trim()) {
      setErrorMsg("Please enter your Full Name, Email Address, and Mobile Number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(donor.email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (donor.mobile.replace(/\D/g, "").length < 10) {
      setErrorMsg("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const orderRes = await apiFetch("/api/payments/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          purpose: "donation",
          donorName: donor.donorName,
          email: donor.email,
          mobile: donor.mobile,
          panNumber: donor.panNumber,
          city: donor.city,
          campaignSlug: selectedCampaign?.slug || "general",
          campaignTitle: selectedCampaign?.title || "General Fund",
          amount: finalAmount,
          frequency,
          anonymous: donor.anonymous,
          tributeNote: donor.isTribute ? donor.tributeNote : "",
          paymentMethod,
        }),
      });
      const orderData = await orderRes.json();

      if (!orderRes.ok) {
        setErrorMsg(
          orderData.error ||
            "Razorpay payment gateway is not configured yet on this environment."
        );
        return;
      }

      const loaded = await loadRazorpayScript();
      if (!loaded || !window.Razorpay) {
        setErrorMsg("Failed to load Razorpay Checkout.");
        return;
      }

      const rz = new window.Razorpay({
        key: orderData.keyId,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Anupama Foundation",
        description: `Donation: ${selectedCampaign?.title || "General"}`,
        order_id: orderData.orderId,
        prefill: {
          name: donor.donorName,
          email: donor.email,
          contact: donor.mobile,
        },
        theme: { color: "#B52C2C" },
        handler: async (response) => {
          const verifyRes = await apiFetch("/api/payments/razorpay/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ purpose: "donation", ...response }),
          });
          const verifyData = await verifyRes.json();
          if (!verifyRes.ok || !verifyData.verified) {
            setErrorMsg(verifyData.error || "Payment verification failed.");
            return;
          }
          setReceipt({
            receiptId: verifyData.donation.receiptId,
            amount: verifyData.donation.amount,
            campaignTitle: verifyData.donation.campaignTitle,
            donorName: verifyData.donation.donorName,
          });
        },
      });
      rz.open();
    } catch {
      setErrorMsg("Network error while initializing donation checkout.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-transparent">
      {/* Hero */}
      <section className="relative h-[240px] sm:h-[270px] w-full overflow-hidden">
        <img
          src="/images/hero-classroom.jpg"
          alt="Support Our Mission - Make a Donation"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col justify-center text-white">
          <div className="text-xs sm:text-sm text-white/80 mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span>Donate</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-xl">
            Support Our Mission – Make a Donation
          </h1>
        </div>
      </section>

      <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-10">
        {receipt ? (
          <div className="bg-white rounded-2xl border-2 border-[#B52C2C] shadow-md p-8 max-w-xl mx-auto text-center space-y-4">
            <CheckCircle2 className="w-12 h-12 text-green-700 mx-auto" />
            <h2 className="text-2xl font-extrabold text-[#171717]">
              Thank You for Your Generosity!
            </h2>
            <p className="text-sm text-[#666666]">
              Your verified donation of{" "}
              <strong className="text-[#B52C2C]">
                ₹{receipt.amount.toLocaleString("en-IN")}
              </strong>{" "}
              to <strong>{receipt.campaignTitle}</strong> has been received.
            </p>
            <div className="bg-[#FCE4E4]/50 rounded-xl p-4 text-sm">
              <div className="text-xs text-[#666666]">80G Tax Receipt ID</div>
              <div className="text-lg font-extrabold text-[#650F13]">
                {receipt.receiptId}
              </div>
            </div>
            <Link
              to="/portal"
              className="inline-block bg-[#B52C2C] text-white text-sm font-semibold px-6 py-2.5 rounded-lg"
            >
              View in Donor Portal
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Donation Form */}
            <form
              onSubmit={handleDonate}
              className="lg:col-span-7 bg-white rounded-2xl border border-[#E5E5E5] shadow-xs p-6 sm:p-8 space-y-6"
            >
              {/* Frequency Toggle */}
              <div className="space-y-2.5">
                <h2 className="text-base font-bold text-[#171717]">Choose Frequency</h2>
                <div className="grid grid-cols-2 border border-[#E5E5E5] rounded-full p-1 bg-[#F7F6F5]">
                  {(["one-time", "monthly"] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFrequency(f)}
                      className={`py-2 rounded-full text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                        frequency === f
                          ? "bg-[#B52C2C] text-white shadow-xs"
                          : "text-[#666666]"
                      }`}
                    >
                      {f === "one-time" ? "One-Time" : "Monthly"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Donation Amount */}
              <div className="space-y-2.5">
                <h2 className="text-base font-bold text-[#171717]">
                  Choose Donation Amount
                </h2>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {AMOUNTS.map((val) => {
                    const active = !customAmount && amount === val;
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setAmount(val);
                          setCustomAmount("");
                        }}
                        className={`py-2.5 rounded-lg text-sm font-bold border transition-colors cursor-pointer ${
                          active
                            ? "bg-[#B52C2C] border-[#B52C2C] text-white"
                            : "bg-white border-[#E5E5E5] text-[#171717] hover:border-[#B52C2C]"
                        }`}
                      >
                        ₹{val.toLocaleString("en-IN")}
                      </button>
                    );
                  })}
                  <input
                    type="text"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    placeholder="Custom Amount (₹)"
                    className="col-span-2 border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>
              </div>

              {/* Select Cause */}
              <div className="space-y-1.5">
                <label className="block text-base font-bold text-[#171717]">
                  Select Cause
                </label>
                <select
                  value={campaignSlug}
                  onChange={(e) => setCampaignSlug(e.target.value)}
                  className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                >
                  {campaigns.map((c) => (
                    <option key={c.id} value={c.slug}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Donor Info */}
              <div className="space-y-3">
                <h2 className="text-base font-bold text-[#171717]">Donor Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#666666] mb-1">Full Name *</label>
                    <input
                      type="text"
                      required
                      value={donor.donorName}
                      onChange={(e) => setDonor({ ...donor, donorName: e.target.value })}
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#666666] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={donor.email}
                      onChange={(e) => setDonor({ ...donor, email: e.target.value })}
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#666666] mb-1">
                    Mobile Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={donor.mobile}
                    onChange={(e) => setDonor({ ...donor, mobile: e.target.value })}
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#666666] mb-1">
                      PAN Number (for 80G Tax Certificate)
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      value={donor.panNumber}
                      onChange={(e) =>
                        setDonor({ ...donor, panNumber: e.target.value.toUpperCase() })
                      }
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm uppercase focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#666666] mb-1">City</label>
                    <input
                      type="text"
                      value={donor.city}
                      onChange={(e) => setDonor({ ...donor, city: e.target.value })}
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                </div>

                <div className="space-y-2 pt-1 text-xs sm:text-sm text-[#444444]">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={donor.anonymous}
                      onChange={(e) => setDonor({ ...donor, anonymous: e.target.checked })}
                      className="accent-[#B52C2C]"
                    />
                    Make this an anonymous donation
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={donor.isTribute}
                      onChange={(e) => setDonor({ ...donor, isTribute: e.target.checked })}
                      className="accent-[#B52C2C]"
                    />
                    Dedicate as a tribute / honour donation
                  </label>
                  {donor.isTribute && (
                    <input
                      type="text"
                      value={donor.tributeNote}
                      onChange={(e) => setDonor({ ...donor, tributeNote: e.target.value })}
                      placeholder="In honour / memory of..."
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                    />
                  )}
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-2.5">
                <h2 className="text-base font-bold text-[#171717]">Payment Method</h2>
                <div className="grid grid-cols-3 gap-2.5">
                  {[
                    { id: "upi" as const, label: "UPI (GPay / PhonePe)", Icon: QrCode },
                    { id: "card" as const, label: "Debit / Credit Card", Icon: CreditCard },
                    { id: "netbanking" as const, label: "Net Banking", Icon: Landmark },
                  ].map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setPaymentMethod(id)}
                      className={`p-3 rounded-xl border text-center text-xs font-semibold flex flex-col items-center gap-1.5 cursor-pointer ${
                        paymentMethod === id
                          ? "border-[#B52C2C] bg-[#FCE4E4]/40 text-[#650F13]"
                          : "border-[#E5E5E5] text-[#666666]"
                      }`}
                    >
                      <Icon className="w-4 h-4 text-[#B52C2C]" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {errorMsg && (
                <div className="bg-[#FCE4E4]/70 border border-[#B52C2C]/30 text-[#650F13] rounded-xl p-3 text-xs flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#B52C2C] shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-bold py-3.5 rounded-xl text-sm sm:text-base flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>
                  {submitting
                    ? "Connecting to Razorpay..."
                    : `Complete Donation — ₹${finalAmount.toLocaleString("en-IN")}`}
                </span>
                <Lock className="w-4 h-4" />
              </button>
            </form>

            {/* Right: Donation Summary & Trust Cards */}
            <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-24">
              <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-xs p-6 space-y-4">
                <h2 className="text-lg font-bold text-[#171717]">Donation Summary</h2>
                {selectedCampaign && (
                  <img
                    src={selectedCampaign.image}
                    alt={selectedCampaign.title}
                    className="w-full h-40 object-cover rounded-xl"
                  />
                )}
                <div className="space-y-2.5 text-sm pt-1">
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Campaign</span>
                    <span className="font-semibold text-[#171717]">
                      {selectedCampaign?.title}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Amount</span>
                    <span className="font-semibold text-[#171717]">
                      ₹{finalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Frequency</span>
                    <span className="font-semibold capitalize text-[#171717]">
                      {frequency}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#666666]">Processing Fee</span>
                    <span className="font-semibold text-[#171717]">₹0</span>
                  </div>
                  <div className="flex justify-between pt-3 border-t border-[#E5E5E5] text-base font-extrabold">
                    <span>Total Amount</span>
                    <span className="text-[#B52C2C]">
                      ₹{finalAmount.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-lg font-bold text-[#171717]">Trust &amp; Impact</h3>
                {[
                  {
                    Icon: ShieldCheck,
                    title: "80G Tax Exemption Certificate",
                    desc: "Get 50% income tax benefit on your verified donation.",
                  },
                  {
                    Icon: Lock,
                    title: "256-Bit SSL Secure Checkout",
                    desc: "Verified server-side via Razorpay payment gateway.",
                  },
                  {
                    Icon: HandHeart,
                    title: "92% of funds go directly to programs",
                    desc: "Maximum grassroots impact guaranteed & audited.",
                  },
                ].map(({ Icon, title, desc }) => (
                  <div
                    key={title}
                    className="bg-white rounded-xl border border-[#E5E5E5] p-4 flex items-start gap-3"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-[#171717]">{title}</div>
                      <p className="text-xs text-[#666666] mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
