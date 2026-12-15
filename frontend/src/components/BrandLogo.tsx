import React from "react";

interface BrandLogoProps {
  variant?: "default" | "white";
  subtitle?: string;
}

export function BrandLogo({ variant = "default", subtitle }: BrandLogoProps) {
  const isWhite = variant === "white";

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        width="40"
        height="32"
        viewBox="0 0 64 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Center petal */}
        <path
          d="M32 6C27.5 14 27 24 32 34C37 24 36.5 14 32 6Z"
          fill={isWhite ? "#FFFFFF" : "#650F13"}
        />
        {/* Inner petals */}
        <path
          d="M21 12C19.5 21 22.5 29 30 35C28 25 25.5 18 21 12Z"
          fill={isWhite ? "#FCE4E4" : "#B52C2C"}
        />
        <path
          d="M43 12C44.5 21 41.5 29 34 35C36 25 38.5 18 43 12Z"
          fill={isWhite ? "#FCE4E4" : "#B52C2C"}
        />
        {/* Outer petals */}
        <path
          d="M11 20C13 29 19 35 28 37C23 30 18 24 11 20Z"
          fill={isWhite ? "#F7CACA" : "#D95353"}
        />
        <path
          d="M53 20C51 29 45 35 36 37C41 30 46 24 53 20Z"
          fill={isWhite ? "#F7CACA" : "#D95353"}
        />
        {/* Base arc */}
        <path
          d="M14 39C23 42.5 41 42.5 50 39"
          stroke={isWhite ? "#FFFFFF" : "#650F13"}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>
      <div className="leading-none">
        <div
          className={`text-[15px] font-extrabold tracking-tight font-[var(--font-poppins)] ${
            isWhite ? "text-white" : "text-[#650F13]"
          }`}
        >
          ANUPAMA
        </div>
        <div
          className={`text-[11px] font-semibold tracking-[0.14em] mt-0.5 ${
            isWhite ? "text-white/90" : "text-[#666666]"
          }`}
        >
          {subtitle || "FOUNDATION"}
        </div>
      </div>
    </div>
  );
}
