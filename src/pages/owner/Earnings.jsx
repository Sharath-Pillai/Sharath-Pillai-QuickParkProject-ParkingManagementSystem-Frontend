import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, Calendar, Download } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { bookingsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

const StatCard = ({ icon: Icon, label, value, color }) => (
  <div className="stat-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm">
    <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 shrink-0" style={{ background: color }}>
      <Icon size={22} color="white" />
    </div>
    <div className="text-2xl font-bold mb-1 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>{value}</div>
    <div className="text-sm text-slate-400 font-semibold">{label}</div>
  </div>
);

export default function Earnings() {
  const { token } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
        toast.error("Failed to load transactions.");
      })
      .finally(() => setLoading(false));
  }, [token]);

  const activeBookings = bookings.filter(b => b.status === 'confirmed' || b.status === 'completed');
  const totalRevenue = activeBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);
  
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();
  const thisMonthBookings = activeBookings.filter(b => {
    const d = new Date(b.createdAt);
    return d.getMonth() === currentMonth && d.getFullYear() === currentYear;
  });
  const monthlyRevenue = thisMonthBookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  const avgPrice = activeBookings.length > 0 ? Math.round(totalRevenue / activeBookings.length) : 0;

  // Monthly trends calculations (last 6 months)
  const monthLabels = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const revenueTrend = Array.from({ length: 6 }).map((_, idx) => {
    const dObj = new Date();
    dObj.setMonth(now.getMonth() - (5 - idx));
    const mVal = dObj.getMonth();
    const yVal = dObj.getFullYear();
    const mName = monthLabels[mVal];

    const sumVal = activeBookings.filter(b => {
      const bDate = new Date(b.createdAt);
      return bDate.getMonth() === mVal && bDate.getFullYear() === yVal;
    }).reduce((sum, b) => sum + (b.totalPrice || 0), 0);

    return { month: mName, revenue: sumVal };
  });

  const maxRevenue = Math.max(...revenueTrend.map(r => r.revenue), 1000);

  const handleExportCSV = () => {
    if (activeBookings.length === 0) {
      toast.warning("No transaction data available to export.");
      return;
    }

    const headers = ["Booking ID", "Driver", "Space", "Date", "Duration (hrs)", "Amount (₹)", "Status"];
    const rows = activeBookings.map(b => [
      b._id,
      b.user?.name || "Driver",
      b.parkingSlot?.name || "Parking Spot",
      new Date(b.startDate).toLocaleDateString(),
      b.hours,
      b.totalPrice,
      b.status
    ]);

    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `quickpark_earnings_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("CSV export triggered successfully!");
  };

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Earnings</h1>
          <p className="text-sm mt-1 text-slate-500 font-semibold">Your revenue overview and transaction history</p>
        </div>
        <button 
          onClick={handleExportCSV}
          className="btn-secondary flex items-center gap-2 p-3 px-5 rounded-xl cursor-pointer font-bold text-sm"
        >
          <Download size={15} /> Export CSV
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="stat-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm">
              <Skeleton variant="circle" className="w-12 h-12 shrink-0 mb-3" />
              <Skeleton variant="text" className="w-1/2 h-6" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <StatCard icon={DollarSign} label="Total Earnings" value={`₹${totalRevenue.toLocaleString('en-IN')}`} color="var(--gradient-success)" />
          <StatCard icon={Calendar} label="This Month" value={`₹${monthlyRevenue.toLocaleString('en-IN')}`} color="var(--gradient-primary)" />
          <StatCard icon={TrendingUp} label="Total Transactions" value={activeBookings.length} color="var(--gradient-accent)" />
          <StatCard icon={DollarSign} label="Avg. Per Booking" value={`₹${avgPrice}`} color="var(--gradient-warning)" />
        </div>
      )}

      {/* Revenue Chart */}
      <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm mb-6">
        <h2 className="text-lg font-bold text-slate-700 mb-6">Monthly Revenue Trend</h2>
        {loading ? (
          <Skeleton variant="rect" className="w-full h-48" />
        ) : (
          <div className="flex items-end gap-3 h-48 pt-4">
            {revenueTrend.map((m, i) => (
              <div key={m.month} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                <span className="text-[10px] font-bold text-slate-500">₹{m.revenue}</span>
                <div
                  className="w-full rounded-t-lg transition-all duration-300 bg-emerald-100 border border-emerald-200 hover:bg-emerald-500"
                  style={{
                    height: `${(m.revenue / maxRevenue) * 75 + 5}%`,
                    minHeight: '8px',
                  }}
                />
                <span className="text-xs font-bold text-slate-400">{m.month}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction History */}
      <div className="glass-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-slate-100">
          <h2 className="text-lg font-bold text-slate-700">Transaction History</h2>
        </div>
        {loading ? (
          <div className="p-6 space-y-4">
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
          </div>
        ) : activeBookings.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-8">No transaction history found.</p>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="data-table w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                  <th className="p-4">Booking ID</th>
                  <th className="p-4">Driver</th>
                  <th className="p-4">Parking Space</th>
                  <th className="p-4">Date</th>
                  <th className="p-4">Duration</th>
                  <th className="p-4">Amount</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-semibold">
                {activeBookings.map((b) => (
                  <tr key={b._id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="p-4 text-xs font-bold text-slate-400 uppercase">#{b._id.substring(18)}</td>
                    <td className="p-4 text-sm font-bold text-slate-800">{b.user?.name || "Driver"}</td>
                    <td className="p-4 text-sm text-slate-600">{b.parkingSlot?.name || "Parking Space"}</td>
                    <td className="p-4 text-slate-500">{new Date(b.startDate).toLocaleDateString()}</td>
                    <td className="p-4 text-slate-500">{b.hours}h</td>
                    <td className="p-4 font-bold text-emerald-600">+₹{b.totalPrice}</td>
                    <td className="p-4">
                      <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full capitalize">
                        {b.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
