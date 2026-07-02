import  { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { parkingSlotsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

const DAYS = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];

export default function AvailabilityCalendar() {
  const { token } = useAuth();
  const toast = useToast();

  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());
  const [spaces, setSpaces] = useState([]);
  const [selectedSpaceId, setSelectedSpaceId] = useState('');
  const [spaceDetail, setSpaceDetail] = useState(null);
  const [blocked, setBlocked] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const [showModal, setShowModal] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [reason, setReason] = useState('');
  const [blocking, setBlocking] = useState(false);

  // 1. Fetch Owner's Spaces on mount
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    parkingSlotsAPI.getOwnerSlots(token)
      .then(res => {
        if (Array.isArray(res)) {
          setSpaces(res);
          const approved = res.filter(s => s.status === 'approved');
          if (approved.length > 0) {
            setSelectedSpaceId(approved[0]._id);
          } else if (res.length > 0) {
            setSelectedSpaceId(res[0]._id);
          }
        }
      })
      .catch(err => console.error("Error loading owner spaces:", err))
      .finally(() => setLoading(false));
  }, [token]);

  // 2. Fetch specific space details when selectedSpaceId changes
  useEffect(() => {
    if (!selectedSpaceId) {
      setSpaceDetail(null);
      setBlocked([]);
      return;
    }

    parkingSlotsAPI.getById(selectedSpaceId)
      .then(res => {
        if (res && !res.error) {
          setSpaceDetail(res);
          const dates = Array.isArray(res.blockedDates) 
            ? res.blockedDates.map(d => new Date(d).toISOString().split('T')[0])
            : [];
          setBlocked(dates);
        }
      })
      .catch(err => console.error("Error fetching space details:", err));
  }, [selectedSpaceId]);

  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month+1, 0).getDate();

  const prevMonth = () => { 
    if (month === 0) {
      setMonth(11);
      setYear(y => y - 1);
    } else {
      setMonth(m => m - 1); 
    }
  };
  
  const nextMonth = () => { 
    if (month === 11) {
      setMonth(0);
      setYear(y => y + 1);
    } else {
      setMonth(m => m + 1); 
    }
  };

  const dateStr = (d) => `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
  const isBlocked = (d) => blocked.includes(dateStr(d));
  const isPast = (d) => new Date(dateStr(d)) < new Date(today.toDateString());

  const handleDayClick = (d) => {
    if (isPast(d) || !selectedSpaceId) return;
    const ds = dateStr(d);
    
    if (blocked.includes(ds)) {
      // Toggle block/unblock (Currently unblocking locally is updated or sent, but to keep simple we block new dates)
      toast.info("Date is already blocked. Update space details to remove.");
      return;
    }
    
    setSelectedDate(ds);
    setShowModal(true);
  };

  const confirmBlock = async () => {
    if (!selectedDate || !selectedSpaceId) return;
    setBlocking(true);
    
    try {
      // Create date object
      const dateToBlock = new Date(selectedDate);
      const res = await parkingSlotsAPI.blockDates(selectedSpaceId, [dateToBlock], token);
      
      if (res && !res.error) {
        toast.success("Date blocked successfully!");
        setBlocked(prev => [...prev, selectedDate]);
      } else {
        toast.error(res?.error || "Failed to block date.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit blocked date.");
    } finally {
      setBlocking(false);
      setShowModal(false);
      setReason('');
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Availability Calendar</h1>
          <p className="text-sm mt-1 text-slate-500 font-semibold">Select spaces and block dates for maintenance or private events</p>
        </div>
        <div className="flex items-center gap-4 flex-wrap">
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
            <div className="w-3 h-3 rounded bg-rose-100 border border-rose-200" /> Blocked
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold">
            <div className="w-3 h-3 rounded bg-slate-50 border border-slate-200" /> Available
          </div>
        </div>
      </div>

      {loading ? (
        <Skeleton variant="rect" className="w-full h-96" />
      ) : spaces.length === 0 ? (
        <div className="glass bg-white p-12 border border-slate-100 rounded-3xl text-center">
          <p className="text-slate-400 text-sm">Please register at least one parking space listing to manage availability calendars.</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Space Selector & Info */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
              <label className="text-xs font-bold text-slate-500 block mb-2">Choose Parking Space</label>
              <select 
                value={selectedSpaceId}
                onChange={e => setSelectedSpaceId(e.target.value)}
                className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white font-semibold text-slate-700"
              >
                {spaces.map(s => (
                  <option key={s._id} value={s._id}>{s.name} ({s.status})</option>
                ))}
              </select>

              {spaceDetail && (
                <div className="mt-6 border-t border-slate-100 pt-6 space-y-3 font-semibold text-xs text-slate-500">
                  <div className="flex justify-between"><span>Slots capacity:</span><span className="text-slate-800">{spaceDetail.totalSlots} spots</span></div>
                  <div className="flex justify-between"><span>Operating Hours:</span><span className="text-slate-800">{spaceDetail.openingTime} - {spaceDetail.closingTime}</span></div>
                  <div className="flex justify-between"><span>Status:</span><span className="text-indigo-600 uppercase">{spaceDetail.status}</span></div>
                </div>
              )}
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="lg:col-span-2">
            <div className="glass bg-white border border-slate-100 p-6 md:p-8 rounded-3xl shadow-sm">
              {/* Month Nav */}
              <div className="flex items-center justify-between mb-6">
                <button onClick={prevMonth} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"><ChevronLeft size={18} /></button>
                <h2 className="text-xl font-bold text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>{MONTHS[month]} {year}</h2>
                <button onClick={nextMonth} className="p-2 rounded-xl border border-slate-200 hover:bg-slate-50 transition-colors cursor-pointer"><ChevronRight size={18} /></button>
              </div>

              {/* Day Headers */}
              <div className="grid grid-cols-7 mb-2">
                {DAYS.map(d => <div key={d} className="text-center text-xs font-bold py-2 text-slate-400">{d}</div>)}
              </div>

              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-2">
                {Array(firstDay).fill(null).map((_,i) => <div key={`e${i}`} />)}
                {Array.from({length:daysInMonth},(_,i)=>i+1).map(d => {
                  const blockedDay = isBlocked(d);
                  const past = isPast(d);
                  const isToday = d===today.getDate()&&month===today.getMonth()&&year===today.getFullYear();
                  
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => handleDayClick(d)}
                      disabled={past}
                      className={`aspect-square rounded-xl text-xs font-bold flex items-center justify-center border transition-all cursor-pointer ${
                        blockedDay
                          ? 'bg-rose-50 border-rose-100 text-rose-500'
                          : isToday
                            ? 'bg-indigo-600 border-indigo-700 text-white font-bold'
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400'
                      }`}
                      style={{
                        opacity: past ? 0.35 : 1,
                        cursor: past ? 'not-allowed' : 'pointer'
                      }}
                    >
                      {d}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Blocked Dates List */}
            {blocked.length > 0 && (
              <div className="glass bg-white border border-slate-100 p-6 mt-6 rounded-3xl shadow-sm">
                <h3 className="font-bold text-sm text-slate-700 mb-4">Blocked dates listed ({blocked.length})</h3>
                <div className="flex flex-wrap gap-2">
                  {blocked.sort().map(d => (
                    <div key={d} className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-100 text-xs font-bold text-rose-600">
                      <span>{d}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="glass bg-white p-6 md:p-8 rounded-3xl border border-slate-100/50 shadow-2xl w-full max-w-sm">
            <h3 className="font-bold text-lg text-slate-800 mb-2 font-outfit">Block {selectedDate}?</h3>
            <p className="text-xs text-slate-400 mb-4 font-semibold">This date will become unavailable for users searching for parking slots.</p>
            <div className="mb-5">
              <label className="text-xs font-bold text-slate-500 block mb-1">Reason (optional)</label>
              <input type="text" value={reason} onChange={e=>setReason(e.target.value)} className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" placeholder="e.g. Maintenance, private parking" />
            </div>
            <div className="flex gap-3">
              <button onClick={()=>setShowModal(false)} className="btn-secondary flex-1 rounded-xl p-2.5 cursor-pointer text-xs">Cancel</button>
              <button onClick={confirmBlock} disabled={blocking} className="flex-1 bg-rose-600 hover:bg-rose-700 border-none font-bold text-white rounded-xl p-2.5 cursor-pointer text-xs">
                {blocking ? "Blocking..." : "Block Date"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
