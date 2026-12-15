import React, { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { HomeClient } from "@/components/HomeClient";
import { apiFetch } from "@/lib/api";
import {
  INITIAL_BLOGS,
  INITIAL_CAMPAIGNS,
  INITIAL_EVENTS,
  INITIAL_GALLERY,
  INITIAL_SETTINGS,
  type BlogItem,
  type CampaignItem,
  type EventItem,
  type GalleryRecord,
  type WebsiteSettingsData,
} from "@/lib/seed-data";

export function HomePage() {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [blogs, setBlogs] = useState<BlogItem[]>(INITIAL_BLOGS);
  const [gallery, setGallery] = useState<GalleryRecord[]>(INITIAL_GALLERY);
  const [settings, setSettings] = useState<WebsiteSettingsData>(INITIAL_SETTINGS);

  useEffect(() => {
    Promise.all([
      apiFetch("/api/campaigns").then((r) => (r.ok ? r.json() : null)),
      apiFetch("/api/events").then((r) => (r.ok ? r.json() : null)),
      apiFetch("/api/blogs").then((r) => (r.ok ? r.json() : null)),
      apiFetch("/api/gallery").then((r) => (r.ok ? r.json() : null)),
      apiFetch("/api/settings").then((r) => (r.ok ? r.json() : null)),
    ])
      .then(([cData, eData, bData, gData, sData]) => {
        if (cData?.campaigns) setCampaigns(cData.campaigns);
        if (eData?.events) setEvents(eData.events);
        if (bData?.blogs) setBlogs(bData.blogs);
        if (gData?.items) setGallery(gData.items);
        if (sData?.settings) setSettings(sData.settings);
      })
      .catch(() => {});
  }, []);

  return (
    <SiteShell>
      <HomeClient
        campaigns={campaigns}
        events={events}
        blogs={blogs}
        gallery={gallery}
        settings={settings}
      />
    </SiteShell>
  );
}
