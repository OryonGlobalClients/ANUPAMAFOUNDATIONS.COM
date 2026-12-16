import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Calendar, CheckCircle2, MapPin, Users } from "lucide-react";
import { SiteShell } from "@/components/SiteShell";
import { EventDetailForm } from "@/components/EventDetailForm";
import { apiFetch } from "@/lib/api";
import { INITIAL_EVENTS, type EventItem } from "@/lib/seed-data";

export function EventDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);

  useEffect(() => {
    apiFetch("/api/events")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.events) setEvents(data.events);
      })
      .catch(() => {});
  }, []);

  const event = events.find((e) => e.slug === slug || e.id === slug);

  if (!event) {
    return (
      <SiteShell>
        <div className="max-w-[900px] mx-auto px-4 py-16 text-center space-y-3">
          <h1 className="text-2xl font-bold">Event not found</h1>
          <Link to="/events" className="text-[#B52C2C] font-semibold hover:underline">
            ← Back to Events
          </Link>
        </div>
      </SiteShell>
    );
  }

  const related = events.filter((e) => e.id !== event.id).slice(0, 3);
  const pct = Math.min(
    100,
    Math.round((event.registeredCount / Math.max(1, event.capacity)) * 100)
  );

  return (
    <SiteShell>
      <div className="bg-transparent py-8 sm:py-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 space-y-8">
          <div className="flex items-center gap-2 text-xs sm:text-sm text-[#666666]">
            <Link to="/" className="hover:text-[#B52C2C]">
              Home
            </Link>
            <span>/</span>
            <Link to="/events" className="hover:text-[#B52C2C]">
              Events
            </Link>
            <span>/</span>
            <span className="text-[#171717] font-medium truncate">{event.title}</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] overflow-hidden shadow-xs">
              <div className="relative h-72 sm:h-96">
                <img
                  src={event.image}
                  alt={event.title}
                  className="w-full h-full object-cover"
                />
                <span className="absolute top-4 left-4 bg-[#B52C2C] text-white text-xs font-bold px-3 py-1 rounded-full uppercase">
                  {event.status === "past" ? "Completed Event" : "Upcoming Drive"}
                </span>
              </div>

              <div className="p-6 sm:p-8 space-y-5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171717]">
                  {event.title}
                </h1>

                <div className="flex flex-wrap gap-4 text-sm text-[#666666] border-y border-[#E5E5E5] py-3">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-4 h-4 text-[#B52C2C]" />
                    {event.displayDate} • {event.time}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#B52C2C]" />
                    {event.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#B52C2C]" />
                    {event.registeredCount} / {event.capacity} Registered
                  </span>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-[#666666]">Community Participation</span>
                    <span className="text-[#B52C2C]">{pct}% Filled</span>
                  </div>
                  <div className="h-2 bg-[#FCE4E4] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#B52C2C] rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="space-y-3 text-sm sm:text-base text-[#333333] leading-relaxed">
                  <p className="font-medium text-[#171717]">{event.description}</p>
                  <p>{event.fullDetails}</p>
                </div>

                {event.impactStats && (
                  <div className="bg-[#FCE4E4]/60 border border-[#FCE4E4] rounded-xl p-4 flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-[#B52C2C] shrink-0" />
                    <div className="text-sm font-semibold text-[#650F13]">
                      Impact Highlight: {event.impactStats}
                    </div>
                  </div>
                )}

                <Link
                  to="/events"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#B52C2C] hover:underline"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to All Events
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <EventDetailForm event={event} />
            </div>
          </div>

          {related.length > 0 && (
            <div className="pt-6 space-y-4">
              <h2 className="text-xl font-bold text-[#171717]">More Community Events</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/events/${r.slug}`}
                    className="bg-white rounded-xl border border-[#E5E5E5] overflow-hidden hover:shadow-md transition-shadow"
                  >
                    <img src={r.image} alt={r.title} className="w-full h-40 object-cover" />
                    <div className="p-4 space-y-1">
                      <div className="text-xs text-[#B52C2C] font-semibold">
                        {r.displayDate} • {r.location}
                      </div>
                      <h3 className="font-bold text-[#171717] text-sm">{r.title}</h3>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </SiteShell>
  );
}
