import React, { useState, useEffect } from 'react';
import { Search, UserX, UserCheck, Mail, Phone, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { adminAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

export default function ManageUsers() {
  const { token } = useAuth();
  const toast = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchUsers = () => {
    if (!token) return;
    setLoading(true);
    adminAPI.getUsers(token)
      .then(res => {
        if (Array.isArray(res)) {
          setUsers(res);
        } else {
          setUsers([]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load users directory.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchUsers();
  }, [token]);

  const toggle = async (id) => {
    try {
      const res = await adminAPI.toggleUserStatus(id, token);
      if (res && res.success) {
        toast.success(res.message || "User status updated.");
        fetchUsers();
      } else {
        toast.error(res?.error || "Status update failed.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to update status.");
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Are you sure you want to delete this user completely?")) return;
    try {
      const res = await adminAPI.deleteUser(id, token);
      if (res && res.success) {
        toast.success(res.message || "User deleted.");
        fetchUsers();
      } else {
        toast.error(res?.error || "Delete failed.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to delete user.");
    }
  };

  const filtered = users.filter(u =>
    u.name?.toLowerCase().includes(search.toLowerCase()) ||
    u.email?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Manage Users</h1>
        <p className="text-sm mt-1 text-slate-500 font-semibold">{filtered.length} registered users</p>
      </div>

      <div className="glass-card p-5 mb-6 bg-white border border-slate-100 rounded-3xl shadow-sm">
        <div className="relative w-full">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            value={search} 
            onChange={e => setSearch(e.target.value)} 
            placeholder="Search users by name or email..." 
            className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
          />
        </div>
      </div>

      <div className="glass-card bg-white border border-slate-100 rounded-3xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="p-6 space-y-4">
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
            <Skeleton variant="text" className="w-full h-8" />
          </div>
        ) : filtered.length === 0 ? (
          <p className="text-slate-400 text-sm text-center py-8">No users found.</p>
        ) : (
          <div className="table-responsive-wrapper">
            <table className="data-table w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 text-xs font-bold uppercase tracking-wider border-b border-slate-100">
                  <th className="p-4">User</th>
                  <th className="p-4">Contact</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs font-semibold">
                {filtered.map((u) => {
                  const initials = u.name ? u.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : 'US';
                  
                  return (
                    <tr key={u._id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <div className="avatar w-10 h-10 text-xs font-bold bg-indigo-50 text-indigo-700 rounded-full flex items-center justify-center shrink-0">{initials}</div>
                          <div>
                            <div className="font-bold text-slate-800 text-sm">{u.name}</div>
                            <div className="text-[10px] text-indigo-600 font-bold capitalize mt-0.5">{u.role}</div>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1.5 text-slate-600 mb-0.5"><Mail size={12} /> {u.email}</div>
                        {u.phone && <div className="flex items-center gap-1.5 text-slate-400 text-[10px]"><Phone size={12} /> {u.phone}</div>}
                      </td>
                      <td className="p-4 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          u.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                        }`}>{u.isActive ? 'Active' : 'Suspended'}</span>
                      </td>
                      <td className="p-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => toggle(u._id)}
                            className={`flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                              u.isActive 
                                ? 'bg-rose-50 border border-rose-200 hover:bg-rose-100 text-rose-600' 
                                : 'bg-emerald-50 border border-emerald-200 hover:bg-emerald-100 text-emerald-600'
                            }`}
                          >
                            {u.isActive ? <><UserX size={12} /> Suspend</> : <><UserCheck size={12} /> Activate</>}
                          </button>
                          {u.role !== 'admin' && (
                            <button
                              onClick={() => deleteUser(u._id)}
                              className="p-1.5 rounded-lg bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 border border-slate-200 hover:border-rose-200 transition-all cursor-pointer animate-none"
                              title="Delete Account"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

