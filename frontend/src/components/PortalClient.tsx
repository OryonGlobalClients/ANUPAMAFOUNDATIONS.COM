import React, { useEffect, useState } from "react";
import { apiFetch, clearAuthToken, setAuthToken } from "@/lib/api";
import { Link, useNavigate } from "react-router-dom";
import {
  Award,
  CheckCircle2,
  Download,
  Eye,
  EyeOff,
  Heart,
  IndianRupee,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { CertificateModal } from "./CertificateModal";
import { ForgotPasswordFlow } from "./ForgotPasswordFlow";
import type { DonationRecord, MembershipRecord } from "@/lib/seed-data";

export function PortalClient() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<{
    email: string;
    name: string;
    memberId?: string;
  } | null>(null);
  const [memberships, setMemberships] = useState<MembershipRecord[]>([]);
  const [donations, setDonations] = useState<DonationRecord[]>([]);
  const [tab, setTab] = useState<
    "dashboard" | "history" | "recurring" | "certificates" | "profile"
  >("dashboard");
  const [search, setSearch] = useState("");

  // Login form (supports Donor Email/Member ID OR Admin ID + Password)
  const [loginEmail, setLoginEmail] = useState("");
  const [loginMemberId, setLoginMemberId] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [certOpen, setCertOpen] = useState(false);

  // Profile change password
  const [profilePwd, setProfilePwd] = useState("");
  const [profilePwdMsg, setProfilePwdMsg] = useState("");

  async function loadSession() {
    setLoading(true);
    try {
      const res = await apiFetch("/api/auth/member");
      if (res.ok) {
        const data = await res.json();
        if (data.authenticated && data.user) {
          setUser(data.user);
          setMemberships(data.memberships || []);
          setDonations(data.donations || []);
        } else {
          setUser(null);
        }
      } else {
        setUser(null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSession();
  }, []);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");

    const trimmedId = loginEmail.trim();
    const trimmedSecret = loginMemberId.trim();

    // If user enters Admin ID ("anupama") with a password, authenticate as Admin
    if (
      trimmedSecret &&
      !trimmedSecret.toUpperCase().startsWith("AF-MEM-") &&
      !trimmedId.includes("@")
    ) {
      const adminRes = await apiFetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: trimmedId, password: trimmedSecret }),
      });
      const adminData = await adminRes.json();
      if (!adminRes.ok) {
        setLoginError(adminData.error || "Invalid admin credentials.");
        return;
      }
      if (adminData.token) setAuthToken("admin", adminData.token);
      navigate("/admin");
      return;
    }

    const res = await apiFetch("/api/auth/member", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: trimmedId, memberId: trimmedSecret }),
    });
    const data = await res.json();
    if (!res.ok) {
      if (
        res.status === 404 &&
        trimmedSecret &&
        !trimmedSecret.toUpperCase().startsWith("AF-MEM-")
      ) {
        const adminRes = await apiFetch("/api/auth/admin/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier: trimmedId, password: trimmedSecret }),
        });
        const adminData = await adminRes.json().catch(() => ({}));
        if (adminRes.ok) {
          if (adminData.token) setAuthToken("admin", adminData.token);
          navigate("/admin");
          return;
        }
      }
      setLoginError(data.error || "Sign-in failed.");
    } else {
      if (data.token) setAuthToken("member", data.token);
      await loadSession();
    }
  }

  async function handleLogout() {
    clearAuthToken("member");
    await apiFetch("/api/auth/member", { method: "DELETE" });
    setUser(null);
    setMemberships([]);
    setDonations([]);
  }

  function downloadReceipt(don: DonationRecord) {
    const content = `ANUPAMA FOUNDATION — OFFICIAL 80G DONATION RECEIPT
Receipt ID: ${don.receiptId}
Donor Name: ${don.donorName}
Email: ${don.email}
PAN: ${don.panNumber || "Not Provided"}
Campaign: ${don.campaignTitle}
Amount: INR ${don.amount.toLocaleString("en-IN")}
Method: ${don.paymentMethod.toUpperCase()}
Payment Ref: ${don.razorpayPaymentId || "Verified"}
Status: ${don.paymentStatus.toUpperCase()}
Date: ${new Date(don.createdAt).toLocaleDateString("en-IN")}

Eligible for 50% tax deduction under Section 80G (Reg #10225326).
`;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `receipt-${don.receiptId.replace("#", "")}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center text-sm text-[#666666]">
        Loading Member &amp; Donor Portal...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-transparent flex flex-col justify-center items-center px-4 py-12">
        <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-md max-w-md w-full p-7 space-y-5">
          <div className="flex justify-center">
            <BrandLogo />
          </div>

          {forgotMode ? (
            <ForgotPasswordFlow
              initialIdentifier={loginEmail}
              onBackToLogin={() => {
                setForgotMode(false);
                setLoginError("");
              }}
            />
          ) : (
            <>
              <div className="text-center space-y-1">
                <h1 className="text-xl font-extrabold text-[#171717]">
                  Member &amp; Donor Portal
                </h1>
                <p className="text-xs text-[#666666]">
                  Access your 80G tax receipts, membership ID, and digital certificate.
                </p>
              </div>
              <form onSubmit={handleLogin} className="space-y-3.5">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    User ID or Registered Email *
                  </label>
                  <input
                    type="text"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="rahul.sharma@example.com or anupama"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-[#171717]">
                      Password / Member ID (Optional for Donors)
                    </label>
                    <button
                      type="button"
                      onClick={() => setForgotMode(true)}
                      className="text-xs font-semibold text-[#B52C2C] hover:underline cursor-pointer"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      value={loginMemberId}
                      onChange={(e) => setLoginMemberId(e.target.value)}
                      placeholder="Enter password or Member ID"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>
                {loginError && <p className="text-xs text-[#B52C2C]">{loginError}</p>}
                <button
                  type="submit"
                  className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  Sign In to Portal
                </button>
              </form>
            </>
          )}

          <div className="text-center text-xs text-[#666666] pt-2 border-t border-[#E5E5E5]">
            <Link to="/" className="text-[#B52C2C] font-semibold hover:underline">
              ← Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const paidDonations = donations.filter((d) => d.paymentStatus === "paid");
  const totalContrib = paidDonations.reduce((acc, d) => acc + d.amount, 0);
  const taxSaved = Math.round(totalContrib * 0.3);
  const activeMembership = memberships[0];
  const filteredDonations = donations.filter(
    (d) =>
      d.receiptId.toLowerCase().includes(search.toLowerCase()) ||
      d.campaignTitle.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-transparent flex flex-col">
      {/* Top Bar */}
      <div className="bg-[#650F13] text-white text-xs py-2 px-4 sm:px-6">
        <div className="max-w-[1200px] mx-auto flex items-center justify-between">
          <span>+91 99375 00564 • info@anupamafoundations.com</span>
          <div className="flex items-center gap-3">
            <span className="bg-white text-[#650F13] font-bold px-2.5 py-0.5 rounded-full">
              80G Tax Exempt
            </span>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1 hover:underline cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Portal Header */}
      <header className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to="/">
            <BrandLogo />
          </Link>
          <div className="flex items-center gap-3">
            <span className="text-xs sm:text-sm font-semibold text-[#171717]">
              {user.name}
            </span>
            <Link
              to="/donate"
              className="bg-[#B52C2C] text-white text-xs font-semibold px-4 py-2 rounded-lg"
            >
              Donate Now
            </Link>
          </div>
        </div>

        {/* Sub-Nav Tabs */}
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 flex items-center gap-6 overflow-x-auto text-xs sm:text-sm font-medium border-t border-[#F1EFEF]">
          {[
            { id: "dashboard", label: "Dashboard" },
            { id: "history", label: "Donation History" },
            { id: "recurring", label: "Recurring Plans" },
            { id: "certificates", label: "80G & Membership Certificates" },
            { id: "profile", label: "Profile" },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`py-3 border-b-2 whitespace-nowrap cursor-pointer ${
                tab === t.id
                  ? "border-[#B52C2C] text-[#171717] font-bold"
                  : "border-transparent text-[#666666]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-[1160px] w-full mx-auto px-4 sm:px-6 py-8 space-y-6">
        {/* Welcome Maroon Banner */}
        <div className="bg-[#650F13] text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
          <div className="space-y-2">
            <h1 className="text-2xl sm:text-3xl font-extrabold">
              Welcome back, {user.name}!
            </h1>
            <p className="text-xs sm:text-sm text-white/85">
              Thank you for empowering rural education and healthcare communities this year.
            </p>
            <div className="inline-flex items-center gap-1.5 bg-white text-[#171717] text-xs font-bold px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5 text-green-700" />
              Verified 80G Donor
            </div>
          </div>
          <Link
            to="/donate"
            className="bg-white text-[#650F13] hover:bg-[#FCE4E4] text-sm font-bold px-5 py-2.5 rounded-lg self-start sm:self-auto"
          >
            Make a Donation
          </Link>
        </div>

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            {
              Icon: IndianRupee,
              label: "Total Contributions",
              val: `₹${totalContrib.toLocaleString("en-IN")}`,
            },
            {
              Icon: Heart,
              label: "Total Donations",
              val: String(paidDonations.length),
            },
            {
              Icon: RefreshCw,
              label: "Active Plan",
              val: activeMembership
                ? `₹${activeMembership.amount.toLocaleString("en-IN")}/${
                    activeMembership.billingCycle === "annual" ? "yr" : "mo"
                  }`
                : "₹0",
            },
            {
              Icon: ShieldCheck,
              label: "Est. Tax Saved (80G)",
              val: `₹${taxSaved.toLocaleString("en-IN")}`,
            },
          ].map(({ Icon, label, val }) => (
            <div
              key={label}
              className="bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs space-y-2"
            >
              <div className="w-9 h-9 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center">
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-xs text-[#666666]">{label}</div>
              <div className="text-xl font-extrabold text-[#171717]">{val}</div>
            </div>
          ))}
        </div>

        {/* Active Membership Card */}
        {(tab === "dashboard" || tab === "recurring" || tab === "certificates") &&
          activeMembership && (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="inline-block bg-[#F7F6F5] border border-[#E5E5E5] text-[11px] font-semibold px-2.5 py-0.5 rounded">
                  Membership Plan
                </span>
                <h2 className="text-lg font-extrabold text-[#171717]">
                  {activeMembership.planName} — ₹
                  {activeMembership.amount.toLocaleString("en-IN")} /{" "}
                  {activeMembership.billingCycle}
                </h2>
                <p className="text-xs text-green-700 font-semibold">
                  ● Active • Member ID: {activeMembership.memberId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setCertOpen(true)}
                className="inline-flex items-center gap-2 bg-[#B52C2C] text-white text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer self-start sm:self-auto"
              >
                <Award className="w-4 h-4" />
                View Digital Certificate
              </button>
            </div>
          )}

        {/* Donations & Receipts Table */}
        {(tab === "dashboard" || tab === "history" || tab === "certificates") && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-5 sm:p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-bold text-[#171717]">
                  Recent Donations &amp; 80G History
                </h2>
                <p className="text-xs text-[#666666]">
                  Download verified tax receipts anytime.
                </p>
              </div>
              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search receipt or cause..."
                  className="w-full border border-[#E5E5E5] rounded-lg pl-9 pr-3 py-1.5 text-xs"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-[#E5E5E5] text-[#666666]">
                    <th className="py-2.5">Receipt ID</th>
                    <th className="py-2.5">Date</th>
                    <th className="py-2.5">Campaign</th>
                    <th className="py-2.5">Amount</th>
                    <th className="py-2.5">Status</th>
                    <th className="py-2.5 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1EFEF]">
                  {filteredDonations.map((d) => (
                    <tr key={d.id}>
                      <td className="py-3 font-bold text-[#171717]">{d.receiptId}</td>
                      <td className="py-3 text-[#666666]">
                        {new Date(d.createdAt).toLocaleDateString("en-IN")}
                      </td>
                      <td className="py-3">{d.campaignTitle}</td>
                      <td className="py-3 font-semibold">
                        ₹{d.amount.toLocaleString("en-IN")}
                      </td>
                      <td className="py-3">
                        <span className="bg-green-100 text-green-800 text-[11px] font-bold px-2.5 py-0.5 rounded-full capitalize">
                          {d.paymentStatus}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => downloadReceipt(d)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-[#B52C2C] hover:underline cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" />
                          Download Receipt
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "profile" && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs space-y-3">
            <h2 className="text-lg font-bold text-[#171717]">
              Personal Information &amp; Profile
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="text-xs text-[#666666]">Full Name</div>
                <div className="font-semibold">{user.name}</div>
              </div>
              <div>
                <div className="text-xs text-[#666666]">Email Address</div>
                <div className="font-semibold">{user.email}</div>
              </div>
              <div>
                <div className="text-xs text-[#666666]">Member ID</div>
                <div className="font-semibold">
                  {activeMembership?.memberId || "Donor Account"}
                </div>
              </div>
              <div>
                <div className="text-xs text-[#666666]">City</div>
                <div className="font-semibold">
                  {activeMembership?.city || "Bhubaneswar"}
                </div>
              </div>
            </div>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                setProfilePwdMsg("");
                const res = await apiFetch("/api/auth/member/change-password", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({ newPassword: profilePwd }),
                });
                const json = await res.json();
                setProfilePwdMsg(
                  res.ok
                    ? json.message || "Password updated."
                    : json.error || "Could not update password."
                );
                if (res.ok) setProfilePwd("");
              }}
              className="pt-4 mt-4 border-t border-[#E5E5E5] max-w-sm space-y-2.5"
            >
              <label className="block text-xs font-bold text-[#171717]">
                Set or Update Portal Password
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  minLength={8}
                  required
                  value={profilePwd}
                  onChange={(e) => setProfilePwd(e.target.value)}
                  placeholder="Min 8 characters"
                  className="flex-1 border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
                >
                  Save Password
                </button>
              </div>
              {profilePwdMsg && (
                <p className="text-xs font-medium text-[#650F13]">{profilePwdMsg}</p>
              )}
            </form>
          </div>
        )}
      </main>

      {activeMembership && (
        <CertificateModal
          open={certOpen}
          onClose={() => setCertOpen(false)}
          memberName={activeMembership.fullName}
          memberId={activeMembership.memberId}
          planName={activeMembership.planName}
          certificateCode={activeMembership.certificateCode}
          city={activeMembership.city}
        />
      )}
    </div>
  );
}
