import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  HandHeart,
  TrendingUp,
  Users,
  X,
} from "lucide-react";

const WHY_VOLUNTEER = [
  {
    Icon: HandHeart,
    title: "Grassroots Impact",
    desc: "Contribute directly to village classrooms, health camps, and nutrition drives.",
  },
  {
    Icon: Award,
    title: "Official Certificate",
    desc: "Receive verified volunteering credentials and recommendation letters.",
  },
  {
    Icon: TrendingUp,
    title: "Skill Growth",
    desc: "Develop community leadership, field coordination, and communication skills.",
  },
  {
    Icon: Users,
    title: "Supportive Network",
    desc: "Connect with passionate changemakers, educators, and clinicians across India.",
  },
];

const OPPORTUNITIES = [
  {
    tags: ["Odisha & Bihar", "Weekends"],
    title: "Rural Teaching Fellow",
    desc: "Lead joyful foundational math, science, and digital literacy sessions for rural school children.",
    location: "Odisha & Bihar",
  },
  {
    tags: ["Mobile Clinics", "Flexible"],
    title: "Health Camp Coordinator",
    desc: "Support medical camp registration, patient guidance, and health awareness desks.",
    location: "Odisha & Jharkhand",
  },
  {
    tags: ["Remote", "4 hrs/week"],
    title: "Digital & Outreach Volunteer",
    desc: "Craft field stories, impact graphics, and fundraising outreach campaigns remotely.",
    location: "Remote / Pan-India",
  },
];

export function VolunteerClient() {
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState("Rural Teaching Fellow");
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    availability: "Weekends",
    skills: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  function openModal(role: string) {
    setSelectedRole(role);
    setSubmitted(false);
    setError("");
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!form.fullName.trim() || !form.email.trim() || !form.phone.trim() || !form.city.trim()) {
      setError("Please fill all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/volunteers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, opportunity: selectedRole }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to submit application.");
      } else {
        setSubmitted(true);
        setForm({
          fullName: "",
          email: "",
          phone: "",
          city: "",
          availability: "Weekends",
          skills: "",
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
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-12">
        {/* Centered Header & Wide Volunteer Banner */}
        <section className="text-center space-y-4">
          <div className="text-xs sm:text-sm text-[#666666] flex items-center justify-center gap-2">
            <Link to="/" className="hover:text-[#B52C2C]">
              Home
            </Link>
            <span>/</span>
            <span className="text-[#171717] font-medium">Volunteer</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#171717]">
            Become a Volunteer – Be the Change
          </h1>
          <p className="text-sm sm:text-base text-[#666666] max-w-xl mx-auto">
            Empowering communities through dedicated volunteers, youth educators, and
            healthcare coordinators across India.
          </p>
          <div>
            <button
              type="button"
              onClick={() => openModal("Rural Teaching Fellow")}
              className="bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold text-sm px-6 py-2.5 rounded-lg shadow-xs cursor-pointer"
            >
              Register Now
            </button>
          </div>

          <div className="pt-3">
            <img
              src="/images/volunteer-group.jpg"
              alt="Anupama Foundation volunteers teaching village children"
              className="w-full h-[260px] sm:h-[360px] object-cover rounded-2xl border border-[#E5E5E5] shadow-sm"
            />
          </div>
        </section>

        {/* Why Volunteer With Us */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#171717]">
            Why Volunteer With Us
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {WHY_VOLUNTEER.map(({ Icon, title, desc }) => (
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

        {/* Volunteer Opportunities */}
        <section className="space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-center text-[#171717]">
            Volunteer Opportunities
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {OPPORTUNITIES.map((opp) => (
              <div
                key={opp.title}
                className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs flex flex-col justify-between space-y-4 hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap gap-2">
                    {opp.tags.map((tag) => (
                      <span
                        key={tag}
                        className="bg-[#FCE4E4] text-[#650F13] text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <h3 className="text-lg font-bold text-[#171717]">{opp.title}</h3>
                  <p className="text-xs sm:text-sm text-[#666666] leading-relaxed">
                    {opp.desc}
                  </p>
                </div>

                <div className="pt-2 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                    <Globe2 className="w-3.5 h-3.5 text-[#B52C2C]" />
                    <span>{opp.location}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => openModal(opp.title)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-[#B52C2C] hover:underline cursor-pointer"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Volunteer Registration Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-[#E5E5E5] shadow-2xl overflow-hidden">
            <div className="bg-[#650F13] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#FCE4E4]">Volunteer Application</div>
                <h3 className="font-bold text-base">{selectedRole}</h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {submitted ? (
              <div className="p-6 text-center space-y-4">
                <CheckCircle2 className="w-12 h-12 text-green-700 mx-auto" />
                <h4 className="text-xl font-bold text-[#171717]">
                  Application Received!
                </h4>
                <p className="text-sm text-[#666666]">
                  Our Volunteer Coordinator will reach out within 48 hours with orientation
                  details.
                </p>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="bg-[#B52C2C] text-white text-sm font-semibold px-6 py-2.5 rounded-lg cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-3.5">
                <select
                  value={selectedRole}
                  onChange={(e) => setSelectedRole(e.target.value)}
                  className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm bg-white"
                >
                  {OPPORTUNITIES.map((o) => (
                    <option key={o.title} value={o.title}>
                      {o.title}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Full Name *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="Email Address *"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Phone Number *"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    placeholder="City *"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                  />
                  <select
                    value={form.availability}
                    onChange={(e) => setForm({ ...form, availability: e.target.value })}
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm bg-white"
                  >
                    <option value="Weekends">Weekends</option>
                    <option value="Weekdays">Weekdays</option>
                    <option value="4 hrs/week (Remote)">4 hrs/week (Remote)</option>
                    <option value="Full-time Fellowship">Full-time Fellowship</option>
                  </select>
                </div>
                <textarea
                  rows={2}
                  value={form.skills}
                  onChange={(e) => setForm({ ...form, skills: e.target.value })}
                  placeholder="Skills or prior volunteering experience"
                  className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm"
                />
                {error && <p className="text-xs font-medium text-[#B52C2C]">{error}</p>}
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Submit Volunteer Application"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
