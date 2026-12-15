import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { SiteShell } from "@/components/SiteShell";
import { CampaignsClient } from "@/components/CampaignsClient";
import { DonateClient } from "@/components/DonateClient";
import { GalleryClient } from "@/components/GalleryClient";
import { MembershipClient } from "@/components/MembershipClient";
import { VolunteerClient } from "@/components/VolunteerClient";
import { CsrClient } from "@/components/CsrClient";
import { TransparencyClient } from "@/components/TransparencyClient";
import { ContactClient } from "@/components/ContactClient";
import { LegalClient } from "@/components/LegalClient";
import { PortalClient } from "@/components/PortalClient";
import { AdminDashboardClient } from "@/components/AdminDashboardClient";
import { apiFetch } from "@/lib/api";
import {
  INITIAL_CAMPAIGNS,
  INITIAL_GALLERY,
  type CampaignItem,
  type GalleryRecord,
} from "@/lib/seed-data";

export function MembershipPage() {
  return (
    <SiteShell>
      <MembershipClient />
    </SiteShell>
  );
}

export function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);
  useEffect(() => {
    apiFetch("/api/campaigns")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.campaigns) setCampaigns(d.campaigns);
      })
      .catch(() => {});
  }, []);
  return (
    <SiteShell>
      <CampaignsClient initialCampaigns={campaigns} />
    </SiteShell>
  );
}

export function DonatePage() {
  const [searchParams] = useSearchParams();
  const [campaigns, setCampaigns] = useState<CampaignItem[]>(INITIAL_CAMPAIGNS);
  useEffect(() => {
    apiFetch("/api/campaigns")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.campaigns) setCampaigns(d.campaigns);
      })
      .catch(() => {});
  }, []);
  return (
    <SiteShell>
      <DonateClient
        campaigns={campaigns}
        initialSlug={searchParams.get("campaign") || undefined}
      />
    </SiteShell>
  );
}

export function VolunteerPage() {
  return (
    <SiteShell>
      <VolunteerClient />
    </SiteShell>
  );
}

export function GalleryPage() {
  const [items, setItems] = useState<GalleryRecord[]>(INITIAL_GALLERY);
  useEffect(() => {
    apiFetch("/api/gallery")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.items) setItems(d.items);
      })
      .catch(() => {});
  }, []);
  return (
    <SiteShell>
      <GalleryClient items={items} />
    </SiteShell>
  );
}

export function CsrPage() {
  return (
    <SiteShell>
      <CsrClient />
    </SiteShell>
  );
}

export function TransparencyPage() {
  return (
    <SiteShell>
      <TransparencyClient />
    </SiteShell>
  );
}

export function ContactPage() {
  return (
    <SiteShell>
      <ContactClient />
    </SiteShell>
  );
}

export function LegalPage() {
  return (
    <SiteShell>
      <LegalClient />
    </SiteShell>
  );
}

export function PortalPage() {
  return <PortalClient />;
}

export function AdminPage() {
  return <AdminDashboardClient />;
}
