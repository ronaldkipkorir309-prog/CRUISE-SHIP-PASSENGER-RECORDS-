import React, { useState, useEffect } from 'react';
import {
  Search, CheckCircle2, XCircle, ChevronDown, ChevronUp
} from 'lucide-react';
import { supabase } from '../../lib/Supabase';
import Card from '../../components/Card';
import Badge from '../../components/Badge';

const BOOKING_STATUS = ['Pending', 'Confirmed', 'Cancelled'];
const PAYMENT_STATUS = ['Pending', 'Completed', 'Failed', 'Refunded'];

export default function AdminPassengers() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [bookingFilter, setBookingFilter] = useState('all');
  const [paymentFilter, setPaymentFilter] = useState('all');

  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    try {
      const { data, error } = await supabase
        .from('bookings')
        .select(`
          *,
          passengers (*),
          cabins (*),
          cruise_schedules (*),
          payments (*)
        `)
        .order('booking_date', { ascending: false });

      if (error) throw error;

      const formatted = data.map(b => ({
        ...b,
        passenger: b.passengers,
        cabin: b.cabins,
        schedule: b.cruise_schedules,
        payment: b.payments?.[0] || null
      }));

      setBookings(formatted);
    } catch (err) {
      console.error(err);
      alert('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  }

  // 🔍 FILTER
  const filtered = bookings.filter(b => {
    const name = `${b.passenger?.first_name} ${b.passenger?.last_name}`.toLowerCase();

    return (
      name.includes(searchTerm.toLowerCase()) &&
      (bookingFilter === 'all' || b.booking_status === bookingFilter) &&
      (paymentFilter === 'all' || b.payment?.payment_status === paymentFilter)
    );
  });

  // ✅ CONFIRM BOOKING
  const confirmBooking = async (b) => {
    if (!confirm('Confirm booking?')) return;

    try {
      await supabase
        .from('bookings')
        .update({ booking_status: 'Confirmed' })
        .eq('booking_id', b.booking_id);

      // 🔥 update cabin
      await supabase
        .from('cabins')
        .update({ availability_status: 'Occupied' })
        .eq('cabin_id', b.cabin_id);

      fetchData();
    } catch {
      alert('Failed');
    }
  };

  // ❌ CANCEL BOOKING
  const cancelBooking = async (b) => {
    if (!confirm('Cancel booking?')) return;

    try {
      await supabase
        .from('bookings')
        .update({ booking_status: 'Cancelled' })
        .eq('booking_id', b.booking_id);

      // 🔥 free cabin
      await supabase
        .from('cabins')
        .update({ availability_status: 'Available' })
        .eq('cabin_id', b.cabin_id);

      fetchData();
    } catch {
      alert('Failed');
    }
  };

  // 💰 UPDATE PAYMENT
  const updatePayment = async (paymentId, status) => {
    const { error } = await supabase
      .from('payments')
      .update({ payment_status: status })
      .eq('payment_id', paymentId);

    if (!error) fetchData();
    else alert('Payment update failed');
  };

  return (
    <div className="p-6 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <h1 className="text-2xl font-bold">Passengers & Bookings</h1>

        {/* FILTERS */}
        <div className="grid grid-cols-3 gap-4">
          <input
            placeholder="Search passenger..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded"
          />

          <select
            value={bookingFilter}
            onChange={e => setBookingFilter(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded"
          >
            <option value="all">All Bookings</option>
            {BOOKING_STATUS.map(s => <option key={s}>{s}</option>)}
          </select>

          <select
            value={paymentFilter}
            onChange={e => setPaymentFilter(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded"
          >
            <option value="all">All Payments</option>
            {PAYMENT_STATUS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* TABLE */}
        <Card>
          {loading ? 'Loading...' : (
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>Cabin</th>
                  <th>Total</th>
                  <th>Booking</th>
                  <th>Payment</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(b => {
                  const isOpen = expanded === b.booking_id;

                  return (
                    <React.Fragment key={b.booking_id}>
                      <tr>
                        <td>
                          {b.passenger?.first_name} {b.passenger?.last_name}
                        </td>

                        <td>{b.cabin?.cabin_number}</td>

                        <td>${b.total_cost}</td>

                        <td>
                          <Badge>{b.booking_status}</Badge>
                        </td>

                        {/* 💰 PAYMENT CONTROL */}
                        <td>
                          {b.payment ? (
                            <select
                              value={b.payment.payment_status}
                              onChange={(e) =>
                                updatePayment(b.payment.payment_id, e.target.value)
                              }
                              className="bg-slate-800 px-2 py-1 rounded"
                            >
                              {PAYMENT_STATUS.map(s => (
                                <option key={s}>{s}</option>
                              ))}
                            </select>
                          ) : 'No payment'}
                        </td>

                        <td>
                          <button
                            onClick={() => setExpanded(isOpen ? null : b.booking_id)}
                          >
                            {isOpen ? <ChevronUp /> : <ChevronDown />}
                          </button>
                        </td>
                      </tr>

                      {/* EXPANDED */}
                      {isOpen && (
                        <tr>
                          <td colSpan="6" className="bg-slate-900 p-4">

                            <div className="grid grid-cols-3 gap-4 text-sm">

                              <div>
                                <strong>Email:</strong> {b.passenger?.email}
                                <br/>
                                <strong>Phone:</strong> {b.passenger?.phone_number}
                              </div>

                              <div>
                                <strong>Cruise:</strong> {b.schedule?.cruise_name}
                                <br/>
                                {b.schedule?.departure_port} → {b.schedule?.destination_port}
                              </div>

                              <div className="flex gap-3">
                                {b.booking_status === 'Pending' && (
                                  <button
                                    onClick={() => confirmBooking(b)}
                                    className="bg-green-600 px-3 py-1 rounded"
                                  >
                                    Confirm
                                  </button>
                                )}

                                {b.booking_status !== 'Cancelled' && (
                                  <button
                                    onClick={() => cancelBooking(b)}
                                    className="bg-red-600 px-3 py-1 rounded"
                                  >
                                    Cancel
                                  </button>
                                )}
                              </div>

                            </div>

                          </td>
                        </tr>
                      )}

                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>

      </div>
    </div>
  );
}