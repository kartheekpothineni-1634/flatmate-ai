
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import { Home, Save, User, Loader2 } from "lucide-react";

type ProfileForm = {
  full_name: string;
  occupation: string;
  preferred_location: string;
  monthly_budget: string;
  move_in_date: string;
  room_type: string;
  sleep_schedule: string;
  cleanliness: string;
  food_preference: string;
  lifestyle: string;
  cooking_preference: string;
};

const initialForm: ProfileForm = {
  full_name: "",
  occupation: "",
  preferred_location: "Sholinganallur",
  monthly_budget: "8000",
  move_in_date: "",
  room_type: "Private Room",
  sleep_schedule: "Regular",
  cleanliness: "Moderate",
  food_preference: "Vegetarian",
  lifestyle: "Balanced",
  cooking_preference: "Sometimes",
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#e97848]";

export default function ProfilePage() {
  const router = useRouter();

  const [form, setForm] = useState<ProfileForm>(initialForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadProfile() {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.replace("/login");
        return;
      }

      const { data, error: profileError } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authData.user.id)
        .maybeSingle();

      if (profileError) {
        setError(profileError.message);
      }

      if (data) {
        setForm({
          full_name: data.full_name || "",
          occupation: data.occupation || "",
          preferred_location: data.preferred_location || "Sholinganallur",
          monthly_budget: String(data.monthly_budget || 8000),
          move_in_date: data.move_in_date || "",
          room_type: data.room_type || "Private Room",
          sleep_schedule: data.sleep_schedule || "Regular",
          cleanliness: data.cleanliness || "Moderate",
          food_preference: data.food_preference || "Vegetarian",
          lifestyle: data.lifestyle || "Balanced",
          cooking_preference: data.cooking_preference || "Sometimes",
        });
      } else {
        setForm((previous) => ({
          ...previous,
          full_name:
            authData.user.user_metadata?.full_name || "",
        }));
      }

      setLoading(false);
    }

    loadProfile();
  }, [router]);

  function updateField(
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.replace("/login");
        return;
      }

      const profileData = {
        id: authData.user.id,
        full_name: form.full_name.trim(),
        occupation: form.occupation,
        preferred_location: form.preferred_location,
        monthly_budget: Number(form.monthly_budget),
        move_in_date: form.move_in_date || null,
        room_type: form.room_type,
        sleep_schedule: form.sleep_schedule,
        cleanliness: form.cleanliness,
        food_preference: form.food_preference,
        lifestyle: form.lifestyle,
        cooking_preference: form.cooking_preference,
      };

      const { error: saveError } = await supabase
        .from("profiles")
        .upsert(profileData, { onConflict: "id" });

      if (saveError) {
        setError(saveError.message);
        return;
      }

      localStorage.setItem(
        "flatmateProfile",
        JSON.stringify({
          ...form,
          budget: Number(form.monthly_budget),
          location: form.preferred_location,
          sleep: form.sleep_schedule,
          food: form.food_preference,
        })
      );

      setSuccess("Your profile has been saved successfully!");
    } catch {
      setError("Unable to save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <Loader2 className="animate-spin text-[#e97848]" size={32} />
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-[#202b35]">
            <Home className="text-[#e97848]" />
            FlatMate AI
          </Link>

          <Link href="/roommates" className="text-sm font-semibold text-[#e97848]">
            Find Roommates →
          </Link>
        </header>

        <section className="mb-7">
          <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#fff0e9] text-[#e97848]">
            <User size={28} />
          </div>

          <h1 className="text-3xl font-bold text-[#202b35]">
            Complete your profile
          </h1>

          <p className="mt-2 text-gray-500">
            Tell us about your preferences to find compatible roommates.
          </p>
        </section>

        <form
          onSubmit={handleSubmit}
          className="space-y-6 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9"
        >
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-semibold">
                Full name
              </label>
              <input
                name="full_name"
                value={form.full_name}
                onChange={updateField}
                required
                className={inputClass}
                placeholder="Your full name"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Occupation / Study
              </label>
              <input
                name="occupation"
                value={form.occupation}
                onChange={updateField}
                className={inputClass}
                placeholder="Student / Working professional"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Preferred location
              </label>
              <select
                name="preferred_location"
                value={form.preferred_location}
                onChange={updateField}
                className={inputClass}
              >
                {[
                  "Sholinganallur",
                  "Kelambakkam",
                  "Navalur",
                  "Perungudi",
                  "OMR",
                  "Other",
                ].map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Monthly budget (₹)
              </label>
              <select
                name="monthly_budget"
                value={form.monthly_budget}
                onChange={updateField}
                className={inputClass}
              >
                {[5000, 8000, 12000, 15000, 20000, 25000].map((amount) => (
                  <option key={amount} value={amount}>
                    ₹{amount.toLocaleString("en-IN")}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Expected move-in date
              </label>
              <input
                type="date"
                name="move_in_date"
                value={form.move_in_date}
                onChange={updateField}
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Room preference
              </label>
              <select
                name="room_type"
                value={form.room_type}
                onChange={updateField}
                className={inputClass}
              >
                <option>Private Room</option>
                <option>Shared Room</option>
                <option>Any</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Sleep schedule
              </label>
              <select
                name="sleep_schedule"
                value={form.sleep_schedule}
                onChange={updateField}
                className={inputClass}
              >
                <option>Early Bird</option>
                <option>Regular</option>
                <option>Night Owl</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Cleanliness
              </label>
              <select
                name="cleanliness"
                value={form.cleanliness}
                onChange={updateField}
                className={inputClass}
              >
                <option>Very Clean</option>
                <option>Moderate</option>
                <option>Relaxed</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Food preference
              </label>
              <select
                name="food_preference"
                value={form.food_preference}
                onChange={updateField}
                className={inputClass}
              >
                <option>Vegetarian</option>
                <option>Non-Vegetarian</option>
                <option>Vegan</option>
                <option>Anything</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold">
                Social lifestyle
              </label>
              <select
                name="lifestyle"
                value={form.lifestyle}
                onChange={updateField}
                className={inputClass}
              >
                <option>Quiet</option>
                <option>Balanced</option>
                <option>Social</option>
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-2 block text-sm font-semibold">
                Cooking preference
              </label>
              <select
                name="cooking_preference"
                value={form.cooking_preference}
                onChange={updateField}
                className={inputClass}
              >
                <option>Daily</option>
                <option>Sometimes</option>
                <option>Rarely</option>
                <option>Never</option>
              </select>
            </div>
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="rounded-xl bg-green-50 p-3 text-sm text-green-700">
              {success}
            </p>
          )}

          <button
            type="submit"
            disabled={saving}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e97848] py-4 font-semibold text-white hover:bg-[#d96738] disabled:opacity-60"
          >
            <Save size={19} />
            {saving ? "Saving profile..." : "Save profile"}
          </button>
        </form>
      </div>
    </main>
  );
}
