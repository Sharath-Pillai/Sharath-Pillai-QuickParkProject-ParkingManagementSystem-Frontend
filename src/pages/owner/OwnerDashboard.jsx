import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  DollarSign, TrendingUp, Calendar, MapPin, ArrowUpRight, Plus, User
} from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { useAuth } from '../../context/useAuth.jsx';
import { parkingSlotsAPI, bookingsAPI } from '../../services/api.js';
import { Skeleton } from '../../components/common/Skeleton.jsx';

const StatCard = ({ icon: Icon, label, value, sub, color }) => (
  <div className="stat-card p-5 rounded-2xl bg-white border border-slate-100 shadow-sm hover:shadow-md transition-shadow relative">
    <div className="flex items-start justify-between mb-4">
      <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: color }}>
        <Icon size={22} color="white" />
      </div>
      <ArrowUpRight size={16} className="text-slate-300" />
    </div>
    <div className="text-3xl font-bold mb-1 text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>{value}</div>
    <div className="text-sm font-semibold text-slate-700 mb-1">{label}</div>
    {sub && <div className="text-xs text-slate-400 font-semibold">{sub}</div>}
  </div>
);

export default function OwnerDashboard() {
  const { token } = useAuth();
  const [spaces, setSpaces] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);

    Promise.all([
      parkingSlotsAPI.getOwnerSlots(token),
      bookingsAPI.getOwnerBookings(token)
    ])
      .then(([spacesRes, bookingsRes]) => {
        if (Array.isArray(spacesRes)) setSpaces(spacesRes);
        if (Array.isArray(bookingsRes)) setBookings(bookingsRes);
      })
      .catch(err => console.error("Error fetching dashboard data:", err))
      .finally(() => setLoading(false));
  }, [token]);

  // Calculations
  const approvedSpaces = spaces.filter(s => s.status === 'approved');
  const validBookings = bookings.filter(b => b.status !== 'cancelled');
  const totalRevenue = validBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  // Filter current month bookings
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const currentMonthBookings = validBookings.filter(b => {
    const d = new Date(b.createdAt);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const monthlyRevenue = currentMonthBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const totalSlots = approvedSpaces.reduce((sum, s) => sum + s.totalSlots, 0);
  const availableSlots = approvedSpaces.reduce((sum, s) => sum + s.availableSlots, 0);
  const activeBookedSlots = Math.max(0, totalSlots - availableSlots);
  const occupancyRate = totalSlots > 0 ? Math.round((activeBookedSlots / totalSlots) * 100) : 0;

  const stats = [
    { icon: DollarSign, label: 'Total Revenue', value: `₹${totalRevenue.toLocaleString('en-IN')}`, sub: `+₹${monthlyRevenue.toLocaleString('en-IN')} this month`, color: 'var(--gradient-success)' },
    { icon: Calendar, label: 'Total Bookings', value: bookings.length, sub: `${currentMonthBookings.length} this month`, color: 'var(--gradient-primary)' },
    { icon: TrendingUp, label: 'Occupancy Rate', value: `${occupancyRate}%`, sub: `${activeBookedSlots}/${totalSlots} slots active`, color: 'var(--gradient-accent)' },
    { icon: MapPin, label: 'Approved Spaces', value: approvedSpaces.length, sub: `${spaces.length - approvedSpaces.length} pending verification`, color: 'var(--gradient-warning)' },
  ];

  // Dynamic monthly bookings aggregator
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueByMonth = Array.from({ length: 6 }).map((_, idx) => {
    const dateObj = new Date();
    dateObj.setMonth(now.getMonth() - (5 - idx));
    const monthVal = dateObj.getMonth();
    const yearVal = dateObj.getFullYear();
    const monthName = monthLabels[monthVal];
    
    const monthlySum = validBookings.filter(b => {
      const bDate = new Date(b.createdAt);
      return bDate.getMonth() === monthVal && bDate.getFullYear() === yearVal;
    }).reduce((sum, b) => sum + (b.totalPrice || 0), 0);

    return { month: `${monthName}`, revenue: monthlySum };
  });

  // Dynamic bookings by day aggregator
  const dayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const bookingsByDay = dayLabels.map((dayName, dayIndex) => {
    const dayCount = bookings.filter(b => {
      const bDate = new Date(b.createdAt);
      return bDate.getDay() === dayIndex;
    }).length;

    return { day: dayName, bookings: dayCount };
  });

  const maxRevenue = Math.max(...revenueByMonth.map(r => r.revenue), 1000);
  const maxDayBookings = Math.max(...bookingsByDay.map(b => b.bookings), 5);

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Owner Dashboard</h1>
          <p className="text-sm mt-1 text-slate-500 font-semibold">Manage your parking slots & earnings</p>
        </div>
        <Link to="/owner/spaces/add" className="btn-primary flex items-center gap-2 p-3 rounded-xl font-bold text-sm cursor-pointer" style={{ textDecoration: 'none' }}>
          <Plus size={16} /> Add Space
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="stat-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm">
              <Skeleton variant="circle" className="w-12 h-12 shrink-0 mb-3" />
              <Skeleton variant="text" className="w-1/2 h-6 mb-1" />
              <Skeleton variant="text" className="w-3/4" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {stats.map(s => <StatCard key={s.label} {...s} />)}
        </div>
      )}

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Revenue Chart */}
        <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-700">Monthly Earnings Trend</h2>
            <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">Real-time updates</span>
          </div>
          {loading ? (
            <Skeleton variant="rect" className="w-full h-40" />
          ) : (
            <div className="flex items-end gap-3 h-40 pt-4">
              {revenueByMonth.map((m, i) => (
                <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                  <div
                    className="w-full rounded-t-lg transition-all duration-500 bg-indigo-200/80 hover:bg-indigo-500"
                    style={{ 
                      height: `${(m.revenue / maxRevenue) * 80 + 5}%`,
                      minHeight: '8px' 
                    }}
                    title={`₹${m.revenue}`}
                  />
                  <span className="text-xs font-semibold text-slate-400">{m.month}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Weekly Bookings */}
        <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <h2 className="text-lg font-bold text-slate-700 mb-6 font-outfit">Bookings by Weekday</h2>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} variant="text" className="w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-3.5">
              {bookingsByDay.map((d) => (
                <div key={d.day} className="flex items-center gap-3">
                  <span className="text-xs font-bold text-slate-400 w-8">{d.day}</span>
                  <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-cyan-500"
                      style={{ width: `${(d.bookings / maxDayBookings) * 100 || 2}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-slate-600 w-4 text-right">{d.bookings}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* My Spaces + Recent Bookings */}
      <div className="grid lg:grid-cols-2 gap-6 mt-6">
        <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-700 font-outfit">My Parking Spaces</h2>
            <Link to="/owner/spaces" className="text-xs text-indigo-600 font-bold hover:underline" style={{ textDecoration: 'none' }}>View all →</Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              <Skeleton variant="rect" className="w-full h-16" />
              <Skeleton variant="rect" className="w-full h-16" />
            </div>
          ) : spaces.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No parking spaces listed yet.</p>
          ) : (
            spaces.slice(0, 3).map(space => (
              <div key={space._id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 mb-3 flex items-center justify-between">
                <div>
                  <span className="font-bold text-sm text-slate-800">{space.name}</span>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1 font-semibold">
                    <span>🅿️ {space.availableSlots}/{space.totalSlots} slots</span>
                    <span>💰 ₹{space.pricePerHour}/hr</span>
                    <span>★ {space.rating || "New"}</span>
                  </div>
                </div>
                <span className={`text-xs font-bold px-2 py-0.5 rounded-full capitalize ${
                  space.status === 'approved' ? 'bg-emerald-100 text-emerald-700' : space.status === 'pending' ? 'bg-amber-100 text-amber-700' : 'bg-rose-100 text-rose-700'
                }`}>{space.status}</span>
              </div>
            ))
          )}
        </div>

        <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-lg font-bold text-slate-700 font-outfit">Recent Bookings</h2>
            <Link to="/owner/bookings" className="text-xs text-indigo-600 font-bold hover:underline" style={{ textDecoration: 'none' }}>View all →</Link>
          </div>
          {loading ? (
            <div className="space-y-3">
              <Skeleton variant="rect" className="w-full h-16" />
              <Skeleton variant="rect" className="w-full h-16" />
            </div>
          ) : bookings.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">No bookings received yet.</p>
          ) : (
            bookings.slice(0, 3).map(b => {
              const uName = b.user?.name || "Driver";
              return (
                <div key={b._id} className="flex items-center gap-3 p-3 rounded-xl border border-slate-50 bg-slate-50/20 mb-3">
                  <div className="avatar w-10 h-10 text-xs font-bold bg-indigo-100 text-indigo-700 rounded-full flex items-center justify-center shrink-0">
                    {uName.split(' ').map(n=>n[0]).join('')}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-bold truncate text-slate-800">{uName}</div>
                    <div className="text-xs text-slate-400 truncate font-semibold">{b.parkingSlot?.name || "Parking Spot"} ({b.slotNumber})</div>
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-bold text-indigo-600">₹{b.totalPrice}</div>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full capitalize ${
                      b.status==='confirmed'?'bg-emerald-100 text-emerald-700':b.status==='pending'?'bg-amber-100 text-amber-700':'bg-rose-100 text-rose-700'
                    }`}>{b.status}</span>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
