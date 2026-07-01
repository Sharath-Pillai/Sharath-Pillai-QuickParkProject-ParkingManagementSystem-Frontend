import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Search,
  Calendar,
  LogOut,
  Bell,
  Menu,
  X,
  Car,
  MapPin,
  Plus,
  Users,
  Shield,
  FileCheck,
  DollarSign,
  Bookmark,
} from "lucide-react";
import { useAuth } from "../../context/useAuth.jsx";

const navConfig = {
  user: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/user/dashboard" },
    { label: "Search Parking", icon: Search, path: "/user/search" },
    { label: "My Bookings", icon: Bookmark, path: "/user/bookings" },
  ],
  owner: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/owner/dashboard" },
    { label: "My Spaces", icon: MapPin, path: "/owner/spaces" },
    { label: "Add Space", icon: Plus, path: "/owner/spaces/add" },
    { label: "Bookings", icon: Calendar, path: "/owner/bookings" },
    { label: "Earnings", icon: DollarSign, path: "/owner/earnings" },
  ],
  admin: [
    { label: "Dashboard", icon: LayoutDashboard, path: "/admin/dashboard" },
    { label: "Users", icon: Users, path: "/admin/users" },
    { label: "Verify Owners", icon: Shield, path: "/admin/verify-owners" },
    { label: "Verify Listings", icon: FileCheck, path: "/admin/verify-listings" },
    { label: "All Bookings", icon: Calendar, path: "/admin/bookings" },
  ],
};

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

export default function DashboardLayout({ children }) {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  // Minimal notifications system (real list starts empty or static info)
  const [notifications, setNotifications] = useState([
    {
      id: "n1",
      title: "Welcome to QuickPark!",
      message: "Find and lease parking spots easily in India's leading metro cities.",
      time: "Just now",
      read: false
    }
  ]);

  const unread = notifications.filter((n) => !n.read).length;
  const navItems = navConfig[user?.role] || [];

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  return (
    <div
      className="flex min-h-screen relative"
      style={{ background: "var(--bg-dark)", color: "var(--text-primary)" }}
    >
      {/* Sidebar for Desktop */}
      <aside
        className={`sidebar border-r border-slate-100 flex flex-col justify-between fixed top-0 bottom-0 left-0 w-[260px] ${
          sidebarOpen ? "open" : ""
        }`}
        style={{ background: "var(--bg-card)" }}
      >
        <div className="flex flex-col flex-1 overflow-y-auto">
          {/* Logo */}
          <div
            className="p-6 border-b"
            style={{ borderColor: "rgba(79, 70, 229, 0.08)" }}
          >
            <Link to="/" className="flex items-center gap-3">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{ background: "var(--gradient-primary)" }}
              >
                <Car size={20} color="white" />
              </div>
              <div>
                <div
                  className="text-lg font-bold gradient-text"
                  style={{ fontFamily: "Outfit, sans-serif" }}
                >
                  QuickPark
                </div>
                <div className="text-xs text-slate-400">
                  {roleLabels[user?.role] || "Member"}
                </div>
              </div>
            </Link>
          </div>

          {/* User Info */}
          <div
            className="mx-4 my-4 rounded-xl"
            style={{
              background: "rgba(79, 70, 229, 0.04)",
              border: "1px solid rgba(79, 70, 229, 0.08)",
              padding: "14px 16px",
            }}
          >
            <div className="flex items-center gap-3">
              <div
                className="avatar shrink-0 w-10.5 h-10.5 text-sm font-bold flex items-center justify-center rounded-full text-white"
                style={{
                  background: roleColors[user?.role] || "var(--gradient-primary)",
                }}
              >
                {user?.avatar || (user?.name ? user.name[0].toUpperCase() : "U")}
              </div>
              <div className="flex-1 min-w-0">
                <div
                  className="text-sm font-semibold truncate text-slate-800"
                >
                  {user?.name || "User"}
                </div>
                <div
                  className="text-xs truncate mt-0.5 text-slate-400"
                >
                  {user?.email || ""}
                </div>
              </div>
            </div>
          </div>

          {/* Nav Items */}
          <nav className="px-3 flex-1 space-y-1">
            <div
              className="text-xs font-semibold uppercase tracking-widest px-3 mb-3 text-slate-400"
            >
              Navigation
            </div>
            {navItems.map((item) => {
              const active = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                    active
                      ? "text-indigo-600 bg-indigo-50/50"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                  }`}
                  onClick={() => setSidebarOpen(false)}
                >
                  <item.icon size={18} className={active ? "text-indigo-600" : "text-slate-500"} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom Logout */}
        <div
          className="p-4 border-t"
          style={{ borderColor: "rgba(79, 70, 229, 0.08)" }}
        >
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-3 w-full text-sm font-semibold rounded-xl text-rose-600 hover:bg-rose-50/50 transition-all cursor-pointer"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div
        className="flex-1 min-h-screen flex flex-col md:pl-[260px]"
      >
        {/* Top Nav */}
        <header
          className="sticky top-0 z-30 flex items-center justify-between gap-4 w-full"
          style={{
            padding: "16px 24px",
            background: "var(--bg-glass)",
            backdropFilter: "blur(20px)",
            borderBottom: "1px solid rgba(79, 70, 229, 0.08)",
          }}
        >
          <button
            className="md:hidden text-slate-800 focus:outline-none cursor-pointer"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            {sidebarOpen ? (
              <X size={22} />
            ) : (
              <Menu size={22} />
            )}
          </button>

          <div className="flex-1 hidden md:block">
            <h2
              className="text-sm font-semibold text-slate-500"
            >
              {navItems.find((n) => n.path === location.pathname)?.label ||
                "Dashboard"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen(!notifOpen);
                  if (!notifOpen) markAllRead();
                }}
                className="relative p-2 rounded-xl transition-colors text-slate-600 border border-slate-100 hover:bg-slate-50 cursor-pointer"
              >
                <Bell size={18} />
                {unread > 0 && (
                  <span
                    className="absolute -top-1 -right-1 w-5 h-5 rounded-full text-xs font-bold flex items-center justify-center text-white bg-rose-500"
                    style={{
                      fontSize: "10px",
                    }}
                  >
                    {unread}
                  </span>
                )}
              </button>
              
              {notifOpen && (
                <div
                  className="absolute right-0 mt-2 w-80 glass p-4 shadow-xl border border-slate-100/50 rounded-2xl"
                  style={{ zIndex: 200, background: "var(--bg-card)" }}
                >
                  <div className="flex items-center justify-between mb-3 text-slate-800">
                    <span className="font-semibold text-sm">
                      Notifications
                    </span>
                    {unread > 0 && (
                      <span className="text-xs bg-rose-100 text-rose-600 px-2 py-0.5 rounded-full font-bold">
                        {unread} new
                      </span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-3 rounded-xl text-xs"
                        style={{
                          background: n.read
                            ? "rgba(0,0,0,0.01)"
                            : "rgba(79, 70, 229, 0.04)",
                          border: "1px solid rgba(79, 70, 229, 0.05)",
                        }}
                      >
                        <div className="font-semibold mb-0.5 text-slate-800">
                          {n.title}
                        </div>
                        <div className="text-slate-500">
                          {n.message}
                        </div>
                        <div
                          className="mt-1 text-slate-400"
                        >
                          {n.time}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Avatar */}
            <div
              className="w-9 h-9 text-xs font-bold text-white rounded-full flex items-center justify-center"
              style={{
                background: roleColors[user?.role] || "var(--gradient-primary)",
              }}
            >
              {user?.avatar || (user?.name ? user.name[0].toUpperCase() : "U")}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main
          className="w-full flex-1 p-6"
        >
          <div className="max-w-7xl mx-auto w-full transition-all duration-300">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile overlay */}
      <div
        className={`fixed inset-0 z-40 md:hidden transition-opacity duration-300 ${
          sidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
        style={{ background: "rgba(0,0,0,0.45)" }}
        onClick={() => setSidebarOpen(false)}
      />
    </div>
  );
}
