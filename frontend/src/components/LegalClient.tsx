import React, { useState } from "react";
import { Link } from "react-router-dom";

const SECTIONS = [
  { id: "registration", label: "1. Registration & 80G" },
  { id: "privacy", label: "2. Privacy Policy" },
  { id: "terms", label: "3. Terms & Conditions" },
  { id: "refund", label: "4. Donation & Refund Policy" },
  { id: "grievance", label: "5. Grievance Redressal" },
];

export function LegalClient() {
  const [active, setActive] = useState("registration");

  function download80GCert() {
    const text = `ANUPAMA FOUNDATION - 80G TAX EXEMPTION SUMMARY CERTIFICATE
Trust Registration No: 10672629
12AB Approval Number: 22936239
80G Tax Exemption Number: 10225326
MCA CSR-1 Approval: GG23628
NGO Darpan Unique ID: OR/2020/0259523

Donations to Anupama Foundation are eligible for 50% tax deduction under Section 80G of the Income Tax Act, 1961.
Registered Office: ANUPAMA FOUNDATION, Pipili, Siriapur, Block Chaka, Pipili, Puri - 752104, Odisha
Email: info@anupamafoundations.com
`;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "anupama-foundation-80g-details.txt";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="bg-transparent">
      <section className="bg-[#650F13] text-white py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center space-y-3">
          <div className="text-xs sm:text-sm text-white/75 flex items-center justify-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span>Legal &amp; Compliance</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">
            Legal, Compliance &amp; Policies
          </h1>
          <span className="inline-block bg-[#FCE4E4] text-[#650F13] text-xs font-bold px-4 py-1 rounded-full">
            Updated Dec 2026
          </span>
        </div>
      </section>

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Sticky Index */}
        <aside className="lg:col-span-4 lg:sticky lg:top-24 bg-white rounded-xl border border-[#E5E5E5] p-3 shadow-xs space-y-1">
          {SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              onClick={() => setActive(sec.id)}
              className={`block px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                active === sec.id
                  ? "bg-[#650F13] text-white"
                  : "text-[#171717] hover:bg-[#FCE4E4]/50"
              }`}
            >
              {sec.label}
            </a>
          ))}
        </aside>

        {/* Right Policy Cards */}
        <div className="lg:col-span-8 space-y-6">
          <section
            id="registration"
            className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs space-y-4"
          >
            <h2 className="text-xl font-bold text-[#171717]">
              Registration &amp; Tax Exemption Details
            </h2>
            <div className="flex flex-wrap gap-2 text-xs font-semibold">
              {[
                "Trust Registration",
                "12AB: 22936239",
                "80G: 10225326",
                "CSR-1: GG23628",
                "NGO Darpan: OR/2020/0259523",
              ].map((badge) => (
                <span
                  key={badge}
                  className="bg-[#F7F6F5] border border-[#E5E5E5] px-3 py-1.5 rounded-full text-[#171717]"
                >
                  {badge}
                </span>
              ))}
            </div>
            <button
              type="button"
              onClick={download80GCert}
              className="bg-[#650F13] hover:bg-[#B52C2C] text-white text-xs font-semibold px-4 py-2.5 rounded-lg cursor-pointer"
            >
              Download 80G Certificate Summary
            </button>
          </section>

          <section
            id="privacy"
            className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs space-y-3"
          >
            <h2 className="text-xl font-bold text-[#171717]">Privacy Policy</h2>
            <ul className="list-disc pl-5 space-y-2 text-sm text-[#444444]">
              <li>
                Donor contact and PAN details are collected strictly for statutory 80G receipt
                issuance and regulatory reporting.
              </li>
              <li>
                All online payments are processed via 256-bit SSL encrypted Razorpay
                checkout; we never store raw card numbers on our servers.
              </li>
              <li>Zero third-party sale or commercial sharing of donor or volunteer data.</li>
            </ul>
          </section>

          <section
            id="terms"
            className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs space-y-3"
          >
            <h2 className="text-xl font-bold text-[#171717]">Terms &amp; Conditions</h2>
            <p className="text-sm text-[#444444] leading-relaxed">
              Use of Anupama Foundation&apos;s digital platform constitutes acceptance of our
              charitable governance guidelines. Contributions are utilized exclusively for
              approved educational, healthcare, nutrition, and community livelihood programs.
            </p>
          </section>

          <section
            id="refund"
            className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs space-y-3"
          >
            <h2 className="text-xl font-bold text-[#171717]">Donation &amp; Refund Policy</h2>
            <p className="text-sm text-[#444444] leading-relaxed">
              Donations made voluntarily toward charitable causes are generally non-refundable.
              However, in the event of an erroneous duplicate transaction or technical error,
              donors may write to info@anupamafoundations.com within 7 days of the
              transaction with the Razorpay payment reference for a full refund review.
            </p>
          </section>

          <section
            id="grievance"
            className="bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs space-y-2"
          >
            <h2 className="text-xl font-bold text-[#171717]">Grievance Redressal</h2>
            <p className="text-sm text-[#444444]">
              Compliance &amp; Grievance Officer: <strong>info@anupamafoundations.com</strong>
            </p>
            <p className="text-xs text-[#666666]">
              Address: ANUPAMA FOUNDATION, Pipili, Siriapur, Block Chaka, Pipili, Puri - 752104, Odisha
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
