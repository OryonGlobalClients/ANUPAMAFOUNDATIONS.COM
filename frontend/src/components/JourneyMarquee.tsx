import React from "react";

const JOURNEY_IMAGES = [
  { src: "/images/journey/solo-01.jpg", alt: "Digital literacy and skill development workshop" },
  { src: "/images/journey/solo-02.jpg", alt: "Rural health check-up camp" },
  { src: "/images/journey/c15-1.jpg", alt: "Women empowerment community session" },
  { src: "/images/journey/c15-2.jpg", alt: "Women tailoring and skill training hub" },
  { src: "/images/journey/c13-1.jpg", alt: "Tree plantation drive with students" },
  { src: "/images/journey/c17-1.jpg", alt: "Doctor consultation at village health camp" },
  { src: "/images/journey/solo-05.jpg", alt: "Youth mobile repair technical workshop" },
  { src: "/images/journey/solo-08.jpg", alt: "Greener tomorrow sapling plantation" },
  { src: "/images/journey/c15-3.jpg", alt: "Women self-help group meeting" },
  { src: "/images/journey/c17-2.jpg", alt: "Community gathering at rural health camp" },
  { src: "/images/journey/solo-10.jpg", alt: "Smart classroom technology session" },
  { src: "/images/journey/solo-11.jpg", alt: "Clean drinking water station in village" },
  { src: "/images/journey/c13-2.jpg", alt: "Clean village community drive" },
  { src: "/images/journey/c17-3.jpg", alt: "Diagnostic screening at health camp" },
  { src: "/images/journey/c15-4.jpg", alt: "Women entrepreneurship support distribution" },
  { src: "/images/journey/solo-14.jpg", alt: "School children at clean drinking water unit" },
  { src: "/images/journey/c17-4.jpg", alt: "Health awareness session for families" },
  { src: "/images/journey/c12-2.jpg", alt: "Field volunteer assisting at health camp" },
  { src: "/images/journey/solo-16.jpg", alt: "Women empowerment tailoring batch" },
  { src: "/images/journey/c13-3.jpg", alt: "Environmental awareness for students" },
  { src: "/images/journey/c17-5.jpg", alt: "Medicine distribution to senior villagers" },
  { src: "/images/journey/solo-19.jpg", alt: "Hands-on technical skills training" },
];

export function JourneyMarquee() {
  const doubled = [...JOURNEY_IMAGES, ...JOURNEY_IMAGES];

  return (
    <section data-no-float="true" className="w-full py-6 space-y-6 overflow-x-clip">
      {/* Centered Header with Side Rules */}
      <div className="max-w-xl mx-auto px-4 flex items-center justify-center gap-4">
        <span className="h-px flex-1 max-w-20 bg-[#D9A7A7]" />
        <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#171717] text-center whitespace-nowrap">
          Their Journey. <span className="text-[#B52C2C]">Our Seva.</span>
        </h2>
        <span className="h-px flex-1 max-w-20 bg-[#D9A7A7]" />
      </div>

      {/* Continuous Auto-Scrolling Photo Strip */}
      <div
        className="journey-marquee-wrapper relative w-full overflow-x-clip"
        style={{
          maskImage:
            "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
          WebkitMaskImage:
            "linear-gradient(to right, transparent 0%, black 6%, black 94%, transparent 100%)",
        }}
      >
        <div className="journey-marquee-track gap-4 px-2">
          {doubled.map((img, idx) => (
            <div
              key={`${img.src}-${idx}`}
              className="group w-56 sm:w-64 md:w-72 aspect-[3/2] shrink-0 rounded-xl overflow-hidden border border-[#F3C4C4] bg-white shadow-xs"
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
