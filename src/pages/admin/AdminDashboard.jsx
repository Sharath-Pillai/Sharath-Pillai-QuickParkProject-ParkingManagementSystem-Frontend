import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Users,
  MapPin,
  Calendar,
  DollarSign,
  AlertTriangle,
  Shield,
  ArrowUpRight,
} from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout.jsx";
import { adminAPI } from "../../services/api.js";
import { useAuth } from "../../context/useAuth.jsx";
import { useToast } from "../../context/useToast.jsx";
import { Skeleton } from "../../components/common/Skeleton.jsx";

const StatCard = ({ icon: Icon, label, value, sub, color, trend }) => (
  <div className="stat-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm hover:shadow-md transition-shadow relative">
    <div className="flex items-start justify-between mb-4">
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
        style={{ background: color }}
      >
        <Icon size={22} color="white" />
      </div>
      {trend && (
        <span className="text-xs bg-emerald-100 text-emerald-700 font-bold px-2 py-0.5 rounded-full">
          +{trend}%
        </span>
      )}
    </div>
    <div
      className="text-3xl font-bold mb-1 text-slate-800 font-outfit"
      style={{ fontFamily: "Outfit, sans-serif" }}
    >
      {value}
    </div>
    <div className="text-sm font-semibold text-slate-700 mb-0.5">{label}</div>
    {sub && <div className="text-xs text-slate-400 font-semibold">{sub}</div>}
  </div>
);

export default function AdminDashboard() {
  const { token } = useAuth();
  const toast = useToast();

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [pendingOwners, setPendingOwners] = useState([]);
  const [pendingListings, setPendingListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);

    Promise.all([
      adminAPI.getDashboardStats(token),
      adminAPI.getUsers(token),
      adminAPI.getPendingOwners(token),
      adminAPI.getPendingListings(token),
    ])
      .then(([statsRes, usersRes, ownersRes, listingsRes]) => {
        if (statsRes && !statsRes.error) setStats(statsRes);
        if (Array.isArray(usersRes)) setUsers(usersRes.slice(0, 4));
        if (Array.isArray(ownersRes)) setPendingOwners(ownersRes);
        if (Array.isArray(listingsRes)) setPendingListings(listingsRes);
      })
      .catch((err) => {
        console.error(err);
        toast.error("Failed to load platform dashboard data.");
      })
      .finally(() => setLoading(false));
  }, [token]);

  const statCards = [
    {
      icon: Users,
      label: "Platform Users",
      value: stats?.totalUsers || 0,
      sub: "Drivers registered",
      color: "var(--gradient-accent)",
      trend: 12,
    },
    {
      icon: Shield,
      label: "Space Owners",
      value: stats?.totalOwners || 0,
      sub: `${stats?.pendingOwners || 0} pending KYC`,
      color: "var(--gradient-primary)",
      trend: 8,
    },
    {
      icon: MapPin,
      label: "Approved Spaces",
      value: stats?.totalListings || 0,
      sub: `${stats?.pendingListings || 0} pending review`,
      color: "var(--gradient-success)",
      trend: 15,
    },
    {
      icon: Calendar,
      label: "Platform Bookings",
      value: stats?.totalBookings || 0,
      sub: `${stats?.confirmedBookings || 0} confirmed`,
      color: "var(--gradient-secondary)",
      trend: 23,
    },
    {
      icon: DollarSign,
      label: "Commission Revenue",
      value: `₹${(stats?.totalRevenue || 0).toLocaleString("en-IN")}`,
      sub: "10% commission fee",
      color: "var(--gradient-warning)",
      trend: 18,
    },
    {
      icon: AlertTriangle,
      label: "Active Alerts",
      value: stats?.cancelledBookings || 0,
      sub: "Cancelled requests",
      color: "linear-gradient(135deg,#ef4444,#ec4899)",
    },
  ];

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1
          className="text-3xl font-bold text-slate-800 font-outfit"
          style={{ fontFamily: "Outfit, sans-serif" }}
        >
          Admin Dashboard
        </h1>
        <p className="text-sm mt-1 text-slate-500 font-semibold">
          Platform overview and management 🛡️
        </p>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {Array.from({ length: 6 }).map((_, i) => (
            <div
              key={i}
              className="stat-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm"
            >
              <Skeleton variant="circle" className="w-12 h-12 shrink-0 mb-3" />
              <Skeleton variant="text" className="w-1/2 h-6" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {statCards.map((s) => (
            <StatCard key={s.label} {...s} />
          ))}
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-6 mb-6">
        {/* Pending Actions */}
        <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm flex flex-col justify-between">
          <h2 className="text-lg font-bold text-slate-700 mb-5 font-outfit">
            Pending Verification Queues
          </h2>
          <div className="space-y-3.5 flex-1">
            <Link to="/admin/verify-owners" style={{ textDecoration: "none" }}>
              <div className="flex items-center gap-3 p-4 rounded-xl border border-amber-100 bg-amber-50/40 hover:bg-amber-50 transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-amber-100">
                  <Shield size={18} className="text-amber-600" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-slate-800 text-sm">
                    Owner KYC Verifications
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {pendingOwners.length} owners waiting review
                  </div>
                </div>
                <ArrowUpRight size={16} className="text-amber-600" />
              </div>
            </Link>
            <Link
              to="/admin/verify-listings"
              style={{ textDecoration: "none" }}
            >
              <div className="flex items-center gap-3 p-4 rounded-xl border border-indigo-100 bg-indigo-50/40 hover:bg-indigo-50 transition-colors cursor-pointer">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-indigo-100">
                  <MapPin size={18} className="text-indigo-600" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-slate-800 text-sm">
                    Listing Approval Reviews
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">
                    {pendingListings.length} spaces pending approval
                  </div>
                </div>
                <ArrowUpRight size={16} className="text-indigo-600" />
              </div>
            </Link>
          </div>
        </div>

        {/* Recent Registered Users */}
        <div className="glass-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 flex items-center justify-between">
            <h2 className="font-bold text-slate-700 text-base font-outfit">
              Recent Platform Users
            </h2>
            <Link
              to="/admin/users"
              className="text-xs text-indigo-600 font-bold hover:underline"
              style={{ textDecoration: "none" }}
            >
              View all →
            </Link>
          </div>
          {loading ? (
            <div className="p-6 space-y-4">
              <Skeleton variant="text" className="w-full h-8" />
              <Skeleton variant="text" className="w-full h-8" />
            </div>
          ) : users.length === 0 ? (
            <p className="text-slate-400 text-sm text-center py-6">
              No users registered.
            </p>
          ) : (
            <table className="data-table w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-[10px] font-bold uppercase border-b border-slate-100">
                  <th className="p-3">User</th>
                  <th className="p-3">Role</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-semibold">
                {users.map((u) => (
                  <tr key={u._id}>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <div className="avatar w-8 h-8 text-[10px] font-bold bg-indigo-50 text-indigo-700 rounded-full flex items-center justify-center">
                          {u.name.substring(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <div className="text-sm font-bold text-slate-800">
                            {u.name}
                          </div>
                          <div className="text-[10px] text-slate-400 mt-0.5">
                            {u.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 capitalize text-slate-600">{u.role}</td>
                    <td className="p-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.isActive
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-rose-100 text-rose-700"
                        }`}
                      >
                        {u.isActive ? "Active" : "Deactivated"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
