import React, { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Volume2, VolumeX } from "lucide-react";

interface StoryClip {
  id: string;
  title: string;
  subtitle: string;
  src: string;
}

const STORY_CLIPS: StoryClip[] = [
  {
    id: "combined",
    title: "Complete Campaign Film — All Moments Combined",
    subtitle: "Full 4-part grassroots journey",
    src: "/videos/anupama-campaign-combined.mp4",
  },
  {
    id: "women-empowerment-combined",
    title: "Women Empowerment — Complete Journey",
    subtitle: "Women-led sustainable livelihoods",
    src: "/videos/women-empowerment-combined.mp4",
  },
  {
    id: "health-camp",
    title: "Mobile Health Camp — Rural Healthcare Outreach",
    subtitle: "Primary healthcare & doctor consultations",
    src: "/videos/health-camp.mp4",
  },
  {
    id: "clip1",
    title: "Grassroots Outreach — Field Moments",
    subtitle: "Story 1",
    src: "/videos/clip1.mp4",
  },
  {
    id: "clip2",
    title: "Community Support & Seva in Action",
    subtitle: "Story 2",
    src: "/videos/clip2.mp4",
  },
  {
    id: "clip3",
    title: "Empowering Rural Families & Youth",
    subtitle: "Story 3",
    src: "/videos/clip3.mp4",
  },
  {
    id: "clip4",
    title: "Together for a Stronger Tomorrow",
    subtitle: "Story 4",
    src: "/videos/clip4.mp4",
  },
  {
    id: "we1",
    title: "Women Empowerment — Tailoring & Skill Hub",
    subtitle: "Women Empowerment 1",
    src: "/videos/we1.mp4",
  },
  {
    id: "we2",
    title: "Women Empowerment — Self-Help Groups",
    subtitle: "Women Empowerment 2",
    src: "/videos/we2.mp4",
  },
  {
    id: "we3",
    title: "Women Empowerment — Independent Livelihoods",
    subtitle: "Women Empowerment 3",
    src: "/videos/we3.mp4",
  },
];

function getCircularOffset(index: number, active: number, total: number): number {
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export function StoriesCoverflow() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const prevActiveRef = useRef(0);
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([]);

  const total = STORY_CLIPS.length;

  const goNext = () => {
    prevActiveRef.current = activeIndex;
    setActiveIndex((prev) => (prev + 1) % total);
  };
  const goPrev = () => {
    prevActiveRef.current = activeIndex;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  };
  const goTo = (idx: number) => {
    prevActiveRef.current = activeIndex;
    setActiveIndex(idx);
  };

  useEffect(() => {
    videoRefs.current.forEach((vid, idx) => {
      if (!vid) return;
      if (idx === activeIndex) {
        vid.currentTime = 0;
        vid.muted = muted;
        const p = vid.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {});
        }
      } else {
        vid.pause();
      }
    });
  }, [activeIndex, muted]);

  return (
    <section className="w-full space-y-8 py-6">
      {/* Section Header */}
      <div className="text-center max-w-2xl mx-auto space-y-2.5 px-4">
        <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#171717]">
          Stories That <span className="text-[#B52C2C]">Move</span>
        </h2>
        <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
          Real moments from Anupama Foundation, presented as a continuous video
          journey. Use the Previous and Next buttons or click any story to bring
          it to the centre.
        </p>
      </div>

      {/* Full-Screen-Width 3D Stacked Coverflow Stage */}
      <div
        data-no-float="true"
        className="relative w-full h-[260px] sm:h-[360px] md:h-[420px] flex items-center justify-center overflow-x-clip select-none"
      >
        {STORY_CLIPS.map((clip, idx) => {
          const offset = getCircularOffset(idx, activeIndex, total);
          const prevOffset = getCircularOffset(idx, prevActiveRef.current, total);
          const isWrapping = Math.abs(offset - prevOffset) > 1;
          const isCenter = offset === 0;
          const absOffset = Math.abs(offset);

          const translateX =
            offset === 0
              ? "0%"
              : offset === -1
                ? "-58%"
                : offset === 1
                  ? "58%"
                  : offset < 0
                    ? "-102%"
                    : "102%";

          const scale =
            absOffset === 0 ? 1 : absOffset === 1 ? 0.8 : absOffset === 2 ? 0.64 : 0.5;

          const opacity =
            absOffset === 0 ? 1 : absOffset === 1 ? 0.65 : absOffset === 2 ? 0.3 : 0;

          const zIndex = isCenter
            ? 30
            : prevOffset === 0
              ? 25
              : absOffset === 1
                ? 20
                : absOffset === 2
                  ? 10
                  : 0;

          return (
            <div
              key={clip.id}
              onClick={() => {
                if (!isCenter && absOffset <= 2) goTo(idx);
              }}
              style={{
                transform: `translate3d(${translateX}, 0, 0) scale(${scale})`,
                opacity,
                zIndex,
                pointerEvents: absOffset > 2 ? "none" : "auto",
                transition: isWrapping
                  ? "none"
                  : "transform 0.6s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.6s ease",
              }}
              className={`absolute w-[74%] sm:w-[56%] md:w-[44%] max-w-[580px] aspect-video rounded-2xl overflow-hidden bg-[#171717] border ${
                isCenter
                  ? "border-[#B52C2C]/40 shadow-[0_24px_56px_-12px_rgba(101,15,19,0.45)] cursor-default"
                  : "border-white/40 shadow-lg cursor-pointer hover:opacity-90"
              }`}
            >
              <video
                ref={(el) => {
                  videoRefs.current[idx] = el;
                }}
                src={clip.src}
                muted={muted}
                loop={isCenter}
                playsInline
                preload={isCenter ? "auto" : "metadata"}
                controls={isCenter}
                className="w-full h-full object-cover"
              />

              {/* Mute/Unmute Toggle */}
              {isCenter && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMuted((m) => !m);
                  }}
                  aria-label={muted ? "Unmute video" : "Mute video"}
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-black/50 hover:bg-[#B52C2C] text-white backdrop-blur-xs flex items-center justify-center transition-colors cursor-pointer z-10"
                >
                  {muted ? (
                    <VolumeX className="w-4 h-4" />
                  ) : (
                    <Volume2 className="w-4 h-4" />
                  )}
                </button>
              )}
            </div>
          );
        })}

        {/* Previous Button (Left End of Screen) */}
        <button
          type="button"
          onClick={goPrev}
          aria-label="Previous video story"
          className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-40 inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full bg-white/95 hover:bg-[#B52C2C] text-[#171717] hover:text-white border border-[#F3C4C4] shadow-[0_8px_24px_-6px_rgba(181,44,44,0.35)] font-semibold text-xs sm:text-sm transition-all duration-200 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          <span className="hidden sm:inline">Prev</span>
        </button>

        {/* Next Button (Right End of Screen) */}
        <button
          type="button"
          onClick={goNext}
          aria-label="Next video story"
          className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-40 inline-flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full bg-white/95 hover:bg-[#B52C2C] text-[#171717] hover:text-white border border-[#F3C4C4] shadow-[0_8px_24px_-6px_rgba(181,44,44,0.35)] font-semibold text-xs sm:text-sm transition-all duration-200 cursor-pointer"
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
        </button>
      </div>

      {/* Dot Indicators */}
      <div className="flex items-center justify-center gap-2">
        {STORY_CLIPS.map((clip, idx) => (
          <button
            key={clip.id}
            type="button"
            onClick={() => goTo(idx)}
            aria-label={`Play ${clip.title}`}
            className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
              idx === activeIndex
                ? "w-7 bg-[#B52C2C]"
                : "w-2 bg-[#D9A7A7] hover:bg-[#B52C2C]/60"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
