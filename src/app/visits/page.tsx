
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";

type Property = {
  id: string;
  title: string;
  location: string;
  rent: number;
};

type Visit = {
  id: string;
  property_id: string;
  name: string;
  phone: string;
  visit_date: string;
  visit_time: string;
  status: string;
  property?: Property;
};

export default function VisitsPage() {
  const router = useRouter();

  const [properties, setProperties] = useState<Property[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [today, setToday] = useState("");
  const [propertyId, setPropertyId] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("10:00");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      router.replace("/login");
      return;
    }

    const { data: propertyData } = await supabase
      .from("properties")
      .select("id, title, location, rent")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    setProperties(propertyData || []);

    const { data: visitData, error } = await supabase
      .from("visits")
      .select("*")
      .eq("seeker_id", userData.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
      setVisits([]);
    } else {
      const enrichedVisits = (visitData || []).map((visit) => ({
        ...visit,
        property: (propertyData || []).find(
          (property) => property.id === visit.property_id
        ),
      }));

      setVisits(enrichedVisits);
    }

    setLoading(false);
  }

  useEffect(() => {
    setToday(new Date().toISOString().split("T")[0]);
    loadData();
  }, []);

  async function submitVisit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");

    if (!propertyId || !name.trim() || !/^\d{10}$/.test(phone)) {
      setMessage("Please enter all details and a valid 10-digit phone number.");
      return;
    }

    if (!date || date < today) {
      setMessage("Please select a valid future date.");
      return;
    }

    setSubmitting(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      router.replace("/login");
      return;
    }

    const { error } = await supabase.from("visits").insert({
      property_id: propertyId,
      seeker_id: userData.user.id,
      name: name.trim(),
      phone,
      visit_date: date,
      visit_time: time,
      status: "pending",
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Visit request submitted successfully!");
      setPropertyId("");
      setName("");
      setPhone("");
      setDate("");
      setTime("10:00");
      await loadData();
    }

    setSubmitting(false);
  }

  async function cancelVisit(id: string) {
    const { error } = await supabase
      .from("visits")
      .update({ status: "cancelled" })
      .eq("id", id);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Visit request cancelled.");
      await loadData();
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] p-6 md:p-10">
      <div className="mx-auto max-w-4xl">
        <Link href="/rooms" className="text-orange-600">
          ← Back to rooms
        </Link>

        <h1 className="mt-5 text-3xl font-bold text-[#202b35]">
          Schedule a Property Visit
        </h1>

        <p className="mt-2 text-gray-500">
          Request a visit and track your booking status.
        </p>

        {message && (
          <div className="mt-5 rounded-xl bg-white p-4 text-sm">
            {message}
          </div>
        )}

        <form
          onSubmit={submitVisit}
          className="mt-7 space-y-5 rounded-2xl bg-white p-6 shadow-sm"
        >
          <div>
            <label className="mb-2 block font-medium">Select property</label>
            <select
              required
              value={propertyId}
              onChange={(e) => setPropertyId(e.target.value)}
              className="w-full rounded-xl border p-3"
            >
              <option value="">Choose a property</option>
              {properties.map((property) => (
                <option key={property.id} value={property.id}>
                  {property.title} — {property.location}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block font-medium">Your name</label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full rounded-xl border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Phone number</label>
            <input
              required
              type="tel"
              maxLength={10}
              value={phone}
              onChange={(e) =>
                setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
              }
              placeholder="10-digit phone number"
              className="w-full rounded-xl border p-3"
            />
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">Visit date</label>
              <input
                required
                type="date"
                min={today || undefined}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-xl border p-3"
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">Visit time</label>
              <select
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className="w-full rounded-xl border p-3"
              >
                {[
                  "09:00",
                  "10:00",
                  "11:00",
                  "12:00",
                  "13:00",
                  "14:00",
                  "15:00",
                  "16:00",
                  "17:00",
                  "18:00",
                ].map((slot) => (
                  <option key={slot} value={slot}>
                    {slot}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || !today}
            className="w-full rounded-xl bg-[#202b35] p-3 font-semibold text-white disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Request visit"}
          </button>
        </form>

        <section className="mt-10">
          <h2 className="mb-5 text-2xl font-bold text-[#202b35]">
            My Visit Requests
          </h2>

          {loading ? (
            <p>Loading visits...</p>
          ) : visits.length === 0 ? (
            <div className="rounded-2xl bg-white p-6 text-gray-500">
              You haven't requested any visits yet.
            </div>
          ) : (
            <div className="space-y-4">
              {visits.map((visit) => (
                <article
                  key={visit.id}
                  className="rounded-2xl bg-white p-5 shadow-sm"
                >
                  <h3 className="font-bold">
                    {visit.property?.title || "Property"}
                  </h3>

                  <p className="mt-1 text-sm text-gray-500">
                    {visit.property?.location || "Location unavailable"}
                  </p>

                  <p className="mt-3 text-sm">
                    Date: {visit.visit_date}
                  </p>
                  <p className="text-sm">Time: {visit.visit_time}</p>

                  <p className="mt-3 font-semibold">
                    Status: {visit.status}
                  </p>

                  {visit.status === "pending" && (
                    <button
                      onClick={() => cancelVisit(visit.id)}
                      className="mt-4 rounded-lg bg-red-100 px-4 py-2 text-sm text-red-700"
                    >
                      Cancel request
                    </button>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
