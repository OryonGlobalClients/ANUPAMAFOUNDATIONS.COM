import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import type { GalleryRecord } from "@/lib/seed-data";
import { PhotoGlobeSection } from "./PhotoGlobeSection";

const CATEGORIES = [
  "All",
  "Education",
  "Healthcare",
  "Women Empowerment",
  "Community Events",
  "Relief Drives",
];

export function GalleryClient({ items }: { items: GalleryRecord[] }) {
  const [tab, setTab] = useState<"photo" | "video">("photo");
  const [category, setCategory] = useState("All");
  const [spotIndex, setSpotIndex] = useState(0);
  const [lightbox, setLightbox] = useState<GalleryRecord | null>(null);

  const photos = useMemo(
    () =>
      items.filter(
        (i) => i.type === "photo" && (category === "All" || i.category === category)
      ),
    [items, category]
  );

  const videos = useMemo(
    () =>
      items.filter(
        (i) => i.type === "video" && (category === "All" || i.category === category)
      ),
    [items, category]
  );

  const spotlightPhotos = photos.length > 0 ? photos : items.filter((i) => i.type === "photo");
  const activeSpotlight =
    spotlightPhotos[spotIndex % Math.max(1, spotlightPhotos.length)];

  return (
    <div className="bg-transparent">
      {/* Hero */}
      <section className="relative h-[260px] sm:h-[290px] w-full overflow-hidden">
        <img
          src="/images/hero-community.jpg"
          alt="Moments of Impact and Hope"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#650F13]/75" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col items-center justify-center text-center text-white">
          <div className="text-xs sm:text-sm text-white/80 mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span>Gallery</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Moments of Impact &amp; Hope</h1>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Photos / Videos Tabs */}
        <div className="flex justify-center gap-8 border-b border-[#E5E5E5]">
          {(["photo", "video"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              className={`pb-3 text-sm sm:text-base font-bold border-b-2 transition-colors cursor-pointer ${
                tab === t
                  ? "border-[#B52C2C] text-[#171717]"
                  : "border-transparent text-[#666666]"
              }`}
            >
              {t === "photo" ? "Photos" : "Videos"}
            </button>
          ))}
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                category === cat
                  ? "bg-[#B52C2C] text-white"
                  : "bg-white text-[#171717] border border-[#E5E5E5] hover:border-[#B52C2C]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {tab === "photo" && (
          <>
            {/* Spotlight Carousel Card */}
            {activeSpotlight && (
              <div className="relative flex items-center gap-3">
                <button
                  type="button"
                  onClick={() =>
                    setSpotIndex(
                      (i) => (i - 1 + spotlightPhotos.length) % spotlightPhotos.length
                    )
                  }
                  aria-label="Previous spotlight"
                  className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E5E5E5] items-center justify-center text-[#666666] hover:text-[#B52C2C] cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                <div
                  onClick={() => setLightbox(activeSpotlight)}
                  className="flex-1 bg-white rounded-2xl border border-[#E5E5E5] shadow-xs p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center cursor-pointer hover:shadow-md transition-shadow"
                >
                  <div className="md:col-span-6 h-56 sm:h-64 rounded-xl overflow-hidden">
                    <img
                      src={activeSpotlight.mediaUrl}
                      alt={activeSpotlight.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="md:col-span-6 space-y-3">
                    <span className="inline-block bg-[#FCE4E4] text-[#B52C2C] text-[11px] font-bold px-2.5 py-0.5 rounded uppercase">
                      {activeSpotlight.category}
                    </span>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-[#171717]">
                      {activeSpotlight.title}
                    </h2>
                    <p className="text-xs text-[#666666]">
                      {activeSpotlight.dateLabel} • {activeSpotlight.location}
                    </p>
                    <p className="text-sm text-[#444444] leading-relaxed">
                      {activeSpotlight.description}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    setSpotIndex((i) => (i + 1) % spotlightPhotos.length)
                  }
                  aria-label="Next spotlight"
                  className="hidden sm:flex w-9 h-9 rounded-full bg-white border border-[#E5E5E5] items-center justify-center text-[#666666] hover:text-[#B52C2C] cursor-pointer shrink-0"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Interactive 3D Photo Globe */}
            <PhotoGlobeSection
              existingPhotos={items
                .filter((i) => i.type === "photo")
                .map((i) => ({
                  id: i.id,
                  title: i.title,
                  category: i.category,
                  url: i.mediaUrl,
                }))}
            />

            {/* Photo Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((item) => (
                <article
                  key={item.id}
                  onClick={() => setLightbox(item)}
                  className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
                >
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-4 space-y-1.5">
                    <span className="inline-block bg-[#FCE4E4] text-[#B52C2C] text-[10px] font-bold px-2 py-0.5 rounded">
                      {item.category}
                    </span>
                    <h3 className="text-sm font-bold text-[#171717]">{item.title}</h3>
                    <p className="text-xs text-[#666666]">{item.dateLabel}</p>
                  </div>
                </article>
              ))}
            </div>
          </>
        )}

        {/* Video Stories Section */}
        <section className="space-y-4 pt-2">
          <div className="text-center">
            <h2 className="text-2xl font-extrabold text-[#171717]">Video Stories</h2>
            <p className="text-xs sm:text-sm text-[#666666]">Watch our impact in action</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {videos.map((vid) => (
              <article
                key={vid.id}
                onClick={() => setLightbox(vid)}
                className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
              >
                <div className="relative h-44">
                  <img
                    src={vid.thumbnailUrl || "/images/blog-digital-classroom.jpg"}
                    alt={vid.title}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/25 flex items-center justify-center">
                    <span className="w-12 h-12 rounded-full bg-[#B52C2C] text-white flex items-center justify-center shadow-lg">
                      <Play className="w-5 h-5 fill-white ml-0.5" />
                    </span>
                  </div>
                  {vid.duration && (
                    <span className="absolute bottom-2 right-2 bg-black/75 text-white text-[11px] font-semibold px-2 py-0.5 rounded">
                      {vid.duration}
                    </span>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-sm font-bold text-[#171717]">{vid.title}</h3>
                  <p className="text-xs text-[#666666] mt-1">{vid.location}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Lightbox Modal */}
      {lightbox && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E5E5]">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[#171717]">
                  {lightbox.title}
                </h3>
                <p className="text-xs text-[#666666]">
                  {lightbox.category} • {lightbox.location} • {lightbox.dateLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightbox(null)}
                className="p-1.5 rounded-lg hover:bg-[#F7F6F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="bg-black flex items-center justify-center">
              {lightbox.type === "video" ? (
                <div className="w-full aspect-video">
                  {lightbox.mediaUrl.toLowerCase().endsWith(".mp4") ? (
                    <video
                      src={lightbox.mediaUrl}
                      controls
                      autoPlay
                      playsInline
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <iframe
                      src={lightbox.mediaUrl}
                      title={lightbox.title}
                      className="w-full h-full"
                      allowFullScreen
                    />
                  )}
                </div>
              ) : (
                <img
                  src={lightbox.mediaUrl}
                  alt={lightbox.title}
                  className="max-h-[70vh] w-full object-contain"
                />
              )}
            </div>
            {lightbox.description && (
              <div className="p-4 text-sm text-[#444444]">{lightbox.description}</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
