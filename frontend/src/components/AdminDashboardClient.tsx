import React, { useCallback, useEffect, useState } from "react";
import { apiFetch, clearAuthToken, setAuthToken } from "@/lib/api";
import { Link } from "react-router-dom";
import {
  Bell,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Eye,
  EyeOff,
  FileText,
  Image as ImageIcon,
  IndianRupee,
  LayoutDashboard,
  Lock,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquare,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  UserCheck,
  Users,
  X,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";
import { ForgotPasswordFlow } from "./ForgotPasswordFlow";
import type {
  BlogItem,
  CampaignItem,
  ContactEnquiryRecord,
  CsrInquiryRecord,
  DonationRecord,
  EventItem,
  EventRegistrationRecord,
  GalleryRecord,
  MembershipRecord,
  NewsletterRecord,
  PaymentTransactionRecord,
  VolunteerRecord,
  WebsiteSettingsData,
} from "@/lib/seed-data";

type AdminSection =
  | "overview"
  | "events"
  | "blogs"
  | "memberships"
  | "donations"
  | "volunteers"
  | "gallery"
  | "campaigns"
  | "newsletter"
  | "enquiries"
  | "transactions"
  | "settings";

interface AdminOverviewData {
  session: { name: string; email: string; role: string };
  events: EventItem[];
  registrations: EventRegistrationRecord[];
  blogs: BlogItem[];
  campaigns: CampaignItem[];
  gallery: GalleryRecord[];
  memberships: MembershipRecord[];
  donations: DonationRecord[];
  volunteers: VolunteerRecord[];
  newsletter: NewsletterRecord[];
  enquiries: ContactEnquiryRecord[];
  csrInquiries: CsrInquiryRecord[];
  transactions: PaymentTransactionRecord[];
  settings: WebsiteSettingsData;
}

const SIDEBAR_ITEMS: Array<{
  id: AdminSection;
  label: string;
  Icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: "overview", label: "Dashboard", Icon: LayoutDashboard },
  { id: "donations", label: "Donations", Icon: IndianRupee },
  { id: "campaigns", label: "Campaigns", Icon: Megaphone },
  { id: "memberships", label: "Memberships", Icon: Users },
  { id: "volunteers", label: "Volunteers", Icon: UserCheck },
  { id: "events", label: "Events", Icon: Calendar },
  { id: "blogs", label: "Blog Articles", Icon: FileText },
  { id: "gallery", label: "Gallery", Icon: ImageIcon },
  { id: "newsletter", label: "Newsletter", Icon: Mail },
  { id: "enquiries", label: "Enquiries & CSR", Icon: MessageSquare },
  { id: "transactions", label: "Transactions", Icon: CreditCard },
  { id: "settings", label: "Settings", Icon: Settings },
];

const MONTHLY_CHART = [
  { m: "Jan", a: 380, b: 240 },
  { m: "Feb", a: 460, b: 340 },
  { m: "Mar", a: 880, b: 680 },
  { m: "Apr", a: 1320, b: 910 },
  { m: "May", a: 620, b: 440 },
  { m: "Jun", a: 1890, b: 1210 },
  { m: "Jul", a: 1410, b: 820 },
  { m: "Aug", a: 1180, b: 710 },
  { m: "Sep", a: 1380, b: 690 },
  { m: "Oct", a: 920, b: 610 },
  { m: "Nov", a: 780, b: 1260 },
  { m: "Dec", a: 340, b: 240 },
];

function downloadCsv(filename: string, rows: Record<string, unknown>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const lines = [
    headers.join(","),
    ...rows.map((row) =>
      headers
        .map((h) => `"${String(row[h] ?? "").replace(/"/g, '""')}"`)
        .join(",")
    ),
  ];
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function AdminDashboardClient() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AdminOverviewData | null>(null);
  const [section, setSection] = useState<AdminSection>("overview");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState("");
  const [toast, setToast] = useState("");

  // Login State
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  // Forms State
  const [eventForm, setEventForm] = useState({
    id: "",
    title: "",
    date: "2026-12-30",
    time: "10:00 AM – 4:00 PM",
    location: "Bhubaneswar",
    cityFilter: "Bhubaneswar",
    status: "upcoming" as "upcoming" | "past",
    description: "",
    image: "/images/event-health-camp.jpg",
    featured: false,
  });

  const [blogForm, setBlogForm] = useState({
    id: "",
    title: "",
    category: "Education",
    author: "Priya Nair",
    tags: "Odisha, Youth",
    status: "published" as "published" | "draft",
    excerpt: "",
    content: "",
    image: "/images/blog-digital-classroom.jpg",
  });

  const [campaignForm, setCampaignForm] = useState({
    id: "",
    title: "",
    cause: "Education",
    targetAmount: "500000",
    raisedAmount: "0",
    shortDescription: "",
    image: "/images/hero-classroom.jpg",
  });

  const [galleryForm, setGalleryForm] = useState({
    title: "",
    type: "photo" as "photo" | "video",
    category: "Education",
    album: "Community Drives",
    location: "Odisha",
    mediaUrl: "/images/hero-community.jpg",
    description: "",
  });

  const [memberFilter, setMemberFilter] = useState("all");
  const [settingsDraft, setSettingsDraft] = useState<WebsiteSettingsData | null>(null);

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3200);
  };

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const meRes = await apiFetch("/api/auth/admin/me");
      if (!meRes.ok) {
        setData(null);
        return;
      }
      const meJson = (await meRes.json()) as { authenticated?: boolean };
      if (!meJson.authenticated) {
        setData(null);
        return;
      }
      const res = await apiFetch("/api/admin/overview");
      if (res.ok) {
        const json = (await res.json()) as AdminOverviewData;
        setData(json);
        setSettingsDraft(json.settings);
      } else {
        setData(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOverview();
  }, [fetchOverview]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoginError("");
    setLoggingIn(true);
    try {
      const res = await apiFetch("/api/auth/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok) {
        setLoginError(json.error || "Invalid credentials.");
      } else {
        if (json.token) setAuthToken("admin", json.token);
        await fetchOverview();
      }
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    clearAuthToken("admin");
    await apiFetch("/api/auth/admin/me", { method: "POST" });
    setData(null);
  }

  async function uploadFile(
    file: File,
    onSuccess: (url: string) => void
  ) {
    const fd = new FormData();
    fd.append("file", file);
    const res = await apiFetch("/api/upload", { method: "POST", body: fd });
    const json = await res.json();
    if (res.ok && json.url) {
      onSuccess(json.url);
      notify(`Media uploaded via ${json.provider}`);
    } else {
      notify(json.error || "Upload failed");
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center text-sm text-[#666666]">
        Loading Management Console...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-transparent flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-md max-w-md w-full p-8 space-y-6">
          <div className="flex flex-col items-center text-center space-y-2">
            <BrandLogo subtitle="MANAGEMENT SYSTEM" />
          </div>

          {forgotMode ? (
            <ForgotPasswordFlow
              initialIdentifier={email}
              title="Reset Admin Password"
              onBackToLogin={() => {
                setForgotMode(false);
                setLoginError("");
              }}
            />
          ) : (
            <>
              <div className="text-center space-y-1">
                <h1 className="text-xl font-extrabold text-[#171717]">
                  Admin Portal Sign In
                </h1>
                <p className="text-xs text-[#666666]">
                  Role-based protected console for Anupama Foundation staff.
                </p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Admin ID or Email
                  </label>
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="anupama or admin@anupamafoundation.org"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-semibold text-[#171717]">
                      Password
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
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••••••"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#666666] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {loginError && (
                  <p className="text-xs font-semibold text-[#B52C2C]">{loginError}</p>
                )}

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-2.5 rounded-lg text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Lock className="w-4 h-4" />
                  {loggingIn ? "Signing In..." : "Sign In Securely"}
                </button>
              </form>
            </>
          )}

          <div className="text-center text-xs text-[#666666] border-t border-[#E5E5E5] pt-4">
            <Link to="/" className="text-[#B52C2C] font-semibold hover:underline">
              ← Back to Anupama Foundation Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const totalDonationsAmount = data.donations
    .filter((d) => d.paymentStatus === "paid")
    .reduce((acc, d) => acc + d.amount, 0);

  const q = globalSearch.toLowerCase().trim();

  return (
    <div className="min-h-screen bg-transparent flex">
      {/* Left White Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r border-[#E5E5E5] flex flex-col justify-between transition-transform ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div>
          <div className="px-5 py-5 border-b border-[#E5E5E5] flex items-center justify-between">
            <Link to="/">
              <BrandLogo subtitle="MANAGEMENT SYSTEM" />
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1 text-[#666666]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {SIDEBAR_ITEMS.map(({ id, label, Icon }) => {
              const active = section === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    setSection(id);
                    setSidebarOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-[#FCE4E4] text-[#B52C2C] font-bold"
                      : "text-[#444444] hover:bg-[#F7F6F5]"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-[#E5E5E5] space-y-2">
          <Link
            to="/"
            className="block text-center text-xs font-semibold text-[#666666] hover:text-[#B52C2C] py-1.5"
          >
            View Live Website →
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 text-xs font-bold text-[#B52C2C] bg-[#FCE4E4]/60 hover:bg-[#FCE4E4] py-2 rounded-lg cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Admin Header */}
        <header className="bg-white border-b border-[#E5E5E5] px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-[#E5E5E5]"
            >
              <Menu className="w-4 h-4" />
            </button>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#171717]">
              {SIDEBAR_ITEMS.find((s) => s.id === section)?.label || "Admin Dashboard"}
            </h1>
          </div>

          <div className="hidden md:flex relative w-80">
            <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search donors, events, members..."
              className="w-full bg-[#F7F6F5] border border-[#E5E5E5] rounded-lg pl-9 pr-3 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSection("campaigns")}
              className="hidden sm:inline-flex items-center gap-1.5 bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              New Campaign
            </button>
            <span className="p-2 rounded-full hover:bg-[#F7F6F5] relative">
              <Bell className="w-4 h-4 text-[#666666]" />
              <span className="w-2 h-2 rounded-full bg-[#B52C2C] absolute top-1.5 right-1.5" />
            </span>
            <div className="text-right leading-tight hidden sm:block">
              <div className="text-xs font-bold text-[#171717]">{data.session.name}</div>
              <div className="text-[10px] text-[#666666] uppercase">{data.session.role}</div>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 bg-[#FCE4E4]/75 hover:bg-[#FCE4E4] text-[#B52C2C] border border-[#F3C4C4] text-xs font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
              title="Logout of Admin Console"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </header>

        {toast && (
          <div className="mx-6 mt-4 bg-[#650F13] text-white text-xs font-semibold px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-sm">
            <CheckCircle2 className="w-4 h-4 text-[#FCE4E4]" />
            <span>{toast}</span>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 space-y-6">
          {/* 1. OVERVIEW */}
          {section === "overview" && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                {[
                  {
                    label: "Total Donations",
                    value: `₹${(24280000 + totalDonationsAmount).toLocaleString("en-IN")}`,
                    sub: "+18.4% this FY",
                    Icon: IndianRupee,
                  },
                  {
                    label: "Total Donors",
                    value: (4850 + data.donations.length).toLocaleString("en-IN"),
                    sub: "+320 this month",
                    Icon: Users,
                  },
                  {
                    label: "Active Campaigns",
                    value: String(data.campaigns.filter((c) => c.status === "active").length),
                    sub: "Across 4 focus areas",
                    Icon: Megaphone,
                  },
                  {
                    label: "Members & Volunteers",
                    value: String(data.memberships.length + data.volunteers.length),
                    sub: `${data.memberships.length} members • ${data.volunteers.length} volunteers`,
                    Icon: UserCheck,
                  },
                ].map(({ label, value, sub, Icon }) => (
                  <div
                    key={label}
                    className="bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs flex items-start justify-between"
                  >
                    <div>
                      <div className="text-xs text-[#666666]">{label}</div>
                      <div className="text-2xl font-extrabold text-[#171717] mt-1">
                        {value}
                      </div>
                      <div className="text-[11px] font-semibold text-green-700 mt-1">
                        {sub}
                      </div>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center shrink-0">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Monthly Fundraising Analytics */}
                <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#171717]">
                      Monthly Fundraising Analytics (2026)
                    </h2>
                    <div className="flex items-center gap-3 text-[11px] text-[#666666]">
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-xs bg-[#B52C2C]" /> Donations
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="w-2.5 h-2.5 rounded-xs bg-[#E53935]" /> CSR Grants
                      </span>
                    </div>
                  </div>
                  <div className="h-52 flex items-end gap-2 pt-4 border-b border-[#E5E5E5]">
                    {MONTHLY_CHART.map((bar) => (
                      <div
                        key={bar.m}
                        className="flex-1 flex flex-col items-center gap-1 h-full justify-end"
                      >
                        <div className="w-full flex items-end justify-center gap-0.5 h-40">
                          <div
                            className="w-2.5 sm:w-3 bg-[#B52C2C] rounded-t"
                            style={{ height: `${Math.round((bar.a / 2000) * 100)}%` }}
                          />
                          <div
                            className="w-2 sm:w-2.5 bg-[#E53935]/75 rounded-t"
                            style={{ height: `${Math.round((bar.b / 2000) * 100)}%` }}
                          />
                        </div>
                        <span className="text-[10px] text-[#666666] pb-1">{bar.m}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Campaign Performance */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-[#171717]">
                    Campaign Performance
                  </h2>
                  <div className="space-y-4">
                    {data.campaigns.slice(0, 4).map((c) => {
                      const pct = Math.min(
                        100,
                        Math.round((c.raisedAmount / Math.max(1, c.targetAmount)) * 100)
                      );
                      return (
                        <div key={c.id} className="space-y-1.5">
                          <div className="flex justify-between text-xs font-semibold">
                            <span>{c.title}</span>
                            <span>{pct}%</span>
                          </div>
                          <div className="h-2 bg-[#FCE4E4] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[#B52C2C] rounded-full"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Recent Transactions */}
                <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs space-y-3">
                  <h2 className="text-base font-bold text-[#171717]">
                    Recent Transactions
                  </h2>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-[#E5E5E5] text-[#666666]">
                          <th className="py-2">Txn ID</th>
                          <th className="py-2">Payer</th>
                          <th className="py-2">Purpose</th>
                          <th className="py-2">Amount</th>
                          <th className="py-2">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F1EFEF]">
                        {data.transactions.slice(0, 5).map((t) => (
                          <tr key={t.id}>
                            <td className="py-2.5 font-bold">{t.txnRef}</td>
                            <td className="py-2.5">{t.payerName}</td>
                            <td className="py-2.5 capitalize">{t.purpose}</td>
                            <td className="py-2.5 font-semibold">
                              ₹{t.amount.toLocaleString("en-IN")}
                            </td>
                            <td className="py-2.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold capitalize ${
                                  t.verified
                                    ? "bg-green-100 text-green-800"
                                    : "bg-amber-100 text-amber-800"
                                }`}
                              >
                                {t.status}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs space-y-4">
                  <h2 className="text-base font-bold text-[#171717]">
                    Quick Actions &amp; Recent Activity
                  </h2>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => setSection("campaigns")}
                      className="border border-[#E5E5E5] rounded-lg p-2.5 text-[11px] font-semibold hover:border-[#B52C2C] cursor-pointer"
                    >
                      + Create Campaign
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection("events")}
                      className="border border-[#E5E5E5] rounded-lg p-2.5 text-[11px] font-semibold hover:border-[#B52C2C] cursor-pointer"
                    >
                      + Add Event
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadCsv(
                          "donations-report.csv",
                          data.donations as unknown as Record<string, unknown>[]
                        )
                      }
                      className="border border-[#E5E5E5] rounded-lg p-2.5 text-[11px] font-semibold hover:border-[#B52C2C] cursor-pointer"
                    >
                      Export CSV
                    </button>
                  </div>
                  <ul className="space-y-2.5 text-xs text-[#444444]">
                    <li>
                      <span className="text-[#B52C2C] font-bold">●</span>{" "}
                      {data.registrations.length} Event registrations recorded
                    </li>
                    <li>
                      <span className="text-[#B52C2C] font-bold">●</span>{" "}
                      {data.enquiries.length} Contact enquiries &amp;{" "}
                      {data.csrInquiries.length} CSR inquiries
                    </li>
                    <li>
                      <span className="text-[#B52C2C] font-bold">●</span>{" "}
                      {data.newsletter.length} Active newsletter subscribers
                    </li>
                  </ul>
                </div>
              </div>
            </>
          )}

          {/* 2. EVENTS MANAGEMENT */}
          {section === "events" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const method = eventForm.id ? "PATCH" : "POST";
                  const res = await apiFetch("/api/events", {
                    method,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(eventForm),
                  });
                  if (res.ok) {
                    notify(eventForm.id ? "Event updated" : "Event created");
                    setEventForm({
                      id: "",
                      title: "",
                      date: "2026-12-30",
                      time: "10:00 AM – 4:00 PM",
                      location: "Bhubaneswar",
                      cityFilter: "Bhubaneswar",
                      status: "upcoming",
                      description: "",
                      image: "/images/event-health-camp.jpg",
                      featured: false,
                    });
                    await fetchOverview();
                  }
                }}
                className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3"
              >
                <h2 className="font-bold text-base">
                  {eventForm.id ? "Edit Event" : "Add New Event"}
                </h2>
                <input
                  type="text"
                  required
                  value={eventForm.title}
                  onChange={(e) => setEventForm({ ...eventForm, title: e.target.value })}
                  placeholder="Event Title *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="date"
                    required
                    value={eventForm.date}
                    onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={eventForm.time}
                    onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                    placeholder="Time"
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    required
                    value={eventForm.location}
                    onChange={(e) =>
                      setEventForm({
                        ...eventForm,
                        location: e.target.value,
                        cityFilter: e.target.value,
                      })
                    }
                    placeholder="Location *"
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                  />
                  <select
                    value={eventForm.status}
                    onChange={(e) =>
                      setEventForm({
                        ...eventForm,
                        status: e.target.value as "upcoming" | "past",
                      })
                    }
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="upcoming">Upcoming</option>
                    <option value="past">Past</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={eventForm.description}
                  onChange={(e) =>
                    setEventForm({ ...eventForm, description: e.target.value })
                  }
                  placeholder="Short description"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={eventForm.image}
                    onChange={(e) => setEventForm({ ...eventForm, image: e.target.value })}
                    placeholder="Image URL"
                    className="flex-1 border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 bg-[#FCE4E4] text-[#650F13] text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(f, (url) => setEventForm((p) => ({ ...p, image: url })));
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#B52C2C] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  {eventForm.id ? "Update Event" : "Save Event"}
                </button>
              </form>

              <div className="lg:col-span-7 space-y-4">
                <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3">
                  <h2 className="font-bold text-base">All Events ({data.events.length})</h2>
                  <div className="divide-y divide-[#F1EFEF]">
                    {data.events
                      .filter((ev) => !q || ev.title.toLowerCase().includes(q))
                      .map((ev) => (
                        <div
                          key={ev.id}
                          className="py-3 flex items-center justify-between gap-3 text-xs"
                        >
                          <div>
                            <div className="font-bold text-sm text-[#171717]">{ev.title}</div>
                            <div className="text-[#666666]">
                              {ev.displayDate} • {ev.location} • {ev.registeredCount} registered
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                setEventForm({
                                  id: ev.id,
                                  title: ev.title,
                                  date: ev.date,
                                  time: ev.time,
                                  location: ev.location,
                                  cityFilter: ev.cityFilter,
                                  status: ev.status,
                                  description: ev.description,
                                  image: ev.image,
                                  featured: ev.featured,
                                })
                              }
                              className="text-[#B52C2C] font-semibold cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await apiFetch(`/api/events?id=${ev.id}`, { method: "DELETE" });
                                notify("Event deleted");
                                await fetchOverview();
                              }}
                              className="text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-2">
                  <h3 className="font-bold text-sm">
                    Event Registrations ({data.registrations.length})
                  </h3>
                  <div className="max-h-56 overflow-y-auto divide-y divide-[#F1EFEF] text-xs">
                    {data.registrations.map((r) => (
                      <div key={r.id} className="py-2 flex justify-between">
                        <div>
                          <strong>{r.fullName}</strong> ({r.role}) — {r.eventTitle}
                        </div>
                        <span className="font-mono text-[#650F13]">{r.registrationCode}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 3. BLOG MANAGEMENT */}
          {section === "blogs" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const method = blogForm.id ? "PATCH" : "POST";
                  const res = await apiFetch("/api/blogs", {
                    method,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...blogForm,
                      tags: blogForm.tags.split(",").map((t) => t.trim()).filter(Boolean),
                    }),
                  });
                  if (res.ok) {
                    notify(blogForm.id ? "Article updated" : "Article saved");
                    setBlogForm({
                      id: "",
                      title: "",
                      category: "Education",
                      author: "Priya Nair",
                      tags: "Odisha, Youth",
                      status: "published",
                      excerpt: "",
                      content: "",
                      image: "/images/blog-digital-classroom.jpg",
                    });
                    await fetchOverview();
                  }
                }}
                className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3"
              >
                <h2 className="font-bold text-base">
                  {blogForm.id ? "Edit Article" : "Publish / Draft Article"}
                </h2>
                <input
                  type="text"
                  required
                  value={blogForm.title}
                  onChange={(e) => setBlogForm({ ...blogForm, title: e.target.value })}
                  placeholder="Article Title *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={blogForm.category}
                    onChange={(e) => setBlogForm({ ...blogForm, category: e.target.value })}
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option>Education</option>
                    <option>Healthcare</option>
                    <option>Women Empowerment</option>
                    <option>Field Stories</option>
                    <option>Child Nutrition</option>
                    <option>Disaster Relief</option>
                  </select>
                  <select
                    value={blogForm.status}
                    onChange={(e) =>
                      setBlogForm({
                        ...blogForm,
                        status: e.target.value as "published" | "draft",
                      })
                    }
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={blogForm.tags}
                  onChange={(e) => setBlogForm({ ...blogForm, tags: e.target.value })}
                  placeholder="Tags (comma separated)"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={blogForm.excerpt}
                  onChange={(e) => setBlogForm({ ...blogForm, excerpt: e.target.value })}
                  placeholder="Short excerpt *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <textarea
                  rows={4}
                  required
                  value={blogForm.content}
                  onChange={(e) => setBlogForm({ ...blogForm, content: e.target.value })}
                  placeholder="Full article body *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={blogForm.image}
                    onChange={(e) => setBlogForm({ ...blogForm, image: e.target.value })}
                    className="flex-1 border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 bg-[#FCE4E4] text-[#650F13] text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadFile(f, (url) => setBlogForm((p) => ({ ...p, image: url })));
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#B52C2C] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  Save Article
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3">
                <h2 className="font-bold text-base">Articles ({data.blogs.length})</h2>
                <div className="divide-y divide-[#F1EFEF]">
                  {data.blogs.map((b) => (
                    <div
                      key={b.id}
                      className="py-3 flex items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <div className="font-bold text-sm">{b.title}</div>
                        <div className="text-[#666666]">
                          {b.category} • {b.publishedAt} •{" "}
                          <span className="uppercase font-semibold">{b.status}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setBlogForm({
                              id: b.id,
                              title: b.title,
                              category: b.category,
                              author: b.author,
                              tags: b.tags.join(", "),
                              status: b.status,
                              excerpt: b.excerpt,
                              content: b.content,
                              image: b.image,
                            })
                          }
                          className="text-[#B52C2C] font-semibold cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            await apiFetch(`/api/blogs?id=${b.id}`, { method: "DELETE" });
                            notify("Article deleted");
                            await fetchOverview();
                          }}
                          className="text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 4. MEMBERSHIPS */}
          {section === "memberships" && (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-bold text-base">
                  Membership Directory ({data.memberships.length})
                </h2>
                <div className="flex items-center gap-2">
                  <select
                    value={memberFilter}
                    onChange={(e) => setMemberFilter(e.target.value)}
                    className="border border-[#E5E5E5] rounded-lg px-3 py-1.5 text-xs bg-white"
                  >
                    <option value="all">All Plans</option>
                    <option value="free">Community Supporter</option>
                    <option value="changemaker">Changemaker</option>
                    <option value="patron">Patron</option>
                  </select>
                  <button
                    type="button"
                    onClick={() =>
                      downloadCsv(
                        "memberships.csv",
                        data.memberships as unknown as Record<string, unknown>[]
                      )
                    }
                    className="inline-flex items-center gap-1 bg-[#B52C2C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Export CSV
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[#666666]">
                      <th className="py-2">Member ID</th>
                      <th className="py-2">Name</th>
                      <th className="py-2">Plan</th>
                      <th className="py-2">Payment</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEF]">
                    {data.memberships
                      .filter(
                        (m) =>
                          (memberFilter === "all" || m.planId === memberFilter) &&
                          (!q ||
                            m.fullName.toLowerCase().includes(q) ||
                            m.memberId.toLowerCase().includes(q))
                      )
                      .map((m) => (
                        <tr key={m.id}>
                          <td className="py-2.5 font-bold">{m.memberId}</td>
                          <td className="py-2.5">
                            <div>{m.fullName}</div>
                            <div className="text-[#666666]">{m.email}</div>
                          </td>
                          <td className="py-2.5">
                            {m.planName} ({m.billingCycle})
                          </td>
                          <td className="py-2.5 capitalize">{m.paymentStatus}</td>
                          <td className="py-2.5">
                            <select
                              value={m.membershipStatus}
                              onChange={async (e) => {
                                await apiFetch("/api/memberships", {
                                  method: "PATCH",
                                  headers: { "Content-Type": "application/json" },
                                  body: JSON.stringify({
                                    id: m.id,
                                    membershipStatus: e.target.value,
                                  }),
                                });
                                notify("Membership status updated");
                                await fetchOverview();
                              }}
                              className="border border-[#E5E5E5] rounded px-2 py-1 text-xs bg-white"
                            >
                              <option value="active">Active</option>
                              <option value="pending">Pending</option>
                              <option value="paused">Paused</option>
                              <option value="cancelled">Cancelled</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 5. DONATIONS */}
          {section === "donations" && (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">Donations ({data.donations.length})</h2>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "donations-report.csv",
                      data.donations as unknown as Record<string, unknown>[]
                    )
                  }
                  className="inline-flex items-center gap-1 bg-[#B52C2C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Report
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[#666666]">
                      <th className="py-2">Receipt ID</th>
                      <th className="py-2">Donor</th>
                      <th className="py-2">Campaign</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Method</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEF]">
                    {data.donations.map((d) => (
                      <tr key={d.id}>
                        <td className="py-2.5 font-bold">{d.receiptId}</td>
                        <td className="py-2.5">{d.donorName}</td>
                        <td className="py-2.5">{d.campaignTitle}</td>
                        <td className="py-2.5 font-semibold">
                          ₹{d.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-2.5 uppercase">{d.paymentMethod}</td>
                        <td className="py-2.5 capitalize">{d.paymentStatus}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 6. VOLUNTEERS */}
          {section === "volunteers" && (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-4">
              <h2 className="font-bold text-base">
                Volunteer Applications ({data.volunteers.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[#666666]">
                      <th className="py-2">Name</th>
                      <th className="py-2">Role</th>
                      <th className="py-2">City</th>
                      <th className="py-2">Availability</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEF]">
                    {data.volunteers.map((v) => (
                      <tr key={v.id}>
                        <td className="py-2.5">
                          <div className="font-bold">{v.fullName}</div>
                          <div className="text-[#666666]">{v.email}</div>
                        </td>
                        <td className="py-2.5">{v.opportunity}</td>
                        <td className="py-2.5">{v.city}</td>
                        <td className="py-2.5">{v.availability}</td>
                        <td className="py-2.5">
                          <select
                            value={v.status}
                            onChange={async (e) => {
                              await apiFetch("/api/volunteers", {
                                method: "PATCH",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({ id: v.id, status: e.target.value }),
                              });
                              notify("Volunteer status updated");
                              await fetchOverview();
                            }}
                            className="border border-[#E5E5E5] rounded px-2 py-1 text-xs bg-white"
                          >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="active">Active</option>
                            <option value="archived">Archived</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 7. GALLERY */}
          {section === "gallery" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await apiFetch("/api/gallery", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(galleryForm),
                  });
                  if (res.ok) {
                    notify("Gallery item added");
                    setGalleryForm({
                      title: "",
                      type: "photo",
                      category: "Education",
                      album: "Community Drives",
                      location: "Odisha",
                      mediaUrl: "/images/hero-community.jpg",
                      description: "",
                    });
                    await fetchOverview();
                  }
                }}
                className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3"
              >
                <h2 className="font-bold text-base">Upload Photo / Video Story</h2>
                <input
                  type="text"
                  required
                  value={galleryForm.title}
                  onChange={(e) => setGalleryForm({ ...galleryForm, title: e.target.value })}
                  placeholder="Title *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={galleryForm.type}
                    onChange={(e) =>
                      setGalleryForm({
                        ...galleryForm,
                        type: e.target.value as "photo" | "video",
                      })
                    }
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option value="photo">Photo</option>
                    <option value="video">Video</option>
                  </select>
                  <select
                    value={galleryForm.category}
                    onChange={(e) =>
                      setGalleryForm({ ...galleryForm, category: e.target.value })
                    }
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm bg-white"
                  >
                    <option>Education</option>
                    <option>Healthcare</option>
                    <option>Women Empowerment</option>
                    <option>Community Events</option>
                    <option>Relief Drives</option>
                  </select>
                </div>
                <input
                  type="text"
                  value={galleryForm.album}
                  onChange={(e) => setGalleryForm({ ...galleryForm, album: e.target.value })}
                  placeholder="Album Name"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    required
                    value={galleryForm.mediaUrl}
                    onChange={(e) =>
                      setGalleryForm({ ...galleryForm, mediaUrl: e.target.value })
                    }
                    placeholder="Media URL *"
                    className="flex-1 border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 bg-[#FCE4E4] text-[#650F13] text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*,video/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f)
                          uploadFile(f, (url) =>
                            setGalleryForm((p) => ({ ...p, mediaUrl: url }))
                          );
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#B52C2C] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  Add to Gallery
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {data.gallery.map((g) => (
                  <div
                    key={g.id}
                    className="border border-[#E5E5E5] rounded-xl overflow-hidden flex flex-col justify-between"
                  >
                    <img
                      src={g.thumbnailUrl || g.mediaUrl}
                      alt={g.title}
                      className="w-full h-32 object-cover"
                    />
                    <div className="p-3 flex items-center justify-between text-xs">
                      <div>
                        <div className="font-bold">{g.title}</div>
                        <div className="text-[#666666]">
                          {g.category} • {g.type}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/gallery?id=${g.id}`, { method: "DELETE" });
                          notify("Gallery item removed");
                          await fetchOverview();
                        }}
                        className="text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 8. CAMPAIGNS */}
          {section === "campaigns" && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const method = campaignForm.id ? "PATCH" : "POST";
                  const res = await apiFetch("/api/campaigns", {
                    method,
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      ...campaignForm,
                      targetAmount: Number(campaignForm.targetAmount),
                      raisedAmount: Number(campaignForm.raisedAmount),
                    }),
                  });
                  if (res.ok) {
                    notify(campaignForm.id ? "Campaign updated" : "Campaign created");
                    setCampaignForm({
                      id: "",
                      title: "",
                      cause: "Education",
                      targetAmount: "500000",
                      raisedAmount: "0",
                      shortDescription: "",
                      image: "/images/hero-classroom.jpg",
                    });
                    await fetchOverview();
                  }
                }}
                className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3"
              >
                <h2 className="font-bold text-base">
                  {campaignForm.id ? "Edit Campaign" : "Create Campaign"}
                </h2>
                <input
                  type="text"
                  required
                  value={campaignForm.title}
                  onChange={(e) =>
                    setCampaignForm({ ...campaignForm, title: e.target.value })
                  }
                  placeholder="Campaign Title *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <select
                  value={campaignForm.cause}
                  onChange={(e) =>
                    setCampaignForm({ ...campaignForm, cause: e.target.value })
                  }
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm bg-white"
                >
                  <option>Education</option>
                  <option>Healthcare</option>
                  <option>Women Empowerment</option>
                  <option>Child Nutrition</option>
                  <option>Disaster Relief</option>
                </select>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="number"
                    required
                    value={campaignForm.targetAmount}
                    onChange={(e) =>
                      setCampaignForm({ ...campaignForm, targetAmount: e.target.value })
                    }
                    placeholder="Target INR"
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                  />
                  <input
                    type="number"
                    value={campaignForm.raisedAmount}
                    onChange={(e) =>
                      setCampaignForm({ ...campaignForm, raisedAmount: e.target.value })
                    }
                    placeholder="Raised INR"
                    className="border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                  />
                </div>
                <textarea
                  rows={2}
                  value={campaignForm.shortDescription}
                  onChange={(e) =>
                    setCampaignForm({ ...campaignForm, shortDescription: e.target.value })
                  }
                  placeholder="Short description"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                />
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={campaignForm.image}
                    onChange={(e) =>
                      setCampaignForm({ ...campaignForm, image: e.target.value })
                    }
                    placeholder="Campaign Image URL"
                    className="flex-1 border border-[#E5E5E5] rounded-lg px-3 py-2 text-xs"
                  />
                  <label className="inline-flex items-center gap-1 bg-[#FCE4E4] text-[#650F13] text-xs font-semibold px-3 py-2 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f)
                          uploadFile(f, (url) =>
                            setCampaignForm((p) => ({ ...p, image: url }))
                          );
                      }}
                    />
                  </label>
                </div>
                <button
                  type="submit"
                  className="w-full bg-[#B52C2C] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  Save Campaign
                </button>
              </form>

              <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] p-5 divide-y divide-[#F1EFEF]">
                {data.campaigns.map((c) => (
                  <div
                    key={c.id}
                    className="py-3 flex items-center justify-between gap-3 text-xs"
                  >
                    <div>
                      <div className="font-bold text-sm">{c.title}</div>
                      <div className="text-[#666666]">
                        {c.cause} • Raised ₹{c.raisedAmount.toLocaleString("en-IN")} / ₹
                        {c.targetAmount.toLocaleString("en-IN")}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setCampaignForm({
                            id: c.id,
                            title: c.title,
                            cause: c.cause,
                            targetAmount: String(c.targetAmount),
                            raisedAmount: String(c.raisedAmount),
                            shortDescription: c.shortDescription,
                            image: c.image,
                          })
                        }
                        className="text-[#B52C2C] font-semibold cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          await apiFetch(`/api/campaigns?id=${c.id}`, { method: "DELETE" });
                          notify("Campaign deleted");
                          await fetchOverview();
                        }}
                        className="text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 9. NEWSLETTER */}
          {section === "newsletter" && (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-bold text-base">
                  Newsletter Subscribers ({data.newsletter.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    downloadCsv(
                      "newsletter-subscribers.csv",
                      data.newsletter as unknown as Record<string, unknown>[]
                    )
                  }
                  className="inline-flex items-center gap-1 bg-[#B52C2C] text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export CSV
                </button>
              </div>
              <div className="divide-y divide-[#F1EFEF] text-xs">
                {data.newsletter.map((n) => (
                  <div key={n.id} className="py-2.5 flex items-center justify-between">
                    <span>{n.email}</span>
                    <button
                      type="button"
                      onClick={async () => {
                        await apiFetch(`/api/newsletter?id=${n.id}`, { method: "DELETE" });
                        notify("Subscriber removed");
                        await fetchOverview();
                      }}
                      className="text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 10. ENQUIRIES & CSR */}
          {section === "enquiries" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3">
                <h2 className="font-bold text-base">
                  Contact Enquiries ({data.enquiries.length})
                </h2>
                <div className="divide-y divide-[#F1EFEF] text-xs">
                  {data.enquiries.map((ce) => (
                    <div key={ce.id} className="py-3 space-y-1">
                      <div className="flex justify-between font-bold">
                        <span>
                          {ce.fullName} — {ce.subject}
                        </span>
                        <select
                          value={ce.status}
                          onChange={async (e) => {
                            await apiFetch("/api/contact", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: ce.id, status: e.target.value }),
                            });
                            notify("Enquiry updated");
                            await fetchOverview();
                          }}
                          className="border border-[#E5E5E5] rounded px-2 py-0.5 bg-white"
                        >
                          <option value="new">New</option>
                          <option value="in-review">In Review</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                      <p className="text-[#666666]">{ce.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-3">
                <h2 className="font-bold text-base flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#B52C2C]" />
                  CSR Partnership Inquiries ({data.csrInquiries.length})
                </h2>
                <div className="divide-y divide-[#F1EFEF] text-xs">
                  {data.csrInquiries.map((ci) => (
                    <div key={ci.id} className="py-3 space-y-1">
                      <div className="flex justify-between items-center font-bold">
                        <span>
                          {ci.companyName} ({ci.budgetRange})
                        </span>
                        <select
                          value={ci.status}
                          onChange={async (e) => {
                            await apiFetch("/api/csr", {
                              method: "PATCH",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ id: ci.id, status: e.target.value }),
                            });
                            notify("CSR inquiry status updated");
                            await fetchOverview();
                          }}
                          className="border border-[#E5E5E5] rounded px-2 py-0.5 bg-white font-normal"
                        >
                          <option value="new">New</option>
                          <option value="contacted">Contacted</option>
                          <option value="partnered">Partnered</option>
                        </select>
                      </div>
                      <div className="text-[#666666]">
                        {ci.contactName} • {ci.workEmail} • {ci.focusArea}
                      </div>
                      <p className="text-[#444444]">{ci.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 11. TRANSACTIONS */}
          {section === "transactions" && (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-5 space-y-4">
              <h2 className="font-bold text-base">
                Payment Transactions Log ({data.transactions.length})
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#E5E5E5] text-[#666666]">
                      <th className="py-2">Txn Ref</th>
                      <th className="py-2">Order ID</th>
                      <th className="py-2">Payer</th>
                      <th className="py-2">Amount</th>
                      <th className="py-2">Verified</th>
                      <th className="py-2">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F1EFEF]">
                    {data.transactions.map((t) => (
                      <tr key={t.id}>
                        <td className="py-2.5 font-bold">{t.txnRef}</td>
                        <td className="py-2.5 font-mono">{t.razorpayOrderId}</td>
                        <td className="py-2.5">{t.payerName}</td>
                        <td className="py-2.5 font-semibold">
                          ₹{t.amount.toLocaleString("en-IN")}
                        </td>
                        <td className="py-2.5">{t.verified ? "HMAC Verified" : "Pending"}</td>
                        <td className="py-2.5 capitalize">{t.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* 12. SETTINGS */}
          {section === "settings" && settingsDraft && (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await apiFetch("/api/settings", {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify(settingsDraft),
                });
                if (res.ok) {
                  notify("Website settings saved");
                  await fetchOverview();
                } else {
                  notify("Only Super Admin can update global settings");
                }
              }}
              className="bg-white rounded-xl border border-[#E5E5E5] p-6 max-w-2xl space-y-4"
            >
              <h2 className="font-bold text-base">Global Website Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                {(
                  [
                    ["phone", "Contact Phone"],
                    ["email", "Contact Email"],
                    ["address", "Office Address"],
                    ["taxExemptionBadge", "Header Badge"],
                    ["livesImpacted", "Lives Impacted Stat"],
                    ["villagesReached", "Villages Reached Stat"],
                    ["activeProjects", "Active Projects Stat"],
                    ["fundsToPrograms", "Funds to Programs %"],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key}>
                    <label className="block font-semibold text-[#171717] mb-1">
                      {label}
                    </label>
                    <input
                      type="text"
                      value={settingsDraft[key]}
                      onChange={(e) =>
                        setSettingsDraft({ ...settingsDraft, [key]: e.target.value })
                      }
                      className="w-full border border-[#E5E5E5] rounded-lg px-3 py-2 text-sm"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                className="bg-[#B52C2C] text-white text-sm font-semibold px-5 py-2.5 rounded-lg cursor-pointer"
              >
                Save Website Settings
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
}
