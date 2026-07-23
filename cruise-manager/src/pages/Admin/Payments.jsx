import React, { useEffect, useState } from 'react';
import {
  Search, ChevronDown, ChevronUp, DollarSign
} from 'lucide-react';
import { supabase } from '../../lib/Supabase';
import Card from '../../components/Card';
import Badge from '../../components/Badge';

const PAYMENT_STATUS = ['Pending', 'Completed', 'Failed', 'Refunded'];
const PAYMENT_METHODS = ['Card', 'Cash', 'Mobile Money', 'Bank Transfer'];

export default function AdminPayments() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [methodFilter, setMethodFilter] = useState('all');

  const [expanded, setExpanded] = useState(null);

  useEffect(() => {
    fetchPayments();
  }, []);

  async function fetchPayments() {
    try {
      const { data, error } = await supabase
        .from('payments')
        .select(`
          *,
          bookings (
            booking_id,
            total_cost,
            booking_status,
            passengers (
              first_name,
              last_name,
              email
            ),
            cabins (cabin_number)
          )
        `)
        .order('payment_date', { ascending: false });

      if (error) throw error;

      setPayments(data || []);
    } catch (err) {
      console.error(err);
      alert('Failed to load payments');
    } finally {
      setLoading(false);
    }
  }

  // 🔍 FILTER
  const filtered = payments.filter(p => {
    const ref = p.transaction_reference?.toLowerCase() || '';
    const passenger =
      `${p.bookings?.passengers?.first_name || ''} ${p.bookings?.passengers?.last_name || ''}`.toLowerCase();

    return (
      (ref.includes(searchTerm.toLowerCase()) ||
        passenger.includes(searchTerm.toLowerCase())) &&
      (statusFilter === 'all' || p.payment_status === statusFilter) &&
      (methodFilter === 'all' || p.payment_method === methodFilter)
    );
  });

  // 💰 UPDATE STATUS
  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from('payments')
      .update({ payment_status: status })
      .eq('payment_id', id);

    if (!error) fetchPayments();
    else alert('Update failed');
  };

  return (
    <div className="p-6 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* HEADER */}
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Payments</h1>
          <div className="flex items-center gap-2 text-emerald-400">
            <DollarSign />
            Financial Management
          </div>
        </div>

        {/* FILTERS */}
        <div className="grid grid-cols-4 gap-4">
          <input
            placeholder="Search by ref or passenger..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded col-span-2"
          />

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded"
          >
            <option value="all">All Status</option>
            {PAYMENT_STATUS.map(s => <option key={s}>{s}</option>)}
          </select>

          <select
            value={methodFilter}
            onChange={e => setMethodFilter(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded"
          >
            <option value="all">All Methods</option>
            {PAYMENT_METHODS.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>

        {/* TABLE */}
        <Card>
          {loading ? 'Loading payments...' : (
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Passenger</th>
                  <th>Cabin</th>
                  <th>Amount</th>
                  <th>Method</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filtered.map(p => {
                  const isOpen = expanded === p.payment_id;

                  return (
                    <React.Fragment key={p.payment_id}>
                      <tr>
                        <td>
                          {p.bookings?.passengers?.first_name} {p.bookings?.passengers?.last_name}
                        </td>

                        <td>{p.bookings?.cabins?.cabin_number}</td>

                        <td className="text-emerald-400">
                          ${Number(p.amount_paid).toLocaleString()}
                        </td>

                        <td>{p.payment_method}</td>

                        {/* 🔥 STATUS CONTROL */}
                        <td>
                          <select
                            value={p.payment_status}
                            onChange={(e) =>
                              updateStatus(p.payment_id, e.target.value)
                            }
                            className="bg-slate-800 px-2 py-1 rounded"
                          >
                            {PAYMENT_STATUS.map(s => (
                              <option key={s}>{s}</option>
                            ))}
                          </select>
                        </td>

                        <td>
                          {new Date(p.payment_date).toLocaleDateString()}
                        </td>

                        <td>
                          <button
                            onClick={() => setExpanded(isOpen ? null : p.payment_id)}
                          >
                            {isOpen ? <ChevronUp /> : <ChevronDown />}
                          </button>
                        </td>
                      </tr>

                      {/* EXPANDED DETAILS */}
                      {isOpen && (
                        <tr>
                          <td colSpan="7" className="bg-slate-900 p-4">

                            <div className="grid grid-cols-3 gap-4 text-sm">

                              <div>
                                <strong>Transaction Ref:</strong><br/>
                                {p.transaction_reference || '—'}
                              </div>

                              <div>
                                <strong>Booking ID:</strong><br/>
                                {p.booking_id}
                              </div>

                              <div>
                                <strong>Booking Status:</strong><br/>
                                <Badge>{p.bookings?.booking_status}</Badge>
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

        {/* FOOTER */}
        <div className="text-sm text-slate-500 text-right">
          Showing {filtered.length} of {payments.length} payments
        </div>

      </div>
    </div>
  );
}