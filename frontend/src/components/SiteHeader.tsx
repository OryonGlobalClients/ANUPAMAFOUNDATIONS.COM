import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronDown, Menu, ShieldCheck, UserCheck, Users, X } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { BrandLogo } from "./BrandLogo";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about", hasDropdown: true },
  { label: "Campaigns", href: "/campaigns" },
  { label: "Events", href: "/events" },
  { label: "Blog", href: "/blog" },
  { label: "Gallery", href: "/gallery" },
  { label: "CSR", href: "/csr" },
  { label: "Volunteer", href: "/volunteer" },
  { label: "Contact", href: "/contact" },
];

const ABOUT_SUBLINKS = [
  { label: "About Us", href: "/about", icon: null },
  { label: "Membership", href: "/membership", icon: Users },
  { label: "Donor Portal", href: "/portal", icon: UserCheck },
  { label: "80G Tax Exempt", href: "/transparency", icon: ShieldCheck },
];

function RollingLabel({ label }: { label: string }) {
  return (
    <span className="relative inline-flex flex-col overflow-hidden h-[1.35em] leading-[1.35em] align-middle">
      <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
        {label}
      </span>
      <span
        aria-hidden="true"
        className="block absolute left-0 top-0 w-full translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 text-[#B52C2C]"
      >
        {label}
      </span>
    </span>
  );
}

export function SiteHeader() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    setAboutOpen(false);
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled((window.scrollY || window.pageYOffset || 0) > 12);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/about") {
      return ABOUT_SUBLINKS.some(
        (sub) => pathname === sub.href || pathname.startsWith(`${sub.href}/`)
      );
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <header
      className={`w-full sticky top-0 z-50 transition-shadow duration-300 ${
        scrolled
          ? "shadow-[0_8px_28px_-8px_rgba(181,44,44,0.22)]"
          : "shadow-[0_4px_16px_-6px_rgba(181,44,44,0.12)]"
      }`}
    >
      {/* Main Light-Red Gradient Navigation Bar */}
      <div className="bg-gradient-to-r from-[#FFF6F6] via-[#FCE4E4] to-[#FAD8D8] backdrop-blur-md border-b border-[#F3C4C4]">
        <div className="max-w-[1380px] mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-6">
          <Link to="/" className="shrink-0" aria-label="Anupama Foundation Home">
            <BrandLogo imgClassName="h-11 sm:h-12" />
          </Link>

          {/* Desktop Navigation */}
          <nav
            className="hidden lg:flex items-center gap-1.5 xl:gap-2"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map((item) => {
              const active = isActive(item.href);

              if (item.hasDropdown) {
                return (
                  <div
                    key={item.href}
                    className="relative"
                    onMouseEnter={() => setAboutOpen(true)}
                    onMouseLeave={() => setAboutOpen(false)}
                  >
                    <Link
                      to={item.href}
                      onClick={() => setAboutOpen(false)}
                      className={`group inline-flex items-center gap-1 px-3 py-2 rounded-lg text-[14px] font-medium transition-all duration-300 hover:bg-white/85 hover:shadow-[0_6px_18px_-4px_rgba(181,44,44,0.35)] ${
                        active
                          ? "text-[#B52C2C] bg-white/90 font-semibold shadow-[0_4px_14px_-4px_rgba(181,44,44,0.28)]"
                          : "text-[#171717]"
                      }`}
                    >
                      <RollingLabel label={item.label} />
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-200 group-hover:text-[#B52C2C] ${
                          aboutOpen ? "rotate-180" : ""
                        }`}
                      />
                    </Link>

                    <AnimatePresence>
                      {aboutOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.18, ease: "easeOut" }}
                          className="absolute left-0 top-full pt-2 w-56 z-50"
                        >
                          <div className="bg-white rounded-xl border border-[#F3C4C4] shadow-[0_12px_30px_-8px_rgba(181,44,44,0.25)] py-1.5 overflow-hidden">
                            {ABOUT_SUBLINKS.map((sub) => {
                              const subActive = pathname === sub.href;
                              const Icon = sub.icon;
                              return (
                                <Link
                                  key={sub.href}
                                  to={sub.href}
                                  onClick={() => setAboutOpen(false)}
                                  className={`group flex items-center gap-2.5 px-3.5 py-2.5 text-[13.5px] transition-all duration-200 hover:bg-[#FFF5F5] hover:shadow-[inset_3px_0_0_#B52C2C] ${
                                    subActive
                                      ? "bg-[#FCE4E4]/75 text-[#B52C2C] font-semibold"
                                      : "text-[#171717]"
                                  }`}
                                >
                                  {Icon ? (
                                    <Icon className="w-4 h-4 text-[#B52C2C] shrink-0" />
                                  ) : (
                                    <span className="w-4 h-4 inline-block shrink-0" />
                                  )}
                                  <RollingLabel label={sub.label} />
                                </Link>
                              );
                            })}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              }

              return (
                <Link
                  key={item.href}
                  to={item.href}
                  className={`group px-3 py-2 rounded-lg text-[14px] font-medium transition-all duration-300 hover:bg-white/85 hover:shadow-[0_6px_18px_-4px_rgba(181,44,44,0.35)] ${
                    active
                      ? "text-[#B52C2C] bg-white/90 font-semibold shadow-[0_4px_14px_-4px_rgba(181,44,44,0.28)]"
                      : "text-[#171717]"
                  }`}
                >
                  <RollingLabel label={item.label} />
                </Link>
              );
            })}
            <Link
              to="/donate"
              className="group ml-2 inline-flex items-center justify-center bg-[#B52C2C] hover:bg-[#992222] text-white text-[14px] font-semibold px-5 py-2.5 rounded-lg shadow-[0_6px_18px_-4px_rgba(181,44,44,0.45)] hover:shadow-[0_10px_24px_-4px_rgba(181,44,44,0.65)] transition-all duration-300"
            >
              <span className="relative inline-flex flex-col overflow-hidden h-[1.35em] leading-[1.35em]">
                <span className="block transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full">
                  Donate Now
                </span>
                <span
                  aria-hidden="true"
                  className="block absolute left-0 top-0 w-full translate-y-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0"
                >
                  Donate Now
                </span>
              </span>
            </Link>
          </nav>

          {/* Mobile Actions */}
          <div className="flex lg:hidden items-center gap-2.5">
            <Link
              to="/donate"
              className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-4 py-2.5 rounded-lg shadow-[0_4px_14px_-4px_rgba(181,44,44,0.45)]"
            >
              Donate Now
            </Link>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
              className="p-2.5 rounded-lg border border-[#F3C4C4] bg-white/80 text-[#171717] hover:bg-white hover:shadow-[0_4px_12px_-3px_rgba(181,44,44,0.3)] transition-all"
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
            className="lg:hidden bg-gradient-to-b from-[#FFF6F6] to-white border-b border-[#F3C4C4] overflow-hidden"
          >
            <div className="max-w-[1380px] mx-auto px-5 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((item) => {
                const active = isActive(item.href);
                if (item.hasDropdown) {
                  return (
                    <div key={item.href} className="space-y-1">
                      <Link
                        to={item.href}
                        onClick={() => setMobileOpen(false)}
                        className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                          active
                            ? "bg-white text-[#B52C2C] font-semibold shadow-xs"
                            : "text-[#171717] hover:bg-white/70"
                        }`}
                      >
                        {item.label}
                      </Link>
                      <div className="pl-4 flex flex-col gap-1 border-l-2 border-[#B52C2C]/30 ml-3">
                        {ABOUT_SUBLINKS.filter((s) => s.href !== "/about").map((sub) => {
                          const Icon = sub.icon;
                          const subActive = pathname === sub.href;
                          return (
                            <Link
                              key={sub.href}
                              to={sub.href}
                              onClick={() => setMobileOpen(false)}
                              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium ${
                                subActive
                                  ? "bg-white text-[#B52C2C] font-semibold shadow-xs"
                                  : "text-[#555555] hover:bg-white/70 hover:text-[#171717]"
                              }`}
                            >
                              {Icon && <Icon className="w-3.5 h-3.5 text-[#B52C2C]" />}
                              <span>{sub.label}</span>
                            </Link>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                return (
                  <Link
                    key={item.href}
                    to={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`px-3 py-2.5 rounded-lg text-sm font-medium ${
                      active
                        ? "bg-white text-[#B52C2C] font-semibold shadow-xs"
                        : "text-[#171717] hover:bg-white/70"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
              <div className="pt-2 mt-2 border-t border-[#F3C4C4]">
                <Link
                  to="/admin"
                  onClick={() => setMobileOpen(false)}
                  className="block text-center py-2 rounded-lg bg-white/80 text-xs font-medium text-[#171717] border border-[#F3C4C4]"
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
