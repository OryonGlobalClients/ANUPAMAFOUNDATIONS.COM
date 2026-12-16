import React from "react";
import { Award, Printer, ShieldCheck, X } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

interface CertificateModalProps {
  open: boolean;
  onClose: () => void;
  memberName: string;
  memberId: string;
  planName: string;
  certificateCode: string;
  city?: string;
  issuedAt?: string;
}

export function CertificateModal({
  open,
  onClose,
  memberName,
  memberId,
  planName,
  certificateCode,
  city,
  issuedAt,
}: CertificateModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden border border-[#E5E5E5]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E5] no-print">
          <div className="flex items-center gap-2 font-bold text-[#171717]">
            <Award className="w-5 h-5 text-[#B52C2C]" />
            <span>Official Digital Membership Certificate</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-3.5 py-2 rounded-lg cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close certificate"
              className="p-1.5 rounded-lg hover:bg-[#F7F6F5] text-[#666666] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Certificate Body */}
        <div className="p-6 sm:p-10 bg-[#FFFDFC]">
          <div className="border-4 border-[#650F13] rounded-xl p-6 sm:p-8 relative bg-white">
            <div className="border border-[#FCE4E4] rounded-lg p-6 text-center space-y-4">
              <div className="flex justify-center">
                <BrandLogo />
              </div>

              <div className="inline-flex items-center gap-1.5 bg-[#FCE4E4] text-[#650F13] text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                <ShieldCheck className="w-3.5 h-3.5 text-[#B52C2C]" />
                12AB &amp; 80G Certified Organization
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#650F13]">
                Certificate of Membership
              </h2>

              <p className="text-sm text-[#666666]">This is proudly presented to</p>

              <div className="text-2xl sm:text-3xl font-bold text-[#171717] border-b-2 border-[#B52C2C]/30 inline-block pb-1 px-6">
                {memberName}
              </div>

              <p className="text-sm text-[#666666] max-w-md mx-auto leading-relaxed">
                in recognition of your valued commitment as a{" "}
                <strong className="text-[#B52C2C]">{planName}</strong>
                {city ? ` from ${city}` : ""}, supporting rural education, healthcare, and
                community empowerment across India.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-[#E5E5E5] text-xs">
                <div>
                  <div className="text-[#666666]">Member ID</div>
                  <div className="font-bold text-[#171717] mt-0.5">{memberId}</div>
                </div>
                <div>
                  <div className="text-[#666666]">Certificate No.</div>
                  <div className="font-bold text-[#171717] mt-0.5">{certificateCode}</div>
                </div>
                <div>
                  <div className="text-[#666666]">Date Issued</div>
                  <div className="font-bold text-[#171717] mt-0.5">
                    {issuedAt ||
                      new Date().toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                  </div>
                </div>
              </div>

              <div className="pt-4 flex items-center justify-between text-left text-xs text-[#666666]">
                <div>
                  <div className="font-bold text-[#650F13]">Jyoti Ranjan Swain</div>
                  <div>Founder &amp; Chairperson</div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-[#650F13]">Anupama Parida</div>
                  <div>Executive Director</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
