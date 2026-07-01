import  { useState, useEffect } from 'react';
import { 
  Calendar, MapPin, Car, Clock, Search, 
  QrCode, Trash2, FileText, Star, X, Printer
} from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { bookingsAPI, parkingSlotsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { ListSkeleton } from '../../components/common/Skeleton.jsx';

export default function MyBookings() {
  const { token } = useAuth();
  const toast = useToast();

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  
  // Interactive Modals State
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showQrModal, setShowQrModal] = useState(false);
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  
  // Review inputs
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [cancellingBooking, setCancellingBooking] = useState(false);

  // Load Bookings from Backend API
  const fetchBookings = () => {
    if (!token) return;
    setLoading(true);
    bookingsAPI.getUserBookings(token)
      .then(res => {
        if (Array.isArray(res)) {
          setBookings(res);
        } else {
          setBookings([]);
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load your bookings.");
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchBookings();
  }, [token]);

  // Cancel booking handler
  const handleCancelBooking = async () => {
    if (!selectedBooking) return;
    
    setCancellingBooking(true);
    try {
      const res = await bookingsAPI.cancel(selectedBooking._id, token);
      if (res && !res.error) {
        toast.success("Booking cancelled successfully.");
        fetchBookings();
        setShowCancelModal(false);
        setSelectedBooking(null);
      } else {
        toast.error(res?.error || "Failed to cancel booking.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to cancel reservation.");
    } finally {
      setCancellingBooking(false);
    }
  };

  // Submit rating handler
  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!selectedBooking || !selectedBooking.parkingSlot?._id) {
      toast.warning("Cannot submit review. Parking space details missing.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await parkingSlotsAPI.addReview(
        selectedBooking.parkingSlot._id, 
        { rating, comment }, 
        token
      );
      if (res && res.success) {
        toast.success("Thank you for your feedback!");
        setShowReviewModal(false);
        setComment('');
        setSelectedBooking(null);
      } else {
        toast.error(res?.error || "Could not add review.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  // Client-side Filters
  const filtered = bookings.filter(b => {
    const spaceName = b.parkingSlot?.name || "Parking Space";
    const matchSearch = spaceName.toLowerCase().includes(search.toLowerCase()) || 
      b._id.toLowerCase().includes(search.toLowerCase());
    
    if (filter === 'upcoming') {
      return matchSearch && (b.status === 'confirmed' || b.status === 'pending');
    }
    if (filter === 'completed') {
      return matchSearch && b.status === 'completed';
    }
    if (filter === 'cancelled') {
      return matchSearch && b.status === 'cancelled';
    }
    
    return matchSearch;
  });

  const statusColors = {
    confirmed: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    completed: 'bg-indigo-100 text-indigo-700',
    cancelled: 'bg-rose-100 text-rose-700'
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>My Bookings</h1>
          <p className="text-sm mt-1 text-slate-500 font-medium">Manage and view your parking tickets</p>
        </div>
      </div>

      {/* Search and Navigation Tabs */}
      <div className="glass-card p-5 bg-white border border-slate-100 rounded-3xl shadow-sm mb-6 flex flex-wrap gap-4 items-center justify-between">
        <div className="relative flex-1 min-w-60">
          <Search size={15} className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text" 
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search booking ID or parking space..." 
            className="input-field w-full p-3 pl-12 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm" 
          />
        </div>

        <div className="flex gap-2 flex-wrap">
          {['all', 'upcoming', 'completed', 'cancelled'].map(tab => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold capitalize transition-all cursor-pointer ${
                filter === tab 
                  ? 'bg-indigo-600 text-white shadow-sm' 
                  : 'bg-white text-slate-500 hover:bg-slate-50 border border-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings List */}
      {loading ? (
        <ListSkeleton count={3} />
      ) : filtered.length === 0 ? (
        <div className="glass bg-white border border-slate-100 p-12 text-center rounded-3xl col-span-full">
          <Calendar size={40} className="text-slate-300 mx-auto mb-3" />
          <h3 className="font-semibold text-slate-700 mb-1">No bookings found</h3>
          <p className="text-sm text-slate-400">You do not have any bookings listed in this tab.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((b) => {
            const spaceName = b.parkingSlot?.name || "Parking Space";
            const spaceAddress = b.parkingSlot?.location?.address || "Verified Spot";
            const amount = b.totalPrice || 0;
            const isCancelable = b.status === 'confirmed' || b.status === 'pending';
            const isCompleted = b.status === 'completed';
            
            return (
              <div
                key={b._id}
                className="parking-card bg-white border border-slate-100 p-5 rounded-3xl shadow-sm flex flex-col justify-between"
                style={{ minHeight: '260px' }}
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[10px] text-slate-400 font-bold tracking-wider uppercase">ID: {b._id.substring(18)}</span>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full capitalize ${statusColors[b.status] || 'bg-slate-100 text-slate-700'}`}>{b.status}</span>
                  </div>
                  
                  <h3 className="font-bold text-base text-slate-800 truncate mb-1">{spaceName}</h3>
                  <div className="flex items-center gap-1 text-xs mb-4 text-slate-400">
                    <MapPin size={11} className="shrink-0" /> <span className="truncate">{spaceAddress}</span>
                  </div>

                  <div className="space-y-2 text-xs font-semibold text-slate-500">
                    <div className="flex items-center gap-2">
                      <Calendar size={12} className="text-slate-400" />
                      <span>
                        {new Date(b.startDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={12} className="text-slate-400" />
                      <span>
                        {new Date(b.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({b.hours} hrs)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Car size={12} className="text-slate-400" />
                      <span>Slot: <strong className="text-indigo-600 font-bold">{b.slotNumber || 'TBD'}</strong> ({b.vehicleRegNumber})</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-4 mt-4 flex items-center justify-between">
                  <span className="text-sm font-bold text-indigo-600">₹{amount}</span>
                  
                  <div className="flex gap-2">
                    {b.status === 'confirmed' && (
                      <button 
                        onClick={() => { setSelectedBooking(b); setShowQrModal(true); }}
                        className="p-2 px-3 rounded-xl text-xs font-semibold flex items-center gap-1 bg-indigo-50 border border-indigo-100 text-indigo-600 hover:bg-indigo-100 transition-colors cursor-pointer"
                        title="View Entry Ticket"
                      >
                        <QrCode size={14} /> Ticket
                      </button>
                    )}
                    
                    <button 
                      onClick={() => { setSelectedBooking(b); setShowReceiptModal(true); }}
                      className="p-2 px-3 rounded-xl text-xs font-semibold flex items-center gap-1 bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                      title="Invoice / Receipt"
                    >
                      <FileText size={14} /> Receipt
                    </button>

                    {isCancelable && (
                      <button 
                        onClick={() => { setSelectedBooking(b); setShowCancelModal(true); }}
                        className="p-2 rounded-xl border border-rose-200 text-rose-500 bg-rose-50/50 hover:bg-rose-100 transition-colors cursor-pointer"
                        title="Cancel Booking"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}

                    {isCompleted && (
                      <button 
                        onClick={() => { setSelectedBooking(b); setShowReviewModal(true); }}
                        className="p-2 rounded-xl border border-amber-200 text-amber-500 bg-amber-50/50 hover:bg-amber-100 transition-colors cursor-pointer"
                        title="Rate Experience"
                      >
                        <Star size={14} />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL 1: QR Ticket Modal */}
      {showQrModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="glass bg-white p-6 max-w-sm w-full text-center relative rounded-3xl border border-slate-100/50 shadow-2xl">
            <button 
              onClick={() => { setShowQrModal(false); setSelectedBooking(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold mb-1 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>QuickPark QR Entry</h3>
            <p className="text-xs text-slate-400 mb-6 font-semibold">Scan at slot entry barrier gate</p>

            <div className="p-4 bg-white border border-slate-200 rounded-2xl w-48 h-48 mx-auto mb-6 flex flex-col items-center justify-center shadow-md">
              <QrCode size={160} color="#000000" />
              <span className="text-[8px] text-slate-400 font-bold tracking-widest mt-1 uppercase">{selectedBooking._id}</span>
            </div>

            <div className="text-left bg-slate-50 p-4 rounded-xl space-y-2 mb-4 text-xs font-semibold text-slate-500">
              <div className="flex justify-between">
                <span>Space:</span>
                <span className="text-slate-800">{selectedBooking.parkingSlot?.name || "Verified Parking Spot"}</span>
              </div>
              <div className="flex justify-between">
                <span>Slot Allocated:</span>
                <span className="text-emerald-600 font-bold text-sm">{selectedBooking.slotNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Vehicle:</span>
                <span className="text-slate-800">{selectedBooking.vehicleRegNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>Valid Period:</span>
                <span className="text-slate-800">
                  {new Date(selectedBooking.startDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})} - {new Date(selectedBooking.endDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                </span>
              </div>
            </div>

            <div className="text-[10px] text-indigo-700 bg-indigo-50 p-2.5 rounded-lg font-medium">
              ⚠️ QR Entry remains active for the duration period.
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Receipt Modal */}
      {showReceiptModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="glass bg-white p-6 max-w-md w-full relative rounded-3xl border border-slate-100/50 shadow-2xl">
            <button 
              onClick={() => { setShowReceiptModal(false); setSelectedBooking(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={18} />
            </button>

            <div className="flex justify-between items-center border-b border-slate-100 pb-4 mb-4">
              <div>
                <h3 className="text-lg font-bold text-indigo-600 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>QuickPark Invoice</h3>
                <p className="text-[9px] text-slate-400 font-bold tracking-wider mt-0.5 uppercase">ID: {selectedBooking._id}</p>
              </div>
              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                selectedBooking.paymentStatus === "completed" ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"
              }`}>{selectedBooking.paymentStatus}</span>
            </div>

            <div className="space-y-4 text-xs font-semibold text-slate-500">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="text-slate-400 block font-normal mb-0.5">Payment Method:</span>
                  <span className="text-slate-700 uppercase">{selectedBooking.paymentMethod || "UPI"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-normal mb-0.5">Transaction ID:</span>
                  <span className="text-slate-700 uppercase font-mono">{selectedBooking.paymentId || "PAY_PENDING"}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-normal mb-0.5">Transaction Date:</span>
                  <span className="text-slate-700">{new Date(selectedBooking.createdAt).toLocaleDateString()}</span>
                </div>
                <div>
                  <span className="text-slate-400 block font-normal mb-0.5">Allocated Spot Slot:</span>
                  <span className="text-emerald-600">{selectedBooking.slotNumber}</span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-xl p-4 mt-2 border border-slate-100">
                <div className="flex justify-between font-bold border-b border-slate-200 pb-2 mb-2 text-slate-700">
                  <span>Description</span>
                  <span>Total</span>
                </div>
                <div className="space-y-1.5 font-semibold text-slate-500">
                  <div className="flex justify-between">
                    <span>{selectedBooking.parkingSlot?.name || "Parking Space"} ({selectedBooking.hours} hrs)</span>
                    <span className="text-slate-800">₹{selectedBooking.totalPrice}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Booking Fee</span>
                    <span className="text-slate-800">₹15.00</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GST Tax (18%)</span>
                    <span className="text-slate-800">₹{Math.round(selectedBooking.totalPrice * 0.18)}</span>
                  </div>
                </div>
                <div className="border-t border-slate-200 pt-2 mt-4 flex justify-between font-bold text-sm text-slate-800">
                  <span>Total Paid</span>
                  <span className="text-indigo-600">₹{selectedBooking.totalPrice + 15 + Math.round(selectedBooking.totalPrice * 0.18)}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button 
                onClick={() => window.print()}
                className="btn-secondary flex-1 flex items-center justify-center gap-2 rounded-xl p-2.5 cursor-pointer text-xs"
              >
                <Printer size={14} /> Print Receipt
              </button>
              <button 
                onClick={() => { setShowReceiptModal(false); setSelectedBooking(null); }}
                className="btn-primary flex-1 rounded-xl p-2.5 cursor-pointer text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Cancel Booking Modal */}
      {showCancelModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="glass bg-white p-6 max-w-sm w-full text-center relative rounded-3xl border border-slate-100/50 shadow-2xl">
            <h3 className="text-xl font-bold mb-2 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Cancel Reservation?</h3>
            <p className="text-xs text-slate-400 mb-6 leading-relaxed">
              Are you sure you want to cancel booking <strong className="text-slate-700">{selectedBooking._id.substring(18)}</strong>? If confirmed, slot <strong className="text-slate-700">{selectedBooking.slotNumber}</strong> will release immediately.
            </p>

            <div className="flex gap-3">
              <button 
                onClick={() => { setShowCancelModal(false); setSelectedBooking(null); }}
                className="btn-secondary flex-1 rounded-xl p-2.5 cursor-pointer text-xs"
              >
                Keep Booking
              </button>
              <button 
                onClick={handleCancelBooking}
                disabled={cancellingBooking}
                className="flex-1 bg-rose-600 hover:bg-rose-700 text-white font-semibold rounded-xl p-2.5 cursor-pointer text-xs text-center border-none"
              >
                {cancellingBooking ? "Cancelling..." : "Cancel Booking"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Review / Rate Modal */}
      {showReviewModal && selectedBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.8)', backdropFilter: 'blur(6px)' }}>
          <div className="glass bg-white p-6 max-w-sm w-full relative rounded-3xl border border-slate-100/50 shadow-2xl">
            <button 
              onClick={() => { setShowReviewModal(false); setSelectedBooking(null); }}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X size={18} />
            </button>

            <h3 className="text-xl font-bold mb-2 text-center text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Rate Experience</h3>
            <p className="text-xs text-slate-400 text-center mb-6">How was your parking experience?</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="flex justify-center gap-2 mb-4">
                {[1, 2, 3, 4, 5].map(star => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setRating(star)}
                    className="focus:outline-none cursor-pointer"
                  >
                    <Star 
                      size={28} 
                      fill={star <= rating ? "#f59e0b" : "none"} 
                      className={star <= rating ? "text-amber-400" : "text-slate-300"} 
                    />
                  </button>
                ))}
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Write your feedback</label>
                <textarea 
                  value={comment}
                  onChange={e => setComment(e.target.value)}
                  rows="3" 
                  placeholder="Describe cleanliness, safety, lighting..." 
                  className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-xs"
                  style={{ resize: 'none' }}
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={submittingReview}
                className="btn-primary w-full rounded-xl p-2.5 font-bold cursor-pointer"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
