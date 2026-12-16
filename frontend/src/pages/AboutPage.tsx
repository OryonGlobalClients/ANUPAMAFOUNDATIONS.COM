import React from "react";
import { Link } from "react-router-dom";
import { Eye, HeartHandshake } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";

const LEADERS = [
  {
    name: "Jyoti Ranjan Swain",
    role: "Founder & Chairperson",
    image: "/images/leader-jyoti.jpg",
  },
  {
    name: "Anupama Parida",
    role: "Executive Director",
    image: "/images/leader-anupama.jpg",
  },
  {
    name: "Nilamadhab Parida",
    role: "Director of Programs",
    image: "/images/leader-nilamadhab.jpg",
  },
];

const TIMELINE = [
  {
    year: "2016: The Beginning",
    desc: "Foundation established in Bhubaneswar; launched first rural literacy and school kit drive.",
  },
  {
    year: "2019: Growing Stronger",
    desc: "Expanded to 50+ villages and launched mobile primary health clinics across Khordha & Cuttack.",
  },
  {
    year: "2022: Pandemic & Beyond",
    desc: "Scaled emergency ration relief and inaugurated Women's Tailoring & Skill Hubs.",
  },
  {
    year: "2026: Scale & Impact",
    desc: "Reaching 50,000+ lives across 120+ villages with solar-backed digital classrooms.",
  },
];

export function AboutPage() {
  return (
    <SiteShell>
      <div className="bg-transparent">
        <section className="relative h-[280px] sm:h-[310px] w-full overflow-hidden">
          <img
            src="/images/hero-classroom.jpg"
            alt="About Anupama Foundation"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#650F13]/85" />
          <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col items-center justify-center text-center text-white">
            <div className="text-xs sm:text-sm text-white/80 mb-2 flex items-center gap-2">
              <Link to="/" className="hover:text-white">
                Home
              </Link>
              <span>/</span>
              <span>About Us</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold uppercase tracking-wide">
              About ANUPAMA FOUNDATION
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-white/90 max-w-xl">
              Empowering communities, transforming lives, and fostering sustainable
              development across India since 2016.
            </p>
          </div>
        </section>

        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-14">
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6">
              <img
                src="/images/hero-community.jpg"
                alt="Anupama Foundation field community session"
                className="w-full h-72 sm:h-80 object-cover rounded-xl border border-[#E5E5E5] shadow-sm"
              />
            </div>
            <div className="lg:col-span-6 space-y-4">
              <span className="text-xs font-bold text-[#B52C2C] uppercase tracking-wider">
                Our Story
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                Who We Are
              </h2>
              <p className="text-sm sm:text-base text-[#444444] leading-relaxed">
                Anupama Foundation is a non-profit grassroots organization working across
                rural Odisha and neighboring states to bridge critical gaps in education,
                preventive healthcare, child nutrition, and women&apos;s livelihoods.
              </p>
              <p className="text-sm sm:text-base text-[#444444] leading-relaxed">
                We partner closely with village leaders, government schools, corporate CSR
                teams, and dedicated volunteers so every rupee translates into measurable,
                dignified community self-reliance.
              </p>
              <a
                href="#timeline"
                className="inline-block bg-[#B52C2C] hover:bg-[#992222] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg"
              >
                Our Journey
              </a>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-extrabold text-center text-[#171717] uppercase tracking-wide">
              Mission &amp; Vision
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center shrink-0">
                  <HeartHandshake className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171717] uppercase mb-1">
                    Our Mission
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">
                    Providing inclusive digital education, accessible primary healthcare, and
                    sustainable livelihood opportunities to under-resourced rural communities.
                  </p>
                </div>
              </div>

              <div className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center shrink-0">
                  <Eye className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#171717] uppercase mb-1">
                    Our Vision
                  </h3>
                  <p className="text-sm text-[#666666] leading-relaxed">
                    An inclusive, self-reliant India where every child learns with joy and
                    every family thrives with health, opportunity, and dignity.
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-extrabold text-center text-[#171717]">
              Founder &amp; Leadership Team
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
              {LEADERS.map((leader) => (
                <div
                  key={leader.name}
                  className="bg-white rounded-xl border border-[#E5E5E5] p-5 text-center shadow-xs space-y-3"
                >
                  <img
                    src={leader.image}
                    alt={leader.name}
                    className="w-full h-56 object-cover rounded-lg object-top"
                  />
                  <div>
                    <h3 className="text-base font-bold text-[#B52C2C]">{leader.name}</h3>
                    <p className="text-xs font-medium text-[#666666]">{leader.role}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section id="timeline" className="space-y-6">
            <h2 className="text-2xl font-extrabold text-center text-[#171717] uppercase">
              &ldquo;Our Journey&rdquo; Timeline
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {TIMELINE.map((item) => (
                <div
                  key={item.year}
                  className="bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs border-t-4 border-t-[#B52C2C] space-y-2"
                >
                  <h3 className="text-sm font-bold text-[#171717]">{item.year}</h3>
                  <p className="text-xs text-[#666666] leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-6">
            <h2 className="text-2xl font-extrabold text-center text-[#171717] uppercase">
              Achievements &amp; Impact
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 bg-white rounded-xl border border-[#E5E5E5] p-6 text-center shadow-xs">
              {[
                { num: "50,000+", label: "Lives Impacted" },
                { num: "120+", label: "Villages Served" },
                { num: "15+", label: "Core Programs" },
                { num: "92%", label: "Resource Efficiency" },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl sm:text-3xl font-extrabold text-[#B52C2C]">
                    {stat.num}
                  </div>
                  <div className="text-xs sm:text-sm text-[#666666] mt-1">{stat.label}</div>
                </div>
              ))}
            </div>
          </section>
        </div>

        <section className="relative py-14 overflow-hidden">
          <img
            src="/images/hero-classroom.jpg"
            alt="Join us in transforming lives"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-[#650F13]/85" />
          <div className="relative z-10 max-w-[900px] mx-auto px-4 text-center text-white space-y-4">
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              Join Us in Transforming Lives
            </h2>
            <p className="text-sm text-white/85">
              Your support provides education, primary health care, and lasting hope to
              families who need it most.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/donate"
                className="bg-white text-[#650F13] hover:bg-[#FCE4E4] text-sm font-bold px-6 py-2.5 rounded-lg"
              >
                Donate Now
              </Link>
              <Link
                to="/volunteer"
                className="border border-white text-white hover:bg-white/10 text-sm font-bold px-6 py-2.5 rounded-lg"
              >
                Become a Volunteer
              </Link>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
