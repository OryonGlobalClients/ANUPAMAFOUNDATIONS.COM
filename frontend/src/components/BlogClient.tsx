import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Search } from "lucide-react";
import type { BlogItem } from "@/lib/seed-data";

const TOP_CATEGORIES = [
  "All",
  "Education",
  "Healthcare",
  "Women Empowerment",
  "Field Stories",
];

const POPULAR_TAGS = ["Health", "Youth", "Odisha", "Empowerment", "Volunteers", "Donate"];
const PAGE_SIZE = 4;

export function BlogClient({ initialBlogs }: { initialBlogs: BlogItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const featuredArticle = useMemo(
    () => initialBlogs.find((b) => b.featured) || initialBlogs[0],
    [initialBlogs]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    initialBlogs.forEach((b) => {
      counts[b.category] = (counts[b.category] || 0) + 1;
    });
    return Object.entries(counts);
  }, [initialBlogs]);

  const filteredBlogs = useMemo(() => {
    return initialBlogs.filter((b) => {
      if (b.id === featuredArticle?.id && selectedCategory === "All" && !selectedTag && !searchQuery) {
        return false;
      }
      if (selectedCategory !== "All" && b.category !== selectedCategory) {
        return false;
      }
      if (
        selectedTag &&
        !b.tags.some((t) => t.toLowerCase() === selectedTag.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          b.title.toLowerCase().includes(q) ||
          b.excerpt.toLowerCase().includes(q) ||
          b.author.toLowerCase().includes(q) ||
          b.category.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [initialBlogs, featuredArticle, selectedCategory, selectedTag, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredBlogs.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginatedBlogs = filteredBlogs.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  );

  const recentPosts = initialBlogs.slice(0, 3);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSearchQuery(searchInput);
    setPage(1);
  }

  return (
    <div className="bg-transparent">
      {/* Maroon-Gradient Split Hero */}
      <section className="relative h-[290px] sm:h-[320px] w-full overflow-hidden">
        <img
          src="/images/hero-community.jpg"
          alt="Stories and impact from rural communities"
          className="absolute inset-0 w-full h-full object-cover object-right"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              "linear-gradient(90deg, #650F13 0%, rgba(101,15,19,0.92) 45%, rgba(101,15,19,0.35) 100%)",
          }}
        />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col justify-center pb-10 text-white">
          <div className="text-xs sm:text-sm text-white/80 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-white font-medium">Blog</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight max-w-md">
            Stories &amp; Impact Journal
          </h1>
        </div>
      </section>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 pb-12">
        {/* Overlapping White Featured Article Card */}
        {featuredArticle && (
          <div className="-mt-16 relative z-20 bg-white rounded-xl border border-[#E5E5E5] shadow-md p-4 sm:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <Link
              to={`/blog/${featuredArticle.slug}`}
              className="md:col-span-5 block overflow-hidden rounded-lg h-56 sm:h-64"
            >
              <img
                src={featuredArticle.image}
                alt={featuredArticle.title}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
              />
            </Link>

            <div className="md:col-span-7 space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#FCE4E4] text-[#B52C2C] text-[11px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                  Featured
                </span>
                <span className="bg-[#FCE4E4]/60 text-[#650F13] text-[11px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                  {featuredArticle.category}
                </span>
              </div>

              <h2 className="text-xl sm:text-2xl font-extrabold text-[#171717] leading-snug">
                <Link
                  to={`/blog/${featuredArticle.slug}`}
                  className="hover:text-[#B52C2C] transition-colors"
                >
                  {featuredArticle.title}
                </Link>
              </h2>

              <p className="text-xs sm:text-sm font-medium text-[#666666]">
                By {featuredArticle.author} • {featuredArticle.publishedAt}
              </p>

              <p className="text-sm text-[#666666] leading-relaxed">
                {featuredArticle.excerpt}
              </p>

              <Link
                to={`/blog/${featuredArticle.slug}`}
                className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B52C2C] hover:underline pt-1"
              >
                <span>Read Article</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-2.5 mt-8 mb-6">
          {TOP_CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                  active
                    ? "bg-[#B52C2C] text-white shadow-xs"
                    : "bg-white text-[#171717] border border-[#E5E5E5] hover:border-[#B52C2C]"
                }`}
              >
                {cat}
              </button>
            );
          })}
          {(selectedTag || searchQuery || !TOP_CATEGORIES.includes(selectedCategory)) && (
            <button
              type="button"
              onClick={() => {
                setSelectedCategory("All");
                setSelectedTag(null);
                setSearchInput("");
                setSearchQuery("");
                setPage(1);
              }}
              className="text-xs font-semibold text-[#B52C2C] hover:underline ml-2 cursor-pointer"
            >
              Clear Active Filters
            </button>
          )}
        </div>

        {/* Two-Column Blog Grid + Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 2-Column Article Grid + Pagination */}
          <div className="lg:col-span-8 space-y-8">
            {paginatedBlogs.length === 0 ? (
              <div className="bg-white rounded-xl border border-[#E5E5E5] p-10 text-center space-y-2">
                <p className="font-bold text-[#171717]">No stories found</p>
                <p className="text-sm text-[#666666]">
                  Try another category, tag, or search term.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {paginatedBlogs.map((post) => (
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
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="bg-[#FCE4E4] text-[#B52C2C] text-[10px] font-bold px-2.5 py-0.5 rounded uppercase tracking-wider">
                            {post.category}
                          </span>
                          <span className="text-xs text-[#666666]">{post.publishedAt}</span>
                        </div>

                        <h3 className="text-base font-bold text-[#171717] leading-snug">
                          <Link
                            to={`/blog/${post.slug}`}
                            className="hover:text-[#B52C2C] transition-colors"
                          >
                            {post.title}
                          </Link>
                        </h3>

                        <p className="text-xs sm:text-sm text-[#666666] line-clamp-2 leading-relaxed">
                          {post.excerpt}
                        </p>
                      </div>

                      <Link
                        to={`/blog/${post.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-bold text-[#B52C2C] hover:underline pt-1"
                      >
                        <span>Read More</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            )}

            {/* Pagination */}
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                type="button"
                disabled={currentPage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="px-3 py-1.5 text-xs font-medium text-[#666666] hover:text-[#B52C2C] disabled:opacity-40 cursor-pointer"
              >
                Prev
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    p === currentPage
                      ? "bg-[#B52C2C] text-white"
                      : "bg-white border border-[#E5E5E5] text-[#171717] hover:border-[#B52C2C]"
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={currentPage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="px-3 py-1.5 text-xs font-medium text-[#666666] hover:text-[#B52C2C] disabled:opacity-40 cursor-pointer"
              >
                Next
              </button>
            </div>
          </div>

          {/* Right Sidebar */}
          <aside className="lg:col-span-4 space-y-6">
            {/* Search Box */}
            <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-5">
              <h3 className="text-base font-bold text-[#171717] mb-3">Search</h3>
              <form onSubmit={handleSearchSubmit} className="flex">
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => {
                    setSearchInput(e.target.value);
                    setSearchQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search articles..."
                  aria-label="Search blog articles"
                  className="flex-1 border border-[#E5E5E5] rounded-l-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                />
                <button
                  type="submit"
                  aria-label="Search"
                  className="bg-[#B52C2C] hover:bg-[#992222] text-white px-3.5 rounded-r-lg flex items-center justify-center cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </form>
            </div>

            {/* Categories with Counts */}
            <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-5">
              <h3 className="text-base font-bold text-[#171717] mb-3">Categories</h3>
              <ul className="space-y-2.5">
                {categoryCounts.map(([cat, count]) => (
                  <li key={cat}>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory(cat);
                        setPage(1);
                      }}
                      className={`w-full flex items-center justify-between text-sm transition-colors cursor-pointer ${
                        selectedCategory === cat
                          ? "text-[#B52C2C] font-bold"
                          : "text-[#171717] hover:text-[#B52C2C]"
                      }`}
                    >
                      <span>{cat}</span>
                      <span className="w-6 h-6 rounded-full bg-[#FCE4E4] text-[#650F13] text-xs font-bold flex items-center justify-center">
                        {count}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            {/* Recent Posts */}
            <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-5">
              <h3 className="text-base font-bold text-[#171717] mb-3.5">Recent Posts</h3>
              <div className="space-y-3.5">
                {recentPosts.map((rp) => (
                  <Link
                    key={rp.id}
                    to={`/blog/${rp.slug}`}
                    className="flex items-center gap-3 group"
                  >
                    <img
                      src={rp.image}
                      alt={rp.title}
                      className="w-14 h-12 rounded-lg object-cover shrink-0 border border-[#E5E5E5]"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#171717] group-hover:text-[#B52C2C] line-clamp-2 leading-snug">
                        {rp.title}
                      </h4>
                      <p className="text-[11px] text-[#666666] mt-0.5">{rp.publishedAt}</p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>

            {/* Popular Tags */}
            <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-5">
              <h3 className="text-base font-bold text-[#171717] mb-3">Popular Tags</h3>
              <div className="flex flex-wrap gap-2">
                {POPULAR_TAGS.map((tag) => {
                  const active = selectedTag === tag;
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        setSelectedTag(active ? null : tag);
                        setPage(1);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-[#B52C2C] text-white"
                          : "bg-[#F7F6F5] text-[#171717] hover:bg-[#FCE4E4] hover:text-[#650F13]"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
