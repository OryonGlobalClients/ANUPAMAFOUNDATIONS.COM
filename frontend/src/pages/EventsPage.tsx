import React, { useEffect, useState } from "react";
import { SiteShell } from "@/components/SiteShell";
import { EventsClient } from "@/components/EventsClient";
import { apiFetch } from "@/lib/api";
import { INITIAL_EVENTS, type EventItem } from "@/lib/seed-data";

export function EventsPage() {
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);

  useEffect(() => {
    apiFetch("/api/events")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.events) setEvents(data.events);
      })
      .catch(() => {});
  }, []);

  return (
    <SiteShell>
      <EventsClient initialEvents={events} />
    </SiteShell>
  );
}
