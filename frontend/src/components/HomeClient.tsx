import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { RollingStatValue } from "./RollingStatValue";
import {
  Ambulance,
  ArrowRight,
  Award,
  Baby,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FileText,
  GraduationCap,
  HeartHandshake,
  HeartPulse,
  Laptop,
  Layers,
  MapPin,
  Package,
  PhoneCall,
  Play,
  Scissors,
  Users,
  Utensils,
  X,
} from "lucide-react";
import type {
  BlogItem,
  CampaignItem,
  EventItem,
  GalleryRecord,
  WebsiteSettingsData,
} from "@/lib/seed-data";

const CAUSES = [
  {
    title: "Education",
    description:
      "Smart digital classrooms, scholarships, and remedial mentorship for rural school children.",
    Icon: GraduationCap,
  },
  {
    title: "Healthcare",
    description:
      "Mobile medical vans, eye checkup camps, and maternal diagnostics in remote villages.",
    Icon: HeartPulse,
  },
  {
    title: "Women Empowerment",
    description:
      "Tailoring hubs, self-help group training, and micro-enterprise toolkits for women.",
    Icon: Users,
  },
  {
    title: "Child Nutrition",
    description:
      "Fortified hot mid-day meals and pediatric growth tracking across rural clusters.",
    Icon: Baby,
  },
];

const SEVA_KITS = [
  {
    amount: 500,
    badge: "Education Kit",
    title: "School Bag & Uniform Kit",
    desc: "Equips 1 rural girl student with textbooks, backpack, and school uniform for a semester.",
    image: "/images/hero-classroom.jpg",
    campaign: "educate-a-girl-child",
  },
  {
    amount: 1500,
    badge: "Nutrition Kit",
    title: "Child Nutrition & Ration Pack",
    desc: "Provides fortified hot mid-day meals and micronutrient supplements for 10 children.",
    image: "/images/hero-community.jpg",
    campaign: "nourish-a-child",
  },
  {
    amount: 2500,
    badge: "Medical Kit",
    title: "Mobile Clinic Medicine Kit",
    desc: "Supports doctor consultations, eye screenings, and essential medicines for 5 villagers.",
    image: "/images/event-health-camp.jpg",
    campaign: "mobile-health-clinics",
  },
  {
    amount: 5000,
    badge: "Livelihood Kit",
    title: "Women's Tailoring Starter Kit",
    desc: "Funds commercial stitching training, fabric rolls, and micro-enterprise tools.",
    image: "/images/event-skill-workshop.jpg",
    campaign: "women-tailoring-and-skill-hub",
  },
];

const FACILITIES = [
  {
    Icon: Laptop,
    title: "Rural Digital Smart Classrooms",
    metric: "45+ Village Schools",
    desc: "Solar-powered smartboards and bilingual Odia-English learning tablets guided by local fellows.",
  },
  {
    Icon: Ambulance,
    title: "Mobile Primary Health Units",
    metric: "1,800+ Patients / Month",
    desc: "Equipped medical vans with doctors, nurses, pathology testing, and free generic pharmacies.",
  },
  {
    Icon: Scissors,
    title: "Women's Livelihood & SHG Hubs",
    metric: "420+ Artisans Trained",
    desc: "Commercial tailoring centers connecting rural self-help groups directly to institutional buyers.",
  },
  {
    Icon: Utensils,
    title: "Community Nutrition Kitchens",
    metric: "28 Anganwadis Served",
    desc: "Hygienic village kitchens serving protein-rich meals with quarterly pediatric growth checks.",
  },
];

const PUBLICATIONS = [
  {
    title: "Annual Impact Report FY 2025–26",
    subtitle: "Complete audit of 45+ grassroots projects & 50,000+ lives reached",
    meta: "2.4 MB • Audited",
  },
  {
    title: "Rural Digital Classrooms Blueprint",
    subtitle: "Curriculum outcomes, attendance uplift (+34%), and school expansion plan",
    meta: "1.6 MB • Education",
  },
  {
    title: "12AB, 80G & CSR-1 Compliance Dossier",
    subtitle: "Statutory registrations, Darpan ID, and Schedule VII CSR utilization guide",
    meta: "1.1 MB • Legal",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "With the digital classroom and evening mentoring center, my daughter cleared her Class 10 board exams with distinction and dreams of becoming a nurse.",
    name: "Rama Sunana",
    place: "Khordha, Odisha",
    avatar: "/images/hero-membership.jpg",
  },
  {
    quote:
      "Learning tailoring at the Cuttack Women's Skill Hub helped me earn ₹12,000 a month from home and support my children's schooling.",
    name: "Mamata Swain",
    place: "Cuttack, Odisha",
    avatar: "/images/event-skill-workshop.jpg",
  },
  {
    quote:
      "The mobile health clinic reached our village every Tuesday during monsoon when roads were flooded, providing free checkups and medicines for my mother.",
    name: "Kamal Hansda",
    place: "Ranchi, Jharkhand",
    avatar: "/images/volunteer-group.jpg",
  },
];

const HOME_FAQS = [
  {
    q: "Are donations eligible for 80G tax exemption?",
    a: "Yes. Anupama Foundation is registered under Section 12AB and 80G of the Income Tax Act. Every verified donation receives an instant 80G tax receipt.",
  },
  {
    q: "How much of my contribution goes directly to programs?",
    a: "92% of funds go directly to education, healthcare, nutrition, and livelihood programs, while 5% supports audited administration and 3% outreach.",
  },
  {
    q: "How can I volunteer on weekends or remotely?",
    a: "Visit our Volunteer page or register for an upcoming community drive. We offer Rural Teaching Fellowships, Health Camp Coordination, and remote Digital Outreach.",
  },
  {
    q: "Can corporates partner with Anupama Foundation for CSR?",
    a: "Yes. We are MCA CSR-1 registered and execute turnkey Schedule VII CSR projects with quarterly utilization audits and SDG impact reports.",
  },
];

export function HomeClient({
  campaigns,
  events,
  blogs,
  gallery,
  settings,
}: {
  campaigns: CampaignItem[];
  events: EventItem[];
  blogs: BlogItem[];
  gallery: GalleryRecord[];
  settings: WebsiteSettingsData;
}) {
  const [storyIndex, setStoryIndex] = useState(0);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [donationFreq, setDonationFreq] = useState<"one-time" | "monthly">("one-time");
  const [videoModal, setVideoModal] = useState<GalleryRecord | null>(null);

  const featuredCampaigns = campaigns.slice(0, 3);
  const upcomingEvents = events.filter((e) => e.status === "upcoming").slice(0, 2);
  const latestBlogs = blogs.slice(0, 3);
  const fieldPhotos = gallery.filter((g) => g.type === "photo").slice(0, 4);
  const videoStories = gallery.filter((g) => g.type === "video").slice(0, 3);

  return (
    <div className="bg-transparent">
      {/* 1. Hero Banner with Sanctuary / Mission Overview & Video CTA */}
      <section className="relative w-full min-h-[500px] sm:min-h-[560px] lg:min-h-[calc(100vh-80px)] overflow-hidden flex items-center">
        <img
          src="/images/hero-classroom.jpg"
          alt="Students learning with Anupama Foundation teacher"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#2A0507]/85 via-[#4B0A0D]/55 to-black/25" />
        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-5 sm:px-8 py-16 flex flex-col items-start justify-center text-left text-white">
          <motion.h1
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.1, ease: [0.34, 1.35, 0.64, 1] }}
            className="text-3xl sm:text-5xl lg:text-6xl font-extrabold leading-[1.12] max-w-2xl drop-shadow-sm"
          >
            <span className="text-[#FFF6F6]">Together, We Can </span>
            <span className="bg-gradient-to-r from-[#FFE0E0] via-[#FF9E9E] to-[#FF6B6B] bg-clip-text text-transparent">
              Create a Better Tomorrow
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.15, ease: [0.34, 1.35, 0.64, 1] }}
            className="mt-4 text-sm sm:text-base lg:text-lg text-white/90 max-w-xl leading-relaxed"
          >
            Empowering rural India through digital education, 24/7 mobile healthcare
            outreach, child nutrition, and women-led sustainable livelihoods.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, delay: 0.22, ease: [0.34, 1.35, 0.64, 1] }}
            className="mt-7 flex flex-wrap items-center justify-start gap-3.5"
          >
            <Link
              to="/donate"
              className="bg-[#B52C2C] hover:bg-[#992222] text-white text-sm font-semibold px-6 py-3 rounded-lg shadow-sm transition-colors"
            >
              Donate Now
            </Link>
            <Link
              to="/volunteer"
              className="bg-white hover:bg-[#FCE4E4] text-[#171717] text-sm font-semibold px-6 py-3 rounded-lg shadow-sm transition-colors"
            >
              Become a Volunteer
            </Link>
            {videoStories[0] && (
              <button
                type="button"
                onClick={() => setVideoModal(videoStories[0])}
                className="inline-flex items-center gap-2 border border-white/60 hover:bg-white/15 text-white text-sm font-semibold px-5 py-3 rounded-lg transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-white" />
                <span>Watch Field Story</span>
              </button>
            )}
          </motion.div>
        </div>
      </section>

      {/* 2. Full-Width Pill-Shaped Impact Stats Bar (Below Hero Image) */}
      <div className="w-full px-3 sm:px-6 lg:px-8 pt-6 pb-10">
        <section className="relative w-full z-20 bg-gradient-to-r from-[#FFF8F8] via-white to-[#FCE4E4] rounded-3xl lg:rounded-full border border-[#F3C4C4] shadow-[0_14px_38px_-12px_rgba(181,44,44,0.22)] py-4 px-4 sm:px-8 pb-7 lg:pb-4 transition-all duration-300 hover:-translate-y-1 hover:border-[#E59898] hover:shadow-[0_22px_48px_-12px_rgba(181,44,44,0.32)]">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-0 lg:divide-x lg:divide-[#F3C4C4]/70">
            {[
              { value: settings.livesImpacted, label: "Lives Impacted", Icon: HeartHandshake },
              { value: settings.villagesReached, label: "Villages Reached", Icon: MapPin },
              { value: settings.activeProjects, label: "Active Projects", Icon: Layers },
              { value: settings.fundsToPrograms, label: "Funds to Programs", Icon: Award },
            ].map(({ value, label, Icon }) => (
              <div
                key={label}
                className="group flex items-center justify-start sm:justify-center gap-3.5 lg:px-5 py-2 px-3 rounded-2xl lg:rounded-full transition-all duration-300 hover:bg-white/75 hover:-translate-y-0.5 cursor-default"
              >
                <div className="w-12 h-12 rounded-full border border-[#F3C4C4] bg-white shadow-xs flex items-center justify-center text-[#B52C2C] shrink-0 transition-all duration-300 group-hover:scale-110 group-hover:bg-[#B52C2C] group-hover:text-white group-hover:border-[#B52C2C] group-hover:shadow-[0_6px_16px_-4px_rgba(181,44,44,0.45)]">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-left">
                  <div className="text-2xl sm:text-[26px] font-extrabold text-[#650F13] leading-tight transition-colors duration-300 group-hover:text-[#B52C2C]">
                    <RollingStatValue value={value} />
                  </div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[#666666] mt-0.5">
                    {label}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom-Center Logo Medallion Button */}
          <a
            href="#core-pillars"
            aria-label="Explore our core pillars"
            className="absolute left-1/2 -bottom-5 -translate-x-1/2 w-11 h-11 rounded-full bg-white border border-[#F3C4C4] shadow-[0_6px_18px_-4px_rgba(181,44,44,0.3)] hover:scale-115 hover:bg-[#FFF5F5] hover:border-[#B52C2C] hover:shadow-[0_10px_24px_-4px_rgba(181,44,44,0.5)] transition-all duration-300 flex items-center justify-center z-30"
          >
            <img
              src="/images/anupama-icon.png"
              alt="Anupama Foundation Icon"
              className="w-6 h-6 object-contain"
            />
          </a>
        </section>
      </div>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-16 pb-10">

        {/* 3. Field Relief & Emergency Mobile Health Dispatch Strip */}
        <section className="bg-[#650F13] text-white rounded-2xl p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-sm">
          <div className="lg:col-span-8 space-y-2.5">
            <span className="inline-flex items-center gap-1.5 bg-[#B52C2C] text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              <Ambulance className="w-3.5 h-3.5" />
              Rapid Field Relief &amp; Mobile Health Outreach
            </span>
            <h2 className="text-xl sm:text-2xl font-extrabold">
              24/7 Community Relief &amp; Medical Helpline Across Rural Clusters
            </h2>
            <p className="text-xs sm:text-sm text-white/85 leading-relaxed max-w-2xl">
              Our mobile clinic vans and volunteer response units deliver free doctor
              consultations, flood dry-ration kits, and winter blankets across 120+
              villages in Odisha &amp; Jharkhand.
            </p>
          </div>
          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col gap-3 lg:items-end">
            <a
              href="tel:+919937500564"
              className="inline-flex items-center justify-center gap-2 bg-white text-[#650F13] hover:bg-[#FCE4E4] font-bold text-sm px-5 py-3 rounded-lg transition-colors"
            >
              <PhoneCall className="w-4 h-4 text-[#B52C2C]" />
              <span>Helpline: {settings.phone}</span>
            </a>
            <Link
              to="/events"
              className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#FCE4E4] hover:text-white"
            >
              <span>View Active Relief Camps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>

        {/* 4. What We Do — Core Pillars */}
        <section id="core-pillars" className="space-y-6 scroll-mt-24">
          <div className="text-center space-y-1.5">
            <span className="text-xs font-bold text-[#B52C2C] uppercase tracking-wider">
              What We Do
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
              Our Core Pillars of Seva
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CAUSES.map(({ title, description, Icon }) => (
              <div
                key={title}
                className="bg-white rounded-xl border border-[#E5E5E5] p-6 text-center shadow-xs hover:shadow-md transition-shadow space-y-3"
              >
                <div className="w-14 h-14 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center mx-auto">
                  <Icon className="w-7 h-7" />
                </div>
                <h3 className="text-base font-bold text-[#171717]">{title}</h3>
                <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Support the Mission — Sponsor Seva Kits Hub */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <span className="inline-flex items-center gap-1.5 bg-[#FCE4E4] text-[#650F13] text-xs font-bold px-3 py-1 rounded-full">
                <Package className="w-3.5 h-3.5 text-[#B52C2C]" />
                Support The Mission • 80G Tax Exempt
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                Sponsor Direct Seva &amp; Empowerment Kits
              </h2>
            </div>

            <div className="inline-flex items-center bg-white border border-[#E5E5E5] rounded-full p-1 self-start">
              {(["one-time", "monthly"] as const).map((freq) => (
                <button
                  key={freq}
                  type="button"
                  onClick={() => setDonationFreq(freq)}
                  className={`px-4 py-1.5 rounded-full text-xs font-semibold capitalize transition-colors cursor-pointer ${
                    donationFreq === freq
                      ? "bg-[#B52C2C] text-white"
                      : "text-[#666666] hover:text-[#171717]"
                  }`}
                >
                  {freq === "one-time" ? "One-Time Seva" : "Monthly Seva"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SEVA_KITS.map((kit) => (
              <article
                key={kit.title}
                className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
              >
                <div>
                  <div className="relative h-36">
                    <img
                      src={kit.image}
                      alt={kit.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2.5 left-2.5 bg-white/95 text-[#650F13] text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-xs">
                      {kit.badge}
                    </span>
                  </div>
                  <div className="p-4 space-y-1.5">
                    <div className="text-xl font-extrabold text-[#B52C2C]">
                      ₹{kit.amount.toLocaleString("en-IN")}
                      <span className="text-xs font-medium text-[#666666]">
                        {donationFreq === "monthly" ? " / month" : ""}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-[#171717]">{kit.title}</h3>
                    <p className="text-xs text-[#666666] leading-relaxed">{kit.desc}</p>
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <Link
                    to={`/donate?campaign=${kit.campaign}`}
                    className="w-full inline-flex items-center justify-center gap-1.5 bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold py-2.5 rounded-lg transition-colors"
                  >
                    <span>Sponsor Kit</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 6. Centers & Ground Infrastructure (Facilities Showcase) */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div className="space-y-1">
              <span className="text-xs font-bold text-[#B52C2C] uppercase tracking-wider">
                Our Ground Infrastructure
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                Field Centers &amp; Community Facilities
              </h2>
            </div>
            <Link
              to="/about"
              className="text-xs sm:text-sm font-bold text-[#B52C2C] hover:underline"
            >
              Explore Our Mission →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FACILITIES.map(({ Icon, title, metric, desc }) => (
              <div
                key={title}
                className="bg-[#F7F6F5] rounded-xl border border-[#E5E5E5] p-5 space-y-2.5"
              >
                <div className="w-10 h-10 rounded-lg bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center">
                  <Icon className="w-5 h-5" />
                </div>
                <div className="text-[11px] font-bold text-[#650F13] uppercase">
                  {metric}
                </div>
                <h3 className="text-sm font-bold text-[#171717]">{title}</h3>
                <p className="text-xs text-[#666666] leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 7. Featured Campaigns */}
        <section className="space-y-6">
          <div className="text-center space-y-1.5">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
              Featured Campaigns
            </h2>
            <p className="text-xs sm:text-sm text-[#666666]">
              Track live fundraising progress across our flagship community projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {featuredCampaigns.map((camp) => {
              const pct = Math.min(
                100,
                Math.round((camp.raisedAmount / Math.max(1, camp.targetAmount)) * 100)
              );
              return (
                <article
                  key={camp.id}
                  className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                >
                  <img
                    src={camp.image}
                    alt={camp.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <h3 className="text-base font-bold text-[#171717]">{camp.title}</h3>
                      <p className="text-xs text-[#666666] line-clamp-2">
                        {camp.shortDescription}
                      </p>
                      <div className="pt-1">
                        <div className="h-2 bg-[#FCE4E4] rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#B52C2C] rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] text-[#666666] mt-1.5">
                          <span>Target ₹{camp.targetAmount.toLocaleString("en-IN")}</span>
                          <span className="font-semibold text-[#171717]">{pct}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F1EFEF]">
                      <div className="text-xs">
                        <span className="text-[#666666]">Raised </span>
                        <span className="font-bold text-[#171717]">
                          ₹{camp.raisedAmount.toLocaleString("en-IN")}
                        </span>
                      </div>
                      <Link
                        to={`/donate?campaign=${camp.slug}`}
                        className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-4 py-1.5 rounded-lg"
                      >
                        Donate
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          <div className="text-center">
            <Link
              to="/campaigns"
              className="inline-flex items-center gap-1 text-sm font-bold text-[#B52C2C] hover:underline"
            >
              Explore All Campaigns →
            </Link>
          </div>
        </section>

        {/* 8. Who We Are & Transparency Split */}
        <section className="bg-white rounded-2xl border border-[#E5E5E5] shadow-xs p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 relative">
            <img
              src="/images/hero-community.jpg"
              alt="Anupama Foundation rural community meeting"
              className="w-full h-72 sm:h-80 object-cover rounded-xl"
            />
            <span className="absolute bottom-3 left-3 bg-[#650F13] text-white text-xs font-bold px-3.5 py-1.5 rounded-lg shadow">
              Serving Rural India Since 2016
            </span>
          </div>
          <div className="lg:col-span-6 space-y-4">
            <span className="inline-block bg-[#FCE4E4] text-[#B52C2C] text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wide">
              Our Commitment
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717] leading-snug">
              Grassroots Action Built on Dignity &amp; Accountability
            </h2>
            <p className="text-sm text-[#666666] leading-relaxed">
              Working across Odisha and neighboring states, we collaborate directly with
              village schools, community health workers, and women self-help groups so
              every program becomes locally sustainable.
            </p>
            <ul className="space-y-2.5 text-sm text-[#171717]">
              {[
                "12AB, 80G & MCA CSR-1 verified compliance",
                "92% of all contributions deployed directly in the field",
                "Real-time donor receipts & audited quarterly reporting",
              ].map((pt) => (
                <li key={pt} className="flex items-center gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#B52C2C] shrink-0" />
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/about"
                className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg"
              >
                Explore Our Story
              </Link>
              <Link
                to="/transparency"
                className="border border-[#E5E5E5] hover:border-[#B52C2C] text-[#171717] text-xs sm:text-sm font-semibold px-5 py-2.5 rounded-lg"
              >
                Financial Transparency
              </Link>
            </div>
          </div>
        </section>

        {/* 9. Video Stories & Publications Strip */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-[#171717]">
                Field Documentaries
              </h2>
              <Link
                to="/gallery"
                className="text-xs font-bold text-[#B52C2C] hover:underline"
              >
                All Videos →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {videoStories.map((vid) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => setVideoModal(vid)}
                  className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden text-left hover:shadow-md transition-shadow cursor-pointer"
                >
                  <div className="relative h-32">
                    <img
                      src={vid.thumbnailUrl || "/images/blog-digital-classroom.jpg"}
                      alt={vid.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
                      <span className="w-10 h-10 rounded-full bg-[#B52C2C] text-white flex items-center justify-center shadow">
                        <Play className="w-4 h-4 fill-white ml-0.5" />
                      </span>
                    </div>
                  </div>
                  <div className="p-3">
                    <div className="text-xs font-bold text-[#171717] line-clamp-2">
                      {vid.title}
                    </div>
                    <div className="text-[11px] text-[#666666] mt-0.5">{vid.duration}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-extrabold text-[#171717] flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-[#B52C2C]" />
                <span>Reports &amp; Publications</span>
              </h2>
              <Link
                to="/transparency"
                className="text-xs font-bold text-[#B52C2C] hover:underline"
              >
                View All →
              </Link>
            </div>
            <div className="divide-y divide-[#F1EFEF]">
              {PUBLICATIONS.map((pub) => (
                <Link
                  key={pub.title}
                  to="/transparency"
                  className="py-3 flex items-start gap-3 group"
                >
                  <div className="w-9 h-9 rounded-lg bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="text-xs font-bold text-[#171717] group-hover:text-[#B52C2C]">
                      {pub.title}
                    </div>
                    <p className="text-[11px] text-[#666666]">{pub.subtitle}</p>
                    <span className="text-[10px] font-semibold text-[#B52C2C]">
                      {pub.meta}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 10. Upcoming Community Events Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-2xl font-extrabold text-[#171717]">
              Join Our Community Drives
            </h2>
            <p className="text-sm text-[#666666] leading-relaxed">
              Participate in upcoming rural health camps, women&apos;s skill workshops,
              winter blanket distribution drives, and youth digital bootcamps.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/volunteer"
                className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Register as Volunteer
              </Link>
              <Link
                to="/membership"
                className="border border-[#B52C2C] text-[#B52C2C] hover:bg-[#FCE4E4] text-xs font-semibold px-4 py-2 rounded-lg"
              >
                Become a Member
              </Link>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-[#171717]">Upcoming Events</h2>
              <Link
                to="/events"
                className="text-xs font-bold text-[#B52C2C] hover:underline"
              >
                View Calendar →
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {upcomingEvents.map((evt) => (
                <Link
                  key={evt.id}
                  to={`/events/${evt.slug}`}
                  className="bg-white rounded-xl border border-[#E5E5E5] p-4 shadow-xs hover:border-[#B52C2C] transition-colors space-y-1.5"
                >
                  <h3 className="text-sm font-bold text-[#171717]">{evt.title}</h3>
                  <p className="text-xs text-[#666666]">
                    {evt.displayDate} • {evt.location}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* 11. Latest From Our Impact Journal */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                Stories &amp; Impact Journal
              </h2>
              <p className="text-xs sm:text-sm text-[#666666]">
                Voices from the field, classroom transformations, and volunteer dispatches.
              </p>
            </div>
            <Link
              to="/blog"
              className="text-xs sm:text-sm font-bold text-[#B52C2C] hover:underline"
            >
              Read All Stories →
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {latestBlogs.map((post) => (
              <article
                key={post.id}
                className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <Link to={`/blog/${post.slug}`} className="block h-44 overflow-hidden">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                  />
                </Link>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="bg-[#FCE4E4] text-[#B52C2C] text-[10px] font-bold px-2.5 py-0.5 rounded uppercase">
                        {post.category}
                      </span>
                      <span className="text-xs text-[#666666]">{post.publishedAt}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#171717] line-clamp-2">
                      <Link
                        to={`/blog/${post.slug}`}
                        className="hover:text-[#B52C2C] transition-colors"
                      >
                        {post.title}
                      </Link>
                    </h3>
                    <p className="text-xs text-[#666666] line-clamp-2">{post.excerpt}</p>
                  </div>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#B52C2C] hover:underline"
                  >
                    <span>Read Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* 12. Moments From the Field (Gallery Strip) */}
        <section className="space-y-5">
          <div className="flex items-end justify-between">
            <div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                Moments From the Field
              </h2>
              <p className="text-xs sm:text-sm text-[#666666]">
                A glimpse into our digital classrooms, health camps, and tailoring hubs.
              </p>
            </div>
            <Link
              to="/gallery"
              className="text-xs sm:text-sm font-bold text-[#B52C2C] hover:underline"
            >
              Open Full Gallery →
            </Link>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {fieldPhotos.map((item) => (
              <Link
                key={item.id}
                to="/gallery"
                className="group relative rounded-xl overflow-hidden border border-[#E5E5E5] h-44 sm:h-52 block shadow-xs"
              >
                <img
                  src={item.mediaUrl}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent flex flex-col justify-end p-3 text-white">
                  <span className="text-[10px] font-bold uppercase text-[#FCE4E4]">
                    {item.category}
                  </span>
                  <span className="text-xs font-bold line-clamp-1">{item.title}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* 13. Membership & Corporate CSR Split CTA */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-[#650F13] text-white rounded-2xl p-7 sm:p-8 flex flex-col justify-between space-y-5 shadow-sm">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center">
                <Award className="w-6 h-6 text-[#FCE4E4]" />
              </div>
              <h2 className="text-2xl font-extrabold">Become a Changemaker Member</h2>
              <p className="text-sm text-white/85 leading-relaxed">
                Join our community of monthly and annual supporters with an official Member
                ID, digital certificate, quarterly impact reports, and 80G tax benefits.
              </p>
            </div>
            <div>
              <Link
                to="/membership"
                className="inline-flex items-center gap-2 bg-white text-[#650F13] hover:bg-[#FCE4E4] text-sm font-bold px-5 py-2.5 rounded-lg transition-colors"
              >
                <span>View Membership Plans</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E5E5] p-7 sm:p-8 flex flex-col justify-between space-y-5 shadow-xs">
            <div className="space-y-3">
              <div className="w-11 h-11 rounded-xl bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center">
                <Building2 className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-extrabold text-[#171717]">
                Partner With Us for CSR Impact
              </h2>
              <p className="text-sm text-[#666666] leading-relaxed">
                Adopt a rural digital classroom, sponsor a mobile health unit, or establish
                women&apos;s livelihood centers under our MCA CSR-1 approved programs.
              </p>
            </div>
            <div>
              <Link
                to="/csr"
                className="inline-flex items-center gap-2 bg-[#B52C2C] hover:bg-[#992222] text-white text-sm font-bold px-5 py-2.5 rounded-lg transition-colors"
              >
                <HeartHandshake className="w-4 h-4" />
                <span>Explore CSR Partnerships</span>
              </Link>
            </div>
          </div>
        </section>

        {/* 14. Beneficiary Success Stories */}
        <section className="space-y-5">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#171717]">
            Beneficiary Success Stories
          </h2>
          <div className="relative flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setStoryIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
              }
              aria-label="Previous story"
              className="hidden sm:flex w-8 h-8 rounded-full bg-white border border-[#E5E5E5] items-center justify-center text-[#666666] hover:text-[#B52C2C] cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 flex-1">
              {TESTIMONIALS.map((t, idx) => (
                <div
                  key={t.name}
                  className={`bg-white rounded-xl border p-5 shadow-xs flex flex-col justify-between space-y-4 transition-all ${
                    idx === storyIndex ? "border-[#B52C2C]" : "border-[#E5E5E5]"
                  }`}
                >
                  <p className="text-xs sm:text-sm text-[#444444] leading-relaxed italic">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                  <div className="flex items-center gap-3">
                    <img
                      src={t.avatar}
                      alt={t.name}
                      className="w-10 h-10 rounded-full object-cover border border-[#E5E5E5]"
                    />
                    <div>
                      <div className="text-xs font-bold text-[#171717]">{t.name}</div>
                      <div className="text-[11px] text-[#666666]">{t.place}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setStoryIndex((i) => (i + 1) % TESTIMONIALS.length)}
              aria-label="Next story"
              className="hidden sm:flex w-8 h-8 rounded-full bg-white border border-[#E5E5E5] items-center justify-center text-[#666666] hover:text-[#B52C2C] cursor-pointer shrink-0"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </section>

        {/* 15. Quick FAQs */}
        <section className="max-w-4xl mx-auto space-y-4">
          <div className="text-center space-y-1">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
              Frequently Asked Questions
            </h2>
            <p className="text-xs sm:text-sm text-[#666666]">
              Quick answers on 80G tax exemptions, fund allocation, and volunteering.
            </p>
          </div>
          <div className="space-y-2.5">
            {HOME_FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 font-bold text-sm text-[#171717] cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#B52C2C] shrink-0 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="px-5 pb-4 text-xs sm:text-sm text-[#666666] leading-relaxed">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <div className="text-center pt-1">
            <Link
              to="/contact"
              className="text-xs font-bold text-[#B52C2C] hover:underline"
            >
              Have another question? Contact our team →
            </Link>
          </div>
        </section>
      </div>

      {/* Video Player Modal */}
      {videoModal && (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#E5E5E5]">
              <div>
                <h3 className="font-bold text-sm sm:text-base text-[#171717]">
                  {videoModal.title}
                </h3>
                <p className="text-xs text-[#666666]">
                  {videoModal.category} • {videoModal.location}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setVideoModal(null)}
                aria-label="Close video"
                className="p-1.5 rounded-lg hover:bg-[#F7F6F5] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="w-full aspect-video bg-black">
              <iframe
                src={videoModal.mediaUrl}
                title={videoModal.title}
                className="w-full h-full"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
