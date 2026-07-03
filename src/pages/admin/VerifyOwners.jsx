import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Phone, Mail, FileText } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { adminAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

export default function VerifyOwners() {
  const { token } = useAuth();
  const toast = useToast();

  const [owners, setOwners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('pending');

  const fetchOwners = () => {
    if (!token) return;
    setLoading(true);
    adminAPI.getUsers(token)
      .then(res => {
        if (Array.isArray(res)) {
          // Filter only users with role === 'owner'
          const ownerUsers = res.filter(u => u.role === 'owner');
          setOwners(ownerUsers);
        } else {
          setOwners([]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load owners directory.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchOwners();
  }, [token]);

  const verify = async (id, status) => {
    try {
      let res;
      if (status === 'verified') {
        res = await adminAPI.verifyOwner(id, token);
      } else {
        res = await adminAPI.rejectOwner(id, token);
      }

      if (res && !res.error) {
        toast.success(`Owner registration ${status === 'verified' ? 'approved' : 'rejected'} successfully.`);
        fetchOwners();
      } else {
        toast.error(res?.error || "Action failed.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to complete verification process.");
    }
  };

  const filtered = owners.filter(o => {
    if (filter === 'all') return true;
    const isVerified = o.verified === true;
    return filter === 'verified' ? isVerified : !isVerified;
  });

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Verify Owners</h1>
        <p className="text-sm mt-1 text-slate-500 font-semibold">{owners.filter(o => !o.verified).length} pending verifications</p>
      </div>

      <div className="flex gap-2 mb-6">
        {['pending', 'verified', 'all'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
              filter === f 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="glass-card p-6 md:p-8 bg-white border border-slate-100 rounded-3xl">
              <Skeleton variant="text" className="w-1/2 h-6 mb-2" />
              <Skeleton variant="text" className="w-1/3" />
            </div>
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-card p-12 bg-white border border-slate-100 rounded-3xl text-center text-slate-400">
          <p className="text-sm font-semibold">No owners match the selected filter.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((owner) => {
            const avatarInitials = owner.name ? owner.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'OW';
            const verificationStatusLabel = owner.verified ? 'verified' : 'pending';
            
            return (
              <div key={owner._id} className="glass-card p-6 md:p-8 bg-white border border-slate-100 rounded-3xl shadow-sm">
                <div className="flex flex-col lg:flex-row lg:items-center gap-6 w-full">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="avatar w-14 h-14 text-lg font-bold bg-indigo-50 text-indigo-700 rounded-full flex items-center justify-center shrink-0">{avatarInitials}</div>
                    <div>
                      <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                        <h3 className="font-bold text-slate-800 text-lg">{owner.name}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${
                          owner.verified ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                        }`}>{verificationStatusLabel}</span>
                      </div>
                      <div className="flex items-center gap-4 text-xs font-semibold text-slate-400 flex-wrap">
                        <span className="flex items-center gap-1"><Mail size={13} />{owner.email}</span>
                        {owner.phone && <span className="flex items-center gap-1"><Phone size={13} />{owner.phone}</span>}
                      </div>
                      {(owner.govtId || owner.govtIdType) && (
                        <div className="flex items-center gap-1 mt-1.5 text-xs text-slate-400 font-semibold capitalize">
                          <FileText size={12} /> ID: {owner.govtIdType} • {owner.govtId}
                        </div>
                      )}
                      {owner.address && (
                        <div className="text-[11px] text-slate-400 mt-1 font-semibold">
                          📍 {owner.address}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-center w-full lg:w-auto lg:min-w-40 shrink-0 font-semibold text-xs text-slate-500">
                    {[
                      { label: 'Status', value: owner.isActive ? 'Active' : 'Suspended' },
                      { label: 'Joined', value: new Date(owner.createdAt).toLocaleDateString() },
                    ].map(s => (
                      <div key={s.label} className="p-3 rounded-xl bg-slate-50 border border-slate-100">
                        <div className="font-bold text-slate-800 text-sm">{s.value}</div>
                        <div className="text-[10px] text-slate-400 mt-0.5">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {!owner.verified && (
                    <div className="flex gap-2 shrink-0 w-full lg:w-auto">
                      <button onClick={() => verify(owner._id, 'verified')} className="flex-1 lg:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-emerald-600 bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 transition-colors cursor-pointer">
                        <CheckCircle size={15} /> Approve
                      </button>
                      <button onClick={() => verify(owner._id, 'rejected')} className="flex-1 lg:flex-initial flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 hover:bg-rose-100 transition-colors cursor-pointer">
                        <XCircle size={15} /> Reject
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </DashboardLayout>
  );
}
