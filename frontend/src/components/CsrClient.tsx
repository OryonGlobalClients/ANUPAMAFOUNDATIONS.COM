import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Link } from "react-router-dom";
import {
  BarChart3,
  CheckCircle2,
  FileSpreadsheet,
  ShieldCheck,
  Users,
} from "lucide-react";

const WHY_CSR = [
  {
    Icon: ShieldCheck,
    title: "CSR-1 & 80G Certified",
    desc: "MCA CSR-1 registered implementing agency with valid 12AB and 80G compliance.",
  },
  {
    Icon: BarChart3,
    title: "Transparent Utilization",
    desc: "Quarterly fund utilization statements and third-party audited reports.",
  },
  {
    Icon: FileSpreadsheet,
    title: "Dedicated Impact Reports",
    desc: "Baseline-to-endline beneficiary metrics aligned with UN SDG targets.",
  },
  {
    Icon: Users,
    title: "Custom Employee Volunteering",
    desc: "Structured weekend field drives and virtual mentoring for corporate teams.",
  },
];

const CSR_OPPORTUNITIES = [
  {
    title: "Adopt a Digital Classroom",
    desc: "Equip a rural government school with smartboards, tablets, and digital STEM fellows.",
    image: "/images/blog-digital-classroom.jpg",
  },
  {
    title: "Sponsor a Mobile Health Unit",
    desc: "Fund a fully stocked medical van delivering primary healthcare across 25 villages.",
    image: "/images/event-health-camp.jpg",
  },
  {
    title: "Women's Livelihood Centers",
    desc: "Establish tailoring & micro-entrepreneurship centers for 100+ rural women artisans.",
    image: "/images/event-skill-workshop.jpg",
  },
];

export function CsrClient() {
  const [form, setForm] = useState({
    companyName: "",
    contactName: "",
    workEmail: "",
    phone: "",
    focusArea: "Rural Digital Classrooms",
    budgetRange: "₹10L – ₹25L",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (
      !form.companyName.trim() ||
      !form.contactName.trim() ||
      !form.workEmail.trim() ||
      !form.phone.trim() ||
      !form.message.trim()
    ) {
      setError("Please fill all CSR inquiry fields.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/csr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit CSR inquiry.");
      } else {
        setSuccess(true);
        setForm({
          companyName: "",
          contactName: "",
          workEmail: "",
          phone: "",
          focusArea: "Rural Digital Classrooms",
          budgetRange: "₹10L – ₹25L",
          message: "",
        });
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-transparent">
      {/* Split Hero */}
      <section className="bg-white border-b border-[#E5E5E5] py-10 sm:py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-4">
            <div className="text-xs sm:text-sm text-[#666666] flex items-center gap-2">
              <Link to="/" className="hover:text-[#B52C2C]">
                Home
              </Link>
              <span>/</span>
              <span>CSR &amp; Partners</span>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-[#FCE4E4] text-[#650F13] text-xs font-bold px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5 text-[#B52C2C]" />
              CSR-1 Registered &amp; 80G Compliant
            </span>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717] leading-tight">
              Partner With Us for Sustainable Impact
            </h1>
            <p className="text-sm sm:text-base text-[#666666] leading-relaxed">
              Collaborate with Anupama Foundation to execute high-impact Schedule VII CSR
              initiatives in rural education, preventive healthcare, and women&apos;s
              livelihoods.
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href="#csr-inquiry"
                className="bg-[#B52C2C] hover:bg-[#992222] text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
              >
                Inquire Now
              </a>
              <Link
                to="/transparency"
                className="border border-[#E5E5E5] hover:border-[#B52C2C] text-[#171717] text-sm font-semibold px-5 py-2.5 rounded-lg"
              >
                View Our Impact
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src="/images/hero-classroom.jpg"
              alt="Corporate CSR Classroom Partnership"
              className="w-full h-72 sm:h-80 object-cover rounded-2xl border border-[#E5E5E5] shadow-sm"
            />
          </div>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-12 space-y-14">
        {/* Why Partner */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#171717]">
            Why Partner With Anupama Foundation
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_CSR.map(({ Icon, title, desc }) => (
              <div
                key={title}
                className="bg-white rounded-xl border border-[#E5E5E5] p-6 text-center shadow-xs space-y-3"
              >
                <div className="w-12 h-12 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center mx-auto">
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-[#171717]">{title}</h3>
                <p className="text-xs sm:text-sm text-[#666666]">{desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CSR Partnership Opportunities */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#171717]">
            CSR Partnership Opportunities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {CSR_OPPORTUNITIES.map((item) => (
              <article
                key={item.title}
                className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden shadow-xs flex flex-col justify-between"
              >
                <div>
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-5 space-y-2">
                    <h3 className="text-base font-bold text-[#171717]">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-[#666666]">{item.desc}</p>
                  </div>
                </div>
                <div className="px-5 pb-5 flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#666666]">Scalable Model</span>
                  <a
                    href="#csr-inquiry"
                    onClick={() => setForm((f) => ({ ...f, focusArea: item.title }))}
                    className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-3.5 py-1.5 rounded-lg"
                  >
                    Explore Program
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Case Study + Inquiry Form Split */}
        <section id="csr-inquiry" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs space-y-5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#171717]">
              CSR Impact Case Study: 12,000+ Students Empowered Across 45 Rural Schools
            </h2>
            <p className="text-sm text-[#666666] leading-relaxed">
              In partnership with regional corporate CSR teams, we equipped 45 rural
              schools in Khordha and Sundargarh with digital smart classrooms and local
              teaching fellows—lifting STEM proficiency by 41%.
            </p>
            <div className="grid grid-cols-2 gap-4 pt-2">
              {[
                { num: "12,000+", label: "Students Reached" },
                { num: "45+", label: "Partner Schools" },
                { num: "45+", label: "Villages Covered" },
                { num: "800+", label: "Employee Volunteers" },
              ].map((m) => (
                <div key={m.label} className="bg-[#F7F6F5] rounded-lg p-3.5">
                  <div className="text-xl font-extrabold text-[#B52C2C]">{m.num}</div>
                  <div className="text-xs text-[#666666]">{m.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5E5E5] p-6 sm:p-8 shadow-xs">
            <h2 className="text-xl font-extrabold text-[#171717] mb-4">
              Corporate Partnership Inquiry
            </h2>
            {success ? (
              <div className="bg-[#FCE4E4]/50 border border-[#FCE4E4] rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-green-700 mx-auto" />
                <div className="font-bold text-[#171717]">Inquiry Submitted!</div>
                <p className="text-xs sm:text-sm text-[#666666]">
                  Our CSR Partnerships Desk will respond with a tailored proposal &amp;
                  CSR-1 compliance dossier within 24 hours.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    placeholder="Company Name *"
                    className="border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                  <input
                    type="text"
                    required
                    value={form.contactName}
                    onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                    placeholder="Contact Name *"
                    className="border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={form.workEmail}
                    onChange={(e) => setForm({ ...form, workEmail: e.target.value })}
                    placeholder="Work Email *"
                    className="border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Phone Number *"
                    className="border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <select
                    value={form.focusArea}
                    onChange={(e) => setForm({ ...form, focusArea: e.target.value })}
                    className="border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm bg-white"
                  >
                    <option value="Rural Digital Classrooms">Rural Digital Classrooms</option>
                    <option value="Mobile Health Clinics">Mobile Health Clinics</option>
                    <option value="Women's Livelihood Centers">
                      Women&apos;s Livelihood Centers
                    </option>
                    <option value="Child Nutrition & Relief">Child Nutrition &amp; Relief</option>
                  </select>
                  <select
                    value={form.budgetRange}
                    onChange={(e) => setForm({ ...form, budgetRange: e.target.value })}
                    className="border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm bg-white"
                  >
                    <option value="₹5L – ₹10L">₹5L – ₹10L</option>
                    <option value="₹10L – ₹25L">₹10L – ₹25L</option>
                    <option value="₹25L – ₹50L">₹25L – ₹50L</option>
                    <option value="₹50L+">₹50L+</option>
                  </select>
                </div>
                <textarea
                  rows={3}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Share your CSR goals, target geography, or timeline *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                />
                {error && <p className="text-xs font-medium text-[#B52C2C]">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Partnership Inquiry"}
                </button>
              </form>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
