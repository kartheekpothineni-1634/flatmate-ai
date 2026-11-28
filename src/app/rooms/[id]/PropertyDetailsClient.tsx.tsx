
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase/client";

export default function PropertyDetailsClient({ id }: { id: string }) {
  const [property, setProperty] = useState<any>(null);
  const [photos, setPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadProperty() {
      const { data, error } = await supabase
        .from("properties")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error || !data) {
        setError("Property not found or unavailable.");
        setLoading(false);
        return;
      }

      setProperty(data);

      const urls: string[] = [];
      for (const path of data.photos || []) {
        const { data: signed } = await supabase.storage
          .from("property-photos")
          .createSignedUrl(path, 3600);
        if (signed?.signedUrl) urls.push(signed.signedUrl);
      }

      setPhotos(urls);

      const stored = JSON.parse(
        localStorage.getItem("flatmateSavedProperties") || "[]"
      );
      setSaved(stored.includes(id));
      setLoading(false);
    }

    loadProperty();
  }, [id]);

  function toggleSave() {
    const stored = JSON.parse(
      localStorage.getItem("flatmateSavedProperties") || "[]"
    );

    const updated = saved
      ? stored.filter((item: string) => item !== id)
      : [...stored, id];

    localStorage.setItem("flatmateSavedProperties", JSON.stringify(updated));
    setSaved(!saved);
  }

  if (loading) return <main className="p-10">Loading property...</main>;

  if (error || !property) {
    return (
      <main className="p-10 text-center">
        <h1 className="text-2xl font-bold">Property unavailable</h1>
        <p className="mt-3">{error}</p>
        <Link href="/rooms" className="mt-5 inline-block text-orange-600">
          Back to rooms
        </Link>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <Link href="/rooms" className="text-orange-600">← Back to rooms</Link>

        <div className="mt-6 flex flex-wrap justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">{property.title}</h1>
            <p className="mt-2 text-gray-600">{property.location}</p>
          </div>
          <button onClick={toggleSave} className="rounded-xl border bg-white px-5 py-3">
            {saved ? "♥ Saved" : "♡ Save property"}
          </button>
        </div>

        {photos.length ? (
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {photos.map((photo, i) => (
              <img key={i} src={photo} alt={`Property ${i + 1}`} className="h-72 w-full rounded-2xl object-cover" />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl bg-gray-200 p-16 text-center">No photos available</div>
        )}

        <div className="mt-8 grid gap-6 md:grid-cols-[2fr_1fr]">
          <section className="rounded-2xl bg-white p-6">
            <h2 className="text-xl font-bold">About this property</h2>
            <p className="mt-4 text-gray-600">{property.description || "No description provided."}</p>
            <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
              <p>Room: {property.room_type || "Not specified"}</p>
              <p>Furnishing: {property.furnishing || "Not specified"}</p>
              <p>Occupants: {property.occupants || "Not specified"}</p>
              <p>Available: {property.available_from || "Not specified"}</p>
            </div>
            <h3 className="mt-6 font-bold">Amenities</h3>
            <p className="mt-2 text-gray-600">{(property.amenities || []).join(", ") || "Not specified"}</p>
          </section>

          <aside className="h-fit rounded-2xl bg-white p-6">
            <h2 className="text-xl font-bold">Monthly cost</h2>
            <p className="mt-4 text-2xl font-bold text-orange-600">₹{property.rent}</p>
            <p className="text-sm text-gray-500">Monthly rent</p>
            <p className="mt-4">Deposit: ₹{property.deposit || 0}</p>
            <p className="mt-2">Maintenance: ₹{property.maintenance || 0}</p>
            <p className="mt-5 break-words text-sm">Address: {property.address || "Contact provider for details"}</p>
            {property.contact && (
              <a href={`tel:${String(property.contact).replace(/[^\d+]/g, "")}`} className="mt-6 block rounded-xl bg-[#202b35] p-3 text-center text-white">
                Contact provider
              </a>
            )}
            <Link href="/visits" className="mt-3 block rounded-xl bg-orange-500 p-3 text-center text-white">
              Schedule a visit
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
