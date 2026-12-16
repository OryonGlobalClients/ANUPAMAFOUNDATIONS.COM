import React, { useEffect, useRef, useState } from "react";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

/**
 * Airpay-inspired rolling odometer counter for impact statistics.
 * Each numeric character rolls smoothly through 0-9 into its final digit
 * when scrolled into view.
 */
export function RollingStatValue({ value }: { value: string }) {
  const containerRef = useRef<HTMLSpanElement | null>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      setTriggered(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  let digitCounter = 0;

  return (
    <span
      ref={containerRef}
      className="inline-flex items-baseline justify-center tabular-nums"
      aria-label={value}
    >
      {Array.from(value).map((char, idx) => {
        if (!/^\d$/.test(char)) {
          return (
            <span key={`sep-${idx}`} className="inline-block">
              {char}
            </span>
          );
        }

        const digit = Number(char);
        const staggerIndex = digitCounter++;
        const targetPercent = triggered ? -((digit + 10) * 5) : 0;

        return (
          <span
            key={`digit-${idx}`}
            className="inline-block overflow-hidden h-[1.15em] leading-[1.15em] relative align-bottom"
            aria-hidden="true"
          >
            <span
              className="flex flex-col items-center will-change-transform"
              style={{
                transform: `translate3d(0, ${targetPercent}%, 0)`,
                transition: `transform 2.4s cubic-bezier(0.22, 0.61, 0.36, 1) ${staggerIndex * 140}ms`,
              }}
            >
              {DIGITS.map((d, dIdx) => (
                <span
                  key={dIdx}
                  className="block h-[1.15em] leading-[1.15em]"
                >
                  {d}
                </span>
              ))}
            </span>
          </span>
        );
      })}
    </span>
  );
}
