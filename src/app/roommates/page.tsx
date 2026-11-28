
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Heart,
  X,
  MapPin,
  Moon,
  Utensils,
  Users,
  Sparkles,
  CheckCircle2,
  Bookmark,
} from "lucide-react";

type Lifestyle = {
  budget: number;
  location: string;
  sleep: string;
  cleanliness: string;
  food: string;
  social: string;
};

type Roommate = {
  id: number;
  name: string;
  age: number;
  occupation: string;
  location: string;
  budget: number;
  sleep: string;
  cleanliness: string;
  food: string;
  social: string;
  bio: string;
  image: string;
};

const roommates: Roommate[] = [
  {
    id: 1,
    name: "Ananya",
    age: 22,
    occupation: "Software Engineer",
    location: "Sholinganallur",
    budget: 10000,
    sleep: "Early sleeper",
    cleanliness: "Very tidy",
    food: "Vegetarian",
    social: "Quiet",
    bio: "I enjoy a peaceful environment, reading and keeping my space organised.",
    image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500",
  },
  {
    id: 2,
    name: "Priya",
    age: 21,
    occupation: "University Student",
    location: "Kelambakkam",
    budget: 8000,
    sleep: "Night owl",
    cleanliness: "Moderate",
    food: "Vegetarian",
    social: "Social",
    bio: "Friendly and outgoing. I enjoy cooking and meeting new people.",
    image: "https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500",
  },
  {
    id: 3,
    name: "Meera",
    age: 23,
    occupation: "UI Designer",
    location: "Navalur",
    budget: 12000,
    sleep: "Flexible",
    cleanliness: "Very tidy",
    food: "Non-vegetarian",
    social: "Moderate",
    bio: "Creative person who likes a balanced lifestyle and a clean home.",
    image: "https://images.unsplash.com/photo-1529139574466-a303027c1d8b?w=500",
  },
  {
    id: 4,
    name: "Kavya",
    age: 22,
    occupation: "B.Tech Student",
    location: "Sholinganallur",
    budget: 8000,
    sleep: "Early sleeper",
    cleanliness: "Moderate",
    food: "Vegetarian",
    social: "Quiet",
    bio: "Student looking for a comfortable and friendly shared space.",
    image: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=500",
  },
  {
    id: 5,
    name: "Divya",
    age: 24,
    occupation: "Data Analyst",
    location: "Perungudi",
    budget: 15000,
    sleep: "Night owl",
    cleanliness: "Very tidy",
    food: "Non-vegetarian",
    social: "Social",
    bio: "I love exploring new places and sharing a positive living environment.",
    image: "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?w=500",
  },
];

const defaultLifestyle: Lifestyle = {
  budget: 10000,
  location: "Sholinganallur",
  sleep: "Early sleeper",
  cleanliness: "Very tidy",
  food: "Vegetarian",
  social: "Quiet",
};

function calculateCompatibility(
  user: Lifestyle,
  person: Roommate
) {
  const factors = [
    {
      name: "Budget",
      weight: 25,
      score:
        Math.abs(user.budget - person.budget) <= 2000
          ? 100
          : Math.abs(user.budget - person.budget) <= 5000
          ? 60
          : 20,
    },
    {
      name: "Location",
      weight: 20,
      score: user.location === person.location ? 100 : 40,
    },
    {
      name: "Sleep schedule",
      weight: 15,
      score: user.sleep === person.sleep ? 100 : 40,
    },
    {
      name: "Cleanliness",
      weight: 15,
      score: user.cleanliness === person.cleanliness ? 100 : 50,
    },
    {
      name: "Food preference",
      weight: 10,
      score:
        user.food === person.food || person.food === "No preference"
          ? 100
          : 40,
    },
    {
      name: "Social lifestyle",
      weight: 15,
      score: user.social === person.social ? 100 : 50,
    },
  ];

  const total = factors.reduce(
    (sum, factor) => sum + (factor.score * factor.weight) / 100,
    0
  );

  return {
    score: Math.round(total),
    factors,
  };
}

export default function RoommatesPage() {
  const [myLifestyle, setMyLifestyle] =
    useState<Lifestyle>(defaultLifestyle);
  const [profileName, setProfileName] = useState("You");
  const [liked, setLiked] = useState<number[]>([]);
  const [passed, setPassed] = useState<number[]>([]);
  const [showSaved, setShowSaved] = useState(false);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem("flatmateProfile");
      const savedLikes = localStorage.getItem("flatmateLiked");
      const savedPasses = localStorage.getItem("flatmatePassed");

      if (savedProfile) {
        const profile = JSON.parse(savedProfile);

        setMyLifestyle({
          budget: Number(profile.budget) || 10000,
          location: profile.location || "Sholinganallur",
          sleep: profile.sleep || "Early sleeper",
          cleanliness: profile.cleanliness || "Very tidy",
          food: profile.food || "Vegetarian",
          social: profile.lifestyle || "Quiet",
        });

        setProfileName(profile.name || "You");
      }

      if (savedLikes) {
        setLiked(JSON.parse(savedLikes));
      }

      if (savedPasses) {
        setPassed(JSON.parse(savedPasses));
      }
    } catch {
      console.error("Could not load saved roommate preferences.");
    }

    setLoaded(true);
  }, []);

  function likeRoommate(id: number) {
    const updatedLikes = liked.includes(id)
      ? liked
      : [...liked, id];

    setLiked(updatedLikes);
    setPassed((previous) => previous.filter((item) => item !== id));

    localStorage.setItem("flatmateLiked", JSON.stringify(updatedLikes));

    const updatedPasses = passed.filter((item) => item !== id);
    localStorage.setItem("flatmatePassed", JSON.stringify(updatedPasses));
  }

  function passRoommate(id: number) {
    const updatedPasses = passed.includes(id)
      ? passed
      : [...passed, id];

    setPassed(updatedPasses);
    setLiked((previous) => previous.filter((item) => item !== id));

    localStorage.setItem("flatmatePassed", JSON.stringify(updatedPasses));

    const updatedLikes = liked.filter((item) => item !== id);
    localStorage.setItem("flatmateLiked", JSON.stringify(updatedLikes));
  }

  function undoPass(id: number) {
    const updated = passed.filter((item) => item !== id);
    setPassed(updated);
    localStorage.setItem("flatmatePassed", JSON.stringify(updated));
  }

  const visibleRoommates = roommates.filter((person) => {
    if (showSaved) return liked.includes(person.id);
    return !liked.includes(person.id) && !passed.includes(person.id);
  });

  if (!loaded) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#faf9f6]">
        <p className="text-gray-500">Loading roommate profiles...</p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-[#faf9f6] px-4 py-8 sm:px-8">
      <div className="mx-auto max-w-6xl">
        <Link
          href="/"
          className="mb-8 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-[#e97848]"
        >
          <ArrowLeft size={17} />
          Back to home
        </Link>

        <div className="mb-8 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-orange-100 px-4 py-2 text-xs font-semibold text-[#d76536]">
              <Sparkles size={15} />
              SMART ROOMMATE DISCOVERY
            </div>

            <h1 className="text-3xl font-bold text-[#202b35] sm:text-4xl">
              Find your people.
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              Discover roommates who match your lifestyle and preferences.
            </p>
          </div>

          <button
            onClick={() => setShowSaved(!showSaved)}
            className={`flex items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${
              showSaved
                ? "bg-[#202b35] text-white"
                : "border border-gray-200 bg-white text-[#202b35]"
            }`}
          >
            <Bookmark size={17} />
            {showSaved ? "Show all profiles" : `Saved (${liked.length})`}
          </button>
        </div>

        <div className="mb-8 grid gap-4 sm:grid-cols-3">
          <div className="rounded-2xl bg-[#202b35] p-5 text-white">
            <p className="text-sm text-gray-300">Your profile</p>
            <h3 className="mt-2 text-xl font-bold">{profileName}</h3>
            <p className="mt-1 text-sm text-gray-300">
              {myLifestyle.location} · ₹{myLifestyle.budget}
            </p>
            <Link
              href="/profile"
              className="mt-4 inline-block text-sm font-semibold text-orange-300 hover:text-white"
            >
              Edit preferences →
            </Link>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <p className="text-sm text-gray-500">Saved roommates</p>
            <h3 className="mt-2 text-3xl font-bold text-[#202b35]">
              {liked.length}
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              Profiles you liked
            </p>
          </div>

          <div className="rounded-2xl border border-gray-100 bg-white p-5">
            <p className="text-sm text-gray-500">Profiles remaining</p>
            <h3 className="mt-2 text-3xl font-bold text-[#202b35]">
              {visibleRoommates.length}
            </h3>
            <p className="mt-1 text-xs text-gray-400">
              {showSaved ? "Your saved profiles" : "Available demo profiles"}
            </p>
          </div>
        </div>

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-bold text-[#202b35]">
            {showSaved ? "Your saved roommates" : "Recommended roommates"}
          </h2>
          <span className="text-xs text-gray-400">
            {visibleRoommates.length} profiles
          </span>
        </div>

        {visibleRoommates.length === 0 ? (
          <div className="rounded-3xl border border-gray-100 bg-white px-6 py-16 text-center">
            <Users className="mx-auto mb-4 text-gray-300" size={42} />
            <h3 className="text-xl font-bold text-[#202b35]">
              {showSaved ? "No saved roommates yet" : "No more profiles"}
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              {showSaved
                ? "Like a roommate profile to save it here."
                : "You have viewed all available demo profiles."}
            </p>
            <button
              onClick={() => {
                if (showSaved) {
                  setShowSaved(false);
                } else {
                  setPassed([]);
                  localStorage.removeItem("flatmatePassed");
                }
              }}
              className="mt-6 rounded-xl bg-[#e97848] px-6 py-3 text-sm font-semibold text-white"
            >
              {showSaved ? "Explore profiles" : "View passed profiles again"}
            </button>
          </div>
        ) : (
          <div className="grid gap-6 md:grid-cols-2">
            {visibleRoommates.map((person) => {
              const compatibility = calculateCompatibility(
                myLifestyle,
                person
              );

              return (
                <article
                  key={person.id}
                  className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm"
                >
                  <div className="relative h-64 bg-gray-100">
                    <img
                      src={person.image}
                      alt={person.name}
                      className="h-full w-full object-cover"
                    />

                    <div className="absolute right-4 top-4 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#e97848] shadow">
                      {compatibility.score}% match
                    </div>

                    {liked.includes(person.id) && (
                      <div className="absolute bottom-4 left-4 rounded-full bg-green-600 px-3 py-2 text-xs font-semibold text-white">
                        <CheckCircle2 size={14} className="mr-1 inline" />
                        Saved
                      </div>
                    )}
                  </div>

                  <div className="p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="text-2xl font-bold text-[#202b35]">
                          {person.name}, {person.age}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          {person.occupation}
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-gray-600">
                      {person.bio}
                    </p>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <MapPin size={16} className="text-[#e97848]" />
                        {person.location}
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Moon size={16} className="text-[#e97848]" />
                        {person.sleep}
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Users size={16} className="text-[#e97848]" />
                        {person.cleanliness}
                      </div>

                      <div className="flex items-center gap-2 text-sm text-gray-600">
                        <Utensils size={16} className="text-[#e97848]" />
                        {person.food}
                      </div>
                    </div>

                    <div className="mt-6 rounded-2xl bg-[#faf9f6] p-4">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-sm font-bold text-[#202b35]">
                          Compatibility breakdown
                        </p>
                        <span className="text-sm font-bold text-[#e97848]">
                          {compatibility.score}/100
                        </span>
                      </div>

                      {compatibility.factors.map((factor) => (
                        <div key={factor.name} className="mb-3 last:mb-0">
                          <div className="mb-1 flex justify-between text-xs text-gray-500">
                            <span>{factor.name}</span>
                            <span>{factor.score}%</span>
                          </div>
                          <div className="h-2 overflow-hidden rounded-full bg-gray-200">
                            <div
                              className="h-full rounded-full bg-[#e97848]"
                              style={{ width: `${factor.score}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>

                    {showSaved ? (
                      <button
                        onClick={() => passRoommate(person.id)}
                        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 py-3 text-sm font-semibold text-red-500 transition hover:bg-red-50"
                      >
                        <X size={18} />
                        Remove from saved
                      </button>
                    ) : (
                      <div className="mt-5 grid grid-cols-2 gap-3">
                        <button
                          onClick={() => passRoommate(person.id)}
                          className="flex items-center justify-center gap-2 rounded-xl border border-gray-200 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                        >
                          <X size={18} />
                          Pass
                        </button>

                        <button
                          onClick={() => likeRoommate(person.id)}
                          className="flex items-center justify-center gap-2 rounded-xl bg-[#e97848] py-3 text-sm font-semibold text-white transition hover:bg-[#d76536]"
                        >
                          <Heart size={18} />
                          Like
                        </button>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}

        <p className="mt-8 text-center text-xs leading-5 text-gray-400">
          Demo profiles and compatibility calculations only. Likes are saved
          in this browser. Real user matching and messaging are not connected yet.
        </p>
      </div>
    </main>
  );
}
