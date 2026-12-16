import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search } from "lucide-react";
import type { CampaignItem } from "@/lib/seed-data";

const CAUSES = [
  "All Causes",
  "Education",
  "Healthcare",
  "Women Empowerment",
  "Child Nutrition",
  "Disaster Relief",
];

export function CampaignsClient({
  initialCampaigns,
}: {
  initialCampaigns: CampaignItem[];
}) {
  const [search, setSearch] = useState("");
  const [selectedCause, setSelectedCause] = useState("All Causes");
  const [sortBy, setSortBy] = useState<"latest" | "progress" | "target">("latest");
  const [page, setPage] = useState(1);

  const featured = useMemo(
    () => initialCampaigns.find((c) => c.featured) || initialCampaigns[0],
    [initialCampaigns]
  );

  const filtered = useMemo(() => {
    const list = initialCampaigns.filter((c) => {
      if (c.id === featured?.id && selectedCause === "All Causes" && !search.trim()) {
        return false;
      }
      if (selectedCause !== "All Causes" && c.cause !== selectedCause) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        if (
          !c.title.toLowerCase().includes(q) &&
          !c.shortDescription.toLowerCase().includes(q) &&
          !c.cause.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });

    if (sortBy === "progress") {
      return [...list].sort(
        (a, b) => b.raisedAmount / b.targetAmount - a.raisedAmount / a.targetAmount
      );
    }
    if (sortBy === "target") {
      return [...list].sort((a, b) => b.targetAmount - a.targetAmount);
    }
    return list;
  }, [initialCampaigns, featured, selectedCause, search, sortBy]);

  const pageSize = 6;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const items = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const featuredPct = featured
    ? Math.min(100, Math.round((featured.raisedAmount / featured.targetAmount) * 100))
    : 0;

  return (
    <div className="bg-transparent">
      {/* Hero */}
      <section className="relative h-[280px] sm:h-[310px] w-full overflow-hidden">
        <img
          src="/images/volunteer-group.jpg"
          alt="Our Campaigns and Causes"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-[#650F13]/75" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col items-center justify-center text-center text-white">
          <div className="text-xs sm:text-sm text-white/80 mb-2 flex items-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span>Campaigns</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold">Our Campaigns &amp; Causes</h1>
          <p className="mt-2.5 text-sm sm:text-base text-white/90 max-w-xl">
            Empowering communities through impactful, sustainable initiatives.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        {/* Search & Filters */}
        <div className="space-y-4">
          <div className="relative max-w-2xl mx-auto">
            <Search className="w-4 h-4 text-[#666666] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search campaigns..."
              className="w-full bg-white border border-[#E5E5E5] rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2">
            {CAUSES.map((cause) => (
              <button
                key={cause}
                type="button"
                onClick={() => {
                  setSelectedCause(cause);
                  setPage(1);
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-colors cursor-pointer ${
                  selectedCause === cause
                    ? "bg-[#B52C2C] text-white"
                    : "bg-white text-[#171717] border border-[#E5E5E5] hover:border-[#B52C2C]"
                }`}
              >
                {cause}
              </button>
            ))}
          </div>

          <div className="flex justify-end">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              aria-label="Sort campaigns"
              className="bg-white border border-[#E5E5E5] rounded-lg px-3 py-1.5 text-xs font-medium text-[#171717]"
            >
              <option value="latest">Sort by: Latest</option>
              <option value="progress">Sort by: Most Funded</option>
              <option value="target">Sort by: Highest Goal</option>
            </select>
          </div>
        </div>

        {/* Featured Campaign Card */}
        {featured && (
          <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 items-center">
            <div className="md:col-span-6 h-60 sm:h-72">
              <img
                src={featured.image}
                alt={featured.title}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="md:col-span-6 p-6 sm:p-8 space-y-4">
              <span className="inline-block bg-[#FCE4E4] text-[#B52C2C] text-[11px] font-bold px-3 py-1 rounded uppercase">
                Featured
              </span>
              <h2 className="text-2xl font-extrabold text-[#171717]">{featured.title}</h2>
              <p className="text-sm text-[#666666] leading-relaxed">
                {featured.shortDescription}
              </p>

              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span>Target: ₹{featured.targetAmount.toLocaleString("en-IN")}</span>
                  <span className="text-[#B52C2C]">{featuredPct}%</span>
                </div>
                <div className="h-2.5 bg-[#FCE4E4] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#B52C2C] rounded-full"
                    style={{ width: `${featuredPct}%` }}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="text-sm">
                  <span className="text-[#666666]">Raised: </span>
                  <strong className="text-[#171717]">
                    ₹{featured.raisedAmount.toLocaleString("en-IN")}
                  </strong>
                </div>
                <Link
                  to={`/donate?campaign=${featured.slug}`}
                  className="bg-[#B52C2C] hover:bg-[#992222] text-white text-sm font-semibold px-5 py-2.5 rounded-lg"
                >
                  Donate Now
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Campaign Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((camp) => {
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
                    <div className="text-[11px] font-bold text-[#B52C2C] uppercase">
                      {camp.cause}
                    </div>
                    <h3 className="text-base font-bold text-[#171717]">{camp.title}</h3>
                    <p className="text-xs text-[#666666] line-clamp-2">
                      {camp.shortDescription}
                    </p>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="h-2 bg-[#FCE4E4] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-[#B52C2C] rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[11px] text-[#666666] mt-1">
                        <span>Target ₹{camp.targetAmount.toLocaleString("en-IN")}</span>
                        <span className="font-semibold text-[#171717]">{pct}%</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2 border-t border-[#F1EFEF]">
                      <div className="text-xs">
                        <span className="text-[#666666]">Raised </span>
                        <strong className="text-[#171717]">
                          ₹{camp.raisedAmount.toLocaleString("en-IN")}
                        </strong>
                      </div>
                      <Link
                        to={`/donate?campaign=${camp.slug}`}
                        className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-4 py-1.5 rounded-lg"
                      >
                        Donate Now
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-center gap-2">
          <button
            type="button"
            disabled={currentPage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 text-xs text-[#666666] disabled:opacity-40 cursor-pointer"
          >
            Prev
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`w-8 h-8 rounded-full text-xs font-bold cursor-pointer ${
                p === currentPage
                  ? "bg-[#B52C2C] text-white"
                  : "bg-white border border-[#E5E5E5] text-[#171717]"
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 text-xs text-[#666666] disabled:opacity-40 cursor-pointer"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
