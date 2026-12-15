import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Mail, Menu, Phone, ShieldCheck, UserCheck, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Campaigns", href: "/campaigns" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Gallery", href: "/gallery" },
  { label: "CSR", href: "/csr" },
  { label: "Volunteer", href: "/volunteer" },
  { label: "Contact", href: "/contact" },
];

export function SiteHeader() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header className="w-full sticky top-0 z-50 shadow-xs">
      {/* Top Dark Maroon Utility Bar */}
      <div className="bg-[#650F13] text-white text-xs">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <a
              href="tel:+919878543210"
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#FCE4E4]" />
              <span>+91 98785 43210</span>
            </a>
            <a
              href="mailto:contact@anupamafoundation.org"
              className="inline-flex items-center gap-1.5 text-white/95 hover:text-white transition-colors"
            >
              <Mail className="w-3.5 h-3.5 text-[#FCE4E4]" />
              <span>contact@anupamafoundation.org</span>
            </a>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/membership"
              className="hidden sm:inline-flex items-center gap-1 text-white/90 hover:text-white transition-colors font-medium"
            >
              Membership
            </Link>
            <span className="hidden sm:inline text-white/30">|</span>
            <Link
              to="/portal"
              className="hidden sm:inline-flex items-center gap-1 text-white/90 hover:text-white transition-colors font-medium"
            >
              <UserCheck className="w-3.5 h-3.5" />
              Donor Portal
            </Link>
            <Link
              to="/transparency"
              className="inline-flex items-center gap-1.5 bg-white text-[#650F13] font-semibold px-3 py-1 rounded-full text-[11px] hover:bg-[#FCE4E4] transition-colors"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-[#B52C2C]" />
              80G Tax Exempt
            </Link>
          </div>
        </div>
      </div>

      {/* Main White Navigation Bar */}
      <div className="bg-white border-b border-[#E5E5E5]">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link to="/" className="shrink-0" aria-label="Anupama Foundation Home">
            <BrandLogo />
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-1 xl:gap-1.5" aria-label="Main navigation">
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`px-2.5 py-1.5 rounded-md text-[13.5px] font-medium transition-all ${
                    active
                      ? "text-[#B52C2C] bg-[#FCE4E4]/70 font-semibold"
                      : "text-[#171717] hover:text-[#B52C2C] hover:bg-[#FCE4E4]/40"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <Link
              to="/donate"
              className="ml-2 inline-flex items-center justify-center bg-[#B52C2C] hover:bg-[#992222] text-white text-[13.5px] font-semibold px-4 py-2 rounded-lg shadow-xs transition-all hover:shadow-sm"
            >
              Donate Now
            </Link>
          </nav>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2">
            <Link
              to="/donate"
              className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-3.5 py-2 rounded-lg"
            >
              Donate Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2 rounded-lg border border-[#E5E5E5] text-[#171717] hover:bg-[#FCE4E4]/50"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-white border-b border-[#E5E5E5] overflow-hidden"
          >
            <div className="max-w-[1200px] mx-auto px-4 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? "bg-[#FCE4E4] text-[#B52C2C] font-semibold"
                        : "text-[#171717] hover:bg-[#F7F6F5]"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="grid grid-cols-2 gap-2 pt-3 mt-2 border-t border-[#E5E5E5]">
                <Link
                  to="/membership"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-lg border border-[#B52C2C] text-[#B52C2C] text-sm font-semibold"
                >
                  Membership
                </Link>
                <Link
                  to="/transparency"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2.5 rounded-lg border border-[#E5E5E5] text-[#171717] text-sm font-semibold"
                >
                  Transparency
                </Link>
              </div>
              <div className="grid grid-cols-2 gap-2 pt-2">
                <Link
                  to="/portal"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-lg bg-[#F7F6F5] text-xs font-medium text-[#171717]"
                >
                  Donor Portal
                </Link>
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="text-center py-2 rounded-lg bg-[#F7F6F5] text-xs font-medium text-[#171717]"
                >
                  Admin Console
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
