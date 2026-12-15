import React, { useState } from "react";
import { apiFetch } from "@/lib/api";
import { CheckCircle2 } from "lucide-react";
import type { EventItem } from "@/lib/seed-data";

export function EventDetailForm({ event }: { event: EventItem }) {
  const [role, setRole] = useState<"participant" | "volunteer">("participant");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [notes, setNotes] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [code, setCode] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Please fill all required fields.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await apiFetch("/api/events/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventId: event.id,
          eventTitle: event.title,
          role,
          fullName,
          email,
          phone,
          city,
          notes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Registration failed.");
      } else {
        setCode(data.registration.registrationCode);
      }
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="bg-white rounded-xl border border-[#E5E5E5] shadow-xs p-6 sticky top-24">
      <h2 className="text-xl font-bold text-[#171717] mb-1">
        {event.status === "past" ? "Join Similar Future Drives" : "Register for This Event"}
      </h2>
      <p className="text-xs text-[#666666] mb-4">
        Reserve your spot as a community participant or field volunteer.
      </p>

      {code ? (
        <div className="bg-[#FCE4E4]/50 border border-[#FCE4E4] rounded-xl p-5 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-green-700 mx-auto" />
          <div className="font-bold text-[#171717]">You&apos;re Registered!</div>
          <p className="text-xs text-[#666666]">
            Pass Code: <strong className="text-[#650F13]">{code}</strong>
          </p>
          <button
            type="button"
            onClick={() => {
              setCode("");
              setFullName("");
              setEmail("");
              setPhone("");
              setNotes("");
            }}
            className="text-xs font-semibold text-[#B52C2C] hover:underline cursor-pointer"
          >
            Register Another Person
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-2">
            {(["participant", "volunteer"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`py-2 rounded-lg text-xs font-semibold border capitalize cursor-pointer ${
                  role === r
                    ? "bg-[#FCE4E4] border-[#B52C2C] text-[#650F13]"
                    : "border-[#E5E5E5] text-[#666666]"
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <input
            type="text"
            required
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Full Name *"
            className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
          />
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email Address *"
            className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
          />
          <input
            type="tel"
            required
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Mobile Number *"
            className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
          />
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="City"
            className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
          />
          <textarea
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Notes or volunteer skills"
            className="w-full border border-[#E5E5E5] rounded-lg px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#B52C2C]"
          />

          {error && <p className="text-xs font-medium text-[#B52C2C]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-[#B52C2C] hover:bg-[#992222] text-white font-semibold py-2.5 rounded-lg text-sm cursor-pointer"
          >
            {submitting
              ? "Submitting..."
              : role === "volunteer"
              ? "Apply as Volunteer"
              : "Complete Event Registration"}
          </button>
        </form>
      )}
    </div>
  );
}
