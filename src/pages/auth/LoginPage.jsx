import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Car,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  // User,
  // Building2,
} from "lucide-react";
import { useAuth } from "../../context/useAuth.jsx";
import { useToast } from "../../context/useToast.jsx";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    console.log(e);
    e.preventDefault();
    console.log(email);
    if (!email || !password) {
      toast.error("Please fill in all fields.");
      return;
    }

    setLoading(true);
    try {
      
      const response = await login(email, password);
      if (response?.success) {
        toast.success(`Welcome back, ${response.user.name}!`);

        // Navigate based on user role
        const role = response.user.role;
        if (role === "admin") {
          navigate("/admin/dashboard");
        } else if (role === "owner") {
          navigate("/owner/dashboard");
        } else {
          navigate("/user/dashboard");
        }
      } else {
        // Check if it's an owner pending approval message
        const errorMsg = response?.error || "";
        if (
          errorMsg.toLowerCase().includes("pending admin approval") ||
          errorMsg.toLowerCase().includes("pending")
        ) {
          toast.warning(
            "⏳ Your owner account is awaiting admin approval. You'll be notified once verified.",
          );
        } else {
          toast.error(
            errorMsg || "Login failed. Please check your credentials.",
          );
        }
      }
    } catch (error) {
      console.error("Login page error:", error);
      toast.error(error.message || "An error occurred during sign in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: "var(--bg-dark)" }}>
      {/* Left Panel - Visual (Hidden on mobile) */}
      <div
        className="hidden lg:flex lg:w-1/2 relative items-center justify-center overflow-hidden transition-all duration-500"
        style={{
          background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
          borderRight: "1px solid rgba(79, 70, 229, 0.08)",
        }}
      >
        {/* Grid bg */}
        <div className="absolute inset-0 grid-bg opacity-30" />
        {/* Glowing orbs */}
        <div
          className="absolute top-1/4 left-1/4 w-64 h-64 rounded-full opacity-5 blur-3xl"
          style={{ background: "var(--gradient-primary)" }}
        />
        <div
          className="absolute bottom-1/4 right-1/4 w-48 h-48 rounded-full opacity-5 blur-3xl"
          style={{ background: "var(--gradient-secondary)" }}
        />

        <div className="relative text-center px-12">
          <div
            className="w-28 h-28 rounded-3xl flex items-center justify-center mx-auto mb-8 transition-transform duration-500 hover:scale-105"
            style={{
              background: "var(--gradient-primary)",
              boxShadow: "0 20px 60px rgba(79,70,229,0.25)",
            }}
          >
            <Car size={52} color="white" />
          </div>

          <h2
            className="text-4xl font-bold mb-4 gradient-text"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            Welcome Back!
          </h2>
          <p
            className="text-lg mb-12"
            style={{ color: "var(--text-secondary)" }}
          >
            India's smartest parking management platform awaits you.
          </p>

          {/* Feature Points */}
          {[
            "Real-time slot availability",
            "Instant booking confirmation",
            "Secure payment gateway",
            "24/7 Support and verification",
          ].map((feat, i) => (
            <div
              key={i}
              className="flex items-center gap-3 mb-4 text-left transition-all duration-300 hover:translate-x-1"
            >
              <div
                className="w-6 h-6 rounded-full flex items-center justify-center shrink-0"
                style={{ background: "rgba(16, 185, 129, 0.1)" }}
              >
                <div
                  className="w-2 h-2 rounded-full"
                  style={{ background: "#10b981" }}
                />
              </div>
              <span
                className="text-sm"
                style={{ color: "var(--text-secondary)" }}
              >
                {feat}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Right Panel - Form */}
      <div
        className="flex-1 flex items-center justify-center transition-all duration-500"
        style={{ padding: "clamp(32px, 5vw, 64px) clamp(24px, 4vw, 48px)" }}
      >
        <div style={{ width: "100%", maxWidth: "440px" }}>
          {/* Logo for mobile */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center"
              style={{ background: "var(--gradient-primary)" }}
            >
              <Car size={20} color="white" />
            </div>
            <span
              className="text-xl font-bold gradient-text"
              style={{ fontFamily: "Outfit, sans-serif" }}
            >
              QuickPark
            </span>
          </div>

          <h1
            className="text-3xl font-bold mb-2 text-slate-800 font-outfit"
            style={{ fontFamily: "Outfit, sans-serif" }}
          >
            Sign In
          </h1>
          <p className="mb-8 text-sm" style={{ color: "var(--text-muted)" }}>
            Don't have an account?{" "}
            <Link
              to="/register"
              className="font-semibold transition-colors hover:text-indigo-700"
              style={{
                color: "var(--color-primary)",
                textDecoration: "none",
              }}
            >
              Create one →
            </Link>
          </p>

          <form onSubmit={handleLogin} className="space-y-6">
            <div className="flex flex-col gap-2">
              <label className="input-label text-sm font-semibold text-slate-700">
                Email Address
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="you@example.com"
                  required
                />
              </div>
            </div>

            <div className="flex flex-col gap-2">
              <label className="input-label text-sm font-semibold text-slate-700">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type={showPass ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="input-field w-full p-3 pl-12 pr-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                  placeholder="••••••••"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPass(!showPass)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer"
                >
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="btn-primary w-full p-3 rounded-xl font-semibold flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-98"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="spinner w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In <ArrowRight size={16} />
                </>
              )}
            </button>
          </form>

          <p
            className="text-center mt-8 text-sm"
            style={{ color: "var(--text-muted)" }}
          >
            <Link
              to="/"
              className="font-medium hover:text-indigo-700 transition-colors"
              style={{
                color: "var(--color-primary)",
                textDecoration: "none",
              }}
            >
              ← Back to home
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
