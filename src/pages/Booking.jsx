// pages/Booking.jsx
import React, { useEffect, useState } from "react";
import { supabase } from "../lib/Supabase";
import { useNavigate } from "react-router-dom";
import { Ship, CreditCard, Loader2, CheckCircle } from "lucide-react";

export default function Booking() {
  const navigate = useNavigate();

  // ================= STATE =================
  const [user, setUser] = useState(null);
  const [passenger, setPassenger] = useState(null);

  const [cabins, setCabins] = useState([]);
  const [selectedCabin, setSelectedCabin] = useState(null);

  const [schedules, setSchedules] = useState([]);
  const [selectedSchedule, setSelectedSchedule] = useState(null);

  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");

  const [paymentMethod, setPaymentMethod] = useState("Mobile Money");

  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [message, setMessage] = useState("");

  const paymentMethods = ["Card", "Cash", "Mobile Money", "Bank Transfer"];

  // ================= INIT =================
  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    await checkUser();
    await fetchCabins();
    await fetchSchedules();
    setPageLoading(false);
  };

  // ================= AUTH + PASSENGER =================
  const checkUser = async () => {
    const { data, error } = await supabase.auth.getUser();

    if (error || !data.user) {
      navigate("/login");
      return;
    }

    const currentUser = data.user;
    setUser(currentUser);

    const { data: passengerData, error: passengerError } = await supabase
      .from("passengers")
      .select("*")
      .eq("user_id", currentUser.id)
      .maybeSingle();

    if (passengerError) {
      console.error("Passenger fetch error:", passengerError);
      return;
    }

    if (!passengerData) {
      navigate("/complete-profile");
      return;
    }

    setPassenger(passengerData);
  };

  // ================= FETCH CABINS =================
  const fetchCabins = async () => {
    const { data, error } = await supabase
      .from("cabins")
      .select("*")
      .eq("availability_status", "Available")
      .order("price_per_night", { ascending: true });

    console.log("CABINS FROM DB:", data);

    if (error) {
      console.error("Cabin fetch error:", error);
      return;
    }

    setCabins(data || []);
  };

  // ================= FETCH SCHEDULES =================
  const fetchSchedules = async () => {
    const { data, error } = await supabase
      .from("cruise_schedules")
      .select("*")
      .eq("cruise_status", "Scheduled")
      .order("departure_date", { ascending: true });

    if (error) {
      console.error("Schedule fetch error:", error);
      return;
    }

    setSchedules(data || []);
  };

  // ================= COST =================
  const calculateCost = () => {
    if (!selectedCabin || !checkIn || !checkOut) return 0;

    const days =
      (new Date(checkOut) - new Date(checkIn)) /
      (1000 * 60 * 60 * 24);

    if (days <= 0) return 0;

    return days * selectedCabin.price_per_night;
  };

  // ================= BOOKING =================
  const handleBooking = async (e) => {
    e.preventDefault();

    if (!passenger) {
      alert("Please wait... loading profile");
      return;
    }

    if (!selectedCabin || !checkIn || !checkOut || !selectedSchedule) {
      alert("Please complete all fields");
      return;
    }

    setLoading(true);
    setMessage("");

    try {
      const totalCost = calculateCost();

      const { data: booking, error: bookingError } = await supabase
        .from("bookings")
        .insert([
          {
            passenger_id: passenger.passenger_id,
            cabin_id: selectedCabin.cabin_id,
            schedule_id: selectedSchedule.schedule_id,
            check_in_date: checkIn,
            check_out_date: checkOut,
            total_cost: totalCost,
            booking_status: "Confirmed",
          },
        ])
        .select()
        .single();

      if (bookingError) throw bookingError;

      const { error: paymentError } = await supabase
        .from("payments")
        .insert([
          {
            booking_id: booking.booking_id,
            amount_paid: totalCost,
            payment_method: paymentMethod,
            payment_status: "Completed",
            transaction_reference: "TX-" + Date.now(),
          },
        ]);

      if (paymentError) throw paymentError;

      await supabase
        .from("cabins")
        .update({ availability_status: "Occupied" })
        .eq("cabin_id", selectedCabin.cabin_id);

      navigate("/jibambe");

      // RESET
      setSelectedCabin(null);
      setSelectedSchedule(null);
      setCheckIn("");
      setCheckOut("");

      fetchCabins();

    } catch (err) {
      console.error("FULL ERROR:", err);
      setMessage(`❌ ${err.message}`);
    }

    setLoading(false);
  };

  // ================= LOADING =================
  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950">
        <Loader2 className="animate-spin text-white w-8 h-8" />
      </div>
    );
  }

  // ================= UI =================
  return (
    <div className="min-h-screen bg-slate-950 text-white px-6 py-16">
      <div className="max-w-4xl mx-auto">

        <h1 className="text-4xl font-bold mb-8 flex items-center gap-3">
          <Ship />
          Cabin Booking
        </h1>

        {message && (
          <div className="mb-6 p-4 bg-indigo-600 rounded flex items-center gap-2">
            <CheckCircle />
            {message}
          </div>
        )}

        <form
          onSubmit={handleBooking}
          className="space-y-6 bg-slate-900 p-8 rounded-2xl border border-slate-700"
        >

          {/* SCHEDULE */}
          <div>
            <label className="block mb-2">Select Cruise</label>
            <select
              className="w-full p-3 bg-slate-800 rounded"
              onChange={(e) =>
                setSelectedSchedule(
                  schedules.find(
                    (s) => String(s.schedule_id) === String(e.target.value)
                  )
                )
              }
              required
            >
              <option value="">Select Cruise</option>
              {schedules.map((s) => (
                <option key={s.schedule_id} value={s.schedule_id}>
                  {s.cruise_name} — {s.departure_port} → {s.destination_port}
                </option>
              ))}
            </select>
          </div>

          {/* CABINS */}
          <div>
            <label className="block mb-2">Choose Cabin</label>

            <select
              className="w-full p-3 bg-slate-800 rounded"
              value={selectedCabin?.cabin_id || ""}
              onChange={(e) => {
                const cabin = cabins.find(
                  (c) =>
                    String(c.cabin_id) === String(e.target.value)
                );
                setSelectedCabin(cabin);
              }}
              required
            >
              <option value="">Select Cabin</option>

              {cabins.length === 0 ? (
                <option disabled>No cabins available</option>
              ) : (
                cabins.map((cabin) => (
                  <option key={cabin.cabin_id} value={cabin.cabin_id}>
                    {cabin.cabin_number} — {cabin.cabin_type} — Deck {cabin.deck_number} — KES {cabin.price_per_night}
                  </option>
                ))
              )}
            </select>
          </div>

          {/* DATES */}
          <div className="grid md:grid-cols-2 gap-6">
            <input
              type="date"
              className="w-full p-3 bg-slate-800 rounded"
              value={checkIn}
              onChange={(e) => setCheckIn(e.target.value)}
              required
            />

            <input
              type="date"
              className="w-full p-3 bg-slate-800 rounded"
              value={checkOut}
              onChange={(e) => setCheckOut(e.target.value)}
              required
            />
          </div>

          {/* PAYMENT */}
          <div>
            <label>Payment Method</label>
            <select
              className="w-full p-3 bg-slate-800 rounded"
              value={paymentMethod}
              onChange={(e) => setPaymentMethod(e.target.value)}
            >
              {paymentMethods.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </select>
          </div>

          {/* TOTAL */}
          <div className="text-xl font-semibold">
            Total Cost: KES {calculateCost()}
          </div>

          {/* BUTTON */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-indigo-600 p-4 rounded-xl flex justify-center items-center gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard />
                Pay & Book
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}