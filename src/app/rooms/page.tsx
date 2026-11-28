
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  MapPin,
  Heart,
  Home,
  Plus,
  SlidersHorizontal,
  Users,
  BedDouble,
  Loader2,
  RefreshCw,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

type Property = {
  id: string;
  title: string;
  location: string;
  address: string | null;
  rent: number;
  deposit: number | null;
  maintenance: number | null;
  room_type: string | null;
  furnishing: string | null;
  occupants: string | null;
  available_from: string | null;
  description: string | null;
  amenities: string[] | null;
  photos: string[] | null;
  status: string;
  created_at: string;
  imageUrl?: string;
};

const locations = [
  "All Locations",
  "Sholinganallur",
  "Kelambakkam",
  "Navalur",
  "Perungudi",
  "OMR",
];

const fallbackImage =
  "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900";

export default function RoomsPage() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [location, setLocation] = useState("All Locations");
  const [maxRent, setMaxRent] = useState("Any Budget");
  const [roomType, setRoomType] = useState("All Room Types");
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [showSaved, setShowSaved] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("flatmateSavedProperties");
    if (saved) {
      try {
        setSavedIds(JSON.parse(saved));
      } catch {
        setSavedIds([]);
      }
    }
  }, []);

  async function loadProperties() {
    setLoading(true);
    setError("");

    const { data, error: fetchError } = await supabase
      .from("properties")
      .select("*")
      .eq("status", "published")
      .order("created_at", { ascending: false });

    if (fetchError) {
      setError(fetchError.message);
      setProperties([]);
      setLoading(false);
      return;
    }

    const rows = (data || []) as Property[];

    const propertiesWithImages = await Promise.all(
      rows.map(async (property) => {
        const photoPath = property.photos?.[0];

        if (!photoPath) {
          return { ...property, imageUrl: fallbackImage };
        }

        const { data: signedData, error: imageError } =
          await supabase.storage
            .from("property-photos")
            .createSignedUrl(photoPath, 3600);

        return {
          ...property,
          imageUrl:
            !imageError && signedData?.signedUrl
              ? signedData.signedUrl
              : fallbackImage,
        };
      })
    );

    setProperties(propertiesWithImages);
    setLoading(false);
  }

  useEffect(() => {
    loadProperties();
  }, []);

  function toggleSaved(id: string) {
    const updated = savedIds.includes(id)
      ? savedIds.filter((savedId) => savedId !== id)
      : [...savedIds, id];

    setSavedIds(updated);
    localStorage.setItem(
      "flatmateSavedProperties",
      JSON.stringify(updated)
    );
  }

  const filteredProperties = useMemo(() => {
    return properties.filter((property) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        property.title?.toLowerCase().includes(searchText) ||
        property.location?.toLowerCase().includes(searchText) ||
        property.description?.toLowerCase().includes(searchText);

      const matchesLocation =
        location === "All Locations" ||
        property.location?.toLowerCase().includes(location.toLowerCase());

      const matchesBudget =
        maxRent === "Any Budget" ||
        property.rent <= Number(maxRent);

      const matchesRoom =
        roomType === "All Room Types" ||
        property.room_type === roomType;

      const matchesSaved =
        !showSaved || savedIds.includes(property.id);

      return (
        matchesSearch &&
        matchesLocation &&
        matchesBudget &&
        matchesRoom &&
        matchesSaved
      );
    });
  }, [
    properties,
    search,
    location,
    maxRent,
    roomType,
    showSaved,
    savedIds,
  ]);

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <nav className="sticky top-0 z-30 border-b border-gray-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black text-[#202b35]">
            FlatMate<span className="text-[#e97848]">.</span>
          </Link>

          <div className="flex items-center gap-5 text-sm font-semibold text-[#202b35]">
            <Link href="/" className="hidden sm:block hover:text-[#e97848]">
              Home
            </Link>
            <Link href="/roommates" className="hidden sm:block hover:text-[#e97848]">
              Roommates
            </Link>
            <Link
              href="/profile"
              className="hidden sm:block hover:text-[#e97848]"
            >
              Profile
            </Link>
            <Link
              href="/add-property"
              className="flex items-center gap-2 rounded-full bg-[#e97848] px-4 py-2.5 text-white transition hover:bg-[#d96839]"
            >
              <Plus size={17} />
              Add Property
            </Link>
          </div>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-5 pb-12 pt-12">
        <div className="mb-9">
          <p className="mb-3 text-sm font-bold uppercase tracking-[3px] text-[#e97848]">
            Find your next home
          </p>
          <h1 className="text-4xl font-black tracking-tight text-[#202b35] sm:text-5xl">
            Find rooms that <span className="text-[#e97848]">feel right.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-gray-500">
            Explore shared accommodation and find a space that fits your
            budget, location and lifestyle.
          </p>
        </div>

        <div className="mb-8 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            <div className="relative">
              <Search
                size={19}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rooms or areas..."
                className="w-full rounded-xl border border-gray-200 bg-[#faf9f6] py-3.5 pl-11 pr-3 text-sm outline-none focus:border-[#e97848]"
              />
            </div>

            <select
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3.5 text-sm outline-none focus:border-[#e97848]"
            >
              {locations.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <select
              value={maxRent}
              onChange={(e) => setMaxRent(e.target.value)}
              className="rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3.5 text-sm outline-none focus:border-[#e97848]"
            >
              <option>Any Budget</option>
              <option value="5000">Under ₹5,000</option>
              <option value="8000">Under ₹8,000</option>
              <option value="12000">Under ₹12,000</option>
              <option value="15000">Under ₹15,000</option>
              <option value="20000">Under ₹20,000</option>
              <option value="25000">Under ₹25,000</option>
            </select>

            <select
              value={roomType}
              onChange={(e) => setRoomType(e.target.value)}
              className="rounded-xl border border-gray-200 bg-[#faf9f6] px-4 py-3.5 text-sm outline-none focus:border-[#e97848]"
            >
              <option>All Room Types</option>
              <option value="Private Room">Private Room</option>
              <option value="Shared Room">Shared Room</option>
              <option value="Single Room">Single Room</option>
              <option value="Entire Flat">Entire Flat</option>
            </select>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setShowSaved(!showSaved)}
              className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition ${
                showSaved
                  ? "border-[#e97848] bg-[#fff0e9] text-[#d96839]"
                  : "border-gray-200 text-gray-600 hover:border-[#e97848]"
              }`}
            >
              <Heart size={16} fill={showSaved ? "currentColor" : "none"} />
              Saved properties
            </button>

            <button
              onClick={() => {
                setSearch("");
                setLocation("All Locations");
                setMaxRent("Any Budget");
                setRoomType("All Room Types");
                setShowSaved(false);
              }}
              className="flex items-center gap-2 text-sm font-semibold text-gray-500 hover:text-[#e97848]"
            >
              <SlidersHorizontal size={16} />
              Clear filters
            </button>
          </div>
        </div>

        <div className="mb-6 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-bold text-[#202b35]">
              {showSaved ? "Saved properties" : "Available properties"}
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              {filteredProperties.length} properties found
            </p>
          </div>

          <button
            onClick={loadProperties}
            className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-semibold text-gray-600 hover:border-[#e97848] hover:text-[#e97848]"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {loading ? (
          <div className="flex min-h-[300px] flex-col items-center justify-center text-gray-500">
            <Loader2 size={35} className="mb-3 animate-spin text-[#e97848]" />
            <p>Loading properties...</p>
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-100 bg-white px-5 py-12 text-center">
            <p className="font-semibold text-red-600">
              Could not load properties
            </p>
            <p className="mt-2 text-sm text-gray-500">{error}</p>
            <button
              onClick={loadProperties}
              className="mt-5 rounded-xl bg-[#202b35] px-5 py-3 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="rounded-2xl border border-gray-100 bg-white px-5 py-16 text-center">
            <Home size={38} className="mx-auto mb-4 text-gray-300" />
            <h3 className="text-xl font-bold text-[#202b35]">
              {showSaved
                ? "No saved properties yet"
                : "No properties found"}
            </h3>
            <p className="mx-auto mt-2 max-w-md text-sm text-gray-500">
              {showSaved
                ? "Save properties using the heart icon and they will appear here."
                : "Try changing your filters or be the first to publish a property."}
            </p>
            <Link
              href="/add-property"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#e97848] px-5 py-3 font-semibold text-white hover:bg-[#d96839]"
            >
              <Plus size={17} />
              Add a property
            </Link>
          </div>
        ) : (
          <div className="grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProperties.map((property) => (
              <article
                key={property.id}
                className="group overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="relative h-56 overflow-hidden bg-gray-100">
                  <img
                    src={property.imageUrl || fallbackImage}
                    alt={property.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#202b35] shadow-sm">
                    {property.room_type || "Shared accommodation"}
                  </span>

                  <button
                    onClick={() => toggleSaved(property.id)}
                    aria-label="Save property"
                    className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm transition hover:scale-105"
                  >
                    <Heart
                      size={19}
                      className={
                        savedIds.includes(property.id)
                          ? "fill-[#e97848] text-[#e97848]"
                          : "text-gray-500"
                      }
                    />
                  </button>
                </div>

                <div className="p-5">
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="line-clamp-1 text-lg font-bold text-[#202b35]">
                        {property.title}
                      </h3>
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-500">
                        <MapPin size={15} className="text-[#e97848]" />
                        {property.location}
                      </p>
                    </div>
                  </div>

                  <div className="mb-4 flex items-center gap-4 text-xs text-gray-500">
                    {property.furnishing && (
                      <span className="flex items-center gap-1">
                        <BedDouble size={14} />
                        {property.furnishing}
                      </span>
                    )}
                    {property.occupants && (
                      <span className="flex items-center gap-1">
                        <Users size={14} />
                        {property.occupants}
                      </span>
                    )}
                  </div>

                  <div className="flex items-end justify-between border-t border-gray-100 pt-4">
                    <div>
                      <p className="text-2xl font-black text-[#e97848]">
                        ₹{property.rent.toLocaleString("en-IN")}
                        <span className="text-xs font-medium text-gray-400">
                          /month
                        </span>
                      </p>
                      <p className="mt-1 text-xs text-gray-400">
                        Deposit: ₹
                        {(property.deposit || 0).toLocaleString("en-IN")}
                      </p>
                    </div>

                    <Link
                      href={`/rooms/${property.id}`}
                      className="rounded-xl bg-[#202b35] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#e97848]"
                    >
                      View details
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-gray-100 bg-white py-7 text-center text-sm text-gray-400">
        © 2026 FlatMate AI. Find your space. Find your people.
      </footer>
    </main>
  );
}
