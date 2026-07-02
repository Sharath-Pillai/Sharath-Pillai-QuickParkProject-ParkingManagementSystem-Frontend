import { useState, useEffect } from 'react';
import { Calendar, CheckCircle, XCircle, Search } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { bookingsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

export default function OwnerBookings() {
  const { token } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const fetchBookings = () => {
    if (!token) return;
    setLoading(true);
    bookingsAPI.getOwnerBookings(token)
      .then(res => {
        if (Array.isArray(res)) {
          setBookings(res);
        } else {
          setBookings([]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load reservations list.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await bookingsAPI.updateStatus(id, status, token);
      if (res && !res.error) {
        toast.success(`Booking ${status === 'confirmed' ? 'confirmed' : 'rejected'} successfully.`);
        fetchBookings();
      } else {
        toast.error(res?.error || "Failed to update booking status.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update reservation status.");
    }
  };

  const filters = ['all', 'pending', 'confirmed', 'completed', 'cancelled'];
  const filtered = bookings.filter(b => {
    const matchFilter = filter === 'all' || b.status === filter;
    const userName = b.user?.name || "Driver";
    const spaceName = b.parkingSlot?.name || "Parking Space";
    
    const matchSearch = userName.toLowerCase().includes(search.toLowerCase()) ||
      spaceName.toLowerCase().includes(search.toLowerCase()) ||
      b._id.toLowerCase().includes(search.toLowerCase());
      
    return matchFilter && matchSearch;
  });

  const statusColors = { 
    confirmed: 'bg-emerald-100 text-emerald-700', 
    pending: 'bg-amber-100 text-amber-700', 
    completed: 'bg-indigo-100 text-indigo-700', 
    cancelled: 'bg-rose-100 text-rose-700' 
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Booking Management</h1>
        <p className="text-sm mt-1 text-slate-500 font-semibold">{filtered.length} bookings found</p>
      </div>

      {/* Search & Filter */}
      <div className="glass-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="relative flex-1 min-w-50">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            value={search} 
            onChange={e=>setSearch(e.target.value)} 
            placeholder="Search bookings by driver name, space..." 
            className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
          />
        </div>
        <div className="flex gap-2 flex-wrap">
          {filters.map(f => (
            <button 
              key={f} 
              onClick={()=>setFilter(f)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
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

      {/* Table */}
      <div className="glass-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-6 space-y-4">
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Calendar size={40} className="mx-auto mb-3 text-slate-300" />
            <p className="text-sm font-semibold">No bookings found for the selected criteria.</p>
          </div>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="data-table w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                  <th className="p-4">Driver</th>
                  <th className="p-4">Parking Space</th>
                  <th className="p-4">Date & Time</th>
                  <th className="p-4">Hours</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-semibold">
                {filtered.map((b) => {
                  const driverName = b.user?.name || "Driver";
                  const driverPhone = b.user?.phone || "";
                  const spaceName = b.parkingSlot?.name || "Parking Space";
                  return (
                    <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="avatar w-8 h-8 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-full flex items-center justify-center">
                            {driverName.split(' ').map(n=>n[0]).join('')}
                          </div>
                          <div>
                            <div className="font-bold text-slate-800 text-sm">{driverName}</div>
                            <div className="text-slate-400 text-[10px] mt-0.5">{b.vehicleRegNumber} • {driverPhone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="font-bold text-slate-800 text-sm">{spaceName}</div>
                        <div className="text-slate-400 text-[10px] mt-0.5 font-bold">Slot: {b.slotNumber || 'TBD'}</div>
                      </td>
                      <td className="p-4">
                        <div className="text-slate-700 font-bold">{new Date(b.startDate).toLocaleDateString()}</div>
                        <div className="text-slate-400 text-[10px] mt-0.5 font-semibold">
                          {new Date(b.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </td>
                      <td className="p-4 text-slate-600">{b.hours} hrs</td>
                      <td className="p-4 font-bold text-indigo-600">₹{b.totalPrice}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColors[b.status] || 'bg-slate-100 text-slate-700'}`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="p-4">
                        {b.status === 'pending' && (
                          <div className="flex gap-1.5">
                            <button 
                              onClick={() => handleUpdateStatus(b._id, 'confirmed')}
                              className="p-1.5 rounded-lg bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer"
                              title="Confirm Booking"
                            >
                              <CheckCircle size={14} className="text-emerald-600" />
                            </button>
                            <button 
                              onClick={() => handleUpdateStatus(b._id, 'cancelled')}
                              className="p-1.5 rounded-lg bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer"
                              title="Reject Booking"
                            >
                              <XCircle size={14} className="text-rose-600" />
                            </button>
                          </div>
                        )}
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
