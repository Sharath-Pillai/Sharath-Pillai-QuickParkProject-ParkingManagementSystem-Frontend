import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Clock,
  ArrowRight,
  Star,
  Bookmark,
  Search,
  Mail,
  Shield,
  User,
  CheckCircle,
} from "lucide-react";
import DashboardLayout from "../../components/common/DashboardLayout.jsx";
import { useAuth } from "../../context/useAuth.jsx";
import { bookingsAPI, parkingSlotsAPI } from "../../services/api.js";
import { Skeleton, CardSkeleton } from "../../components/common/Skeleton.jsx";

const roleLabels = {
  user: "Driver",
  owner: "Parking Owner",
  admin: "Administrator",
};

const roleColors = {
  user: "var(--gradient-accent)",
  owner: "var(--gradient-primary)",
  admin: "var(--gradient-secondary)",
};

const StatCard = ({ icon: Icon, label, value, color, suffix = "" }) => (
  <div className="stat-card p-5 rounded-2xl bg-white border border-slate-100 flex items-center gap-4 shadow-sm hover:shadow-md transition-shadow">
    <div
      className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0"
      style={{ background: color }}
    >
      <Icon size={22} color="white" />
    </div>
    <div>
      <div
        className="text-3xl font-bold text-slate-800"
        style={{ fontFamily: "Outfit, sans-serif", lineHeight: 1.2 }}
      >
        {value}
        {suffix}
      </div>
      <div className="text-sm mt-0.5 text-slate-400">{label}</div>
    </div>
  </div>
);

export default function UserDashboard() {
  const { user, token } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [nearbySpaces, setNearbySpaces] = useState([]);
  const [loadingBookings, setLoadingBookings] = useState(true);
  const [loadingSpaces, setLoadingSpaces] = useState(true);

  // Search input states
  const [searchCity, setSearchCity] = useState("");
  const [searchVehicle, setSearchVehicle] = useState("");

  useEffect(() => {
    if (!token) return;

    // Fetch bookings
    bookingsAPI
      .getUserBookings(token)
      .then((res) => {
        if (Array.isArray(res)) {
          setBookings(res);
        }
      })
      .catch((err) => console.error("Error fetching user bookings:", err))
      .finally(() => setLoadingBookings(false));

    // Fetch popular slots
    parkingSlotsAPI
      .getAll({ limit: 4 })
      .then((res) => {
        if (Array.isArray(res)) {
          setNearbySpaces(res.slice(0, 3));
        }
      })
      .catch((err) => console.error("Error fetching parking slots:", err))
      .finally(() => setLoadingSpaces(false));
  }, [token]);

  const upcoming = bookings.filter(
    (b) => b.status === "confirmed" || b.status === "pending",
  );
  const completed = bookings.filter((b) => b.status === "completed");
  const totalHours = bookings.reduce((s, b) => s + (Number(b.hours) || 0), 0);

  const stats = [
    {
      icon: Calendar,
      label: "Total Bookings",
      value: bookings.length,
      color: "var(--gradient-primary)",
    },
    {
      icon: Bookmark,
      label: "Upcoming / Active",
      value: upcoming.length,
      color: "var(--gradient-accent)",
    },
    {
      icon: CheckCircle,
      label: "Completed",
      value: completed.length,
      color: "var(--gradient-success)",
    },
    {
      icon: Clock,
      label: "Hours Parked",
      value: totalHours,
      suffix: "h",
      color: "var(--gradient-secondary)",
    },
  ];

  return (
    <DashboardLayout>
      {/* Welcome Header */}
      <div className="mb-8">
        <h1
          className="text-3xl font-bold text-slate-800"
          style={{ fontFamily: "Outfit, sans-serif" }}
        >
          Hello, {user?.name?.split(" ")[0] || "there"} 👋
        </h1>
        <p className="text-sm mt-2 text-slate-500">
          Where are you parking today?
        </p>
      </div>

      {/* User Profile Card */}
      <div
        className="mb-8 rounded-2xl"
        style={{
          background:
            "linear-gradient(135deg, rgba(79,70,229,0.07) 0%, rgba(124,58,237,0.05) 100%)",
          border: "1px solid rgba(79,70,229,0.12)",
          padding: "20px 24px",
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-5">
          <div className="flex items-center gap-5">
            {/* Avatar */}
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-xl font-bold text-white shrink-0"
              style={{
                background: roleColors[user?.role] || "var(--gradient-primary)",
              }}
            >
              {user?.avatar || <User size={24} color="white" />}
            </div>

            {/* Info */}
            <div className="min-w-0">
              <div
                className="text-lg font-bold truncate text-slate-800"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                {user?.name || "User"}
              </div>
              <div className="flex items-center gap-2 mt-1 flex-wrap">
                <span className="flex items-center gap-1 text-sm text-slate-500">
                  <Mail size={13} />
                  {user?.email || ""}
                </span>
                <span className="bg-indigo-100 text-indigo-700 text-xs px-2 py-0.5 rounded-full font-bold flex items-center gap-1">
                  <Shield size={10} />
                  {roleLabels[user?.role] || "User"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick action */}
          <Link
            to="/user/search"
            className="btn-primary flex items-center gap-2 shrink-0"
            style={{
              textDecoration: "none",
              padding: "10px 20px",
              fontSize: "14px",
            }}
          >
            <Search size={15} />
            Find Parking
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {loadingBookings
          ? Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="stat-card p-5 rounded-2xl bg-white border border-slate-100 flex items-center gap-4 shadow-sm"
              >
                <Skeleton variant="circle" className="w-12 h-12 shrink-0" />
                <div className="flex-1 flex flex-col gap-1">
                  <Skeleton variant="text" className="w-10 h-6" />
                  <Skeleton variant="text" className="w-16" />
                </div>
              </div>
            ))
          : stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* Quick Search */}
      <div className="mb-8 rounded-2xl bg-white border border-slate-100 p-6 shadow-sm">
        <h3 className="font-semibold mb-4 flex items-center gap-2 text-slate-800">
          <Search size={16} className="text-indigo-600" />
          Quick Search
        </h3>
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-1 min-w-45">
            <MapPin
              size={15}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchCity}
              onChange={(e) => setSearchCity(e.target.value)}
              placeholder="Enter City (e.g. Bangalore)..."
              className="input-field w-full p-3 pl-10 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <select
            value={searchVehicle}
            onChange={(e) => setSearchVehicle(e.target.value)}
            className="input-field w-full md:w-45 p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white"
          >
            <option value="">Vehicle Type</option>
            <option value="2-wheeler">2-Wheeler</option>
            <option value="4-wheeler">4-Wheeler</option>
          </select>
          <Link
            to={`/user/search?city=${searchCity}&vehicleType=${searchVehicle}`}
            className="btn-primary flex items-center gap-2 p-3 rounded-xl font-semibold cursor-pointer"
            style={{ textDecoration: "none" }}
          >
            Search <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      {/* Two Column Panel */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Upcoming Bookings */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-slate-800">
              Upcoming & Active Bookings
            </h2>
            <Link
              to="/user/bookings"
              className="text-indigo-600 font-semibold text-sm hover:underline"
              style={{ textDecoration: "none" }}
            >
              View all →
            </Link>
          </div>

          {loadingBookings ? (
            <div className="space-y-3">
              <Skeleton variant="rect" className="w-full h-24" />
              <Skeleton variant="rect" className="w-full h-24" />
            </div>
          ) : upcoming.length === 0 ? (
            <div className="text-center py-10">
              <div className="w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-3 bg-indigo-50">
                <Calendar size={24} className="text-indigo-600" />
              </div>
              <p className="text-slate-400 text-sm">
                No active or pending bookings
              </p>
              <Link
                to="/user/search"
                className="btn-primary mt-4 inline-flex text-sm cursor-pointer"
                style={{ textDecoration: "none", padding: "10px 20px" }}
              >
                Find Parking
              </Link>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {upcoming.slice(0, 3).map((b) => (
                <div
                  key={b._id}
                  className="rounded-xl p-4 border border-slate-100 bg-slate-50/50"
                >
                  <div className="flex items-start justify-between mb-2">
                    <h4 className="font-semibold text-sm text-slate-800">
                      {b.parkingSlot?.name || "Parking Space"}
                    </h4>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-bold uppercase ${
                        b.status === "confirmed"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      }`}
                    >
                      {b.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-xs mb-3 text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar size={11} />
                      {new Date(b.startDate).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={11} />
                      {new Date(b.startDate).toLocaleTimeString([], {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="flex items-center gap-1">
                      <MapPin size={11} />
                      {b.slotNumber}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-sm text-indigo-600">
                      ₹{b.totalPrice}
                    </span>
                    <span className="text-xs text-slate-400">
                      {b.vehicleRegNumber}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Popular Nearby */}
        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-semibold text-slate-800">
              Popular Spaces
            </h2>
            <Link
              to="/user/search"
              className="text-indigo-600 font-semibold text-sm hover:underline"
              style={{ textDecoration: "none" }}
            >
              Browse all →
            </Link>
          </div>

          {loadingSpaces ? (
            <div className="space-y-3">
              <Skeleton variant="rect" className="w-full h-16" />
              <Skeleton variant="rect" className="w-full h-16" />
              <Skeleton variant="rect" className="w-full h-16" />
            </div>
          ) : nearbySpaces.length === 0 ? (
            <p className="text-center text-slate-400 py-10 text-sm">
              No parking listings found in database.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {nearbySpaces.map((space) => (
                <Link
                  to={`/user/parking/${space._id}`}
                  key={space._id}
                  style={{ textDecoration: "none" }}
                >
                  <div className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-indigo-50/30 transition-colors cursor-pointer">
                    <img
                      src={
                        space.photos?.[0] ||
                        "https://images.unsplash.com/photo-1506521788701-1e13a4e33c67?w=120&auto=format&fit=crop"
                      }
                      alt={space.name}
                      className="rounded-xl object-cover shrink-0 w-15 h-15"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-sm truncate text-slate-800">
                        {space.name}
                      </div>
                      <div className="flex items-center gap-1 text-xs mt-0.5 text-slate-400 truncate">
                        <MapPin size={10} />
                        <span className="truncate">
                          {space.location?.address}, {space.location?.city}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 mt-1 text-xs">
                        <span className="flex items-center gap-1 text-amber-500 font-semibold">
                          <Star
                            size={10}
                            className="fill-amber-500 text-amber-500"
                          />
                          {space.rating || "New"}
                        </span>
                        <span className="text-emerald-600 font-medium">
                          {space.availableSlots} slots left
                        </span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="font-bold text-sm text-indigo-600">
                        ₹{space.pricePerHour}
                      </div>
                      <div className="text-[10px] text-slate-400">/hr</div>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
