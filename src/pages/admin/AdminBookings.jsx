import React, { useState, useEffect } from 'react';
import { Search, Calendar } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { bookingsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

const statusColors = { 
  confirmed: 'bg-emerald-100 text-emerald-700', 
  pending: 'bg-amber-100 text-amber-700', 
  completed: 'bg-indigo-100 text-indigo-700', 
  cancelled: 'bg-rose-100 text-rose-700' 
};

export default function AdminBookings() {
  const { token } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchBookings = () => {
    if (!token) return;
    setLoading(true);
    bookingsAPI.getAdminBookings(token)
      .then(res => {
        if (Array.isArray(res)) {
          setBookings(res);
        } else {
          setBookings([]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load platform reservations.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const filtered = bookings.filter(b => {
    const matchFilter = filter === 'all' || b.status === filter;
    const userName = b.user?.name || "Driver";
    const spaceName = b.parkingSlot?.name || "Parking Space";
    
    const matchSearch = userName.toLowerCase().includes(search.toLowerCase()) || 
      spaceName.toLowerCase().includes(search.toLowerCase()) ||
      b._id.toLowerCase().includes(search.toLowerCase());
      
    return matchFilter && matchSearch;
  });

  const totalRevenue = bookings
    .filter(b => b.status !== 'cancelled' && b.paymentStatus === 'completed')
    .reduce((s, b) => s + (b.totalPrice || 0), 0);

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>All Bookings</h1>
        <p className="text-sm mt-1 text-slate-500 font-semibold">Platform-wide booking management</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Bookings', value: bookings.length, color: 'rgba(79, 70, 229, 0.05)', text: '#4f46e5' },
          { label: 'Confirmed', value: bookings.filter(b => b.status === 'confirmed').length, color: 'rgba(16, 185, 129, 0.05)', text: '#10b981' },
          { label: 'Pending', value: bookings.filter(b => b.status === 'pending').length, color: 'rgba(245, 158, 11, 0.05)', text: '#f59e0b' },
          { label: 'Revenue Generated', value: `₹${totalRevenue.toLocaleString('en-IN')}`, color: 'rgba(6, 182, 212, 0.05)', text: '#06b6d4' },
        ].map(s => (
          <div key={s.label} className="stat-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm text-center relative" style={{ borderLeft: `4px solid ${s.text}` }}>
            <div className="text-2xl font-bold font-outfit" style={{ color: s.text, fontFamily: 'Outfit, sans-serif' }}>{s.value}</div>
            <div className="text-xs text-slate-400 font-bold mt-1 uppercase tracking-wider">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="glass-card p-5 mb-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-wrap gap-4 items-center justify-between">
        <div className="relative flex-1 min-w-50">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search bookings by ID, driver name, space..." 
            className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
          />
        </div>
        <div className="flex gap-1.5 flex-wrap">
          {['all', 'pending', 'confirmed', 'completed', 'cancelled'].map(f => (
            <button 
              key={f} 
              onClick={() => setFilter(f)} 
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all cursor-pointer ${
                filter === f 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-6 space-y-4">
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Calendar size={40} className="mx-auto mb-3 text-slate-300 animate-none" />
            <p className="text-sm font-semibold">No bookings found for the selected filter.</p>
          </div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="data-table w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Driver</th>
                  <th className="p-4">Parking Space</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Payment</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-semibold">
                {filtered.map((b) => {
                  const driverName = b.user?.name || "Driver";
                  const spaceName = b.parkingSlot?.name || "Parking Space";
                  
                  return (
                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4 text-xs font-bold text-slate-400 uppercase">#{b._id.substring(18)}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="avatar w-8 h-8 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-full flex items-center justify-center shrink-0">
                            {driverName.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                          </div>
                          <div>
                            <span className="text-sm font-bold text-slate-800">{driverName}</span>
                            {b.vehicleRegNumber && <div className="text-[10px] text-slate-400 mt-0.5 font-bold">{b.vehicleRegNumber}</div>}
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800 text-sm">{spaceName}</div>
                        <div className="text-slate-400 text-[10px] mt-0.5 font-bold">Slot: {b.slotNumber || 'TBD'}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-slate-700 font-bold">{new Date(b.startDate).toLocaleDateString()}</div>
                        <span className="text-[10px] text-slate-400 font-semibold">{new Date(b.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                      </td>
                      <td className="p-4 text-slate-600">{b.hours} hrs</td>
                      <td className="p-4 font-bold text-indigo-600">₹{b.totalPrice}</td>
                      <td className="p-4 text-[10px] text-slate-400 font-bold uppercase">{b.paymentMethod || 'none'}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColors[b.status] || 'bg-slate-100 text-slate-700'}`}>
                          {b.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
