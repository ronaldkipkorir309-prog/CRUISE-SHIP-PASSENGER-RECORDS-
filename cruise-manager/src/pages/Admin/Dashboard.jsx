import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../../lib/Supabase";
import {
  Loader2,
  Users,
  CreditCard,
  Ship,
  LayoutDashboard,
  Home,
  Ticket,
} from "lucide-react";

export default function AdminDashboard() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [admin, setAdmin] = useState(null);

  useEffect(() => {
    checkAdmin();
  }, []);

  const checkAdmin = async () => {
    try {
      const { data, error } = await supabase.auth.getUser();
      if (error) throw error;

      const user = data.user;

      if (!user) {
        navigate("/login");
        return;
      }

      const { data: passenger, error: passengerError } = await supabase
        .from("passengers")
        .select("is_admin, first_name")
        .eq("user_id", user.id)
        .maybeSingle();

      if (passengerError) throw passengerError;

      if (!passenger || !passenger.is_admin) {
        navigate("/book"); // 🚫 block non-admins
        return;
      }

      setAdmin(passenger);
    } catch (err) {
      console.error("Admin check failed:", err);
      navigate("/login");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-white">
        <Loader2 className="animate-spin w-8 h-8" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-white relative"
      style={{
        backgroundImage: `url('https://images.unsplash.com/photo-1719444031241-965392b48ab2?q=80&w=393&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      {/* Dark overlay */}
      <div className="absolute inset-0 bg-black/80 backdrop-blur-sm"></div>

      <div className="relative z-10 p-6">
        {/* Header */}
        <div className="mb-10">
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <LayoutDashboard className="w-7 h-7 text-red-500" />
            Admin Dashboard
          </h1>

          <p className="text-gray-300 mt-2">
            Welcome back, {admin?.first_name || "Admin"}
          </p>
        </div>

        {/* Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Bookings */}
          <div className="bg-black/70 p-6 rounded-2xl border border-red-600 hover:scale-105 transition">
            <Ticket className="w-8 h-8 text-red-500 mb-3" />
            <h2 className="text-xl font-semibold mb-2">Bookings</h2>
            <p className="text-gray-400 mb-4">
              Create or manage cruise bookings
            </p>
            <button
              onClick={() => navigate("/book")}
              className="w-full bg-red-600 hover:bg-red-700 py-2 rounded-lg"
            >
              Go to Booking
            </button>
          </div>

          {/* Cabins */}
          <div className="bg-black/70 p-6 rounded-2xl border border-green-600 hover:scale-105 transition">
            <Ship className="w-8 h-8 text-green-500 mb-3" />
            <h2 className="text-xl font-semibold mb-2">Cabins</h2>
            <p className="text-gray-400 mb-4">
              Manage all cruise cabins
            </p>
            <button
              onClick={() => navigate("/admin/cabins")}
              className="w-full bg-green-600 hover:bg-green-700 py-2 rounded-lg"
            >
              Manage Cabins
            </button>
          </div>

          {/* Passengers */}
          <div className="bg-black/70 p-6 rounded-2xl border border-white/40 hover:scale-105 transition">
            <Users className="w-8 h-8 text-white mb-3" />
            <h2 className="text-xl font-semibold mb-2">Passengers</h2>
            <p className="text-gray-400 mb-4">
              View and manage passengers
            </p>
            <button
              onClick={() => navigate("/admin/passengers")}
              className="w-full bg-white text-black hover:bg-gray-200 py-2 rounded-lg"
            >
              Manage Passengers
            </button>
          </div>

          {/* Payments */}
          <div className="bg-black/70 p-6 rounded-2xl border border-red-600 hover:scale-105 transition">
            <CreditCard className="w-8 h-8 text-red-400 mb-3" />
            <h2 className="text-xl font-semibold mb-2">Payments</h2>
            <p className="text-gray-400 mb-4">
              View and manage all payments
            </p>
            <button
              onClick={() => navigate("/admin/payments")}
              className="w-full bg-red-500 hover:bg-red-600 py-2 rounded-lg"
            >
              Manage Payments
            </button>
          </div>

          {/* Home */}
          <div className="bg-black/70 p-6 rounded-2xl border border-green-600 hover:scale-105 transition">
            <Home className="w-8 h-8 text-green-400 mb-3" />
            <h2 className="text-xl font-semibold mb-2">Main Website</h2>
            <p className="text-gray-400 mb-4">
              Return to public homepage
            </p>
            <button
              onClick={() => navigate("/")}
              className="w-full bg-green-500 hover:bg-green-600 py-2 rounded-lg"
            >
              Go Home
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
