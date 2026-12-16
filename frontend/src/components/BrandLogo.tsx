import React from "react";

interface BrandLogoProps {
  variant?: "default" | "white";
  subtitle?: string;
  imgClassName?: string;
}

export function BrandLogo({
  variant = "default",
  subtitle,
  imgClassName = "h-9 sm:h-10",
}: BrandLogoProps) {
  const isWhite = variant === "white";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <img
        src="/images/anupama-logo.png"
        alt="Anupama Foundation"
        className={`${imgClassName} w-auto object-contain shrink-0 ${
          isWhite ? "brightness-0 invert" : ""
        }`}
      />
      {subtitle && (
        <span
          className={`text-[10px] font-bold tracking-[0.14em] uppercase px-2 py-0.5 rounded border ${
            isWhite
              ? "text-white/90 border-white/30 bg-white/10"
              : "text-[#650F13] border-[#E5E5E5] bg-[#FCE4E4]/50"
          }`}
        >
          {subtitle}
        </span>
      )}
    </div>
  );
}
