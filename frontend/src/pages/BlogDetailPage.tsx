import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, Clock, User } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { ShareButtons } from "@/components/ShareButtons";
import { apiFetch } from "@/lib/api";
import { INITIAL_BLOGS, type BlogItem } from "@/lib/seed-data";

export function BlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [blogs, setBlogs] = useState<BlogItem[]>(INITIAL_BLOGS);

  useEffect(() => {
    apiFetch("/api/blogs")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.blogs) setBlogs(data.blogs);
      })
      .catch(() => {});
  }, []);

  const article = blogs.find((b) => b.slug === slug || b.id === slug);

  if (!article) {
    return (
      <SiteShell>
        <div className="max-w-[900px] mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-bold">Article not found</h1>
          <Link to="/blog" className="text-[#B52C2C] font-semibold hover:underline">
            ← Back to Stories &amp; Impact Journal
          </Link>
        </div>
      </SiteShell>
    );
  }

  const related = blogs.filter((b) => b.id !== article.id).slice(0, 3);

  return (
    <SiteShell>
      <article className="bg-transparent py-8 sm:py-12">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#666666]">
            <Link to="/" className="hover:text-[#B52C2C]">
              Home
            </Link>
            <span>/</span>
            <Link to="/blog" className="hover:text-[#B52C2C]">
              Blog
            </Link>
            <span>/</span>
            <span className="text-[#171717] font-medium truncate">{article.title}</span>
          </div>

          <div className="bg-white rounded-2xl border border-[#E5E5E5] shadow-xs overflow-hidden">
            <img
              src={article.image}
              alt={article.title}
              className="w-full h-64 sm:h-96 object-cover"
            />
            <div className="p-6 sm:p-10 space-y-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="bg-[#FCE4E4] text-[#B52C2C] text-xs font-bold px-3 py-1 rounded-full uppercase">
                  {article.category}
                </span>
                {article.tags.map((tag) => (
                  <span
                    key={tag}
                    className="bg-[#F7F6F5] text-[#666666] text-xs px-2.5 py-1 rounded-full"
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#171717] leading-tight">
                {article.title}
              </h1>

              <div className="flex flex-wrap items-center gap-5 text-xs sm:text-sm text-[#666666] border-y border-[#E5E5E5] py-3">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#171717]">
                  <User className="w-4 h-4 text-[#B52C2C]" />
                  {article.author} ({article.authorRole})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-[#B52C2C]" />
                  {article.publishedAt}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-[#B52C2C]" />
                  {article.readTime}
                </span>
              </div>

              <div className="space-y-4 text-[#333333] text-base leading-relaxed">
                <p className="font-semibold text-[#171717] text-lg">{article.excerpt}</p>
                {article.content.split("\n\n").map((para, i) => (
                  <p key={i}>{para}</p>
                ))}
              </div>

              <div className="pt-4 border-t border-[#E5E5E5] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <ShareButtons title={article.title} />
                <Link
                  to="/blog"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-[#B52C2C] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Journal
                </Link>
              </div>
            </div>
          </div>

          {related.length > 0 && (
            <div className="space-y-4 pt-4">
              <h2 className="text-xl font-bold text-[#171717]">Related Stories</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/blog/${r.slug}`}
                    className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <img src={r.image} alt={r.title} className="w-full h-36 object-cover" />
                    <div className="p-4 space-y-1.5">
                      <div className="text-[11px] font-bold text-[#B52C2C] uppercase">
                        {r.category}
                      </div>
                      <h3 className="text-sm font-bold text-[#171717] line-clamp-2">
                        {r.title}
                      </h3>
                      <div className="text-xs text-[#666666]">{r.publishedAt}</div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </article>
    </SiteShell>
  );
}
