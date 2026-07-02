import  { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Plus, MapPin, Edit2, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { parkingSlotsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

export default function ManageSpaces() {
  const { token } = useAuth();
  const toast = useToast();

  const [spaces, setSpaces] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    parkingSlotsAPI.getOwnerSlots(token)
      .then(res => {
        if (Array.isArray(res)) {
          setSpaces(res);
        } else {
          setSpaces([]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load your parking spaces.");
      })
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <DashboardLayout>
      <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>My Parking Spaces</h1>
          <p className="text-sm mt-1 text-slate-500 font-semibold">{spaces.length} spaces listed</p>
        </div>
        <Link to="/owner/spaces/add" className="btn-primary flex items-center gap-2 p-3 rounded-xl font-bold text-sm cursor-pointer" style={{ textDecoration: 'none' }}>
          <Plus size={16} /> Add New Space
        </Link>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="parking-card bg-white border border-slate-100 rounded-3xl p-5 shadow-sm space-y-4">
              <Skeleton variant="rect" className="w-full h-44" />
              <Skeleton variant="text" className="w-3/4 h-6" />
              <Skeleton variant="text" className="w-1/2" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {spaces.map((space) => (
            <div
              key={space._id}
              className="parking-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
            >
              {/* Image */}
              <div className="relative h-44 bg-slate-100 overflow-hidden">
                <img 
                  src={space.photos?.[0] || "https://images.unsplash.com/photo-1506521788701-1e13a4e33c67?w=600&auto=format&fit=crop"} 
                  alt={space.name} 
                  className="w-full h-full object-cover" 
                />
                <div className="absolute top-3 left-3">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                    space.status === 'approved' 
                      ? 'bg-emerald-600 text-white' 
                      : space.status === 'pending' 
                        ? 'bg-amber-500 text-white' 
                        : 'bg-rose-600 text-white'
                  }`}>
                    {space.status === 'approved' ? '✓ Live' : space.status === 'pending' ? '⏳ Pending' : '✗ Rejected'}
                  </span>
                </div>
                <div className="absolute top-3 right-3 bg-indigo-600 text-white font-bold text-xs px-2.5 py-1 rounded-full">
                  ₹{space.pricePerHour}/hr
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-800 text-base mb-1">{space.name}</h3>
                  <div className="flex items-center gap-1 mb-3 text-xs text-slate-400">
                    <MapPin size={12} /><span className="truncate">{space.location?.address}, {space.location?.city}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mb-4 text-center text-xs font-semibold text-slate-500">
                    {[
                      { label: 'Total', value: space.totalSlots },
                      { label: 'Available', value: space.availableSlots },
                      { label: 'Rating', value: space.rating || "New" },
                    ].map(s => (
                      <div key={s.label} className="p-2 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="font-bold text-slate-800 text-sm">{s.value}</div>
                        <div className="text-[10px] text-slate-400 font-semibold">{s.label}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Link 
                    to={`/user/parking/${space._id}`} 
                    className="btn-secondary flex items-center justify-center gap-1 flex-1 p-2 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{ textDecoration: 'none' }}
                  >
                    View Details
                  </Link>
                </div>
              </div>
            </div>
          ))}

          {/* Add New Card placeholder */}
          <div className="h-full">
            <Link to="/owner/spaces/add" style={{ textDecoration: 'none' }}>
              <div className="parking-card border-2 border-dashed border-indigo-200 bg-indigo-50/10 hover:bg-indigo-50/20 transition-all rounded-3xl p-8 flex flex-col items-center justify-center text-center cursor-pointer min-h-75">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center mb-4 bg-indigo-100">
                  <Plus size={24} className="text-indigo-600" />
                </div>
                <h3 className="font-bold text-slate-700 mb-1">Add New Space</h3>
                <p className="text-xs text-slate-400">List your driveway/parking lot and earn passive revenue</p>
              </div>
            </Link>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
