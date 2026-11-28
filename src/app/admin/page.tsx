
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";

type Report = {
  id: string;
  property_id: string;
  reporter_id: string;
  reason: string;
  details: string | null;
  status: string;
  created_at: string;
};

export default function AdminPage() {
  const router = useRouter();
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  async function loadReports() {
    setLoading(true);

    const { data: userData } = await supabase.auth.getUser();

    if (!userData.user) {
      router.replace("/login");
      return;
    }

    const { data: admin } = await supabase
      .from("admin_users")
      .select("user_id")
      .eq("user_id", userData.user.id)
      .maybeSingle();

    if (!admin) {
      setMessage("Access denied. Admin permission required.");
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setReports(data || []);
    }

    setLoading(false);
  }

  async function moderateReport(report: Report, action: "reviewed" | "removed") {
    setMessage("");

    if (action === "removed") {
      const { error } = await supabase
        .from("properties")
        .update({ status: "removed" })
        .eq("id", report.property_id);

      if (error) {
        setMessage(error.message);
        return;
      }
    }

    const { data: userData } = await supabase.auth.getUser();

    const { error } = await supabase
      .from("reports")
      .update({
        status: action,
        reviewed_by: userData.user?.id,
      })
      .eq("id", report.id);

    if (error) {
      setMessage(error.message);
      return;
    }

    setMessage(
      action === "removed"
        ? "Listing removed successfully."
        : "Report marked as reviewed."
    );

    await loadReports();
  }

  useEffect(() => {
    loadReports();
  }, []);

  return (
    <main className="min-h-screen bg-[#faf9f6] p-6 md:p-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-orange-600">
              FLATMATE AI
            </p>
            <h1 className="mt-2 text-3xl font-bold text-[#202b35]">
              Admin Moderation
            </h1>
            <p className="mt-2 text-gray-500">
              Review reports and moderate property listings.
            </p>
          </div>

          <button
            onClick={() => router.push("/")}
            className="rounded-xl border px-4 py-2"
          >
            Back to home
          </button>
        </div>

        {message && (
          <div className="mb-5 rounded-xl bg-white p-4 text-sm">
            {message}
          </div>
        )}

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <div className="rounded-2xl bg-white p-8 text-center">
            <h2 className="text-xl font-semibold">No reports found</h2>
            <p className="mt-2 text-gray-500">
              New property reports will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((report) => (
              <article
                key={report.id}
                className="rounded-2xl border bg-white p-5 shadow-sm"
              >
                <div className="flex flex-wrap justify-between gap-3">
                  <h2 className="font-bold text-[#202b35]">
                    Property report
                  </h2>
                  <span className="rounded-full bg-orange-100 px-3 py-1 text-sm">
                    {report.status}
                  </span>
                </div>

                <p className="mt-4 text-sm">
                  <strong>Property ID:</strong> {report.property_id}
                </p>
                <p className="mt-2 text-sm">
                  <strong>Reason:</strong> {report.reason}
                </p>
                <p className="mt-2 text-sm text-gray-600">
                  {report.details || "No additional details"}
                </p>
                <p className="mt-2 text-xs text-gray-400">
                  Reported: {new Date(report.created_at).toLocaleString()}
                </p>

                {report.status === "pending" && (
                  <div className="mt-5 flex flex-wrap gap-3">
                    <button
                      onClick={() => moderateReport(report, "reviewed")}
                      className="rounded-xl bg-[#202b35] px-4 py-2 text-white"
                    >
                      Mark reviewed
                    </button>

                    <button
                      onClick={() => moderateReport(report, "removed")}
                      className="rounded-xl bg-red-600 px-4 py-2 text-white"
                    >
                      Remove listing
                    </button>
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
