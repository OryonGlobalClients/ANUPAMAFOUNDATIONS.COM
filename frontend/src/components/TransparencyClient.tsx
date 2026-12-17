import React from "react";
import { Link } from "react-router-dom";
import {
  BadgeCheck,
  Building2,
  CreditCard,
  FileCheck2,
  FileText,
  Landmark,
  ShieldCheck,
} from "lucide-react";

const CREDENTIALS = [
  { Icon: FileCheck2, title: "Trust Reg. No.", sub: "Certificate # 10672629" },
  { Icon: FileText, title: "12AB Certificate", sub: "Certificate # 22936239" },
  { Icon: ShieldCheck, title: "80G Tax Exemption", sub: "Certificate # 10225326" },
  { Icon: Building2, title: "CSR-1 Approval", sub: "Certificate # GG23628" },
  { Icon: BadgeCheck, title: "NGO Darpan ID", sub: "ID # OR/2020/0259523" },
  { Icon: CreditCard, title: "PAN Card", sub: "Trust PAN # AAATA5233K" },
];

export function TransparencyClient() {
  return (
    <div className="bg-transparent">
      {/* Dark Maroon Hero */}
      <section className="bg-[#650F13] text-white py-14">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 text-center space-y-3">
          <div className="text-xs sm:text-sm text-white/75 flex items-center justify-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span>Transparency</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold max-w-2xl mx-auto">
            Financial Transparency &amp; Accountability
          </h1>
          <div>
            <span className="inline-block bg-[#FCE4E4] text-[#650F13] text-xs font-bold px-4 py-1.5 rounded-full">
              100% Audited &amp; 80G Compliant
            </span>
          </div>
        </div>
      </section>

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-12 space-y-12">
        {/* How Every Rupee is Used */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#171717] uppercase tracking-wide">
            How Every Rupee Is Used
          </h2>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Donut Chart Card */}
            <div className="lg:col-span-6 bg-white rounded-xl border border-[#E5E5E5] p-6 shadow-xs flex flex-col sm:flex-row items-center gap-6 justify-center">
              <div
                className="w-40 h-40 rounded-full relative flex items-center justify-center shrink-0"
                style={{
                  background:
                    "conic-gradient(#B52C2C 0deg 331.2deg, #D95353 331.2deg 349.2deg, #650F13 349.2deg 360deg)",
                }}
              >
                <div className="w-24 h-24 rounded-full bg-white flex flex-col items-center justify-center">
                  <span className="text-xl font-extrabold text-[#171717]">92%</span>
                  <span className="text-[10px] text-[#666666] font-semibold">Programs</span>
                </div>
              </div>

              <ul className="space-y-2.5 text-sm">
                <li className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#B52C2C]" />
                  <span className="font-medium">92% Direct Programs</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#D95353]" />
                  <span className="font-medium">5% Operations &amp; Admin</span>
                </li>
                <li className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 rounded-xs bg-[#650F13]" />
                  <span className="font-medium">3% Fundraising</span>
                </li>
              </ul>
            </div>

            {/* 4 Metric Cards */}
            <div className="lg:col-span-6 grid grid-cols-2 gap-4">
              {[
                { val: "To be declared soon", label: "Total Raised (FY 25–26)" },
                { val: "92%", label: "Program Impact" },
                { val: "45+", label: "Audited Projects" },
                { val: "100%", label: "Statutory Compliance" },
              ].map((k) => (
                <div
                  key={k.label}
                  className="bg-white rounded-xl border border-[#E5E5E5] p-5 flex flex-col justify-center text-center shadow-xs"
                >
                  <div
                    className={`font-extrabold text-[#B52C2C] ${
                      k.val.length > 8 ? "text-base sm:text-lg" : "text-2xl sm:text-3xl"
                    }`}
                  >
                    {k.val}
                  </div>
                  <div className="text-xs text-[#666666] mt-1">{k.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Registration & Statutory Credentials */}
        <section className="space-y-5">
          <h2 className="text-lg sm:text-xl font-extrabold text-center text-[#171717] uppercase tracking-wide">
            Registration &amp; Statutory Credentials
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {CREDENTIALS.map(({ Icon, title, sub }) => (
              <div
                key={title}
                className="bg-white rounded-xl border border-[#E5E5E5] p-6 text-center shadow-xs space-y-2.5"
              >
                <div className="w-11 h-11 rounded-full bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center mx-auto">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#171717]">{title}</h3>
                <p className="text-xs text-[#666666]">{sub}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Annual Reports & Audited Statements */}
        <section className="space-y-4">
          <h2 className="text-lg sm:text-xl font-extrabold text-[#171717] uppercase tracking-wide">
            Annual Reports &amp; Audited Financial Statements
          </h2>
          <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#FCE4E4] text-[#B52C2C] flex items-center justify-center shrink-0">
                <Landmark className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <span className="inline-block bg-[#FCE4E4] text-[#650F13] text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                  To Be Announced Soon
                </span>
                <div className="text-sm sm:text-base font-bold text-[#171717]">
                  Annual Reports &amp; Audited Statements
                </div>
                <p className="text-xs sm:text-sm text-[#666666]">
                  Official annual reports and audited financial statements will be published here soon.
                </p>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
