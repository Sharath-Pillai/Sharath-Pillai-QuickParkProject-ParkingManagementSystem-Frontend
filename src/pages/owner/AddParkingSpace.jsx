import  { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, CheckCircle, ChevronRight } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { parkingSlotsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';

const vehicleTypes = [
  { key: '2-wheeler', label: '2-Wheeler', icon: '🏍️' },
  { key: '4-wheeler', label: '4-Wheeler', icon: '🚗' },
];

const amenities = ['CCTV', 'Security Guard', 'EV Charger', 'Covered Parking', 'Valet Service', 'Car Wash', 'Handicap Access', 'Lighting'];

export default function AddParkingSpace() {
  const navigate = useNavigate();
  const { token } = useAuth();
  const toast = useToast();

  const [form, setForm] = useState({
    title: '', address: '', city: 'Bangalore', latitude: '', longitude: '',
    totalSlots: '', hourlyRate: '', dailyRate: '',
    vehicleTypes: [], amenities: [], autoApprove: false,
  });
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const update = (k, v) => setForm(f => ({ ...f, [k]: v }));
  const toggleArr = (k, val) => setForm(f => ({
    ...f,
    [k]: f[k].includes(val) ? f[k].filter(x => x !== val) : [...f[k], val],
  }));

  const validateStep = () => {
    if (step === 0) {
      if (!form.title.trim()) {
        toast.warning("Please enter a name for your parking space.");
        return false;
      }
      if (!form.address.trim()) {
        toast.warning("Please enter the full address.");
        return false;
      }
      if (!form.city.trim()) {
        toast.warning("Please specify the city.");
        return false;
      }
      if (!form.latitude || !form.longitude) {
        toast.warning("Please provide latitude and longitude coordinates.");
        return false;
      }
    }
    if (step === 1) {
      if (!form.totalSlots || Number(form.totalSlots) <= 0) {
        toast.warning("Total slots must be greater than 0.");
        return false;
      }
      if (!form.hourlyRate || Number(form.hourlyRate) <= 0) {
        toast.warning("Please set a valid hourly rate.");
        return false;
      }
      if (form.vehicleTypes.length === 0) {
        toast.warning("Please select at least one supported vehicle type.");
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        name: form.title.trim(),
        location: {
          address: form.address.trim(),
          city: form.city.trim(),
          latitude: Number(form.latitude),
          longitude: Number(form.longitude),
        },
        totalSlots: Number(form.totalSlots),
        pricePerHour: Number(form.hourlyRate),
        pricePerDay: form.dailyRate ? Number(form.dailyRate) : undefined,
        vehicleTypes: form.vehicleTypes,
        amenities: form.amenities,
        autoApprove: form.autoApprove
      };

      const res = await parkingSlotsAPI.create(payload, token);
      if (res && !res.error) {
        toast.success("Parking space listed successfully!");
        setSubmitted(true);
      } else {
        toast.error(res?.error || "Failed to list parking space.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "An error occurred while submitting listing.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) return (
    <DashboardLayout>
      <div className="flex flex-col items-center justify-center min-h-[400px] text-center max-w-md mx-auto">
        <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-emerald-100 border border-emerald-300">
          <CheckCircle size={40} className="text-emerald-600" />
        </div>
        <h2 className="text-3xl font-bold mb-3 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Listing Submitted!</h2>
        <p className="mb-8 text-slate-400 text-sm leading-relaxed">
          Your parking space has been registered successfully. If auto-approve is disabled, it will become active once an administrator approves the details.
        </p>
        <button onClick={() => navigate('/owner/spaces')} className="btn-primary w-full p-3 rounded-xl cursor-pointer font-bold">View My Spaces</button>
      </div>
    </DashboardLayout>
  );

  const stepsData = [
    {
      title: 'Basic Details', content: (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Parking Space Name</label>
            <input type="text" value={form.title} onChange={e=>update('title',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold" placeholder="e.g. Indiranagar Smart Commuter Spot" required />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Full Address</label>
            <input type="text" value={form.address} onChange={e=>update('address',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="e.g. 542, 12th Main Road, Indiranagar" required />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">City</label>
            <input type="text" value={form.city} onChange={e=>update('city',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold" placeholder="e.g. Bangalore" required />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Latitude</label>
              <input type="number" value={form.latitude} onChange={e=>update('latitude',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="12.9718" step="0.000001" required />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Longitude</label>
              <input type="number" value={form.longitude} onChange={e=>update('longitude',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="77.6411" step="0.000001" required />
            </div>
          </div>
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700">
            <p className="text-[11px] leading-relaxed">📍 Tip: Coordinates can be found on Google Maps/OSM by right-clicking on your exact location.</p>
          </div>
        </div>
      )
    },
    {
      title: 'Slots & Pricing', content: (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Total Slots</label>
              <input type="number" value={form.totalSlots} onChange={e=>update('totalSlots',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="10" min="1" required />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-500 block mb-1">Hourly Rate (₹)</label>
              <input type="number" value={form.hourlyRate} onChange={e=>update('hourlyRate',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="40" min="0" required />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Daily Cap Rate (₹) — Optional</label>
            <input type="number" value={form.dailyRate} onChange={e=>update('dailyRate',e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" placeholder="250" min="0" />
          </div>
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Vehicle Types Supported</label>
            <div className="flex gap-3 flex-wrap mt-1">
              {vehicleTypes.map(v => (
                <button key={v.key} type="button" onClick={()=>toggleArr('vehicleTypes',v.key)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 border transition-all cursor-pointer ${
                    form.vehicleTypes.includes(v.key) 
                      ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-bold' 
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {v.icon} {v.label}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-3 p-4 bg-slate-50 border border-slate-100 rounded-xl mt-2">
            <input type="checkbox" id="autoApprove" checked={form.autoApprove} onChange={e=>update('autoApprove',e.target.checked)} className="h-4 w-4 text-indigo-600 border-slate-300 rounded cursor-pointer" />
            <label htmlFor="autoApprove" className="cursor-pointer">
              <div className="font-bold text-xs text-slate-700">Auto-approve bookings</div>
              <div className="text-[10px] text-slate-400">Instantly confirm all reservation requests</div>
            </label>
          </div>
        </div>
      )
    },
    {
      title: 'Amenities & Submit', content: (
        <div className="space-y-4">
          <div>
            <label className="text-xs font-bold text-slate-500 block mb-1">Amenities Available</label>
            <div className="flex flex-wrap gap-2 mt-1">
              {amenities.map(a => (
                <button key={a} type="button" onClick={()=>toggleArr('amenities',a)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                    form.amenities.includes(a) 
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-700 font-bold' 
                      : 'bg-white border-slate-200 text-slate-500'
                  }`}
                >
                  {form.amenities.includes(a) ? '✓ ' : ''}{a}
                </button>
              ))}
            </div>
          </div>

          {/* Summary Preview */}
          <div className="bg-slate-50 border border-slate-100 p-5 rounded-2xl">
            <h3 className="font-bold text-xs text-slate-700 mb-3">📋 Submission Summary</h3>
            <div className="space-y-2 text-xs font-semibold text-slate-500">
              <div className="flex justify-between"><span>Name:</span><span className="text-slate-800">{form.title || '—'}</span></div>
              <div className="flex justify-between"><span>City:</span><span className="text-slate-800">{form.city || '—'}</span></div>
              <div className="flex justify-between"><span>Total Slots:</span><span className="text-slate-800">{form.totalSlots || '—'}</span></div>
              <div className="flex justify-between"><span>Hourly Rate:</span><span className="text-indigo-600">₹{form.hourlyRate || '0'}/hr</span></div>
              <div className="flex justify-between"><span>Auto-Approve:</span><span className={form.autoApprove ? 'text-emerald-600' : 'text-slate-500'}>{form.autoApprove ? 'Enabled' : 'Disabled'}</span></div>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-amber-50 border border-amber-100 text-amber-700">
            <p className="text-[11px] leading-relaxed">⚠️ Note: If auto-approve is disabled, this listing requires KYC approval by administrators before appearing publicly.</p>
          </div>
        </div>
      )
    }
  ];

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Add Parking Space</h1>
          <p className="text-sm mt-1 text-slate-500 font-semibold">Step {step+1} of {stepsData.length}: {stepsData[step].title}</p>
        </div>

        {/* Progress Stepper */}
        <div className="flex items-center justify-between mb-8 relative px-4 z-0">
          <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-0.5 bg-slate-100 -z-10" />
          <div 
            className="absolute left-4 top-1/2 -translate-y-1/2 h-0.5 bg-indigo-600 transition-all duration-500 -z-10" 
            style={{ width: `${(step / (stepsData.length - 1)) * 90 + 5}%` }}
          />
          {stepsData.map((s, i) => {
            const isActive = i === step;
            const isCompleted = i < step;
            
            let dotClass = "step-dot pending bg-white";
            if (isActive) dotClass = "step-dot active";
            if (isCompleted) dotClass = "step-dot completed bg-white";

            return (
              <div key={i} className="flex flex-col items-center gap-1.5 bg-white px-2">
                <div className={dotClass}>
                  {isCompleted ? "✓" : i + 1}
                </div>
                <span className={`text-[10px] font-bold ${isActive ? 'text-indigo-600' : 'text-slate-400'}`}>
                  {s.title.split(' ')[0]}
                </span>
              </div>
            );
          })}
        </div>

        <div className="glass-card p-8 bg-white border border-slate-100 rounded-3xl shadow-sm mb-6">
          <h2 className="text-xl font-bold text-slate-800 mb-6 font-outfit">{stepsData[step].title}</h2>
          {stepsData[step].content}
        </div>

        <div className="flex gap-3">
          {step > 0 && (
            <button onClick={() => setStep(s => s-1)} className="btn-secondary flex-1 rounded-xl p-3 cursor-pointer">← Back</button>
          )}
          {step < stepsData.length - 1 ? (
            <button onClick={handleNextStep} className="btn-primary flex items-center justify-center gap-2 flex-1 p-3 rounded-xl cursor-pointer">
              Continue <ChevronRight size={16} />
            </button>
          ) : (
            <button onClick={handleSubmit} disabled={submitting} className="btn-primary flex items-center justify-center gap-2 flex-1 p-3 rounded-xl cursor-pointer">
              {submitting ? "Submitting space..." : "Submit Listing"}
            </button>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
