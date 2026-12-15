import React, { useState } from "react";
import { Check, Copy, Share2 } from "lucide-react";

export function ShareButtons({ title }: { title: string }) {
  const [copied, setCopied] = useState(false);

  function share(platform: "whatsapp" | "twitter" | "linkedin") {
    const url = typeof window !== "undefined" ? window.location.href : "";
    const text = encodeURIComponent(`${title} — Anupama Foundation`);
    const encodedUrl = encodeURIComponent(url);
    const links = {
      whatsapp: `https://wa.me/?text=${text}%20${encodedUrl}`,
      twitter: `https://twitter.com/intent/tweet?text=${text}&url=${encodedUrl}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`,
    };
    window.open(links[platform], "_blank", "noopener,noreferrer");
  }

  async function copyLink() {
    if (typeof window === "undefined") return;
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#666666] mr-1">
        <Share2 className="w-3.5 h-3.5 text-[#B52C2C]" />
        Share Story:
      </span>
      <button
        type="button"
        onClick={() => share("whatsapp")}
        className="px-3 py-1.5 rounded-lg bg-[#FCE4E4] text-[#650F13] text-xs font-semibold hover:bg-[#B52C2C] hover:text-white transition-colors cursor-pointer"
      >
        WhatsApp
      </button>
      <button
        type="button"
        onClick={() => share("linkedin")}
        className="px-3 py-1.5 rounded-lg bg-[#FCE4E4] text-[#650F13] text-xs font-semibold hover:bg-[#B52C2C] hover:text-white transition-colors cursor-pointer"
      >
        LinkedIn
      </button>
      <button
        type="button"
        onClick={() => share("twitter")}
        className="px-3 py-1.5 rounded-lg bg-[#FCE4E4] text-[#650F13] text-xs font-semibold hover:bg-[#B52C2C] hover:text-white transition-colors cursor-pointer"
      >
        X / Twitter
      </button>
      <button
        type="button"
        onClick={copyLink}
        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#E5E5E5] bg-white text-xs font-semibold text-[#171717] hover:border-[#B52C2C] cursor-pointer"
      >
        {copied ? <Check className="w-3.5 h-3.5 text-green-700" /> : <Copy className="w-3.5 h-3.5" />}
        {copied ? "Copied" : "Copy Link"}
      </button>
    </div>
  );
}
