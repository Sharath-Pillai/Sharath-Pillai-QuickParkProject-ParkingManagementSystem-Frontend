import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { 
  MapPin, Star, Shield, Car, ArrowLeft, 
  Calendar, Clock, ShieldAlert, Award
} from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import { parkingSlotsAPI, bookingsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { CardSkeleton } from '../../components/common/Skeleton.jsx';

const amenityIcons = {
  'CCTV': '📹',
  '24/7 Security': '👮',
  'EV Charger': '⚡',
  'EV Charging': '⚡',
  'Covered': '🚗',
  'Covered Parking': '🚗',
  'Valet Service': '🤵',
  'Car Wash': '🧽',
  'Handicap Access': '♿',
  'Lighting': '💡',
  '24/7 Open': '🕒',
  'Guarded': '👮'
};

export default function ParkingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();
  const toast = useToast();

  const [space, setSpace] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePhoto, setActivePhoto] = useState(0);
  const [vehicleType, setVehicleType] = useState('4-wheeler');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [bookingDate, setBookingDate] = useState(new Date().toISOString().split('T')[0]);
  const [startTime, setStartTime] = useState('10:00');
  const [duration, setDuration] = useState(2);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  // Review Form States
  const [userRating, setUserRating] = useState(5);
  const [userComment, setUserComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    parkingSlotsAPI.getById(id)
      .then(res => {
        if (res && !res.error) {
          setSpace(res);
          if (res.vehicleTypes && res.vehicleTypes.length > 0) {
            setVehicleType(res.vehicleTypes[0]);
          }
        } else {
          toast.error("Parking space not found.");
        }
      })
      .catch(err => {
        console.error(err);
        toast.error("Failed to load parking spot details.");
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <DashboardLayout>
        <CardSkeleton />
      </DashboardLayout>
    );
  }

  if (!space) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-slate-500">Parking space details could not be loaded.</p>
          <Link to="/user/search" className="btn-primary mt-4 inline-block">Back to search</Link>
        </div>
      </DashboardLayout>
    );
  }

  // Generate interactive slots dynamically based on space.totalSlots
  const generatedSlots = [];
  const rows = ['A', 'B', 'C', 'D', 'E'];
  for (let i = 0; i < space.totalSlots; i++) {
    const row = rows[Math.floor(i / 6)] || 'X';
    const num = (i % 6) + 1;
    const slotId = `${row}${num}`;
    // Simulate some occupied slots deterministically
    const isOccupied = (i % 3 === 0) && (i < space.totalSlots - 2); 
    generatedSlots.push({
      id: slotId,
      row,
      status: isOccupied ? 'occupied' : 'available'
    });
  }

  // Pricing calculations
  const subtotal = space.pricePerHour * duration;
  const platformFee = 15;
  const tax = Math.round(subtotal * 0.18);
  const totalAmount = subtotal + platformFee + tax;

  const handleSlotSelect = (slot) => {
    if (slot.status === 'occupied') return;
    setSelectedSlot(slot.id === selectedSlot ? null : slot.id);
  };

  const handleBookingSubmit = async (e) => {
    e.preventDefault();
    if (!vehicleNumber.trim()) {
      toast.warning('Please enter your vehicle registration number.');
      return;
    }
    if (!selectedSlot) {
      toast.warning('Please select a parking slot.');
      return;
    }

    setSubmitting(true);
    try {
      // Calculate start and end ISO dates
      const startDateTime = new Date(`${bookingDate}T${startTime}:00`);
      const endDateTime = new Date(startDateTime.getTime() + duration * 60 * 60 * 1000);

      const payload = {
        parkingSlotId: space._id,
        slotNumber: selectedSlot,
        vehicleRegNumber: vehicleNumber.toUpperCase().trim(),
        vehicleType,
        startDate: startDateTime.toISOString(),
        endDate: endDateTime.toISOString(),
        hours: duration
      };

      const response = await bookingsAPI.create(payload, token);
      if (response && response._id && !response.error) {
        toast.success("Pending booking created! Redirecting to checkout...");
        
        // Redirect to booking checkout passing variables
        navigate(`/user/booking/${response._id}`, {
          state: {
            bookingId: response._id,
            parkingName: space.name,
            parkingAddress: space.location.address,
            hourlyRate: space.pricePerHour,
            vehicleType,
            vehicleNumber: vehicleNumber.toUpperCase().trim(),
            bookingDate,
            startTime,
            duration,
            selectedSlot,
            subtotal,
            platformFee,
            tax,
            totalAmount
          }
        });
      } else {
        toast.error(response?.error || "Failed to create booking session.");
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "An error occurred while creating booking.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!userComment.trim()) {
      toast.warning("Please type a comment before submitting.");
      return;
    }

    setSubmittingReview(true);
    try {
      const res = await parkingSlotsAPI.addReview(space._id, { rating: userRating, comment: userComment }, token);
      if (res && res.success) {
        toast.success("Review added successfully!");
        setSpace(res.slot);
        setUserComment("");
      } else {
        toast.error(res?.error || "Could not submit review.");
      }
    } catch (err) {
      toast.error(err.message || "Failed to add review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>{space.name}</h1>
          <div className="flex items-center gap-3 text-xs mt-1 text-slate-400">
            <span className="flex items-center gap-1"><MapPin size={12} /> {space.location?.address}, {space.location?.city}</span>
            <span>•</span>
            <span className="font-semibold text-indigo-600">₹{space.pricePerHour}/hr</span>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Left column: Info & Slot layout */}
        <div className="lg:col-span-2 space-y-6">
          {/* Photo Gallery */}
          <div className="glass-card overflow-hidden p-0 rounded-3xl bg-slate-100" style={{ height: '360px', position: 'relative' }}>
            <img 
              src={space.photos?.[activePhoto] || "https://images.unsplash.com/photo-1506521788701-1e13a4e33c67?w=1000&auto=format&fit=crop"} 
              alt={space.name} 
              className="w-full h-full object-cover"
            />
            {space.photos && space.photos.length > 1 && (
              <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {space.photos.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => setActivePhoto(i)}
                    className={`w-3 h-3 rounded-full transition-all cursor-pointer ${
                      activePhoto === i ? 'bg-indigo-600 scale-125' : 'bg-white/60 hover:bg-white'
                    }`}
                  />
                ))}
              </div>
            )}
            <div className="absolute top-4 left-4 bg-indigo-600/90 text-white font-bold text-xs px-3 py-1 rounded-full">
              ₹{space.pricePerHour}/hr
            </div>
            {space.autoApprove && (
              <div className="absolute top-4 right-4 bg-emerald-600/90 text-white font-bold text-xs px-3 py-1 rounded-full">
                ⚡ Instant Book
              </div>
            )}
          </div>

          {/* Quick info section */}
          <div className="glass-card p-6 md:p-8 bg-white border border-slate-100 rounded-3xl shadow-sm">
            <h2 className="text-xl font-bold mb-4 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Overview</h2>
            <p className="text-sm text-slate-500 mb-6 leading-relaxed">{space.description || "Secure, professional parking space offering quick arrivals, exits, and verified security."}</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 rounded-2xl text-center bg-slate-50 border border-slate-100">
                <div className="text-xl font-bold text-slate-800 mb-1">{space.rating || "New"} ★</div>
                <div className="text-xs text-slate-400">{space.totalReviews || 0} Reviews</div>
              </div>
              <div className="p-4 rounded-2xl text-center bg-slate-50 border border-slate-100">
                <div className="text-xl font-bold text-slate-800 mb-1">{space.availableSlots}</div>
                <div className="text-xs text-slate-400">Slots Available</div>
              </div>
              <div className="p-4 rounded-2xl text-center bg-slate-50 border border-slate-100">
                <div className="text-xl font-bold text-slate-800 mb-1">₹{space.pricePerDay || space.pricePerHour * 8}</div>
                <div className="text-xs text-slate-400">Daily Cap Rate</div>
              </div>
              <div className="p-4 rounded-2xl text-center bg-slate-50 border border-slate-100">
                <div className="text-xl font-bold text-emerald-600 mb-1">Verified</div>
                <div className="text-xs flex items-center justify-center gap-1 text-emerald-600">
                  <Award size={12} /> Partner
                </div>
              </div>
            </div>

            <h3 className="font-bold text-xs uppercase tracking-wider mt-6 mb-3 text-slate-400">Amenities</h3>
            <div className="flex flex-wrap gap-2">
              {space.amenities && space.amenities.length > 0 ? (
                space.amenities.map(a => (
                  <div 
                    key={a} 
                    className="px-3.5 py-2 rounded-xl text-xs flex items-center gap-2 bg-indigo-50/50 border border-indigo-100 text-indigo-800 font-semibold"
                  >
                    <span>{amenityIcons[a] || '✨'}</span>
                    <span>{a}</span>
                  </div>
                ))
              ) : (
                <span className="text-slate-400 text-xs">No specific amenities configured.</span>
              )}
            </div>
          </div>

          {/* Interactive Slot Selector */}
          <div className="glass-card p-6 md:p-8 bg-white border border-slate-100 rounded-3xl shadow-sm">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <div>
                <h2 className="text-xl font-bold text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Select Parking Slot</h2>
                <p className="text-xs text-slate-400">Choose an available spot below</p>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <div className="w-3 h-3 rounded bg-slate-50 border border-slate-200" /> Available
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <div className="w-3 h-3 rounded bg-rose-100 border border-rose-200" /> Occupied
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                  <div className="w-3 h-3 rounded bg-indigo-600" /> Selected
                </div>
              </div>
            </div>

            {/* Layout Grid */}
            <div className="p-3 sm:p-6 rounded-2xl flex flex-col items-center gap-4 sm:gap-8 bg-slate-50/60 border border-slate-100">
              <div className="w-full text-center py-1.5 text-[10px] tracking-widest uppercase font-bold bg-slate-100 text-slate-400 rounded-lg">
                🚧 ENTRY / EXIT 🚧
              </div>
              
              <div className="grid grid-cols-6 gap-1.5 sm:gap-3 w-full max-w-lg">
                {generatedSlots.map((slot) => {
                  const isSelected = selectedSlot === slot.id;
                  const occupied = slot.status === 'occupied';
                  return (
                    <button
                      key={slot.id}
                      type="button"
                      onClick={() => handleSlotSelect(slot)}
                      className={`aspect-square flex flex-col items-center justify-center rounded-xl border transition-all cursor-pointer ${
                        isSelected 
                          ? 'bg-indigo-600 border-indigo-700 text-white shadow-md' 
                          : occupied 
                            ? 'bg-rose-50 border-rose-100 text-rose-500 cursor-not-allowed' 
                            : 'bg-white border-slate-200 text-slate-600 hover:border-indigo-400'
                      }`}
                      disabled={occupied}
                    >
                      <span className="font-bold text-xs">{slot.id}</span>
                      <Car 
                        size={14} 
                        className={`mt-1 ${
                          isSelected ? 'text-white' : occupied ? 'text-rose-400' : 'text-slate-300'
                        }`} 
                      />
                    </button>
                  );
                })}
              </div>

              <div className="w-full border-t border-slate-100 border-dashed" />

              <div className="text-xs text-slate-500 font-semibold">
                {selectedSlot ? (
                  <span>Selected Slot: <strong className="text-indigo-600">{selectedSlot}</strong></span>
                ) : (
                  <span>Select an available spot above to assign your slot space.</span>
                )}
              </div>
            </div>
          </div>

          {/* Reviews List & Submission */}
          <div className="glass-card p-6 md:p-8 bg-white border border-slate-100 rounded-3xl shadow-sm space-y-6">
            <h2 className="text-xl font-bold text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>User Reviews</h2>
            
            {/* Review Form */}
            <form onSubmit={handleReviewSubmit} className="space-y-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <h3 className="text-sm font-bold text-slate-700">Write a Review</h3>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Rating</label>
                <div className="flex gap-1.5">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      type="button"
                      key={val}
                      onClick={() => setUserRating(val)}
                      className="cursor-pointer focus:outline-none"
                    >
                      <Star
                        size={20}
                        className={val <= userRating ? "fill-amber-400 text-amber-400" : "text-slate-300"}
                      />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Comment</label>
                <textarea
                  value={userComment}
                  onChange={e => setUserComment(e.target.value)}
                  placeholder="Share your experience parking here..."
                  className="w-full p-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white text-sm"
                  rows="3"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={submittingReview}
                className="btn-primary p-2 px-4 rounded-xl text-xs font-semibold cursor-pointer"
              >
                {submittingReview ? "Submitting..." : "Submit Review"}
              </button>
            </form>

            <div className="space-y-4">
              {space.reviews && space.reviews.length > 0 ? (
                space.reviews.map((r, i) => (
                  <div key={i} className="pb-4 border-b border-slate-100 last:border-b-0 space-y-1">
                    <div className="flex items-center justify-between">
                      <div className="font-bold text-sm text-slate-800">{r.userName || "Driver"}</div>
                      <div className="flex items-center text-xs text-amber-500 font-semibold gap-0.5">
                        <Star size={12} className="fill-amber-500 text-amber-500" />
                        {r.rating}
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 leading-relaxed">{r.comment}</p>
                    <div className="text-[10px] text-slate-400">{new Date(r.createdAt || Date.now()).toLocaleDateString()}</div>
                  </div>
                ))
              ) : (
                <p className="text-slate-400 text-xs">No reviews listed yet. Be the first to park and write one!</p>
              )}
            </div>
          </div>
        </div>

        {/* Right column: Booking form & summary */}
        <div>
          <div className="glass-card p-6 bg-white border border-slate-100 rounded-3xl shadow-sm sticky top-24">
            <h2 className="text-xl font-bold mb-4 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Book Parking</h2>

            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Vehicle Type</label>
                <div className="flex gap-2">
                  {space.vehicleTypes && space.vehicleTypes.map(t => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setVehicleType(t)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-semibold capitalize border transition-all cursor-pointer ${
                        vehicleType === t 
                          ? 'bg-indigo-50 border-indigo-500 text-indigo-700 font-bold' 
                          : 'bg-white border-slate-200 text-slate-500'
                      }`}
                    >
                      {t === '2-wheeler' ? '🏍️' : '🚗'} {t.replace('-', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Vehicle Registration Number</label>
                <input 
                  type="text" 
                  value={vehicleNumber}
                  onChange={e => setVehicleNumber(e.target.value)}
                  placeholder="e.g. KA-03-MY-9999" 
                  className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-semibold" 
                  style={{ textTransform: 'uppercase' }}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Select Date</label>
                  <input 
                    type="date" 
                    value={bookingDate}
                    onChange={e => setBookingDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none text-xs" 
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-500 block mb-1">Start Time</label>
                  <select 
                    value={startTime}
                    onChange={e => setStartTime(e.target.value)}
                    className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none bg-white text-xs"
                    required
                  >
                    {Array.from({ length: 24 }).map((_, i) => {
                      const h = String(i).padStart(2, '0');
                      return (
                        <React.Fragment key={h}>
                          <option value={`${h}:00`}>{`${h}:00`}</option>
                          <option value={`${h}:30`}>{`${h}:30`}</option>
                        </React.Fragment>
                      );
                    })}
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-500 block mb-1">Duration: {duration} Hours</label>
                <input 
                  type="range" 
                  min="1" 
                  max="24" 
                  value={duration} 
                  onChange={e => setDuration(Number(e.target.value))}
                  className="w-full h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600" 
                />
              </div>

              {/* Price calculations breakdown */}
              <div className="p-4 rounded-2xl space-y-2 mt-4 bg-slate-50 border border-slate-100">
                <div className="flex justify-between text-xs text-slate-500 font-semibold">
                  <span>Rate:</span>
                  <span className="text-slate-800">₹{space.pricePerHour}/hr</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 font-semibold">
                  <span>Duration:</span>
                  <span className="text-slate-800">{duration} hrs</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 font-semibold">
                  <span>Subtotal:</span>
                  <span className="text-slate-800">₹{subtotal}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 font-semibold">
                  <span>Platform Fee:</span>
                  <span className="text-slate-800">₹{platformFee}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-500 font-semibold">
                  <span>GST (18%):</span>
                  <span className="text-slate-800">₹{tax}</span>
                </div>
                <div className="border-t border-slate-200 pt-2 mt-2 flex justify-between text-sm font-bold">
                  <span className="text-slate-700">Total amount:</span>
                  <span className="text-indigo-600 text-base">₹{totalAmount}</span>
                </div>
              </div>

              <button 
                type="submit" 
                disabled={submitting}
                className="btn-primary w-full flex items-center justify-center gap-2 p-3 rounded-xl font-bold cursor-pointer"
              >
                {submitting ? "Booking spot..." : "Proceed to Checkout"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
