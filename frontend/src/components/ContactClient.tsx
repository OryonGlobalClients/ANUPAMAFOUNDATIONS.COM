import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { Link } from "react-router-dom";
import {
  CheckCircle2,
  ChevronDown,
  Facebook,
  Instagram,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from "lucide-react";

const FAQS = [
  {
    q: "How do I receive my 80G tax exemption certificate?",
    a: "Every verified donation with a valid PAN number automatically receives an official 80G tax exemption receipt via email and inside your Donor Portal immediately after Razorpay payment confirmation.",
  },
  {
    q: "How can I join as a volunteer?",
    a: "Visit our Volunteer page or click Register on any upcoming event to submit your availability and skills. Our coordinator onboarded cohort orientations run monthly.",
  },
  {
    q: "Do you partner with corporates for CSR?",
    a: "Yes. Anupama Foundation is MCA CSR-1 registered and 12AB/80G compliant. You can submit a partnership inquiry on our CSR page for customized project proposals.",
  },
  {
    q: "How are donated funds allocated?",
    a: "92% of all funds go directly to grassroots programs (education, mobile clinics, child nutrition, and women skill hubs), 5% to administration, and 3% to outreach.",
  },
];

export function ContactClient() {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    subject: "General Enquiry",
    message: "",
  });
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!form.fullName.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Unable to send message.");
      } else {
        setSuccess(true);
        setForm({
          fullName: "",
          email: "",
          phone: "",
          subject: "General Enquiry",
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
      {/* Hero */}
      <section className="relative h-[250px] sm:h-[280px] w-full overflow-hidden">
        <img
          src="/images/hero-classroom.jpg"
          alt="Get in Touch With Us"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col items-center justify-center text-center text-white pb-8">
          <div className="text-xs sm:text-sm text-white/80 mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span>Contact</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Get in Touch With Us</h1>
        </div>
      </section>

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 pb-14 space-y-12">
        {/* 3 Floating Contact Info Cards */}
        <div className="-mt-12 relative z-20 grid grid-cols-1 md:grid-cols-3 gap-5">
          {[
            { Icon: Phone, title: "Call Us", info: "+91 99375 00564" },
            {
              Icon: Mail,
              title: "Email Us",
              info: "info@anupamafoundations.com",
            },
            {
              Icon: MapPin,
              title: "Visit Our Office",
              info: "ANUPAMA FOUNDATION, Pipili, Siriapur, Block Chaka, Pipili, Puri - 752104, Odisha",
            },
          ].map(({ Icon, title, info }) => (
            <div
              key={title}
              className="bg-white rounded-xl border border-[#E5E5E5] shadow-md p-6 text-center space-y-2"
            >
              <div className="w-11 h-11 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center mx-auto">
                <Icon className="w-5 h-5" />
              </div>
              <h2 className="text-sm font-bold text-[#171717]">{title}</h2>
              <p className="text-xs sm:text-sm text-[#666666]">{info}</p>
            </div>
          ))}
        </div>

        {/* Send Message + Map & Office Hours */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E5E5] shadow-xs p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-[#171717] mb-5">
              Send Us a Message
            </h2>

            {success ? (
              <div className="bg-[#FCE4E4]/50 border border-[#FCE4E4] rounded-xl p-6 text-center space-y-3">
                <CheckCircle2 className="w-10 h-10 text-green-700 mx-auto" />
                <h3 className="font-bold text-[#171717]">Message Sent!</h3>
                <p className="text-sm text-[#666666]">
                  Thank you for contacting Anupama Foundation. Our team will reply within
                  1 business day.
                </p>
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="text-xs font-bold text-[#B52C2C] hover:underline cursor-pointer"
                >
                  Send Another Message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Full Name *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                />
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email Address *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                />
                <input
                  type="tel"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="Phone Number"
                  className="w-full border border-[#E5E5E5] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                />
                <select
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  className="w-full border border-[#E5E5E5] rounded-lg px-4 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                >
                  <option value="General Enquiry">General Enquiry</option>
                  <option value="Donation & 80G Receipt">Donation &amp; 80G Receipt</option>
                  <option value="Volunteering">Volunteering</option>
                  <option value="CSR Partnership">CSR Partnership</option>
                  <option value="Media & Press">Media &amp; Press</option>
                </select>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="Message *"
                  className="w-full border border-[#E5E5E5] rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                />

                {error && <p className="text-xs font-medium text-[#B52C2C]">{error}</p>}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-3 rounded-lg text-sm cursor-pointer"
                >
                  {submitting ? "Sending..." : "Send Message"}
                </button>
              </form>
            )}
          </div>

          <div className="lg:col-span-6 bg-white rounded-2xl border border-[#E5E5E5] shadow-xs overflow-hidden flex flex-col justify-between">
            <div className="h-64 w-full bg-[#EFECE9]">
              <iframe
                title="Anupama Foundation Office Map"
                src="https://maps.google.com/maps?q=Pipili,Siriapur,Puri,Odisha,752104&t=&z=14&ie=UTF8&iwloc=&output=embed"
                className="w-full h-full border-0"
                loading="lazy"
              />
            </div>
            <div className="p-6 text-center space-y-4">
              <div>
                <h3 className="text-base font-bold text-[#171717]">Office Hours</h3>
                <p className="text-xs sm:text-sm text-[#666666] mt-1">
                  Mon–Sat • 9:30 AM – 6:00 PM IST
                </p>
              </div>
              <div>
                <h3 className="text-base font-bold text-[#171717] mb-2.5">Follow Us</h3>
                <div className="flex items-center justify-center gap-3">
                  {[Facebook, Instagram, Youtube, Linkedin].map((Icon, idx) => (
                    <span
                      key={idx}
                      className="w-9 h-9 rounded-lg bg-[#F7F6F5] border border-[#E5E5E5] flex items-center justify-center text-[#171717]"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <section className="space-y-4 max-w-4xl mx-auto">
          <h2 className="text-2xl font-extrabold text-center text-[#171717]">
            Frequently Asked Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((item, idx) => {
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
                      className={`w-4 h-4 text-[#B52C2C] transition-transform ${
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
        </section>
      </div>
    </div>
  );
}
