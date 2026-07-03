// import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  MapPin,
  Shield,
  Clock,
  Star,
  ArrowRight,
  Car,
  Zap,
  TrendingUp,
  Users,
  CheckCircle,
  ChevronRight,
} from "lucide-react";

const features = [
  {
    icon: Search,
    title: "Smart Search",
    desc: "Find nearby parking in seconds with real-time availability.",
    color: "var(--gradient-primary)",
  },
  {
    icon: Shield,
    title: "Secure Booking",
    desc: "CCTV monitored, verified spaces with guaranteed security.",
    color: "var(--gradient-secondary)",
  },
  {
    icon: Clock,
    title: "Instant Confirmation",
    desc: "Get instant booking confirmation or opt for manual approval.",
    color: "var(--gradient-accent)",
  },
  {
    icon: Zap,
    title: "EV Charging",
    desc: "Dedicated EV charging stations at select parking spots.",
    color: "var(--gradient-success)",
  },
  {
    icon: TrendingUp,
    title: "Earn from Spaces",
    desc: "List your empty parking space and earn passive income.",
    color: "var(--gradient-warning)",
  },
  {
    icon: Star,
    title: "Rated & Reviewed",
    desc: "Community-verified ratings to help you choose the best spot.",
    color: "var(--gradient-primary)",
  },
];

const stats = [
  { value: "50K+", label: "Active Drivers", icon: Users },
  { value: "2.5K+", label: "Parking Spaces", icon: MapPin },
  { value: "98%", label: "Satisfaction Rate", icon: Star },
  { value: "15 Cities", label: "Pan India", icon: TrendingUp },
];

const steps = [
  {
    num: "01",
    title: "Search Location",
    desc: "Enter your destination, date, time, and vehicle type.",
  },
  {
    num: "02",
    title: "Choose Spot",
    desc: "Browse available slots on the map with live pricing.",
  },
  {
    num: "03",
    title: "Book & Pay",
    desc: "Reserve your slot instantly with secure payment.",
  },
  {
    num: "04",
    title: "Park & Go",
    desc: "Navigate to your spot. Your space is waiting!",
  },
];

export default function LandingPage() {
  return (
    <div
      className="min-h-screen"
      style={{
        background: "var(--bg-dark)",
        color: "var(--text-primary)",
        fontFamily: "Inter, sans-serif",
      }}
    >
      {/* ===== NAVBAR ===== */}
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between p-3"
        style={{
          background: "rgba(248, 250, 252, 0.85)",
          backdropFilter: "blur(20px)",
          borderBottom: "1px solid rgba(79, 70, 229, 0.08)",
        }}
      >
        <Link to="/" className="flex items-center gap-3">
          <div
            className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: "var(--gradient-primary)" }}
          >
            <Car size={22} color="white" />
          </div>
          <span
            className="text-xl font-bold gradient-text"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            QuickPark
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {["Features", "How It Works", "Pricing"].map((item) => (
            <a
              key={item}
              href={`#${item.toLowerCase().replace(/ /g, "-")}`}
              className="text-sm font-medium transition-colors py-2 px-3 rounded-lg"
              style={{ color: "var(--text-secondary)" }}
              onMouseEnter={(e) =>
                (e.target.style.color = "var(--color-primary)")
              }
              onMouseLeave={(e) =>
                (e.target.style.color = "var(--text-secondary)")
              }
            >
              {item}
            </a>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/login"
            className="btn-secondary"
            style={{ padding: "10px 20px", fontSize: "14px" }}
          >
            Login
          </Link>
          <Link
            to="/register"
            className="btn-primary"
            style={{ padding: "10px 20px", fontSize: "14px" }}
          >
            Get Started
          </Link>
        </div>
      </motion.nav>

      {/* ===== HERO SECTION ===== */}
      <section
        className="relative min-h-screen flex items-center grid-bg hero-bg"
        style={{ paddingTop: "80px" }}
      >
        {/* Background Gradients */}
        <div className="absolute inset-0 pointer-events-none">
          <div
            className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full opacity-5 blur-3xl"
            style={{ background: "var(--gradient-primary)" }}
          />
          <div
            className="absolute bottom-1/4 right-1/4 w-80 h-80 rounded-full opacity-5 blur-3xl"
            style={{ background: "var(--gradient-secondary)" }}
          />
        </div>

        <div className="max-w-7xl mx-auto px-6 grid lg:grid-cols-2 gap-16 items-center w-full relative z-10">
          {/* Left Content */}
          <motion.div
            initial={{ opacity: 0, x: -60 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
          >
            <div className="badge badge-purple mb-6 text-sm py-2 px-4">
              <Zap size={12} /> India's Smartest Parking Platform
            </div>

            <h1
              className="text-5xl lg:text-7xl font-bold leading-tight mb-6"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Park Smarter, <span className="gradient-text">Drive Faster</span>
            </h1>

            <p
              className="text-lg mb-10 leading-relaxed"
              style={{ color: "var(--text-secondary)", maxWidth: "500px" }}
            >
              Find, book, and manage parking spaces in real time. Say goodbye to
              parking stress with QuickPark's AI-powered platform.
            </p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="glass p-3 rounded-2xl flex gap-2 mb-8 shadow-sm"
              style={{
                maxWidth: "540px",
                border: "1px solid rgba(79, 70, 229, 0.15)",
              }}
            >
              <div className="flex items-center gap-2 flex-1 px-3">
                <MapPin size={18} color="#4f46e5" />
                <input
                  type="text"
                  placeholder="Enter location..."
                  className="bg-transparent outline-none text-sm flex-1 text-slate-800 placeholder-slate-400"
                  style={{ fontFamily: "Inter, sans-serif" }}
                />
              </div>
              <Link
                to="/login"
                className="btn-primary"
                style={{
                  padding: "12px 24px",
                  fontSize: "14px",
                  borderRadius: "14px",
                  textDecoration: "none",
                }}
              >
                <Search
                  size={16}
                  style={{ display: "inline", marginRight: "6px" }}
                />
                Search
              </Link>
            </motion.div>

            {/* CTA Buttons */}
            <div className="flex flex-wrap gap-4">
              <Link
                to="/register"
                className="btn-primary flex items-center gap-2"
                style={{ textDecoration: "none" }}
              >
                Find Parking <ArrowRight size={16} />
              </Link>
              <Link
                to="/register?role=owner"
                className="btn-secondary flex items-center gap-2"
                style={{ textDecoration: "none" }}
              >
                List Your Space <ChevronRight size={16} />
              </Link>
            </div>

            {/* Trust Badges */}
            <div className="flex items-center gap-8 mt-10">
              {[
                { icon: CheckCircle, text: "Verified Spaces" },
                { icon: Shield, text: "Secure Payments" },
                { icon: Clock, text: "24/7 Support" },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex items-center gap-2">
                  <Icon size={16} color="#10b981" />
                  <span
                    className="text-xs"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {text}
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right: Interactive Premium Mockup Dashboard */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="relative flex items-center justify-center"
            style={{ height: "500px" }}
          >
            {/* Main Mockup Map Container */}
            <div
              className="relative w-full max-w-md h-95 rounded-3xl p-6 glass-card border border-indigo-100 flex flex-col justify-between overflow-hidden shadow-xl"
              style={{
                background: "rgba(255, 255, 255, 0.85)",
                borderColor: "rgba(79, 70, 229, 0.12)",
              }}
            >
              {/* Animated Map grid/radar background */}
              <div
                className="absolute inset-0 opacity-[0.03] pointer-events-none"
                style={{
                  backgroundImage:
                    "radial-gradient(circle, #4f46e5 2px, transparent 2px)",
                  backgroundSize: "24px 24px",
                }}
              />

              {/* Map header info */}
              <div className="relative z-10 flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-800">
                    Find Parking Near Me
                  </h4>
                  <p className="text-xs text-slate-500">
                    Connaught Place, New Delhi
                  </p>
                </div>
                <div className="px-2.5 py-1 bg-indigo-50 border border-indigo-100 rounded-lg text-xs font-semibold text-indigo-600">
                  GPS Active
                </div>
              </div>

              {/* Mock Parking slots graphic */}
              <div className="relative z-10 my-auto flex flex-col gap-3 justify-center items-center">
                <div className="flex gap-4">
                  {/* Slot A1 */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-20 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center"
                  >
                    <span className="text-[10px] text-slate-400 font-medium">
                      A-01
                    </span>
                    <div className="w-10 h-6 bg-slate-200 rounded-md mt-2 flex items-center justify-center">
                      <Car size={12} className="text-slate-400" />
                    </div>
                  </motion.div>
                  {/* Slot A2 */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-20 rounded-xl border border-indigo-200 bg-indigo-50/50 flex flex-col items-center justify-center relative overflow-hidden"
                  >
                    <div className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="text-[10px] text-indigo-500 font-bold">
                      A-02
                    </span>
                    <span className="text-[9px] text-emerald-600 font-bold mt-1">
                      FREE
                    </span>
                    <div className="text-[8px] bg-emerald-500 text-white font-bold px-1.5 py-0.5 rounded-full mt-1.5">
                      Book
                    </div>
                  </motion.div>
                  {/* Slot A3 */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-20 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center"
                  >
                    <span className="text-[10px] text-slate-400 font-medium">
                      A-03
                    </span>
                    <div className="w-10 h-6 bg-indigo-500 rounded-md mt-2 flex items-center justify-center shadow-sm">
                      <Car size={12} className="text-slate-800" />
                    </div>
                  </motion.div>
                </div>

                {/* Road dividing line */}
                <div className="w-full h-1 border-t border-dashed border-slate-300 my-1" />

                <div className="flex gap-4">
                  {/* Slot B1 */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-20 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center"
                  >
                    <div className="w-10 h-6 bg-slate-200 rounded-md mb-2 flex items-center justify-center">
                      <Car size={12} className="text-slate-400" />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      B-01
                    </span>
                  </motion.div>
                  {/* Slot B2 */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-20 rounded-xl border border-dashed border-slate-200 bg-slate-50/50 flex flex-col items-center justify-center"
                  >
                    <div className="w-10 h-6 bg-slate-200 rounded-md mb-2 flex items-center justify-center">
                      <Car size={12} className="text-slate-400" />
                    </div>
                    <span className="text-[10px] text-slate-400 font-medium">
                      B-02
                    </span>
                  </motion.div>
                  {/* Slot B3 */}
                  <motion.div
                    whileHover={{ scale: 1.05 }}
                    className="w-16 h-20 rounded-xl border border-indigo-200 bg-indigo-50/50 flex flex-col items-center justify-center"
                  >
                    <span className="text-[10px] text-indigo-500 font-bold mt-1">
                      B-03
                    </span>
                    <span className="text-[9px] text-emerald-600 font-bold mt-1">
                      FREE
                    </span>
                    <div className="text-[8px] bg-indigo-600 text-white font-bold px-1.5 py-0.5 rounded-full mt-1.5">
                      Book
                    </div>
                  </motion.div>
                </div>
              </div>

              {/* Bottom detail row */}
              <div className="relative z-10 flex items-center justify-between border-t border-slate-100 pt-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-emerald-500" />
                  <span className="text-xs text-slate-600 font-medium">
                    2 Slots Available
                  </span>
                </div>
                <span className="text-xs font-bold text-slate-800">₹40/hr</span>
              </div>
            </div>

            {/* Floating Info Cards (styled with soft light theme) */}
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -left-4 glass-card p-4 shadow-lg border border-indigo-50"
              style={{
                borderRadius: "16px",
                background: "rgba(255,255,255,0.95)",
              }}
            >
              <div className="flex items-center gap-3">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center"
                  style={{ background: "var(--gradient-success)" }}
                >
                  <Car size={18} color="white" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-800">
                    Slot Confirmed!
                  </div>
                  <div className="text-xs text-slate-500">
                    Metro Central · A-12
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, 10, 0] }}
              transition={{
                duration: 3.5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 0.5,
              }}
              className="absolute -bottom-4 -right-4 glass-card p-4 shadow-lg border border-indigo-50"
              style={{
                borderRadius: "16px",
                background: "rgba(255,255,255,0.95)",
              }}
            >
              <div className="text-xs font-bold text-slate-800 mb-1">
                Live Availability
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-xs text-slate-500">
                  12 slots near you
                </span>
              </div>
            </motion.div>

            <motion.div
              animate={{ y: [0, -8, 0] }}
              transition={{
                duration: 5,
                repeat: Infinity,
                ease: "easeInOut",
                delay: 1,
              }}
              className="absolute top-1/2 -right-8 glass-card p-3 shadow-lg border border-indigo-50"
              style={{
                borderRadius: "14px",
                background: "rgba(255,255,255,0.95)",
              }}
            >
              <div className="flex items-center gap-2">
                <Star size={14} className="text-amber-500 fill-amber-500" />
                <span className="text-sm font-bold text-slate-800">4.9</span>
              </div>
              <div className="text-xs mt-0.5 text-slate-400">50K+ ratings</div>
            </motion.div>
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            Scroll to explore
          </span>
          <div
            className="w-px h-12"
            style={{
              background:
                "linear-gradient(to bottom, rgba(79, 70, 229, 0.5), transparent)",
            }}
          />
        </motion.div>
      </section>

      {/* ===== STATS SECTION ===== */}
      <section className="py-20 relative">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.6 }}
                viewport={{ once: true }}
                className="glass-card text-center p-8 border border-slate-100"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: "rgba(79, 70, 229, 0.1)" }}
                >
                  <stat.icon size={22} color="var(--color-primary)" />
                </div>
                <div
                  className="text-4xl font-bold gradient-text mb-1"
                  style={{ fontFamily: "Outfit, sans-serif" }}
                >
                  {stat.value}
                </div>
                <div className="text-sm" style={{ color: "var(--text-muted)" }}>
                  {stat.label}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section id="features" className="py-24">
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="badge badge-info mb-4 inline-flex">✨ Features</div>
            <h2
              className="text-4xl font-bold mb-4 text-slate-800"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Everything You Need to{" "}
              <span className="gradient-text">Park Perfectly</span>
            </h2>
            <p
              style={{
                color: "var(--text-secondary)",
                maxWidth: "500px",
                margin: "0 auto",
              }}
            >
              QuickPark brings together all the tools for a seamless parking
              experience.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
                viewport={{ once: true }}
                className="glass-card p-6 group border border-slate-100"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-5 transition-transform group-hover:scale-110"
                  style={{ background: feature.color }}
                >
                  <feature.icon size={22} color="white" />
                </div>
                <h3 className="text-lg font-semibold mb-2 text-slate-800">
                  {feature.title}
                </h3>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {feature.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section
        id="how-it-works"
        className="py-24"
        style={{
          background: "rgba(79, 70, 229, 0.02)",
          borderTop: "1px solid rgba(79, 70, 229, 0.04)",
          borderBottom: "1px solid rgba(79, 70, 229, 0.04)",
        }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <div className="badge badge-success mb-4 inline-flex">
              🚀 Process
            </div>
            <h2
              className="text-4xl font-bold text-slate-800"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              Book in{" "}
              <span className="gradient-text-accent">4 Simple Steps</span>
            </h2>
          </motion.div>

          <div className="grid md:grid-cols-4 gap-8 relative items-start">
            {/* Connector Line */}
            <div
              className="hidden md:block absolute h-px"
              style={{
                top: "48px",
                left: "calc(12.5% + 48px)",
                right: "calc(12.5% + 48px)",
                background:
                  "linear-gradient(to right, rgba(79, 70, 229, 0.15), rgba(79, 70, 229, 0.3), rgba(79, 70, 229, 0.15))",
              }}
            />

            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15, duration: 0.6 }}
                viewport={{ once: true }}
                className="flex flex-col items-center text-center relative"
              >
                {/* Number Circle */}
                <div
                  className="w-24 h-24 rounded-full flex items-center justify-center shrink-0 text-3xl font-bold animate-pulse-glow mb-5"
                  style={{
                    background: "var(--bg-card)",
                    border: "2px solid rgba(79, 70, 229, 0.15)",
                    fontFamily: "Outfit, sans-serif",
                    color: "var(--color-primary)",
                    boxShadow: "0 8px 30px rgba(79, 70, 229, 0.05)",
                    minWidth: "96px",
                    minHeight: "96px",
                  }}
                >
                  {step.num}
                </div>
                {/* Title + Description stacked below */}
                <div className="flex flex-col items-center gap-2 px-2">
                  <h3 className="font-semibold text-slate-800 text-base leading-snug">
                    {step.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{
                      color: "var(--text-secondary)",
                      maxWidth: "180px",
                    }}
                  >
                    {step.desc}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ===== CTA ===== */}
      <section className="py-24 flex justify-center">
        <div className="max-w-4xl mx-auto px-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            whileInView={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            viewport={{ once: true }}
            className="glass-card p-12 text-center relative overflow-hidden border border-indigo-50"
            style={{ background: "rgba(255, 255, 255, 0.8)" }}
          >
            {/* Background orbs */}
            <div
              className="absolute top-0 right-0 w-64 h-64 rounded-full opacity-5 blur-3xl -translate-y-1/2 translate-x-1/2"
              style={{ background: "var(--gradient-primary)" }}
            />
            <div
              className="absolute bottom-0 left-0 w-64 h-64 rounded-full opacity-5 blur-3xl translate-y-1/2 -translate-x-1/2"
              style={{ background: "var(--gradient-secondary)" }}
            />

            <div className="relative">
              <div className="badge badge-purple mb-6 inline-flex text-sm py-2 px-5">
                🎉 Join QuickPark Today
              </div>
              <h2
                className="text-4xl font-bold mb-4 text-slate-800"
                style={{ fontFamily: "Outfit, sans-serif" }}
              >
                Ready to Park <span className="gradient-text">Smarter?</span>
              </h2>
              <p
                className="text-lg mb-8"
                style={{
                  color: "var(--text-secondary)",
                  maxWidth: "500px",
                  margin: "0 auto 32px",
                }}
              >
                Join 50,000+ drivers and 2,500+ parking owners on QuickPark.
              </p>
              <div className="flex flex-wrap justify-center gap-4">
                <Link
                  to="/register"
                  className="btn-primary flex items-center gap-2"
                  style={{
                    textDecoration: "none",
                    padding: "14px 32px",
                    fontSize: "16px",
                  }}
                >
                  Start as Driver <ArrowRight size={18} />
                </Link>
                <Link
                  to="/register?role=owner"
                  className="btn-secondary flex items-center gap-2"
                  style={{
                    textDecoration: "none",
                    padding: "14px 32px",
                    fontSize: "16px",
                  }}
                >
                  List Your Space <MapPin size={18} />
                </Link>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer
        className="flex flex-col-reverse gap-2 lg:flex-row items-center justify-around py-2"
        style={{
          borderTop: "1px solid rgba(79, 70, 229, 0.08)",
        }}
      >
        <div className=" items-center gap-3 hidden lg:flex">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center "
            style={{ background: "var(--gradient-primary)" }}
          >
            <Car size={16} color="white" />
          </div>
          <span
            className="font-bold gradient-text"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            QuickPark
          </span>
        </div>
        <p
          className="text-sm text-center  my-auto"
          style={{ color: "var(--text-muted)" }}
        >
          © 2026 QuickPark. All rights reserved. Made with ❤️ for smoother
          parking.
        </p>
        <div
          className="flex gap-8 text-sm"
          style={{ color: "var(--text-secondary)" }}
        >
          <a href="#" className="hover:text-indigo-600 transition-colors">
            Privacy
          </a>
          <a href="#" className="hover:text-indigo-600 transition-colors">
            Terms
          </a>
          <a href="#" className="hover:text-indigo-600 transition-colors">
            Support
          </a>
        </div>
      </footer>
    </div>
  );
}
