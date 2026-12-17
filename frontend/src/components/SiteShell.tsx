import React, { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { SiteHeader } from "./SiteHeader";
import { SiteFooter } from "./SiteFooter";
import { WhatsAppButton } from "./WhatsAppButton";

const CARD_SELECTOR = [
  '[class*="rounded-2xl"][class*="border"]',
  '[class*="rounded-2xl"][class*="shadow"]',
  '[class*="rounded-3xl"][class*="border"]',
  '[class*="rounded-3xl"][class*="shadow"]',
  '[class*="rounded-xl"][class*="border"]',
  '[class*="rounded-xl"][class*="shadow"]',
].join(", ");

const SPLIT_GRID_SELECTOR =
  'section[class*="lg:grid-cols-12"], section[class*="lg:grid-cols-2"], div[class*="lg:grid-cols-12"], div[class*="lg:grid-cols-2"]';

const FLOAT_CLASS_SELECTOR =
  ".scroll-float-item, .scroll-float-left, .scroll-float-right";

const ALLOWED_TAGS = new Set(["ARTICLE", "DIV", "A", "LI"]);

function isFloatEligible(el: HTMLElement): boolean {
  if (!ALLOWED_TAGS.has(el.tagName)) return false;
  if (el.dataset.scrollFloatBound === "true") return false;
  if (el.closest(".fixed, [role='dialog'], [data-no-float]")) return false;
  const rect = el.getBoundingClientRect();
  if (rect.height < 64 || rect.width < 120) return false;
  return true;
}

export function SiteShell({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const root = mainRef.current;
    if (!root) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const syncVisibility = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;
      const items = root.querySelectorAll<HTMLElement>(FLOAT_CLASS_SELECTOR);
      items.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh - 30 && rect.bottom >= 30) {
          el.classList.add("scroll-float-visible");
        } else if (rect.top > vh + 90 || rect.bottom < -90) {
          el.classList.remove("scroll-float-visible");
        }
      });
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        for (const entry of entries) {
          const target = entry.target as HTMLElement;
          if (entry.isIntersecting) {
            target.classList.add("scroll-float-visible");
          } else {
            const rect = entry.boundingClientRect;
            if (rect.top > vh + 90 || rect.bottom < -90) {
              target.classList.remove("scroll-float-visible");
            }
          }
        }
      },
      {
        threshold: 0.04,
        rootMargin: "0px 0px -30px 0px",
      }
    );

    const registerElements = () => {
      const vh = window.innerHeight || document.documentElement.clientHeight;

      // 1. Opposing horizontal reveals on 2-column split sections (Airpay style)
      const splitGrids = root.querySelectorAll<HTMLElement>(SPLIT_GRID_SELECTOR);
      splitGrids.forEach((grid) => {
        if (grid.closest(".fixed, [role='dialog'], [data-no-float]")) return;
        const childrenEls = Array.from(grid.children).filter(
          (c): c is HTMLElement => c instanceof HTMLElement
        );
        if (childrenEls.length !== 2) return;

        childrenEls.forEach((col, idx) => {
          if (col.dataset.scrollFloatBound === "true") return;
          if (col.closest(FLOAT_CLASS_SELECTOR)) return;
          const rect = col.getBoundingClientRect();
          if (rect.height < 64 || rect.width < 120) return;

          col.dataset.scrollFloatBound = "true";
          col.style.setProperty("--float-delay", `${idx === 0 ? 80 : 180}ms`);
          col.classList.add(idx === 0 ? "scroll-float-left" : "scroll-float-right");

          if (rect.top <= vh - 30 && rect.bottom >= 30) {
            requestAnimationFrame(() => col.classList.add("scroll-float-visible"));
          }
          observer.observe(col);
        });
      });

      // 2. Staggered fade-up + ease-out-back on cards
      const candidates = root.querySelectorAll<HTMLElement>(CARD_SELECTOR);
      const parentCounts = new WeakMap<HTMLElement, number>();

      candidates.forEach((el) => {
        if (!isFloatEligible(el)) return;
        if (el.parentElement?.closest(FLOAT_CLASS_SELECTOR)) return;

        const parent = el.parentElement;
        const siblingIndex = parent ? parentCounts.get(parent) ?? 0 : 0;
        if (parent) {
          parentCounts.set(parent, siblingIndex + 1);
        }

        const delayMs = Math.min(siblingIndex, 5) * 90;
        el.dataset.scrollFloatBound = "true";
        el.style.setProperty("--float-delay", `${delayMs}ms`);
        el.classList.add("scroll-float-item");

        const rect = el.getBoundingClientRect();
        if (rect.top <= vh - 30 && rect.bottom >= 30) {
          requestAnimationFrame(() => {
            el.classList.add("scroll-float-visible");
          });
        }
        observer.observe(el);
      });

      // 3. Cursor-tracking flair on primary CTA buttons (excluding absolute/fixed/no-float controls)
      const ctaButtons = root.querySelectorAll<HTMLElement>(
        'a[class*="bg-[#B52C2C]"], button[class*="bg-[#B52C2C]"]'
      );
      ctaButtons.forEach((btn) => {
        if (
          btn.closest("[data-no-float]") ||
          btn.classList.contains("absolute") ||
          btn.classList.contains("fixed")
        ) {
          return;
        }
        if (!btn.classList.contains("airpay-btn")) {
          btn.classList.add("airpay-btn");
        }
      });
    };

    const handlePointerMove = (e: PointerEvent) => {
      const target = (e.target as HTMLElement | null)?.closest<HTMLElement>(
        ".airpay-btn"
      );
      if (!target) return;
      const rect = target.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const xPct = ((e.clientX - rect.left) / rect.width) * 100;
      const yPct = ((e.clientY - rect.top) / rect.height) * 100;
      target.style.setProperty("--flair-x", `${xPct.toFixed(1)}%`);
      target.style.setProperty("--flair-y", `${yPct.toFixed(1)}%`);
    };

    registerElements();
    const rafId = requestAnimationFrame(syncVisibility);

    const mutationObserver = new MutationObserver(() => {
      registerElements();
      syncVisibility();
    });
    mutationObserver.observe(root, { childList: true, subtree: true });

    window.addEventListener("scroll", syncVisibility, { passive: true });
    window.addEventListener("resize", syncVisibility, { passive: true });
    root.addEventListener("pointermove", handlePointerMove, { passive: true });
    root.addEventListener("pointerenter", handlePointerMove, true);

    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
      mutationObserver.disconnect();
      window.removeEventListener("scroll", syncVisibility);
      window.removeEventListener("resize", syncVisibility);
      root.removeEventListener("pointermove", handlePointerMove);
      root.removeEventListener("pointerenter", handlePointerMove, true);
    };
  }, [pathname]);

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[#171717]">
      <SiteHeader />
      <main ref={mainRef} className="flex-1">
        <motion.div
          key={pathname}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      </main>
      <SiteFooter />
      <WhatsAppButton />
    </div>
  );
}
