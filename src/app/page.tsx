
"use client";

import Link from "next/link";
import {
  ArrowRight,
  MapPin,
  Search,
  Users,
  Heart,
  ShieldCheck,
  Sparkles,
  Home,
  MessageCircle,
  CheckCircle2,
} from "lucide-react";

const properties = [
  {
    id: 1,
    title: "Modern Shared Apartment",
    location: "Sholinganallur, Chennai",
    rent: "₹8,500",
    type: "Shared Room",
    image:
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=900",
  },
  {
    id: 2,
    title: "Comfortable Student Home",
    location: "Kelambakkam, Chennai",
    rent: "₹7,000",
    type: "Private Room",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=900",
  },
  {
    id: 3,
    title: "Premium Co-living Space",
    location: "Navalur, Chennai",
    rent: "₹10,000",
    type: "Shared Room",
    image:
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=900",
  },
];

const locations = [
  "Sholinganallur",
  "Kelambakkam",
  "Navalur",
  "Siruseri",
  "Perungudi",
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#faf9f6] text-[#202b35]">
      <header className="sticky top-0 z-30 border-b border-[#eee9e2] bg-[#faf9f6]/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-extrabold tracking-tight">
            FlatMate<span className="text-[#e97848]">.</span>
            <span className="ml-1 text-sm font-medium text-gray-500">AI</span>
          </Link>

          <nav className="hidden items-center gap-7 text-sm font-semibold md:flex">
            <Link href="/" className="text-[#e97848]">Home</Link>
            <Link href="/rooms" className="hover:text-[#e97848]">Find Rooms</Link>
            <Link href="/roommates" className="hover:text-[#e97848]">Find Roommates</Link>
            <a href="#how-it-works" className="hover:text-[#e97848]">How it works</a>
            <a href="#about" className="hover:text-[#e97848]">About</a>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="hidden rounded-xl px-4 py-2 text-sm font-bold hover:bg-white sm:block"
            >
              Login
            </Link>
            <Link
              href="/register"
              className="rounded-xl bg-[#e97848] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#d86639]"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-16 md:grid-cols-2 md:py-24">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full bg-[#fce9df] px-4 py-2 text-xs font-bold text-[#c85e35]">
              <Sparkles size={15} />
              FIND YOUR PERFECT SHARED HOME
            </div>

            <h1 className="text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">
              Find a place.
              <br />
              Find your
              <span className="text-[#e97848]"> people.</span>
            </h1>

            <p className="mt-6 max-w-xl text-lg leading-8 text-gray-500">
              Discover shared homes and connect with roommates who match
              your budget, location and lifestyle.
            </p>

            <div className="mt-9 flex flex-wrap gap-4">
              <Link
                href="/rooms"
                className="inline-flex items-center gap-2 rounded-xl bg-[#e97848] px-6 py-4 font-bold text-white shadow-lg shadow-orange-200/50 transition hover:-translate-y-1 hover:bg-[#d86639]"
              >
                Explore Homes <ArrowRight size={18} />
              </Link>

              <Link
                href="/roommates"
                className="inline-flex items-center gap-2 rounded-xl border border-[#e5dcd2] bg-white px-6 py-4 font-bold transition hover:-translate-y-1 hover:border-[#e97848]"
              >
                <Users size={18} /> Find Roommates
              </Link>
            </div>

            <div className="mt-10 flex flex-wrap gap-7 text-sm text-gray-500">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#e97848]" />
                Lifestyle matching
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={17} className="text-[#e97848]" />
                Shared accommodation
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="absolute -left-8 -top-8 h-40 w-40 rounded-full bg-[#f7d8c7] blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] shadow-2xl">
              <img
                src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=1100"
                alt="Beautiful modern shared apartment"
                className="h-[420px] w-full object-cover md:h-[520px]"
              />
              <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-white/95 p-5 shadow-lg backdrop-blur">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-gray-400">YOUR NEXT HOME</p>
                    <h3 className="mt-1 text-lg font-extrabold">A better way to live together</h3>
                  </div>
                  <div className="rounded-xl bg-[#fff0e8] p-3 text-[#e97848]">
                    <Home size={25} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 pb-16">
        <div className="rounded-3xl border border-[#eee5dc] bg-white p-6 shadow-sm md:p-8">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold">Start your search</h2>
            <p className="mt-1 text-sm text-gray-500">
              Explore available sample accommodation listings.
            </p>
          </div>

          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#eee5dc] px-4 py-4">
              <MapPin className="text-[#e97848]" size={20} />
              <div>
                <p className="text-xs text-gray-400">Location</p>
                <p className="text-sm font-bold">Chennai</p>
              </div>
            </div>

            <div className="flex flex-1 items-center gap-3 rounded-xl border border-[#eee5dc] px-4 py-4">
              <Home className="text-[#e97848]" size={20} />
              <div>
                <p className="text-xs text-gray-400">Accommodation</p>
                <p className="text-sm font-bold">Shared or Private Room</p>
              </div>
            </div>

            <Link
              href="/rooms"
              className="flex items-center justify-center gap-2 rounded-xl bg-[#202b35] px-8 py-4 font-bold text-white transition hover:bg-[#344452]"
            >
              <Search size={19} /> Search Homes
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16">
        <div className="mb-9 flex items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-bold uppercase tracking-widest text-[#e97848]">
              Discover homes
            </p>
            <h2 className="text-3xl font-extrabold">Featured spaces</h2>
            <p className="mt-2 text-gray-500">
              Explore sample accommodation options around Chennai.
            </p>
          </div>
          <Link href="/rooms" className="hidden text-sm font-bold text-[#e97848] sm:block">
            View all rooms →
          </Link>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {properties.map((property) => (
            <article
              key={property.id}
              className="overflow-hidden rounded-3xl border border-[#eee5dc] bg-white transition hover:-translate-y-1 hover:shadow-xl"
            >
              <div className="relative h-56 overflow-hidden">
                <img
                  src={property.image}
                  alt={property.title}
                  className="h-full w-full object-cover transition duration-500 hover:scale-105"
                />
                <span className="absolute left-4 top-4 rounded-full bg-white px-3 py-2 text-xs font-bold">
                  {property.type}
                </span>
              </div>

              <div className="p-5">
                <h3 className="text-lg font-extrabold">{property.title}</h3>
                <p className="mt-2 flex items-center gap-2 text-sm text-gray-500">
                  <MapPin size={15} className="text-[#e97848]" />
                  {property.location}
                </p>
                <div className="mt-5 flex items-center justify-between border-t border-[#eee5dc] pt-4">
                  <p className="text-xl font-extrabold text-[#e97848]">
                    {property.rent}
                    <span className="text-xs font-medium text-gray-400"> / month</span>
                  </p>
                  <Link href="/rooms" className="text-sm font-bold hover:text-[#e97848]">
                    View details →
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>

        <p className="mt-5 text-xs text-gray-400">
          Demo listings only. Prices and availability are not verified.
        </p>
      </section>

      <section className="bg-[#202b35] py-20 text-white">
        <div className="mx-auto max-w-7xl px-5">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-widest text-[#f6b08e]">
              Beyond finding a room
            </p>
            <h2 className="mt-3 text-3xl font-extrabold md:text-4xl">
              Find someone you'll love living with.
            </h2>
            <p className="mt-4 leading-7 text-gray-300">
              Compare everyday habits and preferences before choosing a
              roommate. A good shared home starts with compatible people.
            </p>
            <Link
              href="/roommates"
              className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#e97848] px-7 py-4 font-bold text-white transition hover:bg-[#d86639]"
            >
              Discover Roommates <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      <section id="how-it-works" className="mx-auto max-w-7xl px-5 py-20">
        <div className="text-center">
          <p className="text-sm font-bold uppercase tracking-widest text-[#e97848]">
            Simple process
          </p>
          <h2 className="mt-3 text-3xl font-extrabold">How FlatMate works</h2>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-3">
          {[
            {
              number: "01",
              title: "Explore homes",
              description: "Browse accommodation based on your preferred location and budget.",
              icon: <Home size={25} />,
            },
            {
              number: "02",
              title: "Find compatible people",
              description: "Compare lifestyle preferences with our explainable compatibility score.",
              icon: <Heart size={25} />,
            },
            {
              number: "03",
              title: "Connect",
              description: "Build connections and move towards finding a suitable shared home.",
              icon: <MessageCircle size={25} />,
            },
          ].map((item) => (
            <div key={item.number} className="rounded-3xl border border-[#eee5dc] bg-white p-7">
              <div className="flex items-center justify-between">
                <div className="rounded-2xl bg-[#fff0e8] p-4 text-[#e97848]">
                  {item.icon}
                </div>
                <span className="text-3xl font-extrabold text-[#f1e6dd]">{item.number}</span>
              </div>
              <h3 className="mt-6 text-xl font-extrabold">{item.title}</h3>
              <p className="mt-3 leading-7 text-gray-500">{item.description}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="about" className="bg-[#f3eee7] py-16">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 md:grid-cols-2 md:items-center">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-[#e97848]">
              About FlatMate AI
            </p>
            <h2 className="mt-3 text-3xl font-extrabold">
              Shared living, made simpler.
            </h2>
            <p className="mt-5 leading-8 text-gray-600">
              FlatMate AI is a shared accommodation and roommate discovery
              platform concept. It brings room discovery and lifestyle
              compatibility together to help people make more informed
              shared-living decisions.
            </p>
            <Link href="/roommates" className="mt-6 inline-flex items-center gap-2 font-bold text-[#e97848]">
              Explore roommate matching <ArrowRight size={17} />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="rounded-3xl bg-white p-6">
              <Users size={27} className="text-[#e97848]" />
              <h3 className="mt-4 font-extrabold">Roommate discovery</h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">Explore people with similar living preferences.</p>
            </div>
            <div className="rounded-3xl bg-white p-6">
              <ShieldCheck size={27} className="text-[#e97848]" />
              <h3 className="mt-4 font-extrabold">Better decisions</h3>
              <p className="mt-2 text-sm leading-6 text-gray-500">Understand compatibility factors before connecting.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[#202b35] px-5 py-9 text-center text-sm text-gray-400">
        <p className="text-xl font-extrabold text-white">
          FlatMate<span className="text-[#e97848]">.</span> AI
        </p>
        <p className="mt-3">Find Your Space. Find Your People.</p>
        <p className="mt-5">© 2026 FlatMate AI. Project prototype.</p>
      </footer>
    </main>
  );
}
