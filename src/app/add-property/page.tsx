
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase/client";
import {
  Home,
  Upload,
  X,
  CheckCircle,
  Loader2,
  ArrowLeft,
} from "lucide-react";

const amenitiesList = [
  "Wi-Fi",
  "AC",
  "Parking",
  "Washing Machine",
  "Kitchen",
  "Power Backup",
  "Water Supply",
  "Security",
  "Lift",
  "Gym",
];

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 outline-none focus:border-[#e97848]";

export default function AddPropertyPage() {
  const router = useRouter();

  const [form, setForm] = useState({
    title: "",
    location: "Sholinganallur",
    address: "",
    rent: "",
    deposit: "",
    maintenance: "",
    roomType: "Private Room",
    furnishing: "Fully Furnished",
    occupants: "1",
    availableFrom: "",
    description: "",
    contact: "",
  });

  const [amenities, setAmenities] = useState<string[]>([]);
  const [photos, setPhotos] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  function updateField(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) {
    setForm((previous) => ({
      ...previous,
      [e.target.name]: e.target.value,
    }));
  }

  function toggleAmenity(item: string) {
    setAmenities((previous) =>
      previous.includes(item)
        ? previous.filter((value) => value !== item)
        : [...previous, item]
    );
  }

  function handlePhotos(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    const remaining = 5 - photos.length;
    const validFiles = selected.slice(0, remaining).filter(
      (file) =>
        file.type.startsWith("image/") &&
        file.size <= 5 * 1024 * 1024
    );

    const newPreviews = validFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPhotos((previous) => [...previous, ...validFiles]);
    setPreviews((previous) => [...previous, ...newPreviews]);

    e.target.value = "";
  }

  function removePhoto(index: number) {
    URL.revokeObjectURL(previews[index]);
    setPhotos((previous) => previous.filter((_, i) => i !== index));
    setPreviews((previous) => previous.filter((_, i) => i !== index));
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setSuccess(false);

    if (!form.title.trim() || !form.address.trim()) {
      setError("Please enter the property title and address.");
      return;
    }

    if (Number(form.rent) <= 0) {
      setError("Please enter a valid monthly rent.");
      return;
    }

    if (photos.length === 0) {
      setError("Please upload at least one property photo.");
      return;
    }

    setLoading(true);

    try {
      const { data: authData, error: authError } =
        await supabase.auth.getUser();

      if (authError || !authData.user) {
        router.push("/login");
        return;
      }

      const user = authData.user;

      const { data: property, error: insertError } = await supabase
        .from("properties")
        .insert({
          user_id: user.id,
          title: form.title.trim(),
          location: form.location,
          address: form.address.trim(),
          rent: Number(form.rent),
          deposit: Number(form.deposit || 0),
          maintenance: Number(form.maintenance || 0),
          room_type: form.roomType,
          furnishing: form.furnishing,
          occupants: form.occupants,
          available_from: form.availableFrom || null,
          description: form.description.trim(),
          contact: form.contact.trim(),
          amenities,
          photos: [],
          status: "published",
        })
        .select()
        .single();

      if (insertError) throw insertError;

      const uploadedPaths: string[] = [];

      for (let i = 0; i < photos.length; i++) {
        const file = photos[i];
        const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
        const path = `${user.id}/${property.id}/${Date.now()}-${i}.${extension}`;

        const { error: uploadError } = await supabase.storage
          .from("property-photos")
          .upload(path, file, {
            cacheControl: "3600",
            upsert: false,
            contentType: file.type,
          });

        if (uploadError) throw uploadError;

        uploadedPaths.push(path);
      }

      const { error: updateError } = await supabase
        .from("properties")
        .update({ photos: uploadedPaths })
        .eq("id", property.id)
        .eq("user_id", user.id);

      if (updateError) throw updateError;

      setSuccess(true);
      setTimeout(() => router.push("/rooms"), 1800);
    } catch (err) {
      console.error("Property save error:", err);
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save property. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-5 py-8">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-xl font-bold text-[#202b35]">
            <Home className="text-[#e97848]" />
            FlatMate AI
          </Link>

          <Link href="/rooms" className="flex items-center gap-2 text-sm font-semibold text-gray-600">
            <ArrowLeft size={17} />
            Back to rooms
          </Link>
        </header>

        <div className="mb-7">
          <h1 className="text-3xl font-bold text-[#202b35]">
            List your property
          </h1>
          <p className="mt-2 text-gray-500">
            Share your space with people looking for a home.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-3xl border border-gray-100 bg-white p-6 shadow-sm sm:p-9"
        >
          <section>
            <h2 className="mb-5 text-lg font-bold text-[#202b35]">
              Property details
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Property title *
                </label>
                <input
                  required
                  name="title"
                  value={form.title}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="e.g. Spacious shared apartment near OMR"
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Location *
                  </label>
                  <select
                    name="location"
                    value={form.location}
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
                    Full address / landmark *
                  </label>
                  <input
                    required
                    name="address"
                    value={form.address}
                    onChange={updateField}
                    className={inputClass}
                    placeholder="Nearby landmark or address"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Monthly rent (₹) *
                  </label>
                  <input
                    required
                    type="number"
                    min="1"
                    name="rent"
                    value={form.rent}
                    onChange={updateField}
                    className={inputClass}
                    placeholder="8000"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Deposit (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="deposit"
                    value={form.deposit}
                    onChange={updateField}
                    className={inputClass}
                    placeholder="10000"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Maintenance (₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    name="maintenance"
                    value={form.maintenance}
                    onChange={updateField}
                    className={inputClass}
                    placeholder="500"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Room type
                  </label>
                  <select
                    name="roomType"
                    value={form.roomType}
                    onChange={updateField}
                    className={inputClass}
                  >
                    <option>Private Room</option>
                    <option>Shared Room</option>
                    <option>Single Room</option>
                    <option>1 BHK</option>
                    <option>2 BHK</option>
                    <option>3 BHK</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Furnishing
                  </label>
                  <select
                    name="furnishing"
                    value={form.furnishing}
                    onChange={updateField}
                    className={inputClass}
                  >
                    <option>Fully Furnished</option>
                    <option>Semi Furnished</option>
                    <option>Unfurnished</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Available occupants
                  </label>
                  <select
                    name="occupants"
                    value={form.occupants}
                    onChange={updateField}
                    className={inputClass}
                  >
                    <option value="1">1 person</option>
                    <option value="2">2 people</option>
                    <option value="3">3 people</option>
                    <option value="4">4 people</option>
                    <option value="5+">5+ people</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold">
                    Available from
                  </label>
                  <input
                    type="date"
                    name="availableFrom"
                    value={form.availableFrom}
                    onChange={updateField}
                    className={inputClass}
                  />
                </div>
              </div>
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-bold text-[#202b35]">
              Amenities
            </h2>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {amenitiesList.map((item) => (
                <label
                  key={item}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-gray-200 p-3 text-sm"
                >
                  <input
                    type="checkbox"
                    checked={amenities.includes(item)}
                    onChange={() => toggleAmenity(item)}
                    className="accent-[#e97848]"
                  />
                  {item}
                </label>
              ))}
            </div>
          </section>

          <section>
            <h2 className="mb-4 text-lg font-bold text-[#202b35]">
              Property photos *
            </h2>

            <label className="flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 px-5 py-8 text-center hover:border-[#e97848]">
              <Upload size={30} className="mb-3 text-[#e97848]" />
              <span className="font-semibold text-[#202b35]">
                Upload property photos
              </span>
              <span className="mt-1 text-xs text-gray-500">
                Up to 5 images, maximum 5 MB each
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handlePhotos}
                className="hidden"
                disabled={photos.length >= 5}
              />
            </label>

            {previews.length > 0 && (
              <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                {previews.map((preview, index) => (
                  <div key={preview} className="relative">
                    <img
                      src={preview}
                      alt={`Property photo ${index + 1}`}
                      className="h-32 w-full rounded-xl object-cover"
                    />
                    <button
                      type="button"
                      onClick={() => removePhoto(index)}
                      className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow"
                      aria-label="Remove photo"
                    >
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section>
            <h2 className="mb-4 text-lg font-bold text-[#202b35]">
              Additional information
            </h2>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Description
                </label>
                <textarea
                  name="description"
                  value={form.description}
                  onChange={updateField}
                  rows={4}
                  className={inputClass}
                  placeholder="Describe the property, house rules and nearby facilities..."
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold">
                  Contact phone number
                </label>
                <input
                  name="contact"
                  type="tel"
                  value={form.contact}
                  onChange={updateField}
                  className={inputClass}
                  placeholder="Your contact number"
                />
              </div>
            </div>
          </section>

          {error && (
            <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          {success && (
            <p className="flex items-center gap-2 rounded-xl bg-green-50 p-3 text-sm text-green-700">
              <CheckCircle size={19} />
              Property and photos saved successfully!
            </p>
          )}

          <button
            type="submit"
            disabled={loading || success}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#e97848] py-4 font-semibold text-white hover:bg-[#d96738] disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={19} className="animate-spin" />
                Saving property...
              </>
            ) : (
              "Publish property"
            )}
          </button>
        </form>
      </div>
    </main>
  );
}
