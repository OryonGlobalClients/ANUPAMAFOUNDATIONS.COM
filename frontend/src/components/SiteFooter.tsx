import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { apiFetch } from "@/lib/api";
import {
  CheckCircle2,
  ExternalLink,
  Facebook,
  Gift,
  Heart,
  Instagram,
  Link2,
  Linkedin,
  MapPin,
  Pencil,
  Youtube,
} from "lucide-react";
import { BrandLogo } from "./BrandLogo";

export function SiteFooter() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(
    null
  );
  const [qrDataUrl, setQrDataUrl] = useState<string>("");

  const upiId = import.meta.env.VITE_FOUNDATION_UPI_ID || "anupamafoundation@sbi";
  const upiName = import.meta.env.VITE_FOUNDATION_UPI_NAME || "Anupama Foundation";

  useEffect(() => {
    const upiUri = `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(
      upiName
    )}&cu=INR`;
    QRCode.toDataURL(upiUri, { width: 140, margin: 1 })
      .then(setQrDataUrl)
      .catch(() => {});
  }, [upiId, upiName]);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setStatusMsg({ type: "err", text: "Please enter a valid email address." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMsg({ type: "err", text: data.error || "Subscription failed." });
      } else {
        setStatusMsg({ type: "ok", text: data.message });
        setEmail("");
      }
    } catch {
      setStatusMsg({ type: "err", text: "Network error. Please try again." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <footer className="mt-16">
      {/* Corporate Partners & Newsletter Pre-Footer */}
      <div className="bg-white border-t border-[#E5E5E5] py-8">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          {/* Corporate Partners */}
          <div className="lg:col-span-6">
            <h3 className="text-lg font-bold text-[#171717] mb-4">Corporate Partners</h3>
            <div className="flex flex-wrap items-center gap-6 sm:gap-8 text-[#666666]">
              <div className="flex items-center gap-1.5 font-semibold text-sm tracking-tight opacity-80">
                <span className="w-5 h-5 rounded-full bg-[#171717] text-white text-[11px] flex items-center justify-center font-bold">
                  C
                </span>
                <span>Kalinga Corp</span>
              </div>
              <div className="font-extrabold text-xl tracking-widest text-[#444444] font-serif">
                IBM
              </div>
              <div className="leading-tight">
                <div className="font-extrabold text-base tracking-wider text-[#333333]">TATA</div>
                <div className="text-[9px] tracking-[0.2em] uppercase font-semibold">PARTNERS</div>
              </div>
              <div className="flex items-center gap-1.5 font-bold text-xs tracking-wider uppercase text-[#444444]">
                <span className="text-base font-black text-[#650F13]">▲</span>
                <span>Vannusan CSR</span>
              </div>
            </div>
          </div>

          {/* Subscribe to Our Newsletter */}
          <div className="lg:col-span-6 bg-[#FCE4E4] rounded-xl p-5 sm:p-6">
            <h3 className="text-base sm:text-lg font-bold text-[#171717] mb-3">
              Subscribe to Our Newsletter
            </h3>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for newsletter"
                className="flex-1 bg-white border border-[#E5E5E5] rounded-lg px-4 py-2.5 text-sm text-[#171717] placeholder:text-[#888888] focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
              />
              <button
                type="submit"
                disabled={submitting}
                className="bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-semibold text-sm px-6 py-2.5 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                {submitting ? "Subscribing..." : "Subscribe"}
              </button>
            </form>
            {statusMsg && (
              <p
                className={`mt-2 text-xs flex items-center gap-1.5 font-medium ${
                  statusMsg.type === "ok" ? "text-[#166534]" : "text-[#B52C2C]"
                }`}
              >
                {statusMsg.type === "ok" && <CheckCircle2 className="w-3.5 h-3.5" />}
                {statusMsg.text}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Main 5-Column Dark Maroon Footer */}
      <div className="bg-[#650F13] text-white py-12">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 items-start">
          {/* Column 1: Foundation Info & Contact */}
          <div className="lg:col-span-3 space-y-4">
            <div className="space-y-1">
              <BrandLogo variant="white" />
              <p className="text-xs italic text-[#FCE4E4] pt-1">
                &ldquo;Empowering Lives, Transforming Communities&rdquo;
              </p>
            </div>

            <div className="border-t border-white/15 pt-3 space-y-3 text-xs text-white/85 leading-relaxed">
              <p>
                We serve with compassion to educate children, deliver primary healthcare, and
                nurture self-reliant rural communities.
              </p>
              <p>
                Saheed Nagar, Bhubaneswar, Khordha, Odisha – 751007
              </p>
              <p className="font-semibold text-white">
                Helpline –{" "}
                <a href="tel:+919878543210" className="hover:underline">
                  +91 98785 43210
                </a>
                <br />
                <a
                  href="mailto:contact@anupamafoundation.org"
                  className="font-normal text-white/90 hover:text-white break-all"
                >
                  contact@anupamafoundation.org
                </a>
              </p>
              <p className="text-[11px] text-white/70">
                80G: 10225326 • 12AB: 22936239 • CSR-1: GG23628
              </p>
            </div>
          </div>

          {/* Column 2: Quick Links (Two Sub-Columns) */}
          <div className="lg:col-span-3 space-y-4">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FCE4E4]">
              <Link2 className="w-4 h-4" />
              <span>Quick Links</span>
            </h4>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 text-xs sm:text-[13px] text-white/85">
              <Link to="/about" className="hover:text-white transition-colors">
                ▸ About Us
              </Link>
              <Link to="/events" className="hover:text-white transition-colors">
                ▸ Events
              </Link>
              <Link to="/gallery" className="hover:text-white transition-colors">
                ▸ Our Gallery
              </Link>
              <Link to="/campaigns" className="hover:text-white transition-colors">
                ▸ Our Campaigns
              </Link>
              <Link to="/blog" className="hover:text-white transition-colors">
                ▸ Blogs
              </Link>
              <Link to="/contact" className="hover:text-white transition-colors">
                ▸ Contact Us
              </Link>
              <Link to="/volunteer" className="hover:text-white transition-colors">
                ▸ Volunteer With Us
              </Link>
              <Link to="/csr" className="hover:text-white transition-colors">
                ▸ CSR
              </Link>
              <Link
                to="/donate"
                className="inline-flex items-center gap-1.5 text-[#FCE4E4] hover:text-white font-semibold transition-colors"
              >
                <Heart className="w-3.5 h-3.5" />
                <span>Support Our Cause</span>
              </Link>
              <Link to="/transparency" className="hover:text-white transition-colors">
                ▸ Transparency
              </Link>
            </div>
          </div>

          {/* Column 3: Donate Us (QR + Payment Details) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FCE4E4]">
              <Gift className="w-4 h-4" />
              <span>Donate Us</span>
            </h4>
            <div className="bg-white rounded-xl p-2.5 w-32 shadow-sm text-center">
              {qrDataUrl ? (
                <img
                  src={qrDataUrl}
                  alt="Anupama Foundation UPI Donation QR"
                  className="w-28 h-28 mx-auto"
                />
              ) : (
                <div className="w-28 h-28 bg-[#F7F6F5] rounded" />
              )}
              <div className="text-[9px] font-semibold text-[#650F13] mt-1 truncate">
                {upiId}
              </div>
            </div>
            <p className="text-[11px] font-semibold text-[#FCE4E4]">
              Scan Here | UPI Payments
            </p>
            <div className="space-y-1 text-[11px] text-white/85">
              <div>
                <strong className="text-white">UPI ID</strong> – {upiId}
              </div>
              <div>
                <strong className="text-white">Trust Reg.</strong> – #10672629
              </div>
              <div>
                <strong className="text-white">80G Reg.</strong> – #10225326
              </div>
              <div>
                <strong className="text-white">Name</strong> – {upiName}
              </div>
            </div>
          </div>

          {/* Column 4: Find Us (Embedded Map Card) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FCE4E4]">
              <MapPin className="w-4 h-4" />
              <span>Find Us</span>
            </h4>
            <div className="bg-white rounded-xl overflow-hidden shadow-sm border border-white/20">
              <div className="h-28 w-full bg-[#EFECE9]">
                <iframe
                  title="Anupama Foundation Office Map"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=85.81%2C20.27%2C85.87%2C20.31&layer=mapnik&marker=20.2906%2C85.8436"
                  className="w-full h-full border-0"
                  loading="lazy"
                />
              </div>
              <a
                href="https://maps.google.com/?q=Saheed+Nagar+Bhubaneswar+Odisha+751007"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-1 py-2 px-2 text-[11px] font-semibold text-[#171717] hover:text-[#B52C2C] bg-white transition-colors"
              >
                <span>View on Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Column 5: Stay Connected */}
          <div className="lg:col-span-2 space-y-4">
            <h4 className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#FCE4E4]">
              <Heart className="w-4 h-4" />
              <span>Stay Connected</span>
            </h4>
            <div className="flex items-center gap-2.5">
              {[
                { Icon: Facebook, label: "Facebook", href: "https://facebook.com" },
                { Icon: Instagram, label: "Instagram", href: "https://instagram.com" },
                { Icon: Youtube, label: "YouTube", href: "https://youtube.com" },
                { Icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
              ].map(({ Icon, label, href }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="w-9 h-9 rounded-full border border-white/30 text-white flex items-center justify-center hover:bg-white hover:text-[#650F13] transition-colors"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            <div>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 text-xs font-semibold text-white/90 hover:text-[#FCE4E4] transition-colors"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Drop A Review</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="bg-[#520B0E] text-white/80 text-xs py-3.5 border-t border-white/15">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-2 text-center">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link to="/legal#privacy" className="hover:text-white transition-colors">
              Privacy Policy
            </Link>
            <span className="text-white/30">|</span>
            <Link to="/legal#refund" className="hover:text-white transition-colors">
              Returns &amp; Refund Policy
            </Link>
            <span className="text-white/30">|</span>
            <Link to="/legal#terms" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </Link>
          </div>

          <div className="text-[#FCE4E4] font-medium tracking-wide">
            || सेवा परमो धर्मः ||
          </div>

          <div className="flex items-center gap-3">
            <span>© 2026 Anupama Foundation. All Rights Reserved.</span>
            <Link to="/admin" className="text-white/60 hover:text-white transition-colors">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
