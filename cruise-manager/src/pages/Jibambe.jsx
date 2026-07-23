import React, { useEffect, useState } from "react";
import { supabase } from "../lib/Supabase";
import { useNavigate } from "react-router-dom";
import { Ship, ArrowLeft, Home, Loader2 } from "lucide-react";

export default function Jibambe() {
  const navigate = useNavigate();

  const [passenger, setPassenger] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    init();
  }, []);

  const init = async () => {
    const { data } = await supabase.auth.getUser();

    if (!data.user) {
      navigate("/login");
      return;
    }

    // get passenger
    const { data: passengerData } = await supabase
      .from("passengers")
      .select("*")
      .eq("user_id", data.user.id)
      .single();

    if (!passengerData) return;

    setPassenger(passengerData);

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    // fetch bookings
    const { data: bookingData, error: bookingError } = await supabase
      .from("bookings")
      .select(`
        *,
        cabins(*),
        cruise_schedules(*)
      `)
      .eq("passenger_id", passengerData.passenger_id)
      .gte("created_at", sixMonthsAgo.toISOString())
      .order("created_at", { ascending: false });

    if (bookingError) {
      console.error("Booking fetch error:", bookingError);
    }

    setBookings(bookingData || []);

    // fetch payments
    const { data: paymentData, error: paymentError } = await supabase
      .from("payments")
      .select("*")
      .in(
        "booking_id",
        (bookingData || []).map((b) => b.booking_id)
      );

    if (paymentError) {
      console.error("Payment fetch error:", paymentError);
    }

    setPayments(paymentData || []);

    setLoading(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <Loader2 className="animate-spin text-white w-10 h-10" />
      </div>
    );
  }

  return (
    <div
      className="min-h-screen text-white px-6 py-12"
      style={{
        backgroundImage:
          "url('https://images.unsplash.com/photo-1614690163836-5a20f0bf0ef7?q=80&w=870&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D')",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
    >
      <div className="max-w-6xl mx-auto bg-black/70 p-8 rounded-2xl">

        {/* HEADER */}
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-4xl font-bold flex items-center gap-3">
            <Ship /> Jibambe
          </h1>

          <div className="flex gap-4">
            <button
              onClick={() => navigate("/")}
              className="bg-green-600 px-4 py-2 rounded flex items-center gap-2"
            >
              <Home /> Home
            </button>

            <button
              onClick={() => navigate("/book")}
              className="bg-indigo-600 px-4 py-2 rounded flex items-center gap-2"
            >
              <ArrowLeft /> Book Again
            </button>
          </div>
        </div>

        {/* BOOKINGS */}
        <h2 className="text-2xl font-semibold mb-4">Your Bookings (Last 6 Months)</h2>

        {bookings.length === 0 ? (
          <p>No bookings found.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {bookings.map((b) => (
              <div key={b.booking_id} className="bg-slate-900 p-5 rounded-xl">
                <p><strong>Cruise:</strong> {b.cruise_schedules?.cruise_name}</p>
                <p><strong>Route:</strong> {b.cruise_schedules?.departure_port} → {b.cruise_schedules?.destination_port}</p>
                <p><strong>Cabin:</strong> {b.cabins?.cabin_number}</p>
                <p><strong>Check-in:</strong> {b.check_in_date}</p>
                <p><strong>Check-out:</strong> {b.check_out_date}</p>
                <p><strong>Status:</strong> {b.booking_status}</p>
                <p><strong>Total:</strong> KES {b.total_cost}</p>
              </div>
            ))}
          </div>
        )}

        {/* PAYMENTS */}
        <h2 className="text-2xl font-semibold mt-10 mb-4">Payments</h2>

        {payments.length === 0 ? (
          <p>No payments found.</p>
        ) : (
          <div className="grid md:grid-cols-2 gap-6">
            {payments.map((p) => (
              <div key={p.payment_id} className="bg-slate-800 p-5 rounded-xl">
                <p><strong>Amount:</strong> KES {p.amount_paid}</p>
                <p><strong>Method:</strong> {p.payment_method}</p>
                <p><strong>Status:</strong> {p.payment_status}</p>
                <p><strong>Reference:</strong> {p.transaction_reference}</p>
                <p><strong>Date:</strong> {new Date(p.payment_date).toLocaleString()}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}