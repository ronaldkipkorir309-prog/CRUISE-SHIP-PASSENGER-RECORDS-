// pages/Home.jsx

import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/Supabase";

import {
  Anchor,
  Calendar,
  ShieldCheck,
  Users,
  Ship,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
} from "lucide-react";

const promos = [
  {
    title: "Luxury at Sea",
    description:
      "Experience world-class suites, gourmet dining, and personalized service on every voyage.",
    icon: Ship,
    bg: "from-indigo-900/80 to-blue-900/80",
  },
  {
    title: "Family Adventures",
    description:
      "Spacious cabins, kids' clubs, and family-friendly activities — perfect for unforgettable memories.",
    icon: Users,
    bg: "from-teal-900/80 to-cyan-900/80",
  },
  {
    title: "Safe & Secure Travel",
    description:
      "24/7 medical support, enhanced safety protocols, and comprehensive emergency procedures.",
    icon: ShieldCheck,
    bg: "from-emerald-900/80 to-green-900/80",
  },
  {
    title: "Exclusive Destinations",
    description:
      "Handpicked itineraries to hidden gems and iconic ports around the world.",
    icon: Anchor,
    bg: "from-purple-900/80 to-violet-900/80",
  },
];

export default function Home() {
  const navigate = useNavigate();

  const [currentPromo, setCurrentPromo] = useState(0);
  const [contacts, setContacts] = useState([]);
  const [user, setUser] = useState(null);

  /*
  =========================
  AUTO PROMO SLIDER
  =========================
  */

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentPromo((prev) => (prev + 1) % promos.length);
    }, 6000);

    return () => clearInterval(interval);
  }, []);

  /*
  =========================
  FETCH EMERGENCY CONTACTS
  =========================
  */

  useEffect(() => {
    fetchEmergencyContacts();
  }, []);

  const fetchEmergencyContacts = async () => {
    const { data: authData } = await supabase.auth.getUser();

    if (!authData?.user) return;

    setUser(authData.user);

    const { data: passenger } = await supabase
      .from("passengers")
      .select("passenger_id")
      .eq("user_id", authData.user.id)
      .maybeSingle();

    if (!passenger) return;

    const { data, error } = await supabase
      .from("emergency_contacts")
      .select("*")
      .eq("passenger_id", passenger.passenger_id)
      .order("is_primary", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setContacts(data);
  };

  /*
  =========================
  PROTECTED NAVIGATION
  =========================
  */

  const handleProtectedNavigation = async (e, path) => {
    e.preventDefault();

    const { data } = await supabase.auth.getUser();

    if (!data?.user) {
      navigate(`/login?redirect=${encodeURIComponent(path)}`);
    } else {
      navigate(path);
    }
  };

  const nextPromo = () =>
    setCurrentPromo((prev) => (prev + 1) % promos.length);

  const prevPromo = () =>
    setCurrentPromo((prev) => (prev - 1 + promos.length) % promos.length);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">

      {/* HERO */}

      <section
        className="relative h-screen flex items-center justify-center overflow-hidden"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1548574505-5e239809ee19?auto=format&fit=crop&q=80&w=2000')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
        }}
      >
        <div className="absolute inset-0 bg-gradient-to-b from-slate-950/60 via-slate-950/40 to-slate-950/95"></div>

        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto">

          <div className="inline-block mb-4 px-4 py-1 rounded-full border border-indigo-400/30 bg-indigo-900/30">
            <span className="text-indigo-300 text-sm font-semibold uppercase">
              Est. 2015 • Nairobi, Kenya
            </span>
          </div>

          <h1 className="text-5xl md:text-7xl font-extrabold mb-6">
            Ronald{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-300">
              Cruisers
            </span>{" "}
            Ltd
          </h1>

          <p className="text-xl md:text-3xl text-slate-200 mb-10">
            Discover the World from the Comfort of Luxury
          </p>

          {/* BOOK BUTTON */}

          <Link
            to="/book"
            onClick={(e) =>
              handleProtectedNavigation(e, "/book")
            }
            className="inline-flex items-center gap-3 px-10 py-5 bg-indigo-600 hover:bg-indigo-500 text-white text-xl font-semibold rounded-full transition-all hover:scale-105"
          >
            <Calendar size={24} />
            Book Your Cruise Now
          </Link>

          {/* ACTIVITY BUTTON */}

          <div className="mt-6">
            <Link
              to="/jibambe"
              onClick={(e) =>
                handleProtectedNavigation(e, "/jibambe")
              }
              className="inline-flex items-center gap-2 px-8 py-3 bg-white/10 hover:bg-white/20 text-white text-lg rounded-full border border-white/20 transition-all hover:scale-105"
            >
              <Ship size={20} />
              View my booking activity
            </Link>
          </div>

        </div>

        {/* SCROLL ICON */}

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce text-white/50">
          <ChevronDown size={40} />
        </div>

      </section>

      {/* PROMO CAROUSEL */}

      <section className="py-24 px-6 bg-gradient-to-b from-slate-950 to-slate-900">

        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold">
            Why Sail with Ronald Cruisers
          </h2>
        </div>

        <div className="relative max-w-6xl mx-auto">

          <div className="overflow-hidden rounded-3xl">

            <div
              className="flex transition-transform duration-700"
              style={{
                transform: `translateX(-${currentPromo * 100}%)`,
              }}
            >
              {promos.map((promo, index) => {
                const Icon = promo.icon;

                return (
                  <div
                    key={index}
                    className={`min-w-full p-12 bg-gradient-to-br ${promo.bg}`}
                  >
                    <div className="text-center space-y-6">

                      <Icon className="mx-auto w-20 h-20" />

                      <h3 className="text-4xl font-bold">
                        {promo.title}
                      </h3>

                      <p className="text-xl text-slate-200">
                        {promo.description}
                      </p>

                    </div>
                  </div>
                );
              })}
            </div>

          </div>

          <button
            onClick={prevPromo}
            className="absolute left-4 top-1/2 -translate-y-1/2"
          >
            <ChevronLeft size={32} />
          </button>

          <button
            onClick={nextPromo}
            className="absolute right-4 top-1/2 -translate-y-1/2"
          >
            <ChevronRight size={32} />
          </button>

        </div>

      </section>

      {/* EMERGENCY CONTACTS */}

      <section className="py-24 px-6 bg-slate-900">

        <h2 className="text-3xl text-center mb-10">
          Your Emergency Contacts
        </h2>

        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6">

          {contacts.length === 0 ? (
            <p className="text-center text-slate-400 col-span-2">
              No emergency contacts found
            </p>
          ) : (
            contacts.map((contact) => (
              <div
                key={contact.emergency_contact_id}
                className={`p-6 rounded-xl border ${
                  contact.is_primary
                    ? "border-indigo-500 bg-indigo-900/20"
                    : "border-slate-700"
                }`}
              >
                <h3 className="text-xl font-bold">
                  {contact.contact_name}

                  {contact.is_primary && (
                    <span className="ml-2 text-indigo-400">
                      (Primary)
                    </span>
                  )}
                </h3>

                <p className="text-slate-400">
                  {contact.relationship}
                </p>

                <div className="mt-3 space-y-1">

                  <p className="flex items-center gap-2">
                    <Phone size={16} />
                    {contact.phone_number}
                  </p>

                  {contact.email && (
                    <p className="flex items-center gap-2">
                      <Mail size={16} />
                      {contact.email}
                    </p>
                  )}

                </div>
              </div>
            ))
          )}

        </div>

      </section>

      {/* FOOTER */}

      <footer className="bg-slate-950 border-t border-slate-800 py-12 text-center">

        <div className="flex items-center justify-center gap-3 mb-6">
          <Ship className="w-8 h-8 text-indigo-500" />
          <span className="text-2xl font-bold">
            Ronald Cruisers Ltd
          </span>
        </div>

        <p className="text-slate-500">
          © {new Date().getFullYear()} Ronald Cruisers Ltd
        </p>

      </footer>

    </div>
  );
}