import React, { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { BlogClient } from "@/components/BlogClient";
import { apiFetch } from "@/lib/api";
import { INITIAL_BLOGS, type BlogItem } from "@/lib/seed-data";

export function BlogPage() {
  const [blogs, setBlogs] = useState<BlogItem[]>(INITIAL_BLOGS);

  useEffect(() => {
    apiFetch("/api/blogs")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.blogs) setBlogs(data.blogs);
      })
      .catch(() => {});
  }, []);

  return (
    <SiteShell>
      <BlogClient initialBlogs={blogs} />
    </SiteShell>
  );
}
