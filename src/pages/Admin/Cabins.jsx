import React, { useState, useEffect } from 'react';
import {
  Plus, Search, Edit2, Trash2, AlertTriangle, X, Check
} from 'lucide-react';
import { supabase } from '../../lib/Supabase';
import Card from '../../components/Card';
import Badge from '../../components/Badge';

// ✅ Matches updated DB constraint
const CABIN_TYPES = ['Standard', 'Deluxe', 'Suite'];

const STATUS_OPTIONS = [
  'Available',
  'Occupied',
  'Unavailable',
  'Being Serviced',
  'Suspended'
];

export default function Cabins() {
  const [cabins, setCabins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newCabin, setNewCabin] = useState({
    cabin_number: '',
    cabin_type: 'Standard',
    capacity: '',
    deck_number: '',
    price_per_night: '',
    availability_status: 'Available'
  });

  const [deleteConfirmId, setDeleteConfirmId] = useState(null);

  useEffect(() => {
    fetchCabins();
  }, []);

  async function fetchCabins() {
    try {
      setLoading(true);

      const { data, error } = await supabase
        .from('cabins')
        .select('*')
        .order('cabin_number', { ascending: true });

      if (error) throw error;

      setCabins(data || []);
    } catch (err) {
      console.error(err);
      setError('Failed to load cabins');
    } finally {
      setLoading(false);
    }
  }

  // 🔍 Filtering
  const filteredCabins = cabins.filter(c => {
    const matchesSearch =
      c.cabin_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.cabin_type.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'all' || c.availability_status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // ✏️ Edit
  const startEditing = (cabin) => {
    setEditingId(cabin.cabin_id);
    setEditForm({ ...cabin });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditForm({});
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;

    setEditForm(prev => ({
      ...prev,
      [name]: ['capacity', 'deck_number', 'price_per_night'].includes(name)
        ? Number(value) || ''
        : value
    }));
  };

  const saveEdit = async (id) => {
    try {
      const { error } = await supabase
        .from('cabins')
        .update({
          cabin_type: editForm.cabin_type,
          capacity: Number(editForm.capacity),
          deck_number: Number(editForm.deck_number),
          price_per_night: Number(editForm.price_per_night),
          availability_status: editForm.availability_status
        })
        .eq('cabin_id', id);

      if (error) throw error;

      setCabins(prev =>
        prev.map(c => c.cabin_id === id ? { ...c, ...editForm } : c)
      );

      cancelEdit();
    } catch {
      alert('Update failed');
    }
  };

  // ➕ Create
  const handleNewChange = (e) => {
    const { name, value } = e.target;

    setNewCabin(prev => ({
      ...prev,
      [name]: ['capacity', 'deck_number', 'price_per_night'].includes(name)
        ? Number(value) || ''
        : value
    }));
  };

  const createCabin = async (e) => {
    e.preventDefault();

    try {
      const { data, error } = await supabase
        .from('cabins')
        .insert({
          ...newCabin,
          cabin_number: newCabin.cabin_number.toUpperCase()
        })
        .select()
        .single();

      if (error) throw error;

      setCabins(prev => [data, ...prev]);
      setShowCreateModal(false);

      setNewCabin({
        cabin_number: '',
        cabin_type: 'Standard',
        capacity: '',
        deck_number: '',
        price_per_night: '',
        availability_status: 'Available'
      });

    } catch (err) {
      if (err.message.includes('duplicate')) {
        alert('Cabin number already exists');
      } else {
        alert('Create failed');
      }
    }
  };

  // ❌ Delete
  const deleteCabin = async (id) => {
    try {
      const { error } = await supabase
        .from('cabins')
        .delete()
        .eq('cabin_id', id);

      if (error) throw error;

      setCabins(prev => prev.filter(c => c.cabin_id !== id));
      setDeleteConfirmId(null);
    } catch {
      alert('Delete failed (linked to bookings?)');
    }
  };

  // 🔥 QUICK STATUS UPDATE (key feature)
  const updateStatus = async (id, status) => {
    const { error } = await supabase
      .from('cabins')
      .update({ availability_status: status })
      .eq('cabin_id', id);

    if (!error) {
      setCabins(prev =>
        prev.map(c =>
          c.cabin_id === id ? { ...c, availability_status: status } : c
        )
      );
    } else {
      alert('Status update failed');
    }
  };

  return (
    <div className="p-6 bg-slate-950 text-white min-h-screen">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* Header */}
        <div className="flex justify-between">
          <h1 className="text-2xl font-bold">Cabin Management</h1>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-indigo-600 px-4 py-2 rounded"
          >
            <Plus size={16}/> Add Cabin
          </button>
        </div>

        {/* Filters */}
        <div className="flex gap-4">
          <input
            placeholder="Search..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded w-full"
          />

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-900 px-4 py-2 rounded"
          >
            <option value="all">All</option>
            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Table */}
        <Card>
          {loading ? 'Loading...' : error ? error : (
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th>Cabin</th>
                  <th>Type</th>
                  <th>Deck</th>
                  <th>Capacity</th>
                  <th>Price</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {filteredCabins.map(c => {
                  const editing = editingId === c.cabin_id;

                  return (
                    <tr key={c.cabin_id}>
                      <td>{c.cabin_number}</td>

                      <td>
                        {editing ? (
                          <select name="cabin_type" value={editForm.cabin_type} onChange={handleEditChange}>
                            {CABIN_TYPES.map(t => <option key={t}>{t}</option>)}
                          </select>
                        ) : c.cabin_type}
                      </td>

                      <td>{c.deck_number}</td>
                      <td>{c.capacity}</td>
                      <td>${c.price_per_night}</td>

                      {/* 🔥 STATUS DROPDOWN */}
                      <td>
                        <select
                          value={c.availability_status}
                          onChange={(e) => updateStatus(c.cabin_id, e.target.value)}
                          className="bg-slate-800 px-2 py-1 rounded"
                        >
                          {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                        </select>
                      </td>

                      <td className="flex gap-2">
                        {editing ? (
                          <>
                            <button onClick={() => saveEdit(c.cabin_id)}>
                              <Check size={16}/>
                            </button>
                            <button onClick={cancelEdit}>
                              <X size={16}/>
                            </button>
                          </>
                        ) : (
                          <>
                            <button onClick={() => startEditing(c)}>
                              <Edit2 size={16}/>
                            </button>
                            <button onClick={() => setDeleteConfirmId(c.cabin_id)}>
                              <Trash2 size={16}/>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>

        {/* Delete Confirm */}
        {deleteConfirmId && (
          <div className="fixed inset-0 flex items-center justify-center bg-black/70">
            <div className="bg-slate-900 p-6 rounded">
              <p>Delete cabin?</p>
              <div className="flex gap-4 mt-4">
                <button onClick={() => setDeleteConfirmId(null)}>Cancel</button>
                <button onClick={() => deleteCabin(deleteConfirmId)}>Delete</button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}