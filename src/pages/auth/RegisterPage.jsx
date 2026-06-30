import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  Car, Mail, Lock, Eye, EyeOff, ArrowRight, User, Building2,
  Phone, MapPin, FileText, CheckCircle, ChevronRight
} from 'lucide-react';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from "../../context/useToast.jsx";


const steps = {
  user: [
    { title: 'Account Type', desc: 'Choose how you want to use QuickPark' },
    { title: 'Personal Info', desc: 'Tell us about yourself' },
    { title: 'Set Password', desc: 'Secure your account' },
  ],
  owner: [
    { title: 'Account Type', desc: 'Choose how you want to use QuickPark' },
    { title: 'Personal Info', desc: 'Tell us about yourself' },
    { title: 'KYC Verification', desc: 'Tell us about your parking space' },
    { title: 'Set Password', desc: 'Secure your account' },
  ],
};

export default function RegisterPage() {
  const [searchParams] = useSearchParams();
  const [role, setRole] = useState(searchParams.get('role') || 'user');
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [form, setForm] = useState({
    name: '', email: '', phone: '', password: '', confirmPassword: '',
    address: '', governmentId: '', govtIdType: 'aadhaar'
  });
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const currentSteps = steps[role] || steps.user;
  const totalSteps = currentSteps.length;
  const progress = ((step + 1) / totalSteps) * 100;

  const update = (field, val) => setForm(f => ({ ...f, [field]: val }));

  const validateStep = () => {
    if (step === 1) {
      if (!form.name.trim()) {
        toast.warning("Please enter your name.");
        return false;
      }
      if (!form.email.trim() || !form.email.includes("@")) {
        toast.warning("Please enter a valid email address.");
        return false;
      }
      if (!form.phone.trim()) {
        toast.warning("Please enter your mobile number.");
        return false;
      }
    }
    if (step === 2 && role === 'owner') {
      if (!form.address.trim()) {
        toast.warning("Please enter your business/listing address.");
        return false;
      }
      if (!form.governmentId.trim()) {
        toast.warning("Please enter your government ID number.");
        return false;
      }
    }
    return true;
  };

  const handleNextStep = () => {
    if (validateStep()) {
      setStep(s => s + 1);
    }
  };

  const handleSubmit = async () => {
    if (!form.password) {
      toast.error("Please enter a password.");
      return;
    }
    if (form.password.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
        role: role,
        address: role === 'owner' ? form.address.trim() : undefined,
        govtId: role === 'owner' ? form.governmentId.trim() : undefined,
        govtIdType: role === 'owner' ? form.govtIdType : undefined,
      };

      const response = await register(payload);
      if (response?.success) {
        if (response?.pendingApproval) {
          // Owner registered but needs admin approval first
          toast.success("Registration successful! Welcome to QuickPark.");
          toast.warning(
            "🕐 Your owner account is pending admin approval. Once verified, you can log in and start listing spaces."
          );
          navigate("/login");
        } else {
          toast.success("Account registered successfully!");
          toast.success("Welcome to QuickPark!");
          navigate("/user/dashboard");
        }
      } else {
        toast.error(response?.error || "Registration failed. Please check details.");
      }
    } catch (error) {
      console.error("Registration error:", error);
      toast.error(error.message || "An error occurred during registration.");
    } finally {
      setLoading(false);
    }
  };

  const renderStep = () => {
    if (step === 0) return (
      <div className="space-y-4">
        <p className="mb-4 text-sm" style={{ color: 'var(--text-secondary)' }}>Select your account type:</p>
        <div className="space-y-3">
          {[
            { key: 'user', icon: User, title: 'Driver / User', desc: 'Search and book parking spaces near you.', color: 'var(--gradient-accent)' },
            { key: 'owner', icon: Building2, title: 'Parking Owner', desc: 'List your parking space and earn revenue.', color: 'var(--gradient-primary)' },
          ].map(r => (
            <button key={r.key} type="button" onClick={() => { setRole(r.key); if (step > totalSteps - 1) setStep(0); }}
              className="w-full flex items-center gap-4 p-4 rounded-xl text-left transition-all duration-300"
              style={{
                background: role === r.key ? 'rgba(79,70,229,0.06)' : 'rgba(0,0,0,0.01)',
                border: `1px solid ${role === r.key ? 'rgba(79,70,229,0.25)' : 'rgba(0,0,0,0.05)'}`,
                cursor: 'pointer',
              }}>
              <div className="w-12 h-12 rounded-xl flex items-center justify-center shrink-0" style={{ background: r.color }}>
                <r.icon size={22} color="white" />
              </div>
              <div className="flex-1">
                <div className="font-semibold text-slate-800">{r.title}</div>
                <div className="text-xs mt-0.5" style={{ color: 'var(--text-muted)' }}>{r.desc}</div>
              </div>
              {role === r.key && <CheckCircle size={20} className="text-emerald-500 shrink-0" />}
            </button>
          ))}
        </div>
      </div>
    );

    if (step === 1) return (
      <div className="space-y-4">
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Full Name</label>
          <div className="relative">
            <User size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={form.name} onChange={e => update('name', e.target.value)} className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Arjun Mehta" required />
          </div>
        </div>
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Email Address</label>
          <div className="relative">
            <Mail size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="email" value={form.email} onChange={e => update('email', e.target.value)} className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="you@example.com" required />
          </div>
        </div>
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Mobile Number</label>
          <div className="relative">
            <Phone size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)} className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="+91 98765 43210" required />
          </div>
        </div>
      </div>
    );

    if (step === 2 && role === 'owner') return (
      <div className="space-y-4">
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Listing/Business Address</label>
          <div className="relative">
            <MapPin size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={form.address} onChange={e => update('address', e.target.value)} className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="12, Indiranagar, Bangalore" required />
          </div>
        </div>
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Government ID Type</label>
          <select value={form.govtIdType} onChange={e => update('govtIdType', e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white transition-all">
            <option value="aadhaar">Aadhaar Card</option>
            <option value="pan">PAN Card</option>
            <option value="passport">Passport</option>
            <option value="driving_license">Driving License</option>
          </select>
        </div>
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Government ID Number</label>
          <div className="relative">
            <FileText size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" value={form.governmentId} onChange={e => update('governmentId', e.target.value)} className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Enter ID number" required />
          </div>
        </div>
        <div className="p-4 rounded-xl" style={{ background: 'rgba(245,158,11,0.06)', border: '1px solid rgba(245,158,11,0.15)' }}>
          <p className="text-xs" style={{ color: '#d97706', lineHeight: '1.5' }}>
            ⚠️ Your account must be verified by the system administrator before your parking slots can be listed.
          </p>
        </div>
      </div>
    );

    // Password step (last step)
    return (
      <div className="space-y-4">
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Create Password</label>
          <div className="relative">
            <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type={showPass ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)} className="input-field w-full p-3 pl-12 pr-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Min 6 characters" required />
            <button type="button" onClick={() => setShowPass(!showPass)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 focus:outline-none cursor-pointer">
              {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          </div>
        </div>
        <div>
          <label className="input-label text-sm font-semibold text-slate-700 block mb-1">Confirm Password</label>
          <div className="relative">
            <Lock size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="password" value={form.confirmPassword} onChange={e => update('confirmPassword', e.target.value)} className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all" placeholder="Repeat password" required />
          </div>
        </div>

        {form.password && (
          <div>
            <div className="progress-bar w-full h-1 bg-slate-100 rounded-full overflow-hidden">
              <div className="progress-fill h-full bg-indigo-500 transition-all duration-300" style={{ width: `${Math.min(form.password.length * 15, 100)}%` }} />
            </div>
            <p className="text-xs mt-1 font-semibold" style={{ color: form.password.length >= 6 ? '#10b981' : '#d97706' }}>
              {form.password.length >= 6 ? '✓ Valid password length' : 'At least 6 characters required'}
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-6" style={{ background: 'var(--bg-dark)' }}>
      {/* Background orbs */}
      <div className="fixed inset-0 pointer-events-none grid-bg opacity-30" />
      <div className="fixed top-0 right-0 w-96 h-96 rounded-full opacity-5 blur-3xl" style={{ background: 'var(--gradient-primary)' }} />
      <div className="fixed bottom-0 left-0 w-96 h-96 rounded-full opacity-5 blur-3xl" style={{ background: 'var(--gradient-secondary)' }} />

      <div
        className="glass-card p-8 relative z-10 border border-slate-100 w-full transition-all duration-500"
        style={{ maxWidth: '480px', background: 'var(--bg-card)' }}
      >
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 mb-8">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: 'var(--gradient-primary)' }}>
            <Car size={18} color="white" />
          </div>
          <span className="font-bold gradient-text" style={{ fontFamily: 'Outfit, sans-serif' }}>QuickPark</span>
        </Link>

        {/* Step Header */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Step {step + 1} of {totalSteps}
            </span>
            <span className="text-xs font-semibold text-indigo-600">{Math.round(progress)}%</span>
          </div>
          <div className="progress-bar w-full h-1 bg-slate-100 rounded-full overflow-hidden mb-4">
            <div className="progress-fill h-full bg-indigo-600 transition-all duration-500" style={{ width: `${progress}%` }} />
          </div>
          <h1 className="text-2xl font-bold text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>{currentSteps[step]?.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{currentSteps[step]?.desc}</p>
        </div>

        {/* Step Indicators */}
        <div className="flex gap-2 mb-6">
          {currentSteps.map((s, i) => (
            <div key={i} className="h-1 rounded-full flex-1 transition-all duration-500"
              style={{ background: i <= step ? 'var(--gradient-primary)' : 'rgba(0, 0, 0, 0.06)' }} />
          ))}
        </div>

        {/* Step Content */}
        <div className="min-h-55">
          {renderStep()}
        </div>

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button type="button" onClick={() => setStep(s => s - 1)} className="btn-secondary flex-1 p-3 rounded-xl cursor-pointer">
              ← Back
            </button>
          )}
          {step < totalSteps - 1 ? (
            <button type="button" onClick={handleNextStep} className="btn-primary flex items-center justify-center gap-2 flex-1 p-3 rounded-xl cursor-pointer">
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              className="btn-primary flex items-center justify-center gap-2 flex-1 p-3 rounded-xl cursor-pointer"
              disabled={loading}
            >
              {loading ? (
                <><div className="spinner w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" /> Creating account...</>
              ) : (
                <>Create Account <ArrowRight size={16} /></>
              )}
            </button>
          )}
        </div>

        <p className="text-center mt-6 text-sm text-slate-500">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-indigo-600 hover:text-indigo-800 transition-colors" style={{ textDecoration: 'none' }}>Sign in →</Link>
        </p>
      </div>
    </div>
  );
}
