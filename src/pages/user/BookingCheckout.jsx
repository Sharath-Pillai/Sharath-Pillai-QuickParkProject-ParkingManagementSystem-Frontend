import { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams, Link } from 'react-router-dom';
import {
  CreditCard, ShieldCheck, Wallet, ArrowLeft, CheckCircle,
  Lock, Smartphone, QrCode, Calendar, Clock, Car, Compass,
  Banknote, Loader2
} from 'lucide-react';
import DashboardLayout from '../../components/common/DashboardLayout.jsx';
import PaymentGatewayModal from '../../components/user/PaymentGatewayModal.jsx';
import { bookingsAPI } from '../../services/api.js';
import { useAuth } from '../../context/useAuth.jsx';
import { useToast } from '../../context/useToast.jsx';
import { Skeleton } from '../../components/common/Skeleton.jsx';

export default function BookingCheckout() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { token } = useAuth();
  const toast = useToast();

  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [processStep, setProcessStep] = useState(0);
  const [isSuccess, setIsSuccess] = useState(false);
  const [walletBalance, setWalletBalance] = useState(750);
  const [activeGatewayModal, setActiveGatewayModal] = useState(null); // 'stripe' | 'razorpay' | 'cod' | null
  const [codLoading, setCodLoading] = useState(false);

  const steps = [
    'Verifying checkout session with portal...',
    'Authorizing transaction securely...',
    'Confirming slot allocation...',
    'Generating QR Ticket & Invoice...'
  ];

  useEffect(() => {
    if (!id || !token) return;
    setLoading(true);
    bookingsAPI.getById(id, token)
      .then(res => {
        if (res && !res.error) {
          setBooking(res);
          if (res.status === 'confirmed') setIsSuccess(true);
        } else {
          toast.error('Booking session not found.');
        }
      })
      .catch(() => toast.error('Failed to load checkout details.'))
      .finally(() => setLoading(false));
  }, [id, token]);

  // â”€â”€ Helper: call confirm-payment API â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const confirmPaymentAPI = async (method, paymentId, gatewayOrderId) => {
    const res = await bookingsAPI.confirmPayment(id, { paymentMethod: method, paymentId, gatewayOrderId }, token);
    if (res && !res.error) {
      setBooking(res);
      setIsSuccess(true);
      toast.success('Booking confirmed successfully!');
    } else {
      toast.error(res?.error || 'Payment confirmation failed.');
    }
  };

  // â”€â”€ Gateway success callback (Stripe / Razorpay) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleGatewaySuccess = async ({ paymentId, gatewayOrderId, gateway }) => {
    setActiveGatewayModal(null);
    setIsProcessing(true);
    try {
      await confirmPaymentAPI(gateway, paymentId, gatewayOrderId);
    } catch (err) {
      toast.error(err.message || 'Payment confirmation failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  // â”€â”€ COD confirm â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleCODConfirm = async () => {
    setCodLoading(true);
    try {
      await confirmPaymentAPI('cod', null, null);
      setActiveGatewayModal(null);
    } catch (err) {
      toast.error(err.message || 'Booking confirmation failed.');
    } finally {
      setCodLoading(false);
    }
  };

  // â”€â”€ Inline payment handler (UPI / Card / Wallet) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleInlinePayment = async (e) => {
    e.preventDefault();
    if (paymentMethod === 'wallet' && walletBalance < totalAmount) {
      toast.error('Insufficient wallet balance.');
      return;
    }

    setIsProcessing(true);
    for (let i = 0; i < steps.length; i++) {
      setProcessStep(i);
      await new Promise(r => setTimeout(r, 600));
    }
    try {
      const paymentId = `PAY_${Math.floor(100000 + Math.random() * 900000)}`;
      await confirmPaymentAPI(paymentMethod, paymentId, null);
    } catch (err) {
      toast.error(err.message || 'An error occurred during payment processing.');
    } finally {
      setIsProcessing(false);
    }
  };

  // â”€â”€ Main Pay button handler â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handlePayClick = (e) => {
    if (paymentMethod === 'stripe' || paymentMethod === 'razorpay' || paymentMethod === 'cod') {
      e.preventDefault();
      setActiveGatewayModal(paymentMethod);
    }
    // For upi/card/wallet, form submit handles it
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="max-w-md mx-auto space-y-4">
          <Skeleton variant="text" className="w-1/2 h-8" />
          <Skeleton variant="rect" className="w-full h-48" />
        </div>
      </DashboardLayout>
    );
  }

  if (!booking) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-slate-500">Booking details not found or expired.</p>
          <Link to="/user/dashboard" className="btn-primary mt-4 inline-block">Back to dashboard</Link>
        </div>
      </DashboardLayout>
    );
  }

  const subtotal = booking.totalPrice;
  const platformFee = 15;
  const tax = Math.round(subtotal * 0.18);
  const totalAmount = subtotal + platformFee + tax;

  // Payment method config
  const PAYMENT_METHODS = [
    { id: 'upi',      label: 'UPI / QR',       icon: Smartphone,  badge: null,          desc: 'GPay, PhonePe, BHIM' },
    { id: 'card',     label: 'Credit/Debit',   icon: CreditCard,  badge: null,          desc: 'Visa, Mastercard, AMEX' },
    { id: 'wallet',   label: 'Wallet Pay',      icon: Wallet,      badge: null,          desc: `Bal: â‚¹${walletBalance}` },
    { id: 'cod',      label: 'Cash on Spot',   icon: Banknote,    badge: 'COD',         desc: 'Pay at parking spot', badgeColor: '#d97706', badgeBg: '#fef3c7' },
    { id: 'stripe',   label: 'Stripe',          icon: CreditCard,  badge: 'Intl.',       desc: 'Secure card payment', badgeColor: '#635BFF', badgeBg: '#ede9fe' },
    { id: 'razorpay', label: 'Razorpay',        icon: Smartphone,  badge: 'UPI+',        desc: 'UPI, Card, Netbanking', badgeColor: '#3395FF', badgeBg: '#dbeafe' },
  ];

  if (isSuccess) {
    return (
      <DashboardLayout>
        <div className="flex flex-col items-center justify-center min-h-125 text-center max-w-lg mx-auto p-4">
          <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-emerald-100 border border-emerald-300">
            <CheckCircle size={40} className="text-emerald-600" />
          </div>
          <h2 className="text-3xl font-bold mb-2 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Booking Confirmed!</h2>
          <p className="text-sm mb-6 text-slate-400">
            Your slot <strong className="text-slate-700">{booking.slotNumber}</strong> has been reserved at <strong className="text-slate-700">{booking.parkingSlot?.name || 'Verified Parking Spot'}</strong>.
          </p>

          {/* Payment method badge on success */}
          {booking.paymentMethod && (
            <div className="flex items-center gap-2 mb-4 text-xs font-semibold">
              <span className="px-3 py-1 rounded-full border" style={{
                background: booking.paymentMethod === 'cod' ? '#fef3c7' : booking.paymentMethod === 'stripe' ? '#ede9fe' : booking.paymentMethod === 'razorpay' ? '#dbeafe' : '#f0fdf4',
                color: booking.paymentMethod === 'cod' ? '#d97706' : booking.paymentMethod === 'stripe' ? '#635BFF' : booking.paymentMethod === 'razorpay' ? '#3395FF' : '#16a34a',
                borderColor: booking.paymentMethod === 'cod' ? '#fde68a' : booking.paymentMethod === 'stripe' ? '#ddd6fe' : booking.paymentMethod === 'razorpay' ? '#bfdbfe' : '#bbf7d0',
              }}>
                {booking.paymentMethod === 'cod' ? 'ðŸ’µ Cash on Delivery'
                  : booking.paymentMethod === 'stripe' ? 'ðŸ’³ Paid via Stripe'
                  : booking.paymentMethod === 'razorpay' ? 'âš¡ Paid via Razorpay'
                  : booking.paymentMethod === 'upi' ? 'ðŸ“± Paid via UPI'
                  : booking.paymentMethod === 'card' ? 'ðŸ’³ Paid via Card'
                  : 'ðŸ’° Paid via Wallet'}
              </span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${booking.paymentStatus === 'completed' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                {booking.paymentStatus === 'completed' ? 'Payment Received' : 'Pay at Spot'}
              </span>
            </div>
          )}

          <div className="glass bg-white border border-slate-100 p-6 mb-8 text-left space-y-3 w-full rounded-3xl shadow-sm">
            <div className="flex justify-between border-b border-slate-100 pb-2 mb-2">
              <span className="text-xs text-slate-400">Booking Ticket ID</span>
              <span className="text-xs font-bold text-slate-800 uppercase">{booking._id}</span>
            </div>
            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div>
                <span className="text-slate-400 block font-normal">Date</span>
                <span className="text-slate-700">{new Date(booking.startDate).toLocaleDateString()}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-normal">Start Time</span>
                <span className="text-slate-700">{new Date(booking.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-normal">Vehicle Number</span>
                <span className="text-slate-700">{booking.vehicleRegNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-normal">Slot Assigned</span>
                <span className="text-emerald-600">{booking.slotNumber}</span>
              </div>
            </div>
            <div className="border-t border-slate-100 pt-3 mt-3 flex justify-between items-center bg-indigo-50/20 p-2.5 rounded-xl">
              <span className="text-xs font-semibold text-indigo-700">Access Key QR Code</span>
              <span className="text-xs font-mono text-indigo-600 font-bold bg-indigo-100/50 px-2 py-0.5 rounded">{booking.qrCode || `QR_${booking._id}`}</span>
            </div>
          </div>

          <div className="flex gap-4 w-full">
            <Link to="/user/bookings" className="btn-primary flex-1 text-center rounded-xl cursor-pointer" style={{ textDecoration: 'none' }}>My Bookings</Link>
            <Link to="/user/dashboard" className="btn-secondary flex-1 text-center rounded-xl cursor-pointer" style={{ textDecoration: 'none' }}>Dashboard</Link>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      {/* Gateway Modals */}
      {activeGatewayModal && (
        <PaymentGatewayModal
          gateway={activeGatewayModal}
          amount={totalAmount}
          bookingId={id}
          slotNumber={booking.slotNumber}
          location={booking.parkingSlot?.location?.address}
          onSuccess={handleGatewaySuccess}
          onClose={() => setActiveGatewayModal(null)}
          onCODConfirm={handleCODConfirm}
          codLoading={codLoading}
        />
      )}

      <div className="mb-6 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 transition-colors cursor-pointer">
          <ArrowLeft size={16} />
        </button>
        <div>
          <h1 className="text-3xl font-bold text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Booking Checkout</h1>
          <p className="text-sm mt-1 text-slate-500">Verify Details & Secure Payment</p>
        </div>
      </div>

      {isProcessing ? (
        <div className="flex flex-col items-center justify-center min-h-100 text-center">
          <div className="spinner w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-6"></div>
          <h3 className="text-xl font-bold mb-2 text-slate-700" style={{ fontFamily: 'Outfit, sans-serif' }}>Securing Transaction</h3>
          <p className="text-sm text-slate-400 animate-pulse">{steps[processStep]}</p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Booking Summary */}
          <div className="lg:col-span-1 space-y-6">
            <div className="glass bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
              <h2 className="text-lg font-bold mb-4 text-slate-800" style={{ fontFamily: 'Outfit, sans-serif' }}>Booking Summary</h2>
              <div className="space-y-4">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-bold text-base text-slate-800">{booking.parkingSlot?.name || 'Verified Parking Spot'}</h3>
                  <p className="text-xs text-slate-400 mt-1">{booking.parkingSlot?.location?.address || ''}</p>
                </div>
                <div className="space-y-3 font-semibold text-xs text-slate-700">
                  <div className="flex items-center gap-3">
                    <Calendar size={16} className="text-slate-400" />
                    <div>
                      <span className="text-[10px] block text-slate-400 font-normal">Date</span>
                      <span>{new Date(booking.startDate).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock size={16} className="text-slate-400" />
                    <div>
                      <span className="text-[10px] block text-slate-400 font-normal">Start Time & Duration</span>
                      <span>{new Date(booking.startDate).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} ({booking.hours} Hours)</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Car size={16} className="text-slate-400" />
                    <div>
                      <span className="text-[10px] block text-slate-400 font-normal">Vehicle Details</span>
                      <span>{booking.vehicleRegNumber} ({booking.vehicleType})</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Compass size={16} className="text-slate-400" />
                    <div>
                      <span className="text-[10px] block text-slate-400 font-normal">Assigned Spot</span>
                      <span className="text-indigo-600 font-bold">{booking.slotNumber}</span>
                    </div>
                  </div>
                </div>
                <div className="border-t border-slate-100 pt-4 space-y-2 text-xs font-semibold text-slate-500">
                  <div className="flex justify-between">
                    <span>Subtotal</span>
                    <span className="text-slate-800">â‚¹{subtotal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Platform Booking Fee</span>
                    <span className="text-slate-800">â‚¹{platformFee}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Taxes & GST (18%)</span>
                    <span className="text-slate-800">â‚¹{tax}</span>
                  </div>
                  <div className="border-t border-slate-100 pt-2 mt-2 flex justify-between text-base font-bold text-slate-800">
                    <span>Amount Due</span>
                    <span className="text-indigo-600">â‚¹{totalAmount}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-4 rounded-2xl text-xs bg-indigo-50 text-indigo-700 font-medium">
              <Lock size={16} className="shrink-0 text-indigo-600 mt-0.5" />
              <span>Payments are encrypted & fully secured. By paying, you agree to our booking terms.</span>
            </div>
          </div>

          {/* Payment Method */}
          <div className="lg:col-span-2 space-y-6">
            <div className="glass bg-white border border-slate-100 p-6 rounded-3xl shadow-sm">
              <h2 className="text-xl font-bold mb-5 text-slate-800 font-outfit" style={{ fontFamily: 'Outfit, sans-serif' }}>Select Payment Method</h2>

              {/* 6 payment method buttons in a 2x3 grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-6">
                {PAYMENT_METHODS.map(method => {
                  const Icon = method.icon;
                  const active = paymentMethod === method.id;
                  return (
                    <button
                      key={method.id}
                      type="button"
                      onClick={() => setPaymentMethod(method.id)}
                      className="relative p-3.5 rounded-2xl flex flex-col items-center gap-1.5 border text-center transition-all cursor-pointer"
                      style={{
                        background: active ? (
                          method.id === 'stripe' ? '#ede9fe' :
                          method.id === 'razorpay' ? '#dbeafe' :
                          method.id === 'cod' ? '#fef9c3' :
                          '#eef2ff'
                        ) : '#fff',
                        borderColor: active ? (
                          method.id === 'stripe' ? '#635BFF' :
                          method.id === 'razorpay' ? '#3395FF' :
                          method.id === 'cod' ? '#fbbf24' :
                          '#6366f1'
                        ) : '#e2e8f0',
                      }}
                    >
                      {method.badge && (
                        <span className="absolute top-2 right-2 text-[8px] font-bold px-1.5 py-0.5 rounded-full"
                          style={{ background: method.badgeBg, color: method.badgeColor }}>
                          {method.badge}
                        </span>
                      )}
                      <Icon size={19} style={{
                        color: active ? (
                          method.id === 'stripe' ? '#635BFF' :
                          method.id === 'razorpay' ? '#3395FF' :
                          method.id === 'cod' ? '#d97706' :
                          '#6366f1'
                        ) : '#94a3b8'
                      }} />
                      <span className="text-xs font-semibold" style={{
                        color: active ? (
                          method.id === 'stripe' ? '#635BFF' :
                          method.id === 'razorpay' ? '#3395FF' :
                          method.id === 'cod' ? '#d97706' :
                          '#4f46e5'
                        ) : '#64748b'
                      }}>{method.label}</span>
                      <span className="text-[9px]" style={{ color: '#94a3b8' }}>{method.desc}</span>
                    </button>
                  );
                })}
              </div>

              {/* Gateway info banners */}
              {paymentMethod === 'stripe' && (
                <div className="mb-4 p-4 rounded-2xl flex items-center gap-3" style={{ background: '#ede9fe', border: '1px solid #ddd6fe' }}>
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                    <svg viewBox="0 0 32 32" width="22" height="22"><path fill="#635BFF" d="M14.5 9.5c0-1.1.9-1.8 2.3-1.8 2.1 0 4.2.7 5.7 1.8l2.1-4.4C22.4 3.6 19.5 2.7 16.8 2.7c-4.6 0-7.7 2.6-7.7 6.8 0 6.7 8.8 5.6 8.8 8.7 0 1.3-1.1 2-2.7 2-2.4 0-4.8-.9-6.6-2.4L6.3 22c2.1 1.9 5.2 3 8.1 3 4.8 0 8.1-2.5 8.1-6.9-.1-7.2-8-5.7-8-8.6z"/></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold" style={{ color: '#5b21b6' }}>Stripe Secure Payment</p>
                    <p className="text-[10px] mt-0.5" style={{ color: '#7c3aed' }}>International cards accepted Â· 256-bit SSL Â· PCI DSS compliant</p>
                  </div>
                </div>
              )}

              {paymentMethod === 'razorpay' && (
                <div className="mb-4 p-4 rounded-2xl flex items-center gap-3" style={{ background: '#dbeafe', border: '1px solid #bfdbfe' }}>
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                    <svg viewBox="0 0 40 40" width="22" height="22"><polygon points="20,2 38,20 28,20 20,38 12,20 2,20" fill="#3395FF" /></svg>
                  </div>
                  <div>
                    <p className="text-xs font-bold" style={{ color: '#1e40af' }}>Razorpay Gateway</p>
                    <p className="text-[10px] mt-0.5" style={{ color: '#2563eb' }}>UPI Â· Card Â· Net Banking Â· 100+ payment modes</p>
                  </div>
                </div>
              )}

              {paymentMethod === 'cod' && (
                <div className="mb-4 p-4 rounded-2xl flex items-center gap-3" style={{ background: '#fef9c3', border: '1px solid #fde68a' }}>
                  <div className="w-9 h-9 rounded-xl bg-white flex items-center justify-center shadow-sm shrink-0">
                    <Banknote size={20} style={{ color: '#d97706' }} />
                  </div>
                  <div>
                    <p className="text-xs font-bold" style={{ color: '#92400e' }}>Cash on Delivery</p>
                    <p className="text-[10px] mt-0.5" style={{ color: '#b45309' }}>Your slot is reserved now Â· Pay cash within 15 mins of arrival</p>
                  </div>
                </div>
              )}

              {/* Inline payment forms */}
              <form onSubmit={['upi','card','wallet'].includes(paymentMethod) ? handleInlinePayment : (e) => e.preventDefault()}>
                {paymentMethod === 'upi' && (
                  <div className="space-y-4">
                    <div className="grid md:grid-cols-5 gap-6 items-center p-5 rounded-2xl bg-slate-50 border border-slate-100">
                      <div className="md:col-span-2 flex flex-col items-center justify-center p-3 bg-white border border-slate-200 rounded-xl" style={{ width: '130px', height: '130px', margin: '0 auto' }}>
                        <QrCode size={100} color="#000000" />
                        <span className="text-[8px] text-slate-400 font-bold mt-1 tracking-widest uppercase">QuickPark UPI</span>
                      </div>
                      <div className="md:col-span-3 space-y-3">
                        <div>
                          <h3 className="font-bold text-sm text-slate-800">Scan QR or enter UPI Address</h3>
                          <p className="text-xs text-slate-400 mt-1">Scan using GPay, PhonePe, or PayTM, or input your UPI ID below.</p>
                        </div>
                        <div>
                          <label className="text-xs font-bold text-slate-500 block mb-1">Enter UPI ID</label>
                          <input type="text" value={upiId} onChange={e => setUpiId(e.target.value)} placeholder="e.g. arjun@oksbi"
                            className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="col-span-2">
                        <label className="text-xs font-bold text-slate-500 block mb-1">Cardholder Name</label>
                        <input type="text" value={cardName} onChange={e => setCardName(e.target.value)} placeholder="ARJUN MEHTA"
                          className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                      </div>
                      <div className="col-span-2">
                        <label className="text-xs font-bold text-slate-500 block mb-1">Card Number</label>
                        <input type="text" value={cardNumber} onChange={e => setCardNumber(e.target.value)} placeholder="4111 2222 3333 4444"
                          className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">Expiry Date</label>
                        <input type="text" value={cardExpiry} onChange={e => setCardExpiry(e.target.value)} placeholder="MM/YY"
                          className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                      </div>
                      <div>
                        <label className="text-xs font-bold text-slate-500 block mb-1">CVV</label>
                        <input type="password" value={cardCvv} onChange={e => setCardCvv(e.target.value)} placeholder="â€¢â€¢â€¢" maxLength="3"
                          className="input-field w-full p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500" required />
                      </div>
                    </div>
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="text-xs text-slate-400 uppercase font-semibold">Wallet Balance</span>
                        <div className="text-2xl font-bold text-slate-800 mt-1">â‚¹{walletBalance.toFixed(2)}</div>
                      </div>
                      <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${walletBalance >= totalAmount ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                        {walletBalance >= totalAmount ? 'Sufficient Balance' : 'Insufficient Balance'}
                      </span>
                    </div>
                    <div className="border-t border-slate-200 pt-4 space-y-2 text-xs font-semibold text-slate-400">
                      <div className="flex justify-between">
                        <span>Deduction:</span>
                        <span className="text-slate-700">-â‚¹{totalAmount}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Remaining Balance:</span>
                        <span className="text-indigo-600">â‚¹{(walletBalance - totalAmount).toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Pay button */}
                <button
                  type={['upi','card','wallet'].includes(paymentMethod) ? 'submit' : 'button'}
                  onClick={['stripe','razorpay','cod'].includes(paymentMethod) ? handlePayClick : undefined}
                  className="btn-primary w-full flex items-center justify-center gap-2 mt-6 rounded-xl p-3 font-bold cursor-pointer transition-all active:scale-98"
                  style={
                    paymentMethod === 'stripe' ? { background: '#635BFF', borderColor: '#635BFF' } :
                    paymentMethod === 'razorpay' ? { background: '#3395FF', borderColor: '#3395FF' } :
                    paymentMethod === 'cod' ? { background: 'linear-gradient(135deg, #f59e0b, #f97316)', borderColor: 'transparent' } :
                    {}
                  }
                >
                  {paymentMethod === 'stripe' ? (
                    <><svg viewBox="0 0 32 32" width="16" height="16" style={{filter:'brightness(0) invert(1)'}}><path fill="#635BFF" d="M14.5 9.5c0-1.1.9-1.8 2.3-1.8 2.1 0 4.2.7 5.7 1.8l2.1-4.4C22.4 3.6 19.5 2.7 16.8 2.7c-4.6 0-7.7 2.6-7.7 6.8 0 6.7 8.8 5.6 8.8 8.7 0 1.3-1.1 2-2.7 2-2.4 0-4.8-.9-6.6-2.4L6.3 22c2.1 1.9 5.2 3 8.1 3 4.8 0 8.1-2.5 8.1-6.9-.1-7.2-8-5.7-8-8.6z"/></svg> Pay â‚¹{totalAmount} with Stripe</>
                  ) : paymentMethod === 'razorpay' ? (
                    <><svg viewBox="0 0 40 40" width="16" height="16"><polygon points="20,2 38,20 28,20 20,38 12,20 2,20" fill="white" /></svg> Pay â‚¹{totalAmount} with Razorpay</>
                  ) : paymentMethod === 'cod' ? (
                    <><Banknote size={18} /> Confirm COD Booking</>
                  ) : (
                    <><ShieldCheck size={18} /> Pay â‚¹{totalAmount}</>
                  )}
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}

