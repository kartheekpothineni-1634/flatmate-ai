
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Home,
  MapPin,
  Plus,
  CalendarDays,
  Clock,
  Phone,
  CheckCircle2,
  XCircle,
  Loader2,
  RefreshCw,
  ArrowLeft,
  Building2,
} from "lucide-react";
import { supabase } from "@/lib/supabase/client";

type Property = {
  id: string;
  title: string;
  location: string;
  rent: number;
  status: string;
};

type Visit = {
  id: string;
  property_id: string;
  name: string;
  phone: string;
  visit_date: string;
  visit_time: string;
  status: string;
  propertyTitle?: string;
  propertyLocation?: string;
};

export default function ProviderDashboard() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [visits, setVisits] = useState<Visit[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function loadDashboard() {
    setLoading(true);
    setError("");

    const { data: userData, error: authError } =
      await supabase.auth.getUser();

    if (authError || !userData.user) {
      window.location.href = "/login";
      return;
    }

    const userId = userData.user.id;

    const { data: propertyData, error: propertyError } =
      await supabase
        .from("properties")
        .select("id, title, location, rent, status")
        .eq("user_id", userId)
        .order("created_at", { ascending: false });

    if (propertyError) {
      setError(propertyError.message);
      setLoading(false);
      return;
    }

    const ownProperties = (propertyData || []) as Property[];
    setProperties(ownProperties);

    if (ownProperties.length === 0) {
      setVisits([]);
      setLoading(false);
      return;
    }

    const propertyIds = ownProperties.map((item) => item.id);

    const { data: visitData, error: visitError } =
      await supabase
        .from("visits")
        .select("*")
        .in("property_id", propertyIds)
        .order("created_at", { ascending: false });

    if (visitError) {
      setError(visitError.message);
      setLoading(false);
      return;
    }

    const allVisits = (visitData || []) as Visit[];

    const enrichedVisits = allVisits.map((visit) => {
      const matchingProperty = ownProperties.find(
        (property) => property.id === visit.property_id
      );

      return {
        ...visit,
        propertyTitle: matchingProperty?.title || "Property",
        propertyLocation: matchingProperty?.location || "",
      };
    });

    setVisits(enrichedVisits);
    setLoading(false);
  }

  useEffect(() => {
    loadDashboard();
  }, []);

  async function updateVisit(visitId: string, status: string) {
    const action = status === "confirmed" ? "confirm" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this request?`)) {
      return;
    }

    setUpdating(visitId);
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("visits")
      .update({ status })
      .eq("id", visitId)
      .eq("status", "pending");

    if (updateError) {
      setError(updateError.message);
      setUpdating(null);
      return;
    }

    setMessage(
      status === "confirmed"
        ? "Visit request confirmed successfully."
        : "Visit request rejected."
    );

    await loadDashboard();
    setUpdating(null);
  }

  const pendingCount = visits.filter(
    (visit) => visit.status === "pending"
  ).length;

  const confirmedCount = visits.filter(
    (visit) => visit.status === "confirmed"
  ).length;

  const rejectedCount = visits.filter(
    (visit) => visit.status === "rejected"
  ).length;

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <div className="text-center">
          <Loader2
            size={36}
            className="mx-auto mb-3 animate-spin text-[#e97848]"
          />
          <p className="text-gray-500">Loading provider dashboard...</p>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6]">
      <nav className="border-b border-gray-100 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black text-[#202b35]">
            FlatMate<span className="text-[#e97848]">.</span>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-sm font-semibold text-gray-600 hover:text-[#e97848]"
          >
            <ArrowLeft size={17} />
            Home
          </Link>
        </div>
      </nav>

      <section className="mx-auto max-w-7xl px-5 py-10">
        <div className="mb-9 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[#e97848]">
              Provider workspace
            </p>
            <h1 className="text-4xl font-black text-[#202b35]">
              Provider Dashboard
            </h1>
            <p className="mt-2 text-gray-500">
              Manage your properties and visit requests.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={loadDashboard}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-600 hover:border-[#e97848]"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <Link
              href="/add-property"
              className="flex items-center gap-2 rounded-xl bg-[#e97848] px-4 py-3 text-sm font-bold text-white hover:bg-[#d96839]"
            >
              <Plus size={17} />
              Add property
            </Link>
          </div>
        </div>

        {error && (
          <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        )}

        {message && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700">
            {message}
          </div>
        )}

        <div className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <Building2 className="mb-3 text-[#e97848]" size={25} />
            <p className="text-sm text-gray-500">My properties</p>
            <p className="mt-1 text-3xl font-black text-[#202b35]">
              {properties.length}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <CalendarDays className="mb-3 text-yellow-600" size={25} />
            <p className="text-sm text-gray-500">Pending requests</p>
            <p className="mt-1 text-3xl font-black text-[#202b35]">
              {pendingCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <CheckCircle2 className="mb-3 text-green-600" size={25} />
            <p className="text-sm text-gray-500">Confirmed visits</p>
            <p className="mt-1 text-3xl font-black text-[#202b35]">
              {confirmedCount}
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <XCircle className="mb-3 text-red-500" size={25} />
            <p className="text-sm text-gray-500">Rejected requests</p>
            <p className="mt-1 text-3xl font-black text-[#202b35]">
              {rejectedCount}
            </p>
          </div>
        </div>

        <section className="mb-10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="text-2xl font-bold text-[#202b35]">
              My properties
            </h2>
          </div>

          {properties.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
              <Home
                size={38}
                className="mx-auto mb-3 text-gray-300"
              />
              <h3 className="font-bold text-[#202b35]">
                No properties listed
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Add your first property to start receiving visit requests.
              </p>
              <Link
                href="/add-property"
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#e97848] px-5 py-3 font-semibold text-white"
              >
                <Plus size={17} />
                Add property
              </Link>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {properties.map((property) => (
                <div
                  key={property.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between">
                    <span className="rounded-full bg-[#fff0e9] px-3 py-1 text-xs font-bold capitalize text-[#e97848]">
                      {property.status}
                    </span>
                    <Home size={20} className="text-[#e97848]" />
                  </div>

                  <h3 className="text-lg font-bold text-[#202b35]">
                    {property.title}
                  </h3>

                  <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                    <MapPin size={15} />
                    {property.location}
                  </p>

                  <p className="mt-4 text-2xl font-black text-[#e97848]">
                    ₹{property.rent.toLocaleString("en-IN")}
                    <span className="text-xs font-medium text-gray-400">
                      /month
                    </span>
                  </p>

                  <Link
                    href={`/rooms/${property.id}`}
                    className="mt-5 inline-block text-sm font-bold text-[#202b35] hover:text-[#e97848]"
                  >
                    View property →
                  </Link>
                </div>
              ))}
            </div>
          )}
        </section>

        <section>
          <div className="mb-5">
            <h2 className="text-2xl font-bold text-[#202b35]">
              Incoming visit requests
            </h2>
            <p className="mt-1 text-sm text-gray-500">
              Review and respond to people interested in your properties.
            </p>
          </div>

          {visits.length === 0 ? (
            <div className="rounded-2xl border border-gray-100 bg-white p-10 text-center">
              <CalendarDays
                size={38}
                className="mx-auto mb-3 text-gray-300"
              />
              <h3 className="font-bold text-[#202b35]">
                No visit requests yet
              </h3>
              <p className="mt-2 text-sm text-gray-500">
                Requests for your properties will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {visits.map((visit) => (
                <div
                  key={visit.id}
                  className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-bold text-[#202b35]">
                        {visit.name}
                      </h3>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                        <Phone size={15} />
                        {visit.phone}
                      </p>

                      <p className="mt-3 font-semibold text-[#e97848]">
                        {visit.propertyTitle}
                      </p>

                      <p className="mt-1 flex items-center gap-2 text-sm text-gray-500">
                        <MapPin size={14} />
                        {visit.propertyLocation}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-2">
                          <CalendarDays size={15} />
                          {new Date(
                            visit.visit_date + "T00:00:00"
                          ).toLocaleDateString("en-IN")}
                        </span>

                        <span className="flex items-center gap-2">
                          <Clock size={15} />
                          {visit.visit_time.slice(0, 5)}
                        </span>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-bold capitalize ${
                        visit.status === "pending"
                          ? "bg-yellow-50 text-yellow-700"
                          : visit.status === "confirmed"
                          ? "bg-green-50 text-green-700"
                          : "bg-gray-100 text-gray-600"
                      }`}
                    >
                      {visit.status}
                    </span>
                  </div>

                  {visit.status === "pending" && (
                    <div className="mt-5 flex flex-wrap gap-3 border-t border-gray-100 pt-4">
                      <button
                        disabled={updating === visit.id}
                        onClick={() =>
                          updateVisit(visit.id, "confirmed")
                        }
                        className="flex items-center gap-2 rounded-xl bg-green-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-green-700 disabled:opacity-50"
                      >
                        {updating === visit.id ? (
                          <Loader2 size={16} className="animate-spin" />
                        ) : (
                          <CheckCircle2 size={16} />
                        )}
                        Confirm
                      </button>

                      <button
                        disabled={updating === visit.id}
                        onClick={() =>
                          updateVisit(visit.id, "rejected")
                        }
                        className="flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-bold text-red-600 hover:bg-red-50 disabled:opacity-50"
                      >
                        <XCircle size={16} />
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </section>

      <footer className="border-t border-gray-100 bg-white py-7 text-center text-sm text-gray-400">
        © 2026 FlatMate AI. Find your space. Find your people.
      </footer>
    </main>
  );
}
