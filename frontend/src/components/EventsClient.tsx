import React, { useMemo, useState } from "react";
import { apiFetch } from "@/lib/api";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar as CalendarIcon,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Search,
  Star,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import type { EventItem } from "@/lib/seed-data";

const LOCATIONS = ["All Locations", "Bhubaneswar", "Cuttack", "Ranchi", "Online"];
const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

export function EventsClient({ initialEvents }: { initialEvents: EventItem[] }) {
  const [events, setEvents] = useState<EventItem[]>(initialEvents);
  const [activeTab, setActiveTab] = useState<"upcoming" | "past">("upcoming");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedLocation, setSelectedLocation] = useState("All Locations");
  const [calendarMonth, setCalendarMonth] = useState({ year: 2026, month: 11 }); // Dec 2026 (0-indexed 11)
  const [selectedDate, setSelectedDate] = useState<string | null>("2026-12-15");

  // Registration Modal State
  const [regModal, setRegModal] = useState<{
    event: EventItem;
    role: "participant" | "volunteer";
  } | null>(null);
  const [formState, setFormState] = useState({
    fullName: "",
    email: "",
    phone: "",
    city: "",
    notes: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [confirmation, setConfirmation] = useState<{
    code: string;
    eventTitle: string;
    role: string;
    fullName: string;
  } | null>(null);

  const eventDateSet = useMemo(() => {
    const map = new Map<string, EventItem[]>();
    events.forEach((evt) => {
      const list = map.get(evt.date) || [];
      list.push(evt);
      map.set(evt.date, list);
    });
    return map;
  }, [events]);

  const calendarCells = useMemo(() => {
    const { year, month } = calendarMonth;
    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ day: number | null; iso: string | null }> = [];
    for (let i = 0; i < firstDay; i++) cells.push({ day: null, iso: null });
    for (let d = 1; d <= totalDays; d++) {
      const m = String(month + 1).padStart(2, "0");
      const dayStr = String(d).padStart(2, "0");
      cells.push({ day: d, iso: `${year}-${m}-${dayStr}` });
    }
    return cells;
  }, [calendarMonth]);

  const monthLabel = new Date(calendarMonth.year, calendarMonth.month, 1).toLocaleDateString(
    "en-US",
    { month: "long", year: "numeric" }
  );

  const featuredEvent = useMemo(() => {
    if (selectedDate && eventDateSet.has(selectedDate)) {
      return eventDateSet.get(selectedDate)![0];
    }
    return events.find((e) => e.featured && e.status === "upcoming") || events[0];
  }, [events, selectedDate, eventDateSet]);

  const filteredEvents = useMemo(() => {
    return events.filter((evt) => {
      if (evt.status !== activeTab) return false;
      if (
        selectedLocation !== "All Locations" &&
        evt.cityFilter.toLowerCase() !== selectedLocation.toLowerCase() &&
        !evt.location.toLowerCase().includes(selectedLocation.toLowerCase())
      ) {
        return false;
      }
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const match =
          evt.title.toLowerCase().includes(q) ||
          evt.description.toLowerCase().includes(q) ||
          evt.location.toLowerCase().includes(q);
        if (!match) return false;
      }
      return true;
    });
  }, [events, activeTab, selectedLocation, searchQuery]);

  const pastEvents = useMemo(() => {
    return events.filter((e) => e.status === "past");
  }, [events]);

  function shiftMonth(delta: number) {
    setCalendarMonth((prev) => {
      const next = new Date(prev.year, prev.month + delta, 1);
      return { year: next.getFullYear(), month: next.getMonth() };
    });
  }

  function openRegistration(event: EventItem, role: "participant" | "volunteer") {
    setConfirmation(null);
    setFormError("");
    setRegModal({ event, role });
  }

  async function handleRegistrationSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!regModal) return;
    setFormError("");

    if (!formState.fullName.trim() || !formState.email.trim() || !formState.phone.trim()) {
      setFormError("Please enter your full name, email address, and mobile number.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formState.email)) {
      setFormError("Please enter a valid email address.");
      return;
    }
    if (formState.phone.replace(/\D/g, "").length < 10) {
      setFormError("Please enter a valid 10-digit mobile number.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: regModal.event.id,
          eventTitle: regModal.event.title,
          role: regModal.role,
          ...formState,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || "Unable to complete registration.");
      } else {
        setConfirmation({
          code: data.registration.registrationCode,
          eventTitle: regModal.event.title,
          role: regModal.role,
          fullName: formState.fullName,
        });
        setEvents((prev) =>
          prev.map((ev) =>
            ev.id === regModal.event.id
              ? { ...ev, registeredCount: ev.registeredCount + 1 }
              : ev
          )
        );
        setFormState({ fullName: "", email: "", phone: "", city: "", notes: "" });
      }
    } catch {
      setFormError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  const upcomingCards = filteredEvents.filter((e) => !e.featured || activeTab === "past");
  const displayGrid =
    upcomingCards.length > 0 ? upcomingCards : filteredEvents;

  return (
    <div className="bg-transparent">
      {/* Hero Banner */}
      <section className="relative h-[300px] sm:h-[340px] w-full overflow-hidden">
        <img
          src="/images/hero-community.jpg"
          alt="Rural community gathering with Anupama Foundation"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/60 to-black/40" />
        <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 h-full flex flex-col justify-center text-white">
          <div className="text-xs sm:text-sm text-white/80 mb-3 flex items-center gap-2">
            <Link to="/" className="hover:text-white">
              Home
            </Link>
            <span>/</span>
            <span className="text-white font-medium">Events</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-extrabold leading-tight max-w-2xl">
            Upcoming Events &amp; Community Drives
          </h1>
          <p className="mt-3 text-sm sm:text-base text-white/90 max-w-xl leading-relaxed">
            Participate, volunteer, or support our upcoming community drives, health camps,
            and empowerment programs.
          </p>
        </div>
      </section>

      {/* Main Content Container */}
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-10">
        {/* Tabs, Search & Location Filters */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E5] pb-3">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveTab("upcoming")}
                className={`pb-3 -mb-3.5 text-sm sm:text-base font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === "upcoming"
                    ? "border-[#B52C2C] text-[#171717]"
                    : "border-transparent text-[#666666] hover:text-[#171717]"
                }`}
              >
                Upcoming Events
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("past")}
                className={`pb-3 -mb-3.5 text-sm sm:text-base font-semibold border-b-2 transition-colors cursor-pointer ${
                  activeTab === "past"
                    ? "border-[#B52C2C] text-[#171717]"
                    : "border-transparent text-[#666666] hover:text-[#171717]"
                }`}
              >
                Past Events
              </button>
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 text-[#666666] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search events..."
                aria-label="Search events"
                className="w-full bg-white border border-[#E5E5E5] rounded-lg pl-9 pr-3 py-2 text-sm text-[#171717] focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-2">
            {LOCATIONS.map((loc) => {
              const active = selectedLocation === loc;
              return (
                <button
                  key={loc}
                  type="button"
                  onClick={() => setSelectedLocation(loc)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-medium transition-all cursor-pointer ${
                    active
                      ? "bg-[#B52C2C] text-white shadow-xs"
                      : "bg-white text-[#171717] border border-[#E5E5E5] hover:border-[#B52C2C]"
                  }`}
                >
                  {loc}
                </button>
              );
            })}
          </div>
        </div>

        {/* Interactive Calendar + Featured Event Split */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Interactive Monthly Calendar */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-5 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <button
                  type="button"
                  onClick={() => shiftMonth(-1)}
                  aria-label="Previous month"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4E4] text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <h2 className="text-base font-bold text-[#171717]">{monthLabel}</h2>
                <button
                  type="button"
                  onClick={() => shiftMonth(1)}
                  aria-label="Next month"
                  className="p-1.5 rounded-lg hover:bg-[#FCE4E4] text-[#666666] hover:text-[#B52C2C] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-7 gap-1 text-center text-xs font-medium text-[#666666] mb-2">
                {WEEKDAYS.map((day) => (
                  <div key={day} className="py-1">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1.5 text-center">
                {calendarCells.map((cell, idx) => {
                  if (!cell.day || !cell.iso) {
                    return <div key={`empty-${idx}`} className="h-9" />;
                  }
                  const hasEvent = eventDateSet.has(cell.iso);
                  const isSelected = selectedDate === cell.iso;

                  return (
                    <button
                      key={cell.iso}
                      type="button"
                      onClick={() =>
                        setSelectedDate(isSelected ? null : cell.iso)
                      }
                      title={
                        hasEvent
                          ? eventDateSet
                              .get(cell.iso)!
                              .map((e) => e.title)
                              .join(", ")
                          : undefined
                      }
                      className={`h-9 rounded-lg text-xs font-semibold transition-all relative cursor-pointer ${
                        isSelected
                          ? "bg-[#B52C2C] text-white shadow-xs"
                          : hasEvent
                          ? "bg-[#FCE4E4] text-[#650F13] hover:bg-[#B52C2C] hover:text-white"
                          : "bg-[#F7F6F5]/70 text-[#171717] hover:bg-[#FCE4E4]/60"
                      }`}
                    >
                      {cell.day}
                      {hasEvent && !isSelected && (
                        <span className="w-1 h-1 rounded-full bg-[#B52C2C] absolute bottom-1 left-1/2 -translate-x-1/2" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-[#E5E5E5] flex items-center justify-between text-xs text-[#666666]">
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#FCE4E4] border border-[#D95353]/40" />
                  Event Date
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#B52C2C]" />
                  Selected
                </span>
              </div>
              {selectedDate && (
                <button
                  type="button"
                  onClick={() => setSelectedDate(null)}
                  className="text-[#B52C2C] font-semibold hover:underline cursor-pointer"
                >
                  Reset
                </button>
              )}
            </div>
          </div>

          {/* Featured Event Card */}
          {featuredEvent && (
            <motion.div
              key={featuredEvent.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="lg:col-span-7 bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden flex flex-col"
            >
              <div className="relative h-52 sm:h-56 w-full overflow-hidden">
                <img
                  src={featuredEvent.image}
                  alt={featuredEvent.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 bg-[#FCE4E4] text-[#B52C2C] text-[11px] font-bold px-2.5 py-1 rounded-md uppercase tracking-wide">
                      <Star className="w-3 h-3 fill-[#B52C2C]" />
                      {selectedDate && eventDateSet.has(selectedDate)
                        ? "Selected Date Event"
                        : "Featured"}
                    </span>
                    <Link
                      to={`/events/${featuredEvent.slug}`}
                      className="text-xs font-semibold text-[#B52C2C] hover:underline"
                    >
                      View Full Details →
                    </Link>
                  </div>

                  <h3 className="text-xl sm:text-2xl font-bold text-[#171717]">
                    <Link
                      to={`/events/${featuredEvent.slug}`}
                      className="hover:text-[#B52C2C] transition-colors"
                    >
                      {featuredEvent.title}
                    </Link>
                  </h3>

                  <div className="flex flex-wrap items-center gap-4 text-xs sm:text-[13px] text-[#666666]">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarIcon className="w-4 h-4 text-[#B52C2C]" />
                      {featuredEvent.displayDate} • {featuredEvent.time}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#B52C2C]" />
                      {featuredEvent.location}
                    </span>
                  </div>

                  <p className="text-sm text-[#666666] leading-relaxed">
                    {featuredEvent.description}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => openRegistration(featuredEvent, "participant")}
                    className="bg-[#B52C2C] hover:bg-[#992222] text-white text-sm font-semibold px-5 py-2.5 rounded-lg transition-colors cursor-pointer"
                  >
                    Register Now
                  </button>
                  <button
                    type="button"
                    onClick={() => openRegistration(featuredEvent, "volunteer")}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#666666] hover:text-[#B52C2C] transition-colors cursor-pointer"
                  >
                    <span>Volunteer</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </section>

        {/* Upcoming / Filtered Events Grid */}
        <section className="space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
              {activeTab === "upcoming" ? "Upcoming Events" : "Past Events Archive"}
            </h2>
            <span className="text-xs sm:text-sm text-[#666666]">
              Showing {displayGrid.length} {displayGrid.length === 1 ? "event" : "events"}
            </span>
          </div>

          {displayGrid.length === 0 ? (
            <div className="bg-white rounded-xl border border-[#E5E5E5] p-10 text-center space-y-2">
              <p className="font-semibold text-[#171717]">No events match your current filters.</p>
              <p className="text-sm text-[#666666]">
                Try clearing the search query or switching to All Locations.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedLocation("All Locations");
                }}
                className="mt-2 bg-[#B52C2C] text-white text-xs font-semibold px-4 py-2 rounded-lg cursor-pointer"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayGrid.map((evt) => {
                const dateObj = new Date(evt.date);
                const monthShort = isNaN(dateObj.getTime())
                  ? "Dec"
                  : dateObj.toLocaleDateString("en-US", { month: "short" });
                const dayNum = isNaN(dateObj.getTime())
                  ? "18"
                  : String(dateObj.getDate());

                return (
                  <article
                    key={evt.id}
                    className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
                  >
                    <Link to={`/events/${evt.slug}`} className="relative h-44 w-full block">
                      <img
                        src={evt.image}
                        alt={evt.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 bg-white rounded-lg px-2.5 py-1 text-center shadow-sm">
                        <div className="text-[11px] font-bold text-[#B52C2C] uppercase leading-tight">
                          {monthShort}
                        </div>
                        <div className="text-base font-extrabold text-[#171717] leading-tight">
                          {dayNum}
                        </div>
                      </div>
                    </Link>

                    <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-2">
                        <h3 className="text-base font-bold text-[#171717] leading-snug">
                          <Link
                            to={`/events/${evt.slug}`}
                            className="hover:text-[#B52C2C] transition-colors"
                          >
                            {evt.title}
                          </Link>
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-[#666666]">
                          <CalendarIcon className="w-3.5 h-3.5 text-[#B52C2C]" />
                          <span>
                            {evt.displayDate} • {evt.time}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-[#F1EFEF]">
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[#666666]">
                          <MapPin className="w-3.5 h-3.5 text-[#B52C2C]" />
                          {evt.location}
                        </span>
                        <button
                          type="button"
                          onClick={() => openRegistration(evt, "participant")}
                          className="bg-[#B52C2C] hover:bg-[#992222] text-white text-xs font-semibold px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          Register
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* Past Events Highlights Section */}
        <section className="space-y-5 pt-2">
          <h2 className="text-xl sm:text-2xl font-bold text-[#171717]">
            Past Events Highlights
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {pastEvents.map((evt) => (
              <article
                key={evt.id}
                className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs overflow-hidden flex flex-col hover:shadow-md transition-shadow"
              >
                <div className="relative h-40 w-full">
                  <img
                    src={evt.image}
                    alt={evt.title}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute top-3 right-3 bg-[#FCE4E4] text-[#650F13] text-[11px] font-bold px-2.5 py-0.5 rounded-full">
                    Completed
                  </span>
                </div>
                <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                  <div className="space-y-1.5">
                    <h3 className="text-base font-bold text-[#171717]">{evt.title}</h3>
                    <p className="text-xs font-medium text-[#666666]">{evt.impactStats}</p>

                    {evt.galleryImages.length > 1 && (
                      <div className="flex items-center gap-2 pt-2">
                        {evt.galleryImages.slice(0, 3).map((thumb, i) => (
                          <img
                            key={i}
                            src={thumb}
                            alt={`${evt.title} photo ${i + 1}`}
                            className="w-11 h-8 rounded object-cover border border-[#E5E5E5]"
                          />
                        ))}
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/events/${evt.slug}`}
                    className="inline-flex items-center gap-1 text-xs font-bold text-[#B52C2C] hover:underline pt-1"
                  >
                    <span>View Highlights</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      </div>

      {/* Registration / Volunteer Modal */}
      {regModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-[#E5E5E5] overflow-hidden">
            <div className="bg-[#650F13] text-white px-6 py-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#FCE4E4] uppercase font-semibold">
                  {regModal.role === "volunteer"
                    ? "Event Volunteer Registration"
                    : "Event Participant Registration"}
                </div>
                <h3 className="text-base font-bold">{regModal.event.title}</h3>
              </div>
              <button
                type="button"
                onClick={() => setRegModal(null)}
                aria-label="Close modal"
                className="p-1 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {confirmation ? (
              <div className="p-6 text-center space-y-4">
                <div className="w-12 h-12 rounded-full bg-green-100 text-green-700 flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h4 className="text-xl font-bold text-[#171717]">Registration Confirmed!</h4>
                <p className="text-sm text-[#666666]">
                  Thank you, <strong>{confirmation.fullName}</strong>. You are registered as a{" "}
                  <strong className="capitalize">{confirmation.role}</strong> for{" "}
                  <strong>{confirmation.eventTitle}</strong>.
                </p>
                <div className="bg-[#FCE4E4]/60 border border-[#FCE4E4] rounded-xl p-3 inline-block">
                  <div className="text-[11px] text-[#666666]">Registration Pass Code</div>
                  <div className="text-lg font-extrabold text-[#650F13]">
                    {confirmation.code}
                  </div>
                </div>
                <div>
                  <button
                    type="button"
                    onClick={() => setRegModal(null)}
                    className="bg-[#B52C2C] text-white text-sm font-semibold px-6 py-2.5 rounded-lg cursor-pointer"
                  >
                    Done
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleRegistrationSubmit} className="p-6 space-y-4">
                <div className="flex gap-2">
                  {(["participant", "volunteer"] as const).map((r) => (
                    <button
                      key={r}
                      type="button"
                      onClick={() => setRegModal({ ...regModal, role: r })}
                      className={`flex-1 py-2 rounded-lg text-xs font-semibold border cursor-pointer capitalize ${
                        regModal.role === r
                          ? "bg-[#FCE4E4] border-[#B52C2C] text-[#650F13]"
                          : "border-[#E5E5E5] text-[#666666]"
                      }`}
                    >
                      Register as {r}
                    </button>
                  ))}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formState.fullName}
                    onChange={(e) => setFormState({ ...formState, fullName: e.target.value })}
                    placeholder="Enter your full name"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#171717] mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      value={formState.email}
                      onChange={(e) => setFormState({ ...formState, email: e.target.value })}
                      placeholder="you@example.com"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#171717] mb-1">
                      Mobile Number *
                    </label>
                    <input
                      type="tel"
                      required
                      value={formState.phone}
                      onChange={(e) => setFormState({ ...formState, phone: e.target.value })}
                      placeholder="+91 98765 43210"
                      className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">City</label>
                  <input
                    type="text"
                    value={formState.city}
                    onChange={(e) => setFormState({ ...formState, city: e.target.value })}
                    placeholder="Bhubaneswar / Cuttack / Ranchi"
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#171717] mb-1">
                    Skills / Notes (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formState.notes}
                    onChange={(e) => setFormState({ ...formState, notes: e.target.value })}
                    placeholder="Let us know how you'd like to participate..."
                    className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
                  />
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#B52C2C]">{formError}</p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full bg-[#B52C2C] hover:bg-[#992222] disabled:opacity-60 text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
                >
                  {submitting ? "Submitting..." : "Confirm Registration"}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
